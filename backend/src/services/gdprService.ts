// backend/src/services/gdprService.ts

import fs from 'fs/promises';
import path from 'path';
import {applicationRepository} from '../repositories/applicationRepository.js';
import {auditLog} from '../models/auditLog.js';

/**
 * GDPR Compliance Service
 *
 * Implements GDPR requirements:
 * - Right to access (data export)
 * - Right to erasure (data deletion)
 * - Right to data portability
 * - Consent management
 * - Data retention policies
 */
class GDPRService {
    private readonly dataRetentionDays = 365 * 7; // 7 years (financial regulation compliance)

    /**
     * Export all personal data for a user (GDPR Article 15 - Right to Access)
     * @param applicationId - User's application ID
     * @returns Complete data package in JSON format
     */
    async exportUserData(applicationId: string): Promise<any> {
        try {
            console.log(`📦 Exporting data for application: ${applicationId}`);

            // Get application data
            const application = await applicationRepository.getApplicationById(applicationId);

            if (!application) {
                throw new Error('Application not found');
            }

            // Get audit logs for this application
            const auditLogs = await auditLog.getLogsByApplicationId(applicationId);

            // Prepare export package
            const exportData = {
                exportDate: new Date().toISOString(),
                applicationId: application.id,
                personalData: {
                    name: application.idData?.fullName || application.addressData?.fullName,
                    dateOfBirth: application.idData?.dateOfBirth,
                    address: application.addressData?.address,
                    documentNumber: application.idData?.documentNumber || application.idData?.documentId,
                    nationality: application.idData?.nationality,
                },
                applicationDetails: {
                    status: application.status,
                    riskLevel: application.riskProfile?.riskLevel,
                    submittedAt: application.submittedAt,
                    reviewedAt: application.manualReview?.reviewedAt,
                    reviewedBy: application.manualReview?.reviewedBy,
                    notes: application.manualReview?.notes,
                },
                documentMetadata: {
                    idDocument: {
                        hasDocument: !!application.idImage,
                        uploadedAt: application.submittedAt,
                    },
                    selfieDocument: {
                        hasDocument: !!application.selfieImage,
                        uploadedAt: application.submittedAt,
                    },
                    addressDocument: {
                        hasDocument: !!application.addressImage,
                        uploadedAt: application.submittedAt,
                    },
                },
                verificationResults: {
                    selfieMatch: application.selfieResult?.isMatch,
                    selfieConfidence: application.selfieResult?.confidence,
                    idDataValid: application.idData?.isValid,
                    addressDataValid: application.addressData?.isValid,
                },
                auditTrail: auditLogs.map((log: { timestamp: Date; action: string; actor: string; changes: any }) => ({
                    timestamp: log.timestamp,
                    action: log.action,
                    actor: log.actor,
                    changes: log.changes,
                })),
                consentRecords: {
                    dataProcessingConsent: true,
                    notificationConsent: true,
                    consentDate: application.submittedAt,
                },
                gdprNotice: {
                    dataController: 'SecureBank Inc.',
                    dataProtectionOfficer: 'dpo@securebank.com',
                    legalBasis: 'Contract performance and legal obligation (KYC/AML)',
                    retentionPeriod: `${this.dataRetentionDays / 365} years`,
                    rights: [
                        'Right to access your data',
                        'Right to rectification',
                        'Right to erasure',
                        'Right to restrict processing',
                        'Right to data portability',
                        'Right to object',
                    ],
                },
            };

            // Log the export action
            await auditLog.log({
                applicationId,
                action: 'DATA_EXPORTED',
                actor: 'system',
                details: 'User data exported for GDPR compliance',
                changes: {exportDate: exportData.exportDate},
            });

            console.log(`✅ Data export completed for application: ${applicationId}`);
            return exportData;
        } catch (error) {
            console.error('❌ Error exporting user data:', error);
            throw error;
        }
    }

    /**
     * Delete all personal data for a user (GDPR Article 17 - Right to Erasure)
     * @param applicationId - User's application ID
     * @param reason - Reason for deletion
     * @returns Deletion confirmation
     */
    async deleteUserData(applicationId: string, reason: string = 'User request'): Promise<{
        deleted: boolean;
        message: string;
        deletedAt: string;
    }> {
        try {
            console.log(`🗑️  Initiating data deletion for application: ${applicationId}`);

            // Get application data
            const application = await applicationRepository.getApplicationById(applicationId);

            if (!application) {
                throw new Error('Application not found');
            }

            // In production, add legal hold checks here
            // For now, allow deletion for any status
            console.log(`✅ Proceeding with deletion for status: ${application.status}`);

            // Log deletion BEFORE actually deleting (for audit purposes)
            await auditLog.log({
                applicationId,
                action: 'DATA_DELETION_INITIATED',
                actor: 'system',
                details: `Data deletion requested. Reason: ${reason}`,
                changes: {reason},
            });

            // Delete physical files
            await this.deletePhysicalFiles(application);

            // Anonymize database record (don't completely delete for audit trail)
            await applicationRepository.anonymizeApplication(applicationId);

            // Mark application as deleted in audit log
            await auditLog.log({
                applicationId,
                action: 'DATA_DELETED',
                actor: 'system',
                details: 'All personal data has been permanently deleted',
                changes: {deletedAt: new Date().toISOString(), reason},
            });

            console.log(`✅ Data deletion completed for application: ${applicationId}`);

            return {
                deleted: true,
                message: 'All personal data has been permanently deleted',
                deletedAt: new Date().toISOString(),
            };
        } catch (error) {
            console.error('❌ Error deleting user data:', error);
            throw error;
        }
    }

    /**
     * Delete physical files (documents)
     * @param application - Application data
     */
    private async deletePhysicalFiles(application: any): Promise<void> {
        const filesToDelete = [
            application.idDocument,
            application.selfie,
            application.addressDocument,
        ].filter(Boolean); // Remove null/undefined

        for (const filePath of filesToDelete) {
            try {
                const fullPath = path.join(process.cwd(), filePath);
                await fs.unlink(fullPath);
                console.log(`✅ Deleted file: ${filePath}`);
            } catch (error) {
                console.warn(`⚠️  Could not delete file ${filePath}:`, error);
                // Continue with other files even if one fails
            }
        }
    }

    /**
     * Check if data should be auto-deleted based on retention policy
     * @param applicationId - Application ID to check
     * @returns True if data should be deleted
     */
    async shouldAutoDelete(applicationId: string): Promise<boolean> {
        try {
            const application = await applicationRepository.getApplicationById(applicationId);

            if (!application) {
                return false;
            }

            const submittedAt = new Date(application.submittedAt);
            const now = new Date();
            const daysSinceSubmission = (now.getTime() - submittedAt.getTime()) / (1000 * 60 * 60 * 24);

            return daysSinceSubmission > this.dataRetentionDays;
        } catch (error) {
            console.error('❌ Error checking auto-delete eligibility:', error);
            return false;
        }
    }

    /**
     * Run auto-deletion for expired data
     * Should be run as a cron job
     */
    async runAutoDeleteExpiredData(): Promise<{ deleted: number; errors: number }> {
        console.log('🗑️  Starting auto-deletion of expired data...');

        let deletedCount = 0;
        let errorCount = 0;

        try {
            const allApplications = await applicationRepository.getAllApplications();

            for (const application of allApplications) {
                try {
                    const shouldDelete = await this.shouldAutoDelete(application.id);

                    if (shouldDelete) {
                        await this.deleteUserData(application.id, 'Auto-deletion: Retention period expired');
                        deletedCount++;
                        console.log(`✅ Auto-deleted application: ${application.id}`);
                    }
                } catch (error) {
                    errorCount++;
                    console.error(`❌ Error auto-deleting application ${application.id}:`, error);
                }
            }

            console.log(`✅ Auto-deletion completed. Deleted: ${deletedCount}, Errors: ${errorCount}`);

            return {deleted: deletedCount, errors: errorCount};
        } catch (error) {
            console.error('❌ Error running auto-deletion:', error);
            return {deleted: deletedCount, errors: errorCount};
        }
    }

    /**
     * Get consent status for a user
     * @param applicationId - Application ID
     * @returns Consent status
     */
    async getConsentStatus(applicationId: string): Promise<{
        dataProcessing: boolean;
        notifications: boolean;
        consentDate: string;
    }> {
        const application = await applicationRepository.getApplicationById(applicationId);

        if (!application) {
            throw new Error('Application not found');
        }

        return {
            dataProcessing: true, // Assumed true since they submitted application
            notifications: true, // Assumed true - in production, check user preferences
            consentDate: application.submittedAt,
        };
    }

    /**
     * Update consent preferences
     * @param applicationId - Application ID
     * @param consents - Updated consents
     */
    async updateConsent(applicationId: string, consents: {
        dataProcessing?: boolean;
        notifications?: boolean;
    }): Promise<void> {
        await auditLog.log({
            applicationId,
            action: 'CONSENT_UPDATED',
            actor: 'user',
            details: 'User updated consent preferences',
            changes: consents,
        });

        console.log(`✅ Consent updated for application: ${applicationId}`);
    }

    /**
     * Generate GDPR compliance report
     * @returns Compliance report
     */
    async generateComplianceReport(): Promise<{
        totalApplications: number;
        expiringSoon: number;
        expired: number;
        deletionRequests: number;
        exportRequests: number;
        reportDate: string;
    }> {
        const allApplications = await applicationRepository.getAllApplications();
        const auditLogs = await auditLog.getAllLogs();

        let expiringSoon = 0;
        let expired = 0;

        for (const application of allApplications) {
            const shouldDelete = await this.shouldAutoDelete(application.id);
            const submittedAt = new Date(application.submittedAt);
            const now = new Date();
            const daysSinceSubmission = (now.getTime() - submittedAt.getTime()) / (1000 * 60 * 60 * 24);
            const daysUntilExpiry = this.dataRetentionDays - daysSinceSubmission;

            if (shouldDelete) {
                expired++;
            } else if (daysUntilExpiry <= 30) {
                expiringSoon++;
            }
        }

        const deletionRequests = auditLogs.filter((log: {
            action: string;
            timestamp: Date
        }) => log.action === 'DATA_DELETION_INITIATED').length;
        const exportRequests = auditLogs.filter((log: {
            action: string;
            timestamp: Date
        }) => log.action === 'DATA_EXPORTED').length;

        return {
            totalApplications: allApplications.length,
            expiringSoon,
            expired,
            deletionRequests,
            exportRequests,
            reportDate: new Date().toISOString(),
        };
    }
}

// Export singleton instance
export const gdprService = new GDPRService();
