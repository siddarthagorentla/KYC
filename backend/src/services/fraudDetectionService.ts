// backend/src/services/fraudDetectionService.ts

import {applicationRepository} from '../repositories/applicationRepository.js';
import crypto from 'crypto';

/**
 * Advanced Fraud Detection Service
 *
 * Detects:
 * - Document forgery indicators
 * - Duplicate document submissions
 * - Suspicious behavioral patterns
 * - Liveness detection failures
 * - Cross-reference anomalies
 */

interface FraudAnalysis {
    isFraudulent: boolean;
    riskScore: number; // 0-100, higher = more suspicious
    fraudIndicators: FraudIndicator[];
    recommendations: string[];
    requiresManualReview: boolean;
}

interface FraudIndicator {
    type: 'document_forgery' | 'duplicate_submission' | 'liveness_failure' | 'data_mismatch' | 'behavioral_anomaly';
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    confidence: number;
    evidence: any;
}

interface DocumentFingerprint {
    hash: string;
    metadata: any;
}

class FraudDetectionService {

    // Fraud thresholds
    private readonly FRAUD_THRESHOLD = 70; // Score above this = likely fraud
    private readonly MANUAL_REVIEW_THRESHOLD = 50; // Score above this = needs review

    /**
     * Comprehensive fraud analysis
     */
    async analyzeFraud(applicationData: any): Promise<FraudAnalysis> {
        try {
            const fraudIndicators: FraudIndicator[] = [];

            // 1. Check for duplicate documents
            const duplicateCheck = await this.checkDuplicateDocuments(applicationData);
            if (duplicateCheck) {
                fraudIndicators.push(duplicateCheck);
            }

            // 2. Analyze document authenticity
            const documentAnalysis = await this.analyzeDocumentAuthenticity(applicationData);
            fraudIndicators.push(...documentAnalysis);

            // 3. Check selfie liveness
            const livenessCheck = await this.checkSelfieLiveness(applicationData);
            if (livenessCheck) {
                fraudIndicators.push(livenessCheck);
            }

            // 4. Detect data inconsistencies
            const dataConsistency = await this.checkDataConsistency(applicationData);
            fraudIndicators.push(...dataConsistency);

            // 5. Behavioral pattern analysis
            const behavioralAnalysis = await this.analyzeBehavioralPatterns(applicationData);
            if (behavioralAnalysis) {
                fraudIndicators.push(behavioralAnalysis);
            }

            // 6. Cross-reference with known fraud patterns
            const crossReference = await this.crossReferenceWithFraudDatabase(applicationData);
            fraudIndicators.push(...crossReference);

            // Calculate risk score
            const riskScore = this.calculateRiskScore(fraudIndicators);

            // Determine if fraudulent
            const isFraudulent = riskScore >= this.FRAUD_THRESHOLD;
            const requiresManualReview = riskScore >= this.MANUAL_REVIEW_THRESHOLD;

            // Generate recommendations
            const recommendations = this.generateRecommendations(fraudIndicators, riskScore);

            return {
                isFraudulent,
                riskScore,
                fraudIndicators,
                recommendations,
                requiresManualReview
            };

        } catch (error) {
            console.error('Error analyzing fraud:', error);
            // Return safe default
            return {
                isFraudulent: false,
                riskScore: 0,
                fraudIndicators: [],
                recommendations: ['Unable to complete fraud analysis'],
                requiresManualReview: true
            };
        }
    }

    /**
     * Check for duplicate document submissions
     */
    private async checkDuplicateDocuments(applicationData: any): Promise<FraudIndicator | null> {
        try {
            const applications = await applicationRepository.getAllApplications();

            // Generate document fingerprints
            const currentFingerprints = this.generateDocumentFingerprints(applicationData);

            // Check against existing applications
            for (const app of applications) {
                if (app.id === applicationData.id) continue; // Skip self

                const existingFingerprints = this.generateDocumentFingerprints(app);

                // Check ID document
                if (currentFingerprints.idHash === existingFingerprints.idHash && currentFingerprints.idHash) {
                    return {
                        type: 'duplicate_submission',
                        severity: 'critical',
                        description: `ID document matches existing application ${app.id.substring(0, 8)}`,
                        confidence: 0.95,
                        evidence: {
                            matchingApplicationId: app.id,
                            documentType: 'ID Document',
                            previousSubmission: app.submittedAt
                        }
                    };
                }

                // Check selfie
                if (currentFingerprints.selfieHash === existingFingerprints.selfieHash && currentFingerprints.selfieHash) {
                    return {
                        type: 'duplicate_submission',
                        severity: 'high',
                        description: `Selfie matches existing application ${app.id.substring(0, 8)}`,
                        confidence: 0.90,
                        evidence: {
                            matchingApplicationId: app.id,
                            documentType: 'Selfie',
                            previousSubmission: app.submittedAt
                        }
                    };
                }
            }

            return null;
        } catch (error) {
            console.error('Error checking duplicates:', error);
            return null;
        }
    }

    /**
     * Generate document fingerprints (hashes)
     */
    private generateDocumentFingerprints(applicationData: any): any {
        return {
            idHash: applicationData.idImage ? this.hashImage(applicationData.idImage) : null,
            selfieHash: applicationData.selfieImage ? this.hashImage(applicationData.selfieImage) : null,
            addressHash: applicationData.addressImage ? this.hashImage(applicationData.addressImage) : null
        };
    }

    /**
     * Hash image data
     */
    private hashImage(imageData: string): string {
        return crypto.createHash('sha256').update(imageData).digest('hex');
    }

    /**
     * Analyze document authenticity
     */
    private async analyzeDocumentAuthenticity(applicationData: any): Promise<FraudIndicator[]> {
        const indicators: FraudIndicator[] = [];

        // Check ID document quality
        if (applicationData.idData) {
            const idData = applicationData.idData;

            // Check for low confidence extraction
            if (idData.confidence && idData.confidence < 0.6) {
                indicators.push({
                    type: 'document_forgery',
                    severity: 'medium',
                    description: 'Low confidence in document data extraction',
                    confidence: 1 - idData.confidence,
                    evidence: {
                        extractionConfidence: idData.confidence,
                        reason: 'Document may be blurry, altered, or poor quality'
                    }
                });
            }

            // Check for validation failures
            if (!idData.isValid) {
                indicators.push({
                    type: 'document_forgery',
                    severity: 'high',
                    description: 'Document failed validation checks',
                    confidence: 0.85,
                    evidence: {
                        validationNotes: idData.validationNotes,
                        reason: 'Document structure or content appears invalid'
                    }
                });
            }

            // Check for suspicious patterns in document type
            if (idData.documentType && !['passport', 'driver license', 'national id'].some(type =>
                idData.documentType.toLowerCase().includes(type.toLowerCase()))) {
                indicators.push({
                    type: 'document_forgery',
                    severity: 'low',
                    description: 'Unusual document type detected',
                    confidence: 0.40,
                    evidence: {
                        documentType: idData.documentType,
                        reason: 'Document type is non-standard'
                    }
                });
            }
        }

        // Check address document quality
        if (applicationData.addressData && !applicationData.addressData.isValid) {
            indicators.push({
                type: 'document_forgery',
                severity: 'medium',
                description: 'Address proof failed validation',
                confidence: 0.75,
                evidence: {
                    validationNotes: applicationData.addressData.validationNotes
                }
            });
        }

        return indicators;
    }

    /**
     * Check selfie liveness
     */
    private async checkSelfieLiveness(applicationData: any): Promise<FraudIndicator | null> {
        if (!applicationData.selfieResult) {
            return null;
        }

        const selfieResult = applicationData.selfieResult;

        // Low confidence match
        if (selfieResult.confidence < 0.7) {
            return {
                type: 'liveness_failure',
                severity: 'high',
                description: 'Low confidence in selfie verification',
                confidence: 1 - selfieResult.confidence,
                evidence: {
                    matchConfidence: selfieResult.confidence,
                    reason: 'Possible photo-of-photo or poor lighting'
                }
            };
        }

        // Face mismatch
        if (!selfieResult.isMatch) {
            return {
                type: 'liveness_failure',
                severity: 'critical',
                description: 'Selfie does not match ID document photo',
                confidence: 0.95,
                evidence: {
                    matchConfidence: selfieResult.confidence,
                    details: selfieResult.details
                }
            };
        }

        return null;
    }

    /**
     * Check data consistency across documents
     */
    private async checkDataConsistency(applicationData: any): Promise<FraudIndicator[]> {
        const indicators: FraudIndicator[] = [];

        const idData = applicationData.idData;
        const addressData = applicationData.addressData;

        if (!idData || !addressData) {
            return indicators;
        }

        // Name mismatch
        if (idData.fullName && addressData.fullName) {
            const similarity = this.calculateStringSimilarity(
                idData.fullName.toLowerCase(),
                addressData.fullName.toLowerCase()
            );

            if (similarity < 0.7) {
                indicators.push({
                    type: 'data_mismatch',
                    severity: 'high',
                    description: 'Name mismatch between ID and address proof',
                    confidence: 1 - similarity,
                    evidence: {
                        idName: idData.fullName,
                        addressName: addressData.fullName,
                        similarity: similarity
                    }
                });
            }
        }

        // Date of birth format issues
        if (idData.dateOfBirth) {
            const age = this.calculateAge(idData.dateOfBirth);

            // Underage
            if (age < 18) {
                indicators.push({
                    type: 'data_mismatch',
                    severity: 'critical',
                    description: 'Applicant appears to be underage',
                    confidence: 0.99,
                    evidence: {
                        dateOfBirth: idData.dateOfBirth,
                        calculatedAge: age
                    }
                });
            }

            // Suspiciously old
            if (age > 120) {
                indicators.push({
                    type: 'data_mismatch',
                    severity: 'high',
                    description: 'Invalid date of birth (age > 120)',
                    confidence: 0.95,
                    evidence: {
                        dateOfBirth: idData.dateOfBirth,
                        calculatedAge: age
                    }
                });
            }
        }

        // Expiry date check
        if (idData.expiryDate) {
            const isExpired = new Date(idData.expiryDate) < new Date();

            if (isExpired) {
                indicators.push({
                    type: 'data_mismatch',
                    severity: 'high',
                    description: 'ID document is expired',
                    confidence: 0.99,
                    evidence: {
                        expiryDate: idData.expiryDate,
                        currentDate: new Date().toISOString()
                    }
                });
            }
        }

        return indicators;
    }

    /**
     * Calculate string similarity (Levenshtein distance)
     */
    private calculateStringSimilarity(str1: string, str2: string): number {
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;

        if (longer.length === 0) {
            return 1.0;
        }

        const editDistance = this.levenshteinDistance(longer, shorter);
        return (longer.length - editDistance) / longer.length;
    }

    /**
     * Levenshtein distance algorithm
     */
    private levenshteinDistance(str1: string, str2: string): number {
        const matrix: number[][] = [];

        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }

        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }

        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }

        return matrix[str2.length][str1.length];
    }

    /**
     * Calculate age from date of birth
     */
    private calculateAge(dateOfBirth: string): number {
        const dob = new Date(dateOfBirth);
        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const monthDiff = today.getMonth() - dob.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
            age--;
        }

        return age;
    }

    /**
     * Analyze behavioral patterns
     */
    private async analyzeBehavioralPatterns(applicationData: any): Promise<FraudIndicator | null> {
        try {
            // Check submission time patterns
            const submissionHour = new Date(applicationData.submittedAt).getHours();

            // Suspicious submission time (2am-5am) - often associated with fraud
            if (submissionHour >= 2 && submissionHour <= 5) {
                return {
                    type: 'behavioral_anomaly',
                    severity: 'low',
                    description: 'Unusual submission time',
                    confidence: 0.30,
                    evidence: {
                        submissionHour,
                        reason: 'Late night submissions have higher fraud correlation'
                    }
                };
            }

            return null;
        } catch (error) {
            return null;
        }
    }

    /**
     * Cross-reference with known fraud patterns
     */
    private async crossReferenceWithFraudDatabase(applicationData: any): Promise<FraudIndicator[]> {
        const indicators: FraudIndicator[] = [];

        try {
            const applications = await applicationRepository.getAllApplications();
            const rejectedFraudApps = applications.filter(app =>
                app.status === 'rejected' &&
                app.riskProfile?.riskLevel === 'high'
            );

            // Check for similar patterns to rejected fraud applications
            for (const fraudApp of rejectedFraudApps) {
                // Check for same email
                if (applicationData.contactInfo?.email === fraudApp.contactInfo?.email) {
                    indicators.push({
                        type: 'duplicate_submission',
                        severity: 'critical',
                        description: 'Email matches previously rejected fraudulent application',
                        confidence: 0.95,
                        evidence: {
                            matchingApplicationId: fraudApp.id,
                            previousRejectionDate: fraudApp.submittedAt
                        }
                    });
                }

                // Check for same phone
                if (applicationData.contactInfo?.phone &&
                    applicationData.contactInfo.phone === fraudApp.contactInfo?.phone) {
                    indicators.push({
                        type: 'duplicate_submission',
                        severity: 'high',
                        description: 'Phone matches previously rejected fraudulent application',
                        confidence: 0.90,
                        evidence: {
                            matchingApplicationId: fraudApp.id,
                            previousRejectionDate: fraudApp.submittedAt
                        }
                    });
                }
            }

            return indicators;
        } catch (error) {
            console.error('Error cross-referencing:', error);
            return indicators;
        }
    }

    /**
     * Calculate overall risk score
     */
    private calculateRiskScore(indicators: FraudIndicator[]): number {
        if (indicators.length === 0) {
            return 0;
        }

        let totalScore = 0;

        indicators.forEach(indicator => {
            let baseScore = 0;

            switch (indicator.severity) {
                case 'critical':
                    baseScore = 40;
                    break;
                case 'high':
                    baseScore = 25;
                    break;
                case 'medium':
                    baseScore = 15;
                    break;
                case 'low':
                    baseScore = 5;
                    break;
            }

            // Weight by confidence
            totalScore += baseScore * indicator.confidence;
        });

        return Math.min(100, Math.round(totalScore));
    }

    /**
     * Generate recommendations
     */
    private generateRecommendations(indicators: FraudIndicator[], riskScore: number): string[] {
        const recommendations: string[] = [];

        if (riskScore >= this.FRAUD_THRESHOLD) {
            recommendations.push('🚨 HIGH FRAUD RISK: Reject application and flag for investigation');
            recommendations.push('📞 Contact applicant for verification if needed');
            recommendations.push('🔒 Add to fraud watchlist');
        } else if (riskScore >= this.MANUAL_REVIEW_THRESHOLD) {
            recommendations.push('⚠️ MEDIUM RISK: Require manual review by compliance team');
            recommendations.push('📋 Request additional documentation');
            recommendations.push('✅ Verify information through secondary channels');
        } else {
            recommendations.push('✅ LOW RISK: Proceed with standard verification');
        }

        // Specific recommendations based on indicator types
        const hasDuplicate = indicators.some(i => i.type === 'duplicate_submission');
        if (hasDuplicate) {
            recommendations.push('🔍 Investigate duplicate submission - possible identity theft');
        }

        const hasLivenessFail = indicators.some(i => i.type === 'liveness_failure');
        if (hasLivenessFail) {
            recommendations.push('📸 Request new selfie with specific instructions');
        }

        const hasDocumentIssue = indicators.some(i => i.type === 'document_forgery');
        if (hasDocumentIssue) {
            recommendations.push('📄 Request clearer document images or alternative documents');
        }

        const hasDataMismatch = indicators.some(i => i.type === 'data_mismatch');
        if (hasDataMismatch) {
            recommendations.push('📝 Verify data consistency with applicant');
        }

        return recommendations;
    }
}

// Export singleton instance
export const fraudDetectionService = new FraudDetectionService();
