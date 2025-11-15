import {Request, Response} from 'express';
import {pool} from '../config/database.js';
import {AuthRequest} from '../middleware/auth.js';

/**
 * Get dashboard analytics
 */
export const getDashboardAnalytics = async (req: AuthRequest, res: Response) => {
    try {
        const {dateRange = '30d'} = req.query;

        // Calculate date range
        let daysBack = 30;
        if (dateRange === '7d') daysBack = 7;
        else if (dateRange === '90d') daysBack = 90;

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - daysBack);

        // Get total applications in date range
        const totalResult = await pool.query(
            'SELECT COUNT(*) as count FROM kyc_applications WHERE submitted_at >= $1',
            [startDate]
        );
        let totalApplications = parseInt(totalResult.rows[0].count);

        // If no data in range, get all applications
        let actualStartDate = startDate;
        if (totalApplications === 0) {
            const allAppsResult = await pool.query('SELECT COUNT(*) as count FROM kyc_applications');
            totalApplications = parseInt(allAppsResult.rows[0].count);
            // Set start date to very old date to include all apps
            actualStartDate = new Date('2000-01-01');
        }

        // Get status counts
        const statusResult = await pool.query(`
            SELECT 
                status,
                COUNT(*) as count
            FROM kyc_applications
            WHERE submitted_at >= $1
            GROUP BY status
        `, [actualStartDate]);

        const approvedCount = statusResult.rows.find(r => r.status === 'approved')?.count || 0;
        const rejectedCount = statusResult.rows.find(r => r.status === 'rejected')?.count || 0;
        const pendingCount = statusResult.rows.find(r => r.status === 'pending_review')?.count || 0;

        // Calculate rates
        const approvalRate = totalApplications > 0 ? (approvedCount / totalApplications) * 100 : 0;
        const rejectionRate = totalApplications > 0 ? (rejectedCount / totalApplications) * 100 : 0;

        // Get average processing time (in hours)
        const processingTimeResult = await pool.query(`
            SELECT 
                AVG(EXTRACT(EPOCH FROM (reviewed_at - submitted_at)) / 3600) as avg_hours
            FROM kyc_applications
            WHERE reviewed_at IS NOT NULL AND submitted_at >= $1
        `, [actualStartDate]);
        const avgProcessingTime = parseFloat(processingTimeResult.rows[0].avg_hours || 0).toFixed(1);

        // Get applications by day (last 7 days from actual data)
        const dailyResult = await pool.query(`
            SELECT 
                DATE(submitted_at) as date,
                COUNT(*) as count
            FROM kyc_applications
            WHERE submitted_at >= $1
            GROUP BY DATE(submitted_at)
            ORDER BY date DESC
            LIMIT 7
        `, [actualStartDate]);

        const applicationsByDay = dailyResult.rows.reverse().map(row => ({
            date: row.date,
            count: parseInt(row.count)
        }));

        // Get applications by risk level
        const riskResult = await pool.query(`
            SELECT 
                risk_level as risk,
                COUNT(*) as count
            FROM kyc_applications
            WHERE submitted_at >= $1 AND risk_level IS NOT NULL
            GROUP BY risk_level
            ORDER BY risk_level
        `, [actualStartDate]);

        const applicationsByRisk = riskResult.rows.map(row => ({
            risk: row.risk.charAt(0).toUpperCase() + row.risk.slice(1),
            count: parseInt(row.count)
        }));

        // Get applications by status
        const applicationsByStatus = [
            {status: 'Approved', count: parseInt(approvedCount)},
            {status: 'Pending', count: parseInt(pendingCount)},
            {status: 'Rejected', count: parseInt(rejectedCount)}
        ];

        // Get top document types (from extracted data)
        const docTypeResult = await pool.query(`
            SELECT 
                CASE 
                    WHEN document_number LIKE 'P%' THEN 'Passport'
                    WHEN document_number LIKE 'DL%' THEN 'Driver License'
                    ELSE 'National ID'
                END as type,
                COUNT(*) as count
            FROM extracted_data
            WHERE EXISTS (
                SELECT 1 FROM kyc_applications ka 
                WHERE ka.id = extracted_data.application_id 
                AND ka.submitted_at >= $1
            )
            GROUP BY type
            ORDER BY count DESC
            LIMIT 3
        `, [actualStartDate]);

        const topDocumentTypes = docTypeResult.rows.map(row => ({
            type: row.type,
            count: parseInt(row.count)
        }));

        // Get processing time by risk level
        const processingByRiskResult = await pool.query(`
            SELECT 
                ka.risk_level as risk,
                AVG(EXTRACT(EPOCH FROM (ka.reviewed_at - ka.submitted_at)) / 3600) as avg_hours
            FROM kyc_applications ka
            WHERE ka.reviewed_at IS NOT NULL 
            AND ka.submitted_at >= $1 
            AND ka.risk_level IS NOT NULL
            GROUP BY ka.risk_level
            ORDER BY ka.risk_level
        `, [actualStartDate]);

        const processingTimeByRisk = processingByRiskResult.rows.map(row => ({
            risk: row.risk.charAt(0).toUpperCase() + row.risk.slice(1),
            time: parseFloat(row.avg_hours || 0).toFixed(1)
        }));

        res.status(200).json({
            totalApplications,
            approvalRate: parseFloat(approvalRate.toFixed(1)),
            rejectionRate: parseFloat(rejectionRate.toFixed(1)),
            avgProcessingTime: parseFloat(avgProcessingTime),
            applicationsByDay,
            applicationsByRisk,
            applicationsByStatus,
            topDocumentTypes,
            processingTimeByRisk
        });
    } catch (error) {
        console.error('Error fetching analytics:', error);
        res.status(500).json({error: 'Failed to fetch analytics data'});
    }
};

/**
 * Get fraud detection statistics
 */
export const getFraudStats = async (req: AuthRequest, res: Response) => {
    try {
        const {dateRange = '30d'} = req.query;

        let daysBack = 30;
        if (dateRange === '7d') daysBack = 7;
        else if (dateRange === '90d') daysBack = 90;

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - daysBack);

        // Get applications with high risk (potential fraud)
        const fraudResult = await pool.query(`
            SELECT 
                COUNT(*) FILTER (WHERE risk_level = 'high') as high_risk_count,
                COUNT(*) as total_count
            FROM kyc_applications
            WHERE submitted_at >= $1
        `, [startDate]);

        const highRiskCount = parseInt(fraudResult.rows[0].high_risk_count);
        const totalCount = parseInt(fraudResult.rows[0].total_count);
        const fraudDetectionRate = totalCount > 0 ? (highRiskCount / totalCount) * 100 : 0;

        res.status(200).json({
            totalApplications: totalCount,
            fraudulentDetected: highRiskCount,
            fraudDetectionRate: parseFloat(fraudDetectionRate.toFixed(2)),
            dateRange
        });
    } catch (error) {
        console.error('Error fetching fraud stats:', error);
        res.status(500).json({error: 'Failed to fetch fraud statistics'});
    }
};

/**
 * Export analytics report
 */
export const exportAnalyticsReport = async (req: AuthRequest, res: Response) => {
    try {
        const {format = 'csv', dateRange = '30d'} = req.query;

        let daysBack = 30;
        if (dateRange === '7d') daysBack = 7;
        else if (dateRange === '90d') daysBack = 90;

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - daysBack);

        // Get comprehensive data
        const result = await pool.query(`
            SELECT 
                ka.id,
                ka.status,
                ka.risk_level,
                ka.submitted_at,
                ka.reviewed_at,
                ed.full_name,
                ed.document_number,
                sv.is_match,
                sv.confidence_level
            FROM kyc_applications ka
            LEFT JOIN extracted_data ed ON ka.id = ed.application_id
            LEFT JOIN selfie_verifications sv ON ka.id = sv.application_id
            WHERE ka.submitted_at >= $1
            ORDER BY ka.submitted_at DESC
        `, [startDate]);

        if (format === 'csv') {
            // Generate CSV
            const headers = 'Application ID,Name,Status,Risk Level,Submitted At,Face Match,Confidence\n';
            const rows = result.rows.map(row =>
                `${row.id},${row.full_name},${row.status},${row.risk_level},${row.submitted_at},${row.is_match},${row.confidence_level}`
            ).join('\n');

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename=analytics-report.csv');
            res.send(headers + rows);
        } else {
            // Return JSON for other formats
            res.status(200).json({
                format,
                dateRange,
                data: result.rows
            });
        }
    } catch (error) {
        console.error('Error exporting analytics:', error);
        res.status(500).json({error: 'Failed to export analytics report'});
    }
};
