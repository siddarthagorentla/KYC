// backend/src/controllers/geminiController.ts

import { Request, Response } from 'express';
import { GoogleGenerativeAI, Part, GenerationConfig } from '@google/generative-ai';
import {applications, Application} from '../models/applicationStore.js';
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

// Initialize repository
const appRepo = new ApplicationRepository();

// --- INITIALIZE GEMINI MODEL ---
const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  throw new Error("GEMINI_API_KEY environment variable not set");
}

const genAI = new GoogleGenerativeAI(API_KEY);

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
    maxRetries: number = 3,
    initialDelay: number = 1000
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
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded.' });
        }
        const documentType = req.body.documentType;
        if (!documentType || !['ID', 'Address Proof'].includes(documentType)) {
             return res.status(400).json({ error: 'Invalid documentType specified.' });
        }

        const imagePart = fileToGenerativePart(req.file);
        let promptText: string;
        let generationConfig: GenerationConfig;

        if (documentType === 'ID') {
            promptText = `
                Extract the following details from this ID card image: Full Name, Date of Birth (in YYYY-MM-DD format), and Document ID Number.
                IMPORTANT: The Date of Birth MUST be in YYYY-MM-DD format (e.g., 2003-05-15). If you can only see the year, use YYYY-01-01 format.
                Assess its validity based on visual cues. Is it blurry? Does it look like a real, unaltered ID?
            `;
            generationConfig = {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: "OBJECT",
                    properties: {
                      fullName: { type: "STRING" },
                      dateOfBirth: { type: "STRING" },
                      documentId: { type: "STRING" },
                      isValid: { type: "BOOLEAN" },
                      validationNotes: { type: "STRING" },
                    }, 
                    required: ['fullName', 'dateOfBirth', 'documentId', 'isValid', 'validationNotes'],
                } as any,
            };
        } else { // Address Proof
            promptText = `
                Extract the full name and full address from this address proof document.
                Assess its validity. Does it look like an official document (e.g., utility bill, bank statement)? Is the text clear?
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
        res.status(500).json({ error: 'Failed to process the document.' });
    }
};

export const verifySelfieWithAI = async (req: Request, res: Response) => {
    try {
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
        res.status(200).json(data);

    } catch (error) {
        logSystemError(error as Error, 'Error in verifySelfieWithAI');
        console.error('Error in verifySelfieWithAI:', error);
        res.status(500).json({ error: 'Failed to verify selfie.' });
    }
};

export const assessRiskWithAI = async (req: Request, res: Response) => {
    try {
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

        // Normalize date format - ensure YYYY-MM-DD
        if (idData.dateOfBirth) {
            const dob = idData.dateOfBirth;
            console.log('🔍 DEBUG - Original DOB from frontend:', dob);

            // Check if it's just a year (4 digits)
            if (/^\d{4}$/.test(dob)) {
                idData.dateOfBirth = `${dob}-01-01`;
                console.log('⚠️  Normalized year-only DOB to:', idData.dateOfBirth);
            }
            // Check if it's in different format and try to parse
            else if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
                // Try to parse other formats
                const parsedDate = new Date(dob);
                if (!isNaN(parsedDate.getTime())) {
                    const year = parsedDate.getFullYear();
                    const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
                    const day = String(parsedDate.getDate()).padStart(2, '0');
                    idData.dateOfBirth = `${year}-${month}-${day}`;
                    console.log('⚠️  Normalized DOB to:', idData.dateOfBirth);
                } else {
                    console.error('❌ Invalid date format:', dob);
                    return res.status(400).json({error: 'Invalid date of birth format. Expected YYYY-MM-DD.'});
                }
            }
        }

        const prompt = `
            Assess the KYC data below and provide a risk profile.
            
            ID Document Data: ${JSON.stringify(idData, null, 2)}
            Address Proof Data: ${JSON.stringify(addressData, null, 2)}
            Selfie Verification Data: ${JSON.stringify(selfieResult, null, 2)}

            Assessment Criteria:
            1.  **High Risk:** Face match is false. Names on documents do not match. Any document was flagged as invalid by the initial check.
            2.  **Medium Risk:** Face match confidence is 'Low' or 'Medium'. Minor name discrepancy (e.g., missing middle name).
            3.  **Low Risk:** Face match is true with 'High' confidence. All data is consistent and both documents were flagged as valid.

            Provide a risk level. The risk level must be one of the following exact strings: 'low', 'medium', or 'high'. Also provide a brief justification for your decision.
        `;
        
        const generationConfig: GenerationConfig = {
            responseMimeType: 'application/json',
            responseSchema: {
                type: "OBJECT",
                properties: {
                    riskLevel: { type: "STRING" },
                    justification: { type: "STRING" }
                },
                required: ['riskLevel', 'justification']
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
        // Determine status based on risk level (lowercase to match database constraint)
        let status: 'approved' | 'pending_review' | 'rejected';
        if (riskProfile.riskLevel === 'low' || riskProfile.riskLevel === 'Low') {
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
            await notificationService.notifyApplicationSubmitted(
                applicationId,
                customerName,
                customerEmail,
                customerPhone
            );
            console.log(`📧 Submission notification sent to ${customerEmail}`);

            // Send status-specific notification
            if (status === 'approved') {
                await notificationService.notifyApplicationApproved(
                    applicationId,
                    customerName,
                    customerEmail,
                    customerPhone,
                    riskProfile.riskLevel
                );
                console.log(`📧 Approval notification sent to ${customerEmail}`);
            } else if (status === 'pending_review') {
                await notificationService.notifyApplicationPendingReview(
                    applicationId,
                    customerName,
                    customerEmail,
                    customerPhone
                );
                console.log(`📧 Pending review notification sent to ${customerEmail}`);
            } else if (status === 'rejected') {
                await notificationService.notifyApplicationRejected(
                    applicationId,
                    customerName,
                    customerEmail,
                    customerPhone,
                    riskProfile.justification
                );
                console.log(`📧 Rejection notification sent to ${customerEmail}`);
            }
        } catch (notifError) {
            // Don't fail the request if notifications fail
            console.error('⚠️  Notification error (non-fatal):', notifError);
        }

        res.status(200).json({...riskProfile, applicationId});

    } catch (error) {
        logSystemError(error as Error, 'Error in assessRiskWithAI');
        console.error('Error in assessRiskWithAI:', error);
        res.status(500).json({ error: 'Failed to assess risk.' });
    }
};

// --- THIS IS THE NEWLY ADDED FUNCTION ---
/**
 * Handles a non-streaming chat conversation.
 */
export const handleChat = async (req: Request, res: Response) => {
    try {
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