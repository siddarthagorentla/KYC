export enum KYCStep {
    CONTACT_INFO = 0,
  ID_UPLOAD = 1,
  SELFIE_UPLOAD = 2,
  ADDRESS_UPLOAD = 3,
  REVIEW = 4,
  RESULT = 5,
}

export interface DocumentData {
  fullName?: string;
  dateOfBirth?: string;
  documentId?: string;
  address?: string;
  isValid: boolean;
  validationNotes: string;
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

export interface RiskProfile {
    riskLevel: RiskLevel;
    justification: string;
    applicationId?: string;
}

export interface KYCResult {
    status: 'approved' | 'pending_review' | 'rejected';
    profile: RiskProfile;
}