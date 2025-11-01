// backend/src/controllers/auditController.ts

import {Response} from 'express';
import {AuthRequest} from '../middleware/auth.js';
import {
    getAuditLogs,
    getApplicationAuditLogs,
    getAuditStatistics,
    AuditLogFilter,
    AuditAction,
    AuditCategory,
    AuditSeverity,
} from '../models/auditLog.js';

/**
 * Get all audit logs with filtering
 */
export const getAllAuditLogs = async (req: AuthRequest, res: Response) => {
    try {
        const {
            startDate,
            endDate,
            action,
            category,
            severity,
            actorId,
            targetId,
            searchTerm,
            limit = 100,
        } = req.query;

        const filter: AuditLogFilter = {};

        if (startDate) {
            filter.startDate = new Date(startDate as string);
        }
        if (endDate) {
            filter.endDate = new Date(endDate as string);
        }
        if (action) {
            filter.action = action as AuditAction;
        }
        if (category) {
            filter.category = category as AuditCategory;
        }
        if (severity) {
            filter.severity = severity as AuditSeverity;
        }
        if (actorId) {
            filter.actorId = actorId as string;
        }
        if (targetId) {
            filter.targetId = targetId as string;
        }
        if (searchTerm) {
            filter.searchTerm = searchTerm as string;
        }

        const logs = getAuditLogs(filter, parseInt(limit as string) || 100);

        res.status(200).json({
            success: true,
            count: logs.length,
            logs,
        });
    } catch (error) {
        console.error('Error fetching audit logs:', error);
        res.status(500).json({error: 'Failed to fetch audit logs.'});
    }
};

/**
 * Get audit logs for specific application
 */
export const getApplicationAudit = async (req: AuthRequest, res: Response) => {
    try {
        const {id} = req.params;

        if (!id) {
            return res.status(400).json({error: 'Application ID is required.'});
        }

        const logs = getApplicationAuditLogs(id);

        res.status(200).json({
            success: true,
            applicationId: id,
            count: logs.length,
            logs,
        });
    } catch (error) {
        console.error('Error fetching application audit logs:', error);
        res.status(500).json({error: 'Failed to fetch application audit logs.'});
    }
};

/**
 * Get audit statistics
 */
export const getAuditStats = async (req: AuthRequest, res: Response) => {
    try {
        const {startDate, endDate} = req.query;

        let start: Date | undefined;
        let end: Date | undefined;

        if (startDate) {
            start = new Date(startDate as string);
        }
        if (endDate) {
            end = new Date(endDate as string);
        }

        const stats = getAuditStatistics(start, end);

        res.status(200).json({
            success: true,
            period: {
                startDate: start || 'all time',
                endDate: end || 'now',
            },
            statistics: stats,
        });
    } catch (error) {
        console.error('Error fetching audit statistics:', error);
        res.status(500).json({error: 'Failed to fetch audit statistics.'});
    }
};

/**
 * Export audit logs (CSV format)
 */
export const exportAuditLogs = async (req: AuthRequest, res: Response) => {
    try {
        const logs = getAuditLogs(undefined, 10000); // Export up to 10,000 logs

        // Convert to CSV
        const csvHeader = 'Timestamp,Action,Category,Severity,Actor,Target,Message\n';
        const csvRows = logs
            .map(log => {
                const timestamp = log.timestamp.toISOString();
                const actor = log.actor.username || log.actor.type;
                const target = `${log.target.type}:${log.target.id}`;
                const message = log.details.message.replace(/,/g, ';');

                return `"${timestamp}","${log.action}","${log.category}","${log.severity}","${actor}","${target}","${message}"`;
            })
            .join('\n');

        const csv = csvHeader + csvRows;

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=audit_logs_${Date.now()}.csv`);
        res.status(200).send(csv);
    } catch (error) {
        console.error('Error exporting audit logs:', error);
        res.status(500).json({error: 'Failed to export audit logs.'});
    }
};
