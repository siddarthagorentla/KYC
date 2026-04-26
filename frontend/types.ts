export enum KYCStep {
    CONTACT_INFO = 0,
    OTP_VERIFICATION = 1,
    ID_UPLOAD = 2,
    SELFIE_UPLOAD = 3,
    ADDRESS_UPLOAD = 4,
    ADDITIONAL_DOCS = 5,
    REVIEW = 6,
    RESULT = 7,
}

export enum DocumentType {
    ID_DOCUMENT = 'ID Document',
    ADDRESS_PROOF = 'Address Proof',
    UTILITY_BILL_ELECTRICITY = 'Utility Bill - Electricity',
    UTILITY_BILL_WATER = 'Utility Bill - Water',
    UTILITY_BILL_GAS = 'Utility Bill - Gas',
    BANK_STATEMENT = 'Bank Statement',
    TAX_DOCUMENT_W2 = 'Tax Document - W2',
    TAX_DOCUMENT_1099 = 'Tax Document - 1099',
    EMPLOYMENT_LETTER = 'Employment Verification Letter',
    VISA_DOCUMENT = 'Visa/Immigration Document',
    BUSINESS_REGISTRATION = 'Business Registration Document',
    PAYSLIP = 'Payslip/Salary Slip',
}

export interface DocumentData {
  fullName?: string;
  dateOfBirth?: string;
  documentId?: string; // Legacy field (kept for backward compatibility)
    documentNumber?: string; // New field (consistent naming)
    nationality?: string; // Extracted nationality/country
  address?: string;
  isValid: boolean;
  validationNotes: string;
    documentType?: DocumentType;
    issueDate?: string;
    expiryDate?: string;
    issuer?: string;
}

export interface AdditionalDocument {
    id: string;
    type: DocumentType;
    file: File;
    fileName: string;
    uploadedAt: Date;
    extractedData?: DocumentData;
    status: 'uploading' | 'processing' | 'verified' | 'failed';
}

export interface SelfieVerificationResult {
    isMatch: boolean;
    confidence: string;
    notes: string;
}

export enum RiskLevel {
    LOW = 'Low',
    MEDIUM = 'Medium',
    HIGH = 'High'
}

// XAI (Explainable AI) Types
export interface XAIFactor {
    name: string;
    score: number;
    maxScore: number;
    impact: 'positive' | 'negative' | 'neutral';
    weight: number;
    description: string;
    details: string[];
}

export interface XAIExplanation {
    factors: XAIFactor[];
    overallScore: number;
    riskLevel: string;
    summary: string;
    decisionBoundary: {
        approvalThreshold: number;
        reviewThreshold: number;
    };
    modelVersion: string;
    assessedAt: string;
    confidenceLevel: string;
}

export interface RiskProfile {
    riskLevel: RiskLevel;
    justification: string;
    applicationId?: string;
    xaiExplanation?: XAIExplanation;
}

export interface KYCResult {
    status: 'approved' | 'pending_review' | 'rejected';
    profile: RiskProfile;
}