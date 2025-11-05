// backend/src/controllers/biasController.ts

import {Request, Response} from 'express';
import {biasDetectionService} from '../services/biasDetectionService.js';

/**
 * Get bias analysis metrics
 */
export const getBiasAnalysis = async (req: Request, res: Response) => {
    try {
        const metrics = await biasDetectionService.analyzeBias();
        res.status(200).json(metrics);
    } catch (error) {
        console.error('Error getting bias analysis:', error);
        res.status(500).json({error: 'Failed to analyze bias'});
    }
};

/**
 * Export bias report
 */
export const exportBiasReport = async (req: Request, res: Response) => {
    try {
        const report = await biasDetectionService.exportBiasReport();

        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename=bias-report-${Date.now()}.json`);
        res.status(200).send(report);
    } catch (error) {
        console.error('Error exporting bias report:', error);
        res.status(500).json({error: 'Failed to export bias report'});
    }
};

/**
 * Get bias report for date range
 */
export const getBiasReportByDateRange = async (req: Request, res: Response) => {
    try {
        const {startDate, endDate} = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({error: 'Start date and end date are required'});
        }

        const start = new Date(startDate as string);
        const end = new Date(endDate as string);

        const metrics = await biasDetectionService.generateBiasReport(start, end);
        res.status(200).json(metrics);
    } catch (error) {
        console.error('Error getting bias report by date range:', error);
        res.status(500).json({error: 'Failed to generate bias report'});
    }
};
