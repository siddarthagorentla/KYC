// services/geminiService.ts

// This file is the API client for the frontend. It is the only place
// where network requests to your backend server should be made.

// THE FIX: Change the path from './types' to '../types' to go up one directory.
import { DocumentData, RiskProfile, SelfieVerificationResult, XAIExplanation } from '../types';

// Define the base URL of your backend server.
// This makes it easy to change if your port is different or for production.
const API_BASE_URL = 'http://localhost:8000';

/**
 * A helper function to handle responses from our backend API.
 * It checks if the response was successful and throws an error with a clear message if not.
 * @param response The Fetch API Response object.
 * @returns The JSON data from the response.
 */
async function handleApiResponse(response: Response) {
  if (!response.ok) {
    // Try to get a specific error message from the backend's JSON response
    const errorData = await response.json().catch(() => ({})); // Use empty object if JSON parsing fails
    const errorMessage = errorData.error || `Server responded with status: ${response.status}`;

      // Create error with additional metadata
      const error: any = new Error(errorMessage);
      error.retryable = errorData.retryable || false;
      error.status = response.status;
      throw error;
  }
  return response.json();
}

/**
 * Sends a document file to the backend for extraction and verification.
 * @param file The image file of the document.
 * @param documentType The type of document ('ID' or 'Address Proof').
 * @returns A promise that resolves to the extracted DocumentData.
 */
export const extractAndVerifyDocument = async (
  file: File,
  documentType: 'ID' | 'Address Proof'
): Promise<DocumentData> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('documentType', documentType);

  try {
    // Use the absolute URL to your backend
      const response = await fetch(`${API_BASE_URL}/api/gemini/extract-document`, {
      method: 'POST',
      body: formData,
    });
    return handleApiResponse(response);
  } catch (error: any) {
    console.error("Error processing document via backend:", error);

      // If it's a retryable error (503 API overload), throw with that info
      if (error.retryable) {
          const retryableError: any = new Error(error.message);
          retryableError.retryable = true;
          throw retryableError;
      }

      // Provide a user-friendly error message
    throw new Error("Failed to analyze the document. Please ensure it's a clear image and try again.");
  }
};

/**
 * Sends the ID document and the selfie file to the backend for face verification.
 * @param idFile The file for the ID document.
 * @param selfieFile The file for the captured selfie.
 * @param phone The user's verified phone number for attempt tracking (optional but recommended).
 * @returns A promise that resolves to the SelfieVerificationResult.
 */
export const verifySelfie = async (idFile: File, selfieFile: File, phone?: string): Promise<SelfieVerificationResult> => {
    const formData = new FormData();
    formData.append('idFile', idFile);
    formData.append('selfieFile', selfieFile);
    if (phone) {
        formData.append('phone', phone);
    }

    try {
        // Use the absolute URL to your backend
        const response = await fetch(`${API_BASE_URL}/api/gemini/verify-selfie`, {
            method: 'POST',
            body: formData,
        });
        return handleApiResponse(response);
    } catch (error) {
        console.error("Error verifying selfie via backend:", error);
        throw new Error("Failed to perform selfie verification. Please try again.");
    }
};

/**
 * Sends all collected KYC data to the backend for a final risk assessment.
 * @param idData Data extracted from the ID.
 * @param addressData Data extracted from the address proof.
 * @param selfieResult The result of the selfie verification.
 * @param idImage Base64 encoded ID document image.
 * @param addressImage Base64 encoded address proof image.
 * @param selfieImage Base64 encoded selfie image.
 * @param auditLog The complete audit trail.
 * @param email Customer email for notifications.
 * @param phone Customer phone for SMS notifications.
 * @returns A promise that resolves to the final RiskProfile with applicationId and XAI data.
 */
export const assessRisk = async (
    idData: DocumentData,
    addressData: DocumentData,
    selfieResult: SelfieVerificationResult,
    idImage?: string,
    addressImage?: string,
    selfieImage?: string,
    auditLog?: string[],
    email?: string,
    phone?: string
): Promise<RiskProfile & { applicationId?: string; xaiExplanation?: XAIExplanation }> => {
    try {
        // Use the absolute URL to your backend
        const response = await fetch(`${API_BASE_URL}/api/gemini/assess-risk`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                idData,
                addressData,
                selfieResult,
                idImage,
                addressImage,
                selfieImage,
                auditLog,
                email,
                phone
            }),
        });
        return handleApiResponse(response);
    } catch (error) {
        console.error("Error assessing risk via backend:", error);
        throw new Error("Failed to perform the final risk assessment. Please try again later.");
    }
};


/**
 * Sends a chat message and its history to the backend for a response.
 * This is the single function the Chatbot component will use.
 * @param message The new message from the user.
 * @param history The existing conversation history.
 * @returns A promise that resolves to the AI's response object.
 */
export const sendChatMessage = async (message: string, history: any[]) => {
    try {
        // Use the absolute URL to your backend
        const response = await fetch(`${API_BASE_URL}/api/gemini/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, history }),
        });
        return handleApiResponse(response); // Backend returns a { response: "..." } object
    } catch (error) {
        console.error("Error with chat service:", error);
        // Return an error object in the same shape as a successful response
        return { response: "Sorry, I'm unable to connect to the chat service right now." };
    }
}