// backend/src/models/auditLog.ts

export enum AuditAction {
    // Application Actions
    APPLICATION_SUBMITTED = 'APPLICATION_SUBMITTED',
    APPLICATION_VIEWED = 'APPLICATION_VIEWED',
    APPLICATION_APPROVED = 'APPLICATION_APPROVED',
    APPLICATION_REJECTED = 'APPLICATION_REJECTED',
    APPLICATION_UPDATED = 'APPLICATION_UPDATED',

    // Document Actions
    DOCUMENT_UPLOADED = 'DOCUMENT_UPLOADED',
    DOCUMENT_VIEWED = 'DOCUMENT_VIEWED',
    DOCUMENT_EXTRACTED = 'DOCUMENT_EXTRACTED',
    DOCUMENT_VERIFIED = 'DOCUMENT_VERIFIED',

    // AI Actions
    AI_RISK_ASSESSMENT = 'AI_RISK_ASSESSMENT',
    AI_FACE_VERIFICATION = 'AI_FACE_VERIFICATION',
    AI_DOCUMENT_ANALYSIS = 'AI_DOCUMENT_ANALYSIS',

    // Authentication Actions
    USER_LOGIN = 'USER_LOGIN',
    USER_LOGOUT = 'USER_LOGOUT',
    USER_LOGIN_FAILED = 'USER_LOGIN_FAILED',

    // Admin Actions
    ADMIN_CREATED_USER = 'ADMIN_CREATED_USER',
    ADMIN_ACCESSED_DASHBOARD = 'ADMIN_ACCESSED_DASHBOARD',
    ADMIN_EXPORTED_DATA = 'ADMIN_EXPORTED_DATA',

    // System Actions
    SYSTEM_ERROR = 'SYSTEM_ERROR',
    SYSTEM_WARNING = 'SYSTEM_WARNING',
}

export enum AuditCategory {
    APPLICATION = 'APPLICATION',
    DOCUMENT = 'DOCUMENT',
    AI_DECISION = 'AI_DECISION',
    AUTHENTICATION = 'AUTHENTICATION',
    ADMIN = 'ADMIN',
    SYSTEM = 'SYSTEM',
}

export enum AuditSeverity {
    INFO = 'INFO',
    WARNING = 'WARNING',
    ERROR = 'ERROR',
    CRITICAL = 'CRITICAL',
}

export interface AuditLogEntry {
    id: string;
    timestamp: Date;
    action: AuditAction;
    category: AuditCategory;
    severity: AuditSeverity;

    // Who performed the action
    actor: {
        id: string | null;
        type: 'system' | 'admin' | 'ai' | 'user';
        username?: string;
        ipAddress?: string;
        userAgent?: string;
    };

    // What was affected
    target: {
        type: 'application' | 'document' | 'user' | 'system';
        id: string;
        metadata?: Record<string, any>;
    };

    // Details of the action
    details: {
        message: string;
        previousState?: any;
        newState?: any;
        reasoning?: string;
        confidence?: number;
        errorDetails?: any;
    };

    // Request information
    request?: {
        method: string;
        endpoint: string;
        params?: any;
        duration?: number;
    };
}

export interface AuditLogFilter {
    startDate?: Date;
    endDate?: Date;
    action?: AuditAction;
    category?: AuditCategory;
    severity?: AuditSeverity;
    actorId?: string;
    targetId?: string;
    searchTerm?: string;
}

// In-memory audit log store (in production, this should be in database)
export const auditLogs: AuditLogEntry[] = [];

/**
 * Create an audit log entry
 */
export const createAuditLog = (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): AuditLogEntry => {
    const auditEntry: AuditLogEntry = {
        id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        timestamp: new Date(),
        ...entry,
    };

    auditLogs.push(auditEntry);

    // Log to console for development
    console.log(`📝 AUDIT [${auditEntry.severity}] ${auditEntry.action}: ${auditEntry.details.message}`);

    return auditEntry;
};

/**
 * Get filtered audit logs
 */
export const getAuditLogs = (filter?: AuditLogFilter, limit: number = 100): AuditLogEntry[] => {
    let filtered = [...auditLogs];

    if (filter) {
        if (filter.startDate) {
            filtered = filtered.filter(log => log.timestamp >= filter.startDate!);
        }
        if (filter.endDate) {
            filtered = filtered.filter(log => log.timestamp <= filter.endDate!);
        }
        if (filter.action) {
            filtered = filtered.filter(log => log.action === filter.action);
        }
        if (filter.category) {
            filtered = filtered.filter(log => log.category === filter.category);
        }
        if (filter.severity) {
            filtered = filtered.filter(log => log.severity === filter.severity);
        }
        if (filter.actorId) {
            filtered = filtered.filter(log => log.actor.id === filter.actorId);
        }
        if (filter.targetId) {
            filtered = filtered.filter(log => log.target.id === filter.targetId);
        }
        if (filter.searchTerm) {
            const term = filter.searchTerm.toLowerCase();
            filtered = filtered.filter(log =>
                log.details.message.toLowerCase().includes(term) ||
                log.actor.username?.toLowerCase().includes(term)
            );
        }
    }

    // Sort by timestamp descending (newest first)
    filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    return filtered.slice(0, limit);
};

/**
 * Get audit logs for specific application
 */
export const getApplicationAuditLogs = (applicationId: string): AuditLogEntry[] => {
    return auditLogs
        .filter(log => log.target.id === applicationId)
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

/**
 * Get audit statistics
 */
export const getAuditStatistics = (startDate?: Date, endDate?: Date) => {
    let logs = auditLogs;

    if (startDate) {
        logs = logs.filter(log => log.timestamp >= startDate);
    }
    if (endDate) {
        logs = logs.filter(log => log.timestamp <= endDate);
    }

    return {
        total: logs.length,
        byCategory: {
            application: logs.filter(l => l.category === AuditCategory.APPLICATION).length,
            document: logs.filter(l => l.category === AuditCategory.DOCUMENT).length,
            aiDecision: logs.filter(l => l.category === AuditCategory.AI_DECISION).length,
            authentication: logs.filter(l => l.category === AuditCategory.AUTHENTICATION).length,
            admin: logs.filter(l => l.category === AuditCategory.ADMIN).length,
            system: logs.filter(l => l.category === AuditCategory.SYSTEM).length,
        },
        bySeverity: {
            info: logs.filter(l => l.severity === AuditSeverity.INFO).length,
            warning: logs.filter(l => l.severity === AuditSeverity.WARNING).length,
            error: logs.filter(l => l.severity === AuditSeverity.ERROR).length,
            critical: logs.filter(l => l.severity === AuditSeverity.CRITICAL).length,
        },
        byAction: logs.reduce((acc, log) => {
            acc[log.action] = (acc[log.action] || 0) + 1;
            return acc;
        }, {} as Record<string, number>),
    };
};

/**
 * AuditLog interface for GDPR compliance
 * Provides methods compatible with GDPR service
 */
export const auditLog = {
    /**
     * Log an audit event (simplified interface for GDPR)
     */
    log: async (params: {
        applicationId: string;
        action: string;
        actor: string;
        details: string;
        changes?: any;
    }): Promise<void> => {
        const entry = createAuditLog({
            action: params.action as AuditAction,
            category: AuditCategory.APPLICATION,
            severity: AuditSeverity.INFO,
            actor: {
                id: null,
                type: params.actor as 'system' | 'admin' | 'ai' | 'user',
            },
            target: {
                type: 'application',
                id: params.applicationId,
            },
            details: {
                message: params.details,
                newState: params.changes,
            },
        });

        console.log(`📝 Audit log created: ${params.action} for ${params.applicationId}`);
    },

    /**
     * Get logs by application ID
     */
    getLogsByApplicationId: async (applicationId: string): Promise<Array<{
        timestamp: Date;
        action: string;
        actor: string;
        changes: any;
    }>> => {
        const logs = getApplicationAuditLogs(applicationId);
        return logs.map(log => ({
            timestamp: log.timestamp,
            action: log.action,
            actor: log.actor.type,
            changes: log.details.newState,
        }));
    },

    /**
     * Get all logs
     */
    getAllLogs: async (): Promise<Array<{
        action: string;
        timestamp: Date;
    }>> => {
        return auditLogs.map(log => ({
            action: log.action,
            timestamp: log.timestamp,
        }));
    },
};
