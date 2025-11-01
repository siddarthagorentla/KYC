// backend/src/controllers/geminiController.ts

import { Request, Response } from 'express';
import { GoogleGenerativeAI, Part, GenerationConfig } from '@google/generative-ai';
import {applications} from '../models/applicationStore.js';
import crypto from 'crypto';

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

        const result = await flashModel.generateContent({
            contents: [{ role: 'user', parts: [imagePart, { text: promptText }] }],
            generationConfig,
        });
        
        const data = JSON.parse(result.response.text());
        res.status(200).json(data);

    } catch (error) {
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
            4. Provide a confidence level for the match. The confidence must be one of the following exact strings: 'High', 'Medium', or 'Low'.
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

        const result = await flashModel.generateContent({
            contents: [{ role: 'user', parts: [
                { text: "This is the ID document:" },
                idImagePart,
                { text: "This is the live selfie:" },
                selfieImagePart,
                { text: prompt },
            ]}],
            generationConfig
        });

        const data = JSON.parse(result.response.text());
        res.status(200).json(data);

    } catch (error) {
        console.error('Error in verifySelfieWithAI:', error);
        res.status(500).json({ error: 'Failed to verify selfie.' });
    }
};

export const assessRiskWithAI = async (req: Request, res: Response) => {
    try {
        const {idData, addressData, selfieResult, idImage, addressImage, selfieImage, auditLog} = req.body;
        if (!idData || !addressData || !selfieResult) {
            return res.status(400).json({ error: 'Missing data for risk assessment.' });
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

            Provide a risk level. The risk level must be one of the following exact strings: 'Low', 'Medium', or 'High'. Also provide a brief justification for your decision.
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

        const result = await proModel.generateContent({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig
        });

        const riskProfile = JSON.parse(result.response.text());

        // Determine status based on risk level
        let status: 'Approved' | 'Pending Review' | 'Rejected';
        if (riskProfile.riskLevel === 'Low') {
            status = 'Approved';
        } else if (riskProfile.riskLevel === 'Medium') {
            status = 'Pending Review';
        } else {
            status = 'Rejected';
        }

        // Save the application to the store
        const applicationId = crypto.randomUUID();
        applications.set(applicationId, {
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
            auditLog: auditLog || []
        });

        res.status(200).json({...riskProfile, applicationId});

    } catch (error) {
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
        const result = await chat.sendMessage(message);

        const response = result.response;
        const text = response.text();
        
        // Send the AI's text response back to the frontend
        res.status(200).json({ response: text });

    } catch (error) {
        console.error('Error in handleChat:', error);
        res.status(500).json({ error: 'Failed to get chat response.' });
    }
};