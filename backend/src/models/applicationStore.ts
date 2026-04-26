// backend/src/models/applicationStore.ts

// XAI (Explainable AI) - Factor-by-factor risk breakdown
export interface XAIFactor {
    name: string;           // e.g. "Document Authenticity"
    score: number;          // 0-100, higher = safer
    maxScore: number;       // Always 100
    impact: 'positive' | 'negative' | 'neutral';
    weight: number;         // How much this factor contributes to final score (0-1)
    description: string;    // Human-readable explanation
    details: string[];      // Bullet-point evidence items
}

export interface XAIExplanation {
    factors: XAIFactor[];
    overallScore: number;           // Weighted composite (0-100)
    riskLevel: string;              // 'low', 'medium', 'high'
    summary: string;                // 1-2 sentence plain-english summary
    decisionBoundary: {
        approvalThreshold: number;  // Score above this = approved
        reviewThreshold: number;    // Score above this but below approval = review
    };
    modelVersion: string;           // Which Gemini model was used
    assessedAt: string;             // ISO timestamp
    confidenceLevel: string;        // 'high', 'medium', 'low' — how confident the AI is
}

export interface Application {
    id: string;
    status: 'approved' | 'pending_review' | 'rejected';
    submittedAt: string;

    // Extracted data
    idData: {
        fullName?: string;
        dateOfBirth?: string;
        documentId?: string; // Legacy field (kept for backward compatibility)
        documentNumber?: string; // New field (consistent naming)
        nationality?: string; // Extracted nationality/country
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

    // XAI - Explainable AI breakdown
    xaiExplanation?: XAIExplanation;

    // Document images (base64)
    idImage: string;
    addressImage: string;
    selfieImage: string;

    // Audit trail
    auditLog: string[];

    // Contact information
    contactInfo?: {
        email?: string;
        phone?: string;
    };

    // Fraud analysis
    fraudAnalysis?: {
        isFraudulent: boolean;
        riskScore: number;
        fraudIndicators: any[];
        recommendations: string[];
        requiresManualReview: boolean;
    };

    // Manual review data (if applicable)
    manualReview?: {
        reviewedAt: string;
        reviewedBy: string;
        decision: 'approved' | 'rejected';
        notes: string;
    };
}

// In-memory store for demo purposes
// In production, use a proper database
export const applications = new Map<string, Application>();

export const makeDecision = (
    applicationId: string,
    decision: 'approved' | 'rejected',
    notes?: string
): boolean => {
    const app = applications.get(applicationId);
    if (!app) {
        return false;
    }

    app.status = decision;
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    app.auditLog.push(`[${timestamp}] Decision: ${decision} - ${notes || 'No notes provided'}`);
    applications.set(applicationId, app);
    return true;
};
