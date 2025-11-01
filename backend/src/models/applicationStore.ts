// backend/src/models/applicationStore.ts

export interface Application {
    id: string;
    status: 'Approved' | 'Pending Review' | 'Rejected';
    submittedAt: string;

    // Extracted data
    idData: {
        fullName?: string;
        dateOfBirth?: string;
        documentId?: string;
        isValid: boolean;
        validationNotes: string;
    };

    addressData: {
        fullName?: string;
        address?: string;
        isValid: boolean;
        validationNotes: string;
    };

    selfieResult: {
        isMatch: boolean;
        confidence: string;
        notes: string;
    };

    riskProfile: {
        riskLevel: string;
        justification: string;
    };

    // Document images (base64)
    idImage: string;
    addressImage: string;
    selfieImage: string;

    // Audit trail
    auditLog: string[];

    // Manual review data (if applicable)
    manualReview?: {
        reviewedAt: string;
        reviewedBy: string;
        decision: 'Approved' | 'Rejected';
        notes: string;
    };
}

// In-memory store for demo purposes
// In production, use a proper database
export const applications = new Map<string, Application>();
