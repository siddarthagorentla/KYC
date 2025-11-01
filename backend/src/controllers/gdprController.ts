// backend/src/controllers/gdprController.ts

import {Request, Response} from 'express';
import {gdprService} from '../services/gdprService.js';

/**
 * GDPR Compliance Controller
 * Handles GDPR-related requests
 */

/**
 * Export user data (GDPR Right to Access)
 * GET /api/gdpr/export/:applicationId
 */
export const exportData = async (req: Request, res: Response) => {
    try {
        const {applicationId} = req.params;

        console.log(`📦 Data export request for application: ${applicationId}`);

        const exportedData = await gdprService.exportUserData(applicationId);

        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="kyc-data-${applicationId}.json"`);

        res.status(200).json({
            success: true,
            data: exportedData,
            message: 'Data exported successfully',
        });
    } catch (error: any) {
        console.error('❌ Error exporting data:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to export data',
            message: error.message,
        });
    }
};

/**
 * Delete user data (GDPR Right to Erasure)
 * DELETE /api/gdpr/delete/:applicationId
 */
export const deleteData = async (req: Request, res: Response) => {
    try {
        const {applicationId} = req.params;
        const {reason} = req.body;

        console.log(`🗑️  Data deletion request for application: ${applicationId}`);

        const result = await gdprService.deleteUserData(applicationId, reason || 'User request');

        res.status(200).json({
            success: true,
            data: result,
            message: 'Data deleted successfully',
        });
    } catch (error: any) {
        console.error('❌ Error deleting data:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete data',
            message: error.message,
        });
    }
};

/**
 * Get consent status
 * GET /api/gdpr/consent/:applicationId
 */
export const getConsent = async (req: Request, res: Response) => {
    try {
        const {applicationId} = req.params;

        const consentStatus = await gdprService.getConsentStatus(applicationId);

        res.status(200).json({
            success: true,
            data: consentStatus,
        });
    } catch (error: any) {
        console.error('❌ Error fetching consent:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch consent status',
            message: error.message,
        });
    }
};

/**
 * Update consent preferences
 * PUT /api/gdpr/consent/:applicationId
 */
export const updateConsent = async (req: Request, res: Response) => {
    try {
        const {applicationId} = req.params;
        const {dataProcessing, notifications} = req.body;

        await gdprService.updateConsent(applicationId, {
            dataProcessing,
            notifications,
        });

        res.status(200).json({
            success: true,
            message: 'Consent preferences updated successfully',
        });
    } catch (error: any) {
        console.error('❌ Error updating consent:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update consent',
            message: error.message,
        });
    }
};

/**
 * Generate GDPR compliance report (Admin only)
 * GET /api/gdpr/compliance-report
 */
export const getComplianceReport = async (req: Request, res: Response) => {
    try {
        const report = await gdprService.generateComplianceReport();

        res.status(200).json({
            success: true,
            data: report,
        });
    } catch (error: any) {
        console.error('❌ Error generating compliance report:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to generate compliance report',
            message: error.message,
        });
    }
};

/**
 * Run auto-deletion of expired data (Admin/Cron only)
 * POST /api/gdpr/auto-delete
 */
export const runAutoDelete = async (req: Request, res: Response) => {
    try {
        const result = await gdprService.runAutoDeleteExpiredData();

        res.status(200).json({
            success: true,
            data: result,
            message: `Auto-deletion completed. Deleted: ${result.deleted}, Errors: ${result.errors}`,
        });
    } catch (error: any) {
        console.error('❌ Error running auto-deletion:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to run auto-deletion',
            message: error.message,
        });
    }
};
