// backend/src/utils/auditHelper.ts

import {Request} from 'express';
import {
    createAuditLog,
    AuditAction,
    AuditCategory,
    AuditSeverity,
    AuditLogEntry,
} from '../models/auditLog.js';

/**
 * Extract actor information from request
 */
const getActorFromRequest = (req: Request) => {
    const user = (req as any).user;
    return {
        id: user?.id || null,
        type: user ? ('admin' as const) : ('system' as const),
        username: user?.username,
        ipAddress: req.ip || req.socket.remoteAddress,
        userAgent: req.headers['user-agent'],
    };
};

/**
 * Extract request information
 */
const getRequestInfo = (req: Request) => {
    return {
        method: req.method,
        endpoint: req.path,
        params: {
            ...req.params,
            ...req.query,
        },
    };
};

/**
 * Log application submission
 */
export const logApplicationSubmission = (
    applicationId: string,
    req: Request,
    metadata?: any
): AuditLogEntry => {
    return createAuditLog({
        action: AuditAction.APPLICATION_SUBMITTED,
        category: AuditCategory.APPLICATION,
        severity: AuditSeverity.INFO,
        actor: {
            id: null,
            type: 'user',
            ipAddress: req.ip || req.socket.remoteAddress,
            userAgent: req.headers['user-agent'],
        },
        target: {
            type: 'application',
            id: applicationId,
            metadata,
        },
        details: {
            message: `New KYC application submitted: ${applicationId}`,
        },
        request: getRequestInfo(req),
    });
};

/**
 * Log application viewed by admin
 */
export const logApplicationViewed = (
    applicationId: string,
    req: Request
): AuditLogEntry => {
    return createAuditLog({
        action: AuditAction.APPLICATION_VIEWED,
        category: AuditCategory.APPLICATION,
        severity: AuditSeverity.INFO,
        actor: getActorFromRequest(req),
        target: {
            type: 'application',
            id: applicationId,
        },
        details: {
            message: `Application ${applicationId} viewed by admin`,
        },
        request: getRequestInfo(req),
    });
};

/**
 * Log application decision
 */
export const logApplicationDecision = (
    applicationId: string,
    decision: 'approved' | 'rejected',
    notes: string,
    req: Request,
    previousStatus?: string
): AuditLogEntry => {
    return createAuditLog({
        action: decision === 'approved' ? AuditAction.APPLICATION_APPROVED : AuditAction.APPLICATION_REJECTED,
        category: AuditCategory.APPLICATION,
        severity: AuditSeverity.INFO,
        actor: getActorFromRequest(req),
        target: {
            type: 'application',
            id: applicationId,
        },
        details: {
            message: `Application ${applicationId} ${decision} by admin`,
            previousState: {status: previousStatus},
            newState: {status: decision, notes},
            reasoning: notes,
        },
        request: getRequestInfo(req),
    });
};

/**
 * Log document upload
 */
export const logDocumentUpload = (
    applicationId: string,
    documentType: string,
    req: Request,
    fileSize?: number
): AuditLogEntry => {
    return createAuditLog({
        action: AuditAction.DOCUMENT_UPLOADED,
        category: AuditCategory.DOCUMENT,
        severity: AuditSeverity.INFO,
        actor: {
            id: null,
            type: 'user',
            ipAddress: req.ip || req.socket.remoteAddress,
            userAgent: req.headers['user-agent'],
        },
        target: {
            type: 'document',
            id: applicationId,
            metadata: {documentType, fileSize},
        },
        details: {
            message: `${documentType} document uploaded for application ${applicationId}`,
        },
        request: getRequestInfo(req),
    });
};

/**
 * Log document extraction by AI
 */
export const logDocumentExtraction = (
    applicationId: string,
    documentType: string,
    success: boolean,
    extractedData?: any,
    error?: any
): AuditLogEntry => {
    return createAuditLog({
        action: AuditAction.DOCUMENT_EXTRACTED,
        category: AuditCategory.AI_DECISION,
        severity: success ? AuditSeverity.INFO : AuditSeverity.WARNING,
        actor: {
            id: 'gemini-ai',
            type: 'ai',
        },
        target: {
            type: 'document',
            id: applicationId,
            metadata: {documentType},
        },
        details: {
            message: success
                ? `Successfully extracted data from ${documentType}`
                : `Failed to extract data from ${documentType}`,
            newState: extractedData,
            errorDetails: error,
        },
    });
};

/**
 * Log AI risk assessment
 */
export const logRiskAssessment = (
    applicationId: string,
    riskLevel: string,
    confidence: number,
    justification: string
): AuditLogEntry => {
    return createAuditLog({
        action: AuditAction.AI_RISK_ASSESSMENT,
        category: AuditCategory.AI_DECISION,
        severity: riskLevel === 'high' ? AuditSeverity.WARNING : AuditSeverity.INFO,
        actor: {
            id: 'gemini-ai',
            type: 'ai',
        },
        target: {
            type: 'application',
            id: applicationId,
        },
        details: {
            message: `Risk assessment completed: ${riskLevel} risk`,
            newState: {riskLevel, confidence},
            reasoning: justification,
            confidence,
        },
    });
};

/**
 * Log face verification
 */
export const logFaceVerification = (
    applicationId: string,
    isMatch: boolean,
    confidence: string,
    notes: string
): AuditLogEntry => {
    return createAuditLog({
        action: AuditAction.AI_FACE_VERIFICATION,
        category: AuditCategory.AI_DECISION,
        severity: isMatch ? AuditSeverity.INFO : AuditSeverity.WARNING,
        actor: {
            id: 'gemini-ai',
            type: 'ai',
        },
        target: {
            type: 'application',
            id: applicationId,
        },
        details: {
            message: `Face verification ${isMatch ? 'passed' : 'failed'}`,
            newState: {isMatch, confidence},
            reasoning: notes,
        },
    });
};

/**
 * Log user login
 */
export const logUserLogin = (
    username: string,
    success: boolean,
    req: Request,
    userId?: string,
    error?: string
): AuditLogEntry => {
    return createAuditLog({
        action: success ? AuditAction.USER_LOGIN : AuditAction.USER_LOGIN_FAILED,
        category: AuditCategory.AUTHENTICATION,
        severity: success ? AuditSeverity.INFO : AuditSeverity.WARNING,
        actor: {
            id: userId || null,
            type: 'admin',
            username,
            ipAddress: req.ip || req.socket.remoteAddress,
            userAgent: req.headers['user-agent'],
        },
        target: {
            type: 'user',
            id: userId || username,
        },
        details: {
            message: success
                ? `Admin user ${username} logged in successfully`
                : `Failed login attempt for user ${username}`,
            errorDetails: error,
        },
        request: getRequestInfo(req),
    });
};

/**
 * Log user logout
 */
export const logUserLogout = (username: string, userId: string, req: Request): AuditLogEntry => {
    return createAuditLog({
        action: AuditAction.USER_LOGOUT,
        category: AuditCategory.AUTHENTICATION,
        severity: AuditSeverity.INFO,
        actor: {
            id: userId,
            type: 'admin',
            username,
            ipAddress: req.ip || req.socket.remoteAddress,
            userAgent: req.headers['user-agent'],
        },
        target: {
            type: 'user',
            id: userId,
        },
        details: {
            message: `Admin user ${username} logged out`,
        },
        request: getRequestInfo(req),
    });
};

/**
 * Log dashboard access
 */
export const logDashboardAccess = (req: Request): AuditLogEntry => {
    return createAuditLog({
        action: AuditAction.ADMIN_ACCESSED_DASHBOARD,
        category: AuditCategory.ADMIN,
        severity: AuditSeverity.INFO,
        actor: getActorFromRequest(req),
        target: {
            type: 'system',
            id: 'admin-dashboard',
        },
        details: {
            message: 'Admin accessed dashboard',
        },
        request: getRequestInfo(req),
    });
};

/**
 * Log system error
 */
export const logSystemError = (
    error: Error,
    context?: string,
    metadata?: any
): AuditLogEntry => {
    return createAuditLog({
        action: AuditAction.SYSTEM_ERROR,
        category: AuditCategory.SYSTEM,
        severity: AuditSeverity.ERROR,
        actor: {
            id: 'system',
            type: 'system',
        },
        target: {
            type: 'system',
            id: 'error-handler',
            metadata,
        },
        details: {
            message: context || error.message,
            errorDetails: {
                name: error.name,
                message: error.message,
                stack: error.stack,
            },
        },
    });
};

/**
 * Log system warning
 */
export const logSystemWarning = (
    message: string,
    metadata?: any
): AuditLogEntry => {
    return createAuditLog({
        action: AuditAction.SYSTEM_WARNING,
        category: AuditCategory.SYSTEM,
        severity: AuditSeverity.WARNING,
        actor: {
            id: 'system',
            type: 'system',
        },
        target: {
            type: 'system',
            id: 'system',
            metadata,
        },
        details: {
            message,
        },
    });
};
