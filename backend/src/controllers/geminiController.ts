// backend/src/controllers/geminiController.ts

import { Request, Response } from 'express';
import { GoogleGenerativeAI, Part, GenerationConfig } from '@google/generative-ai';
import {applications, Application, XAIExplanation, XAIFactor} from '../models/applicationStore.js';
import {ApplicationRepository} from '../repositories/applicationRepository.js';
import crypto from 'crypto';
import {
    logApplicationSubmission,
    logDocumentUpload,
    logDocumentExtraction,
    logRiskAssessment,
    logFaceVerification,
    logSystemError
} from '../utils/auditHelper.js';
import {notificationService} from '../services/notificationService.js';
import {fraudDetectionService} from '../services/fraudDetectionService.js';

// In-memory storage for verification attempts (in production, use Redis or database)
const verificationAttempts = new Map<string, {
    attempts: number;
    lastAttempt: number;
    requiresManualReview: boolean
}>();
const MAX_VERIFICATION_ATTEMPTS = 5;

// Helper function to check and update verification attempts
function checkVerificationAttempts(identifier: string): {
    allowed: boolean;
    attemptsLeft: number;
    requiresManualReview: boolean;
} {
    const now = Date.now();
    const record = verificationAttempts.get(identifier);

    if (!record) {
        // First attempt
        verificationAttempts.set(identifier, {attempts: 0, lastAttempt: now, requiresManualReview: false});
        return {allowed: true, attemptsLeft: MAX_VERIFICATION_ATTEMPTS, requiresManualReview: false};
    }

    // Check if manual review already required
    if (record.requiresManualReview) {
        return {allowed: false, attemptsLeft: 0, requiresManualReview: true};
    }

    // Check if max attempts exceeded
    if (record.attempts >= MAX_VERIFICATION_ATTEMPTS) {
        record.requiresManualReview = true;
        verificationAttempts.set(identifier, record);
        console.log(`⚠️  User ${identifier} escalated to manual review after ${MAX_VERIFICATION_ATTEMPTS} failed attempts`);
        return {allowed: false, attemptsLeft: 0, requiresManualReview: true};
    }

    const attemptsLeft = MAX_VERIFICATION_ATTEMPTS - record.attempts;
    return {allowed: true, attemptsLeft, requiresManualReview: false};
}

function recordFailedAttempt(identifier: string): void {
    const now = Date.now();
    const record = verificationAttempts.get(identifier);

    if (record) {
        record.attempts += 1;
        record.lastAttempt = now;

        // Check if this failure triggers manual review
        if (record.attempts >= MAX_VERIFICATION_ATTEMPTS) {
            record.requiresManualReview = true;
            console.log(`🔔 User ${identifier} requires manual review after ${record.attempts} failed attempts`);
        }

        verificationAttempts.set(identifier, record);
        console.log(`⚠️  Failed attempt recorded for ${identifier}. Total: ${record.attempts}/${MAX_VERIFICATION_ATTEMPTS}`);
    }
}

function clearAttempts(identifier: string): void {
    verificationAttempts.delete(identifier);
    console.log(`✅ Verification attempts cleared for ${identifier}`);
}

// Initialize repository
const appRepo = new ApplicationRepository();

// --- INITIALIZE GEMINI MODEL ---
const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  throw new Error("GEMINI_API_KEY environment variable not set");
}

const genAI = new GoogleGenerativeAI(API_KEY);

// Add request throttling to prevent API overload
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 3000; // Minimum 3 seconds between requests

async function throttleRequest() {
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTime;

    if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
        const delay = MIN_REQUEST_INTERVAL - timeSinceLastRequest;
        console.log(`⏱️  Throttling request - waiting ${delay}ms before next API call`);
        await new Promise(resolve => setTimeout(resolve, delay));
    }

    lastRequestTime = Date.now();
}

const flashModel = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: "You are an automated KYC verification system. Your task is to perform document analysis, face verification, and risk assessment fairly and without bias based on demographic characteristics. You must respond only in the requested JSON format."
});

const proModel = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: "You are a financial compliance risk analyst. Your task is to assess KYC data and provide a risk profile based on the provided criteria. Your assessment must be fair and unbiased. Respond ONLY in the specified JSON format."
});

const fileToGenerativePart = (file: Express.Multer.File): Part => {
  return {
    inlineData: {
      data: file.buffer.toString("base64"),
      mimeType: file.mimetype,
    },
  };
};

/**
 * Retry helper for Gemini API calls with exponential backoff
 */
async function retryWithBackoff<T>(
    fn: () => Promise<T>,
    maxRetries: number = 7,
    initialDelay: number = 2000
): Promise<T> {
    let lastError: any;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
            return await fn();
        } catch (error: any) {
            lastError = error;

            // Check if it's a 503 Service Unavailable error
            if (error.status === 503 || error.statusText === 'Service Unavailable') {
                const delay = initialDelay * Math.pow(2, attempt);
                console.log(`⚠️  Gemini API overloaded (attempt ${attempt + 1}/${maxRetries}). Retrying in ${delay}ms...`);

                if (attempt < maxRetries - 1) {
                    await new Promise(resolve => setTimeout(resolve, delay));
                    continue;
                }
            }

            // If not a 503 or last attempt, throw immediately
            throw error;
        }
    }

    throw lastError;
}

export const extractDocument = async (req: Request, res: Response) => {
    try {
        await throttleRequest();
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded.' });
        }
        const documentType = req.body.documentType;
        if (!documentType || !['ID', 'Address Proof'].includes(documentType)) {
             return res.status(400).json({ error: 'Invalid documentType specified.' });
        }

        // Validate file type - support both images and PDFs
        const allowedMimeTypes = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
        if (!allowedMimeTypes.includes(req.file.mimetype)) {
            return res.status(400).json({
                error: 'Invalid file type. Please upload PNG, JPG, WEBP, or PDF.'
            });
        }

        const imagePart = fileToGenerativePart(req.file);
        let promptText: string;
        let generationConfig: GenerationConfig;

        if (documentType === 'ID') {
            promptText = `
                Extract the following details from this ${req.file.mimetype === 'application/pdf' ? 'PDF document' : 'image'}: Full Name, Date of Birth (in YYYY-MM-DD format), Document Number, and Nationality.
                IMPORTANT: 
                - The Date of Birth MUST be in YYYY-MM-DD format (e.g., 2003-02-14). 
                - If you can only see the year, use YYYY-01-01 format.
                - Extract the nationality or country from the document (e.g., "Indian", "India", "American", etc.)
                - The document number should be the ID/passport/license number
                Assess its validity based on visual cues. Is it blurry? Does it look like a real, unaltered ID?
                ${req.file.mimetype === 'application/pdf' ? 'If this is a scanned PDF, extract text carefully from all pages.' : ''}
            `;
            generationConfig = {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: "OBJECT",
                    properties: {
                        fullName: {type: "STRING"},
                        dateOfBirth: {type: "STRING"},
                        documentNumber: {type: "STRING"},
                        nationality: {type: "STRING"},
                        isValid: {type: "BOOLEAN"},
                        validationNotes: {type: "STRING"},
                    },
                    required: ['fullName', 'dateOfBirth', 'documentNumber', 'nationality', 'isValid', 'validationNotes'],
                } as any,
            };
        } else { // Address Proof
            promptText = `
                Extract the full name and full address from this ${req.file.mimetype === 'application/pdf' ? 'PDF document' : 'image'}.
                Assess its validity. Does it look like an official document (e.g., utility bill, bank statement)? Is the text clear?
                ${req.file.mimetype === 'application/pdf' ? 'If this is a scanned PDF, extract text carefully from all pages.' : ''}
            `;
            generationConfig = {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: "OBJECT",
                    properties: {
                      fullName: { type: "STRING" },
                      address: { type: "STRING" },
                      isValid: { type: "BOOLEAN" },
                      validationNotes: { type: "STRING" },
                    },
                    required: ['fullName', 'address', 'isValid', 'validationNotes'],
                } as any,
            };
        }

        const result = await retryWithBackoff(async () => {
            return flashModel.generateContent({
                contents: [{role: 'user', parts: [imagePart, {text: promptText}]}],
                generationConfig,
            });
        });
        
        const data = JSON.parse(result.response.text());
        logDocumentExtraction('temp-doc-id', documentType, true, data);
        res.status(200).json(data);

    } catch (error) {
        logSystemError(error as Error, 'Error in extractDocument');
        console.error('Error in extractDocument:', error);

        // Provide user-friendly error message for API overload
        if (error instanceof Error && error.message.includes('overloaded')) {
            return res.status(503).json({
                error: 'Our AI service is currently experiencing high demand. Please try again in a few moments.',
                retryable: true
            });
        }

        res.status(500).json({ error: 'Failed to process the document.' });
    }
};

export const verifySelfieWithAI = async (req: Request, res: Response) => {
    try {
        await throttleRequest();

        // Get phone number from request body for attempt tracking
        const phone = req.body.phone;
        if (phone) {
            // Check verification attempts
            const attemptCheck = checkVerificationAttempts(phone);
            if (!attemptCheck.allowed) {
                if (attemptCheck.requiresManualReview) {
                    return res.status(403).json({
                        error: `Too many failed verification attempts. Your application has been escalated for manual review. Please continue the submission or contact support.`,
                        requiresManualReview: true,
                        attemptsLeft: 0
                    });
                }
            }
        }

        const files = req.files as { [fieldname:string]: Express.Multer.File[] };
        if (!files || !files.idFile?.[0] || !files.selfieFile?.[0]) {
            return res.status(400).json({ error: 'Both idFile and selfieFile are required.' });
        }

        const idImagePart = fileToGenerativePart(files.idFile[0]);
        const selfieImagePart = fileToGenerativePart(files.selfieFile[0]);
        
        const prompt = `
            Please analyze these two images.
            1. Compare the facial features in the ID document and the selfie.
            2. Determine if they belong to the same person.
            3. Assess the 'liveness' of the selfie. Does it look like a real person, or a photo of a photo/screen?
            4. Provide a confidence level for the match. The confidence must be one of the following exact strings: 'high', 'medium', or 'low' (all lowercase).
        `;

        const generationConfig: GenerationConfig = {
            responseMimeType: 'application/json',
            responseSchema: {
                type: "OBJECT",
                properties: {
                    isMatch: { type: "BOOLEAN" },
                    confidence: { type: "STRING" }, 
                    notes: { type: "STRING" },
                },
                required: ['isMatch', 'confidence', 'notes'],
            } as any,
        };

        const result = await retryWithBackoff(async () => {
            return flashModel.generateContent({
                contents: [{
                    role: 'user', parts: [
                        {text: "This is the ID document:"},
                        idImagePart,
                        {text: "This is the live selfie:"},
                        selfieImagePart,
                        {text: prompt},
                    ]
                }],
                generationConfig
            });
        });

        const data = JSON.parse(result.response.text());
        logFaceVerification('temp-app-id', data.isMatch, data.confidence, data.notes);

        // Record failed attempt if verification failed
        if (phone && (!data.isMatch || data.confidence === 'low')) {
            recordFailedAttempt(phone);
        }

        // Clear attempts on successful high-confidence match
        if (phone && data.isMatch && data.confidence === 'high') {
            clearAttempts(phone);
        }

        res.status(200).json(data);

    } catch (error) {
        logSystemError(error as Error, 'Error in verifySelfieWithAI');
        console.error('Error in verifySelfieWithAI:', error);

        // Provide user-friendly error message for API overload
        if (error instanceof Error && error.message.includes('overloaded')) {
            return res.status(503).json({
                error: 'Our AI service is currently experiencing high demand. Please try again in a few moments.',
                retryable: true
            });
        }

        res.status(500).json({ error: 'Failed to verify selfie.' });
    }
};

export const assessRiskWithAI = async (req: Request, res: Response) => {
    try {
        await throttleRequest();
        const {
            idData,
            addressData,
            selfieResult,
            idImage,
            addressImage,
            selfieImage,
            auditLog,
            email,
            phone
        } = req.body;
        if (!idData || !addressData || !selfieResult) {
            return res.status(400).json({ error: 'Missing data for risk assessment.' });
        }

        // Check if user requires manual review due to failed verification attempts
        let forceManualReview = false;
        if (phone) {
            const attemptCheck = checkVerificationAttempts(phone);
            if (attemptCheck.requiresManualReview) {
                forceManualReview = true;
                console.log(`📋 Application for ${phone} flagged for manual review due to failed verification attempts`);
            }
        }

        // Normalize date format - ensure YYYY-MM-DD (no timezone conversion)
        if (idData.dateOfBirth) {
            const dob = idData.dateOfBirth;
            console.log('🔍 DEBUG - Original DOB from frontend:', dob);

            // Check if it's just a year (4 digits)
            if (/^\d{4}$/.test(dob)) {
                idData.dateOfBirth = `${dob}-01-01`;
                console.log('⚠️  Normalized year-only DOB to:', idData.dateOfBirth);
            }
            // Check if it's already in YYYY-MM-DD format
            else if (/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
                // Already in correct format, no change needed
                console.log('✅ DOB already in YYYY-MM-DD format:', dob);
            }
            // Check if it's an ISO timestamp with timezone
            else if (dob.includes('T') || dob.includes('Z')) {
                // Parse ISO timestamp and extract date only (no timezone conversion)
                const datePart = dob.split('T')[0]; // Gets YYYY-MM-DD part before 'T'
                if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
                    idData.dateOfBirth = datePart;
                    console.log('✅ Extracted date from ISO timestamp:', datePart);
                } else {
                    console.error('❌ Invalid ISO timestamp format:', dob);
                    return res.status(400).json({error: 'Invalid date of birth format.'});
                }
            }
            // Try to parse other formats
            else {
                const parsedDate = new Date(dob);
                if (!isNaN(parsedDate.getTime())) {
                    // Use UTC to avoid timezone issues
                    const year = parsedDate.getUTCFullYear();
                    const month = String(parsedDate.getUTCMonth() + 1).padStart(2, '0');
                    const day = String(parsedDate.getUTCDate()).padStart(2, '0');
                    idData.dateOfBirth = `${year}-${month}-${day}`;
                    console.log('⚠️  Parsed and normalized DOB to:', idData.dateOfBirth);
                } else {
                    console.error('❌ Invalid date format:', dob);
                    return res.status(400).json({error: 'Invalid date of birth format. Expected YYYY-MM-DD.'});
                }
            }
        }

        const prompt = `
            Assess the KYC data below and provide a risk profile WITH a detailed factor-by-factor breakdown.
            
            ID Document Data: ${JSON.stringify(idData, null, 2)}
            Address Proof Data: ${JSON.stringify(addressData, null, 2)}
            Selfie Verification Data: ${JSON.stringify(selfieResult, null, 2)}

            Assessment Criteria:
            1.  **High Risk:** Face match is false. Names on documents do not match. Any document was flagged as invalid by the initial check.
            2.  **Medium Risk:** Face match confidence is 'Low' or 'Medium'. Minor name discrepancy (e.g., missing middle name).
            3.  **Low Risk:** Face match is true with 'High' confidence. All data is consistent and both documents were flagged as valid.

            You MUST provide:
            1. riskLevel: one of 'low', 'medium', or 'high'
            2. justification: brief explanation of the overall decision
            3. overallScore: a number 0-100 (100 = safest, 0 = riskiest)
            4. confidenceLevel: 'high', 'medium', or 'low' — how confident you are in this assessment
            5. summary: a 1-2 sentence plain-English summary a customer could understand
            6. xaiFactors: an array of EXACTLY 6 risk factors, each with:
               - name: the factor name (use these exact names: "Document Authenticity", "Face Match Verification", "Data Consistency", "Document Validity", "Identity Confidence", "Address Verification")
               - score: 0-100 (100 = best/safest)
               - impact: 'positive', 'negative', or 'neutral'
               - weight: how important this factor is to the overall decision (0.0 to 1.0, all weights should sum to approximately 1.0)
               - description: one sentence explaining this factor's assessment
               - details: array of 1-3 bullet-point evidence strings explaining why this score was given
        `;
        
        const generationConfig: GenerationConfig = {
            responseMimeType: 'application/json',
            responseSchema: {
                type: "OBJECT",
                properties: {
                    riskLevel: { type: "STRING" },
                    justification: { type: "STRING" },
                    overallScore: { type: "NUMBER" },
                    confidenceLevel: { type: "STRING" },
                    summary: { type: "STRING" },
                    xaiFactors: {
                        type: "ARRAY",
                        items: {
                            type: "OBJECT",
                            properties: {
                                name: { type: "STRING" },
                                score: { type: "NUMBER" },
                                impact: { type: "STRING" },
                                weight: { type: "NUMBER" },
                                description: { type: "STRING" },
                                details: {
                                    type: "ARRAY",
                                    items: { type: "STRING" }
                                }
                            },
                            required: ['name', 'score', 'impact', 'weight', 'description', 'details']
                        }
                    }
                },
                required: ['riskLevel', 'justification', 'overallScore', 'confidenceLevel', 'summary', 'xaiFactors']
            } as any,
        };

        const result = await retryWithBackoff(async () => {
            return proModel.generateContent({
                contents: [{role: 'user', parts: [{text: prompt}]}],
                generationConfig
            });
        });

        const riskProfile = JSON.parse(result.response.text());
        logRiskAssessment('temp-app-id', riskProfile.riskLevel.toLowerCase() as 'low' | 'medium' | 'high', 0.5, riskProfile.justification);

        // ============================================
        // BUILD XAI (Explainable AI) EXPLANATION
        // ============================================
        const xaiFactors: XAIFactor[] = (riskProfile.xaiFactors || []).map((f: any) => ({
            name: f.name || 'Unknown Factor',
            score: Math.min(100, Math.max(0, Number(f.score) || 0)),
            maxScore: 100,
            impact: ['positive', 'negative', 'neutral'].includes(f.impact) ? f.impact : 'neutral',
            weight: Math.min(1, Math.max(0, Number(f.weight) || 0.15)),
            description: f.description || '',
            details: Array.isArray(f.details) ? f.details : [],
        }));

        const xaiExplanation: XAIExplanation = {
            factors: xaiFactors,
            overallScore: Math.min(100, Math.max(0, Number(riskProfile.overallScore) || 50)),
            riskLevel: riskProfile.riskLevel?.toLowerCase() || 'medium',
            summary: riskProfile.summary || riskProfile.justification || '',
            decisionBoundary: {
                approvalThreshold: 70,
                reviewThreshold: 40,
            },
            modelVersion: 'gemini-2.5-pro',
            assessedAt: new Date().toISOString(),
            confidenceLevel: riskProfile.confidenceLevel || 'medium',
        };

        console.log(`🧠 XAI Explanation generated: ${xaiFactors.length} factors, overall score: ${xaiExplanation.overallScore}/100`);

        // Determine status based on risk level (lowercase to match database constraint)
        let status: 'approved' | 'pending_review' | 'rejected';

        if (forceManualReview) {
            // If forced manual review, override status to pending_review
            status = 'pending_review';
            console.log(`⚠️ Status overridden to pending_review due to manual review requirement for phone ${phone}`);
        } else if (riskProfile.riskLevel === 'low' || riskProfile.riskLevel === 'Low') {
            status = 'approved';
        } else if (riskProfile.riskLevel === 'medium' || riskProfile.riskLevel === 'Medium') {
            status = 'pending_review';
        } else {
            status = 'rejected';
        }

        // Create application object
        const applicationId = crypto.randomUUID();
        const application: Application = {
            id: applicationId,
            status,
            submittedAt: new Date().toISOString(),
            idData,
            addressData,
            selfieResult,
            riskProfile,
            xaiExplanation,
            idImage: idImage || '',
            addressImage: addressImage || '',
            selfieImage: selfieImage || '',
            auditLog: auditLog || [],
            contactInfo: {
                email: email,
                phone: phone
            }
        };

        // Save to in-memory store (always works)
        applications.set(applicationId, application);
        logApplicationSubmission(applicationId, req, application);
        console.log(`✅ Application ${applicationId} saved to memory`);

        // Try to save to database (fallback if fails)
        try {
            await appRepo.create(application);
            console.log(`✅ Application ${applicationId} saved to database`);
        } catch (dbError) {
            console.warn(`⚠️  Database save failed, using in-memory only:`, dbError);
            // Continue anyway - data is in memory
        }

        // Call the fraud detection service
        try {
            const fraudResult = await fraudDetectionService.analyzeFraud(application);
            console.log(`🔍 Fraud detection - Risk Score: ${fraudResult.riskScore}/100, Fraudulent: ${fraudResult.isFraudulent}`);

            // If high fraud risk detected, override status to pending_review
            if (fraudResult.isFraudulent || fraudResult.requiresManualReview) {
                status = 'pending_review';
                application.status = status;
                console.log(`⚠️  Fraud alert - Status overridden to pending_review`);
            }

            // Add fraud analysis to application
            application.fraudAnalysis = fraudResult;
        } catch (fraudError) {
            console.error('Error in fraud detection:', fraudError);
        }

        // ============================================
        // SEND NOTIFICATIONS
        // ============================================

        // Extract customer name and contact info
        const customerName = idData.fullName || 'Customer';
        const customerEmail = email || 'test@example.com'; // Use provided email or fallback
        const customerPhone = phone || undefined;

        try {
            // Send initial submission notification
            const submissionResult = await notificationService.notifyApplicationSubmitted(
                applicationId,
                customerName,
                customerEmail,
                customerPhone,
                application.submittedAt
            );

            if (submissionResult.email) {
                console.log(`📧 Submission notification email sent to ${customerEmail}`);
            }
            if (submissionResult.sms) {
                console.log(`📱 Submission notification SMS sent to ${customerPhone}`);
            }

            // Send status-specific notification
            if (status === 'approved') {
                const approvalResult = await notificationService.notifyApplicationApproved(
                    applicationId,
                    customerName,
                    customerEmail,
                    customerPhone,
                    riskProfile.riskLevel,
                    application.submittedAt
                );

                if (approvalResult.email) {
                    console.log(`📧 Approval notification email sent to ${customerEmail}`);
                }
                if (approvalResult.sms) {
                    console.log(`📱 Approval notification SMS sent to ${customerPhone}`);
                }
            } else if (status === 'pending_review') {
                // Determine reason for manual review
                let reviewReason = 'Standard compliance review';
                if (forceManualReview) {
                    reviewReason = 'Multiple verification attempts - Escalated to manual review for security';
                } else if (riskProfile.riskLevel === 'medium' || riskProfile.riskLevel === 'Medium') {
                    reviewReason = 'Medium risk level detected - Requires compliance team verification';
                } else if (application.fraudAnalysis && application.fraudAnalysis.requiresManualReview) {
                    reviewReason = 'Potential fraud indicators detected - Requires detailed review';
                }

                const reviewResult = await notificationService.notifyApplicationPendingReview(
                    applicationId,
                    customerName,
                    customerEmail,
                    customerPhone,
                    reviewReason,
                    application.submittedAt
                );

                if (reviewResult.email) {
                    console.log(`📧 Pending review notification email sent to ${customerEmail}`);
                }
                if (reviewResult.sms) {
                    console.log(`📱 Pending review notification SMS sent to ${customerPhone}`);
                }
            } else if (status === 'rejected') {
                const rejectionResult = await notificationService.notifyApplicationRejected(
                    applicationId,
                    customerName,
                    customerEmail,
                    customerPhone,
                    riskProfile.justification,
                    application.submittedAt
                );

                if (rejectionResult.email) {
                    console.log(`📧 Rejection notification email sent to ${customerEmail}`);
                }
                if (rejectionResult.sms) {
                    console.log(`📱 Rejection notification SMS sent to ${customerPhone}`);
                }
            }
        } catch (notifError: any) {
            // Don't fail the request if notifications fail - just log it
            console.error('⚠️  Notification error (application still saved):', notifError?.message || notifError);
        }

        res.status(200).json({...riskProfile, applicationId, xaiExplanation});

    } catch (error) {
        logSystemError(error as Error, 'Error in assessRiskWithAI');
        console.error('Error in assessRiskWithAI:', error);

        // Provide user-friendly error message for API overload
        if (error instanceof Error && error.message.includes('overloaded')) {
            return res.status(503).json({
                error: 'Our AI service is currently experiencing high demand. Please try again in a few moments.',
                retryable: true
            });
        }

        res.status(500).json({ error: 'Failed to assess risk.' });
    }
};

// --- THIS IS THE NEWLY ADDED FUNCTION ---
/**
 * Handles a non-streaming chat conversation.
 */
export const handleChat = async (req: Request, res: Response) => {
    try {
        await throttleRequest();
        // Expect the user's message and the conversation history from the frontend
        const { message, history } = req.body; 
        if (!message) {
            return res.status(400).json({ error: 'Message is required.' });
        }

        const chatModel = genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
            systemInstruction: `You are a helpful and friendly AI assistant for a KYC (Know Your Customer) verification application. 
            Your role is to answer user questions about the KYC process, what documents are needed, and how to use the application.
            IMPORTANT: You must NEVER ask for, encourage the user to provide, or handle any personal identifiable information (PII).
            If a user tries to provide PII, you must politely decline and remind them not to share sensitive information in this chat.
            Keep your answers concise and helpful.`
        });

        // Start a chat session with the history provided by the client to maintain context
        const chat = chatModel.startChat({ history: history || [] });
        const result = await retryWithBackoff(async () => {
            return chat.sendMessage(message);
        });

        const response = result.response;
        const text = response.text();
        
        // Send the AI's text response back to the frontend
        res.status(200).json({ response: text });

    } catch (error) {
        logSystemError(error as Error, 'Error in handleChat');
        console.error('Error in handleChat:', error);
        res.status(500).json({ error: 'Failed to get chat response.' });
    }
};

/**
 * Endpoint to check verification attempts and lockout status by phone number.
 * Call this endpoint BEFORE showing the verification screen to prevent bypass via page refresh.
 * GET or POST to /api/verification/checkAttempts with { phone: "+1234567890" }
 */
export const checkVerificationAttemptStatus = async (req: Request, res: Response) => {
    try {
        const phone = req.body.phone || req.query.phone;
        if (!phone) {
            return res.status(400).json({error: "Phone number is required"});
        }

        const attemptInfo = checkVerificationAttempts(phone);

        // If manual review required, send status
        if (!attemptInfo.allowed) {
            if (attemptInfo.requiresManualReview) {
                return res.status(403).json({
                    error: "Too many verification attempts. Your application requires manual review.",
                    requiresManualReview: true,
                    attemptsLeft: 0
                });
            }
        }

        res.status(200).json({
            allowed: true,
            attemptsLeft: attemptInfo.attemptsLeft,
            requiresManualReview: attemptInfo.requiresManualReview
        });

    } catch (error) {
        logSystemError(error as Error, "Error in checkVerificationAttemptStatus");
        res.status(500).json({error: "Failed to check verification attempts."});
    }
};

/**
 * NEW: Verify liveness detection photo
 * This analyzes a SINGLE photo where the person is holding their ID document next to their face
 * It compares the live face with the photo ON the ID document being held (not a separate uploaded document)
 */
export const verifyLivenessPhoto = async (req: Request, res: Response) => {
    try {
        console.log('🔍 Liveness Detection Request Received:', {
            hasFiles: !!req.files,
            hasFile: !!req.file,
            filesKeys: req.files ? Object.keys(req.files) : 'none',
            bodyKeys: Object.keys(req.body)
        });

        // Get phone number from request body for attempt tracking
        const phone = req.body.phone;
        if (phone) {
            // Check verification attempts
            const attemptCheck = checkVerificationAttempts(phone);
            if (!attemptCheck.allowed) {
                if (attemptCheck.requiresManualReview) {
                    return res.status(403).json({
                        error: `Too many failed verification attempts. Your application has been escalated for manual review. Please continue the submission or contact support.`,
                        requiresManualReview: true,
                        attemptsLeft: 0
                    });
                }
            }
        }

        // Handle both upload.single() and upload.fields() formats
        let livenessFile: Express.Multer.File | undefined;

        // Check if using upload.single('livenessFile') - file is in req.file
        if (req.file) {
            console.log('📁 Using req.file (upload.single format)');
            livenessFile = req.file;
        }
        // Check if using upload.fields([{name: 'livenessFile'}]) - file is in req.files
        else if (req.files) {
            const files = req.files as { [fieldname: string]: Express.Multer.File[] };
            if (files.livenessFile && files.livenessFile[0]) {
                console.log('📁 Using req.files (upload.fields format)');
                livenessFile = files.livenessFile[0];
            }
        }

        if (!livenessFile) {
            console.error('❌ No liveness file found in request');
            return res.status(400).json({error: 'Liveness photo is required. Please capture a photo with your ID document.'});
        }

        console.log('📸 Liveness file received:', {
            size: `${(livenessFile.size / 1024).toFixed(2)} KB`,
            mimeType: livenessFile.mimetype,
            originalName: livenessFile.originalname,
            fieldname: livenessFile.fieldname,
            bufferSize: livenessFile.buffer?.length || 0
        });

        // Validate file size (max 10MB)
        if (livenessFile.size > 10 * 1024 * 1024) {
            console.error('❌ File too large:', livenessFile.size);
            return res.status(400).json({error: 'File too large. Please ensure the photo is under 10MB.'});
        }

        // Validate file has buffer
        if (!livenessFile.buffer || livenessFile.buffer.length === 0) {
            console.error('❌ File buffer is empty');
            return res.status(400).json({error: 'File upload failed. Please try again.'});
        }

        // Validate file type
        const allowedMimeTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
        if (!allowedMimeTypes.includes(livenessFile.mimetype)) {
            console.error('❌ Invalid mime type:', livenessFile.mimetype);
            return res.status(400).json({error: 'Invalid file type. Please upload a JPG, PNG, or WEBP image.'});
        }

        await throttleRequest();

        console.log('✅ File validation passed, converting to base64...');
        const livenessImagePart = fileToGenerativePart(livenessFile);
        console.log('✅ Base64 conversion complete, preparing Gemini API request...');
        console.log('🤖 Sending to Gemini API for liveness analysis...');

        const prompt = `
            Analyze this liveness verification photo where a person is holding their ID document next to their face.
            
            CRITICAL INSTRUCTIONS:
            1. **Identify the live person's face** in the photo
            2. **Identify the ID document** being held in the photo
            3. **Locate the photo ON the ID document** (the printed photo on the ID card)
            4. **Compare the live person's face** with **the photo printed on the ID document they're holding**
            5. **Assess liveness**: Does the person look real (not a screen, photo, or deepfake)?
            6. **Check document authenticity**: Does the ID document look real (not a printout or screenshot)?
            7. **Verify positioning**: Is the person's hand visible holding the document?
            
            IMPORTANT: 
            - You are comparing the LIVE FACE in this photo with the PHOTO ON THE ID CARD in the same photo
            - This is NOT a comparison with a separately uploaded document
            - The ID document must be physically held and visible next to the face
            - Check if both the face and ID document are clearly visible
            
            Provide:
            - isMatch: true if the live face matches the photo on the ID being held
            - confidence: 'high', 'medium', or 'low' (must be exact lowercase strings)
            - notes: Detailed explanation of your analysis
            - documentVisible: true if the ID document is clearly visible
            - handVisible: true if a human hand is visible holding the document
            - livenessConfident: true if you're confident this is a real person (not a photo/screen)
        `;

        const generationConfig: GenerationConfig = {
            responseMimeType: 'application/json',
            responseSchema: {
                type: "OBJECT",
                properties: {
                    isMatch: {type: "BOOLEAN"},
                    confidence: {type: "STRING"},
                    notes: {type: "STRING"},
                    documentVisible: {type: "BOOLEAN"},
                    handVisible: {type: "BOOLEAN"},
                    livenessConfident: {type: "BOOLEAN"}
                },
                required: ['isMatch', 'confidence', 'notes', 'documentVisible', 'handVisible', 'livenessConfident'],
            } as any,
        };

        console.log('📤 Sending request to Gemini API with retry logic...');
        const result = await retryWithBackoff(async () => {
            return flashModel.generateContent({
                contents: [{
                    role: 'user', parts: [
                        {text: "This is a liveness verification photo (person holding ID next to face):"},
                        livenessImagePart,
                        {text: prompt},
                    ]
                }],
                generationConfig
            });
        });

        console.log('✅ Gemini API responded successfully');
        const data = JSON.parse(result.response.text());
        logFaceVerification('liveness-check', data.isMatch, data.confidence, data.notes);

        // Record failed attempt if verification failed
        if (phone && (!data.isMatch || data.confidence === 'low')) {
            recordFailedAttempt(phone);
        }

        // Clear attempts on successful high-confidence match
        if (phone && data.isMatch && data.confidence === 'high') {
            clearAttempts(phone);
        }

        console.log('🔍 Liveness Verification Result:', {
            isMatch: data.isMatch,
            confidence: data.confidence,
            documentVisible: data.documentVisible,
            handVisible: data.handVisible,
            livenessConfident: data.livenessConfident,
            notes: data.notes.substring(0, 100) + '...'
        });

        res.status(200).json(data);

    } catch (error) {
        logSystemError(error as Error, 'Error in verifyLivenessPhoto');
        console.error('❌ Error in verifyLivenessPhoto:', error);

        // Provide user-friendly error message for API overload
        if (error instanceof Error) {
            console.error('❌ Error details:', {
                message: error.message,
                name: error.name,
                stack: error.stack?.substring(0, 200)
            });

            if (error.message.includes('overloaded') || error.message.includes('503')) {
                return res.status(503).json({
                    error: 'Our AI service is currently experiencing high demand. Please try again in a few moments.',
                    retryable: true
                });
            }
        }

        res.status(500).json({error: 'Failed to verify liveness photo. Please try again.'});
    }
};