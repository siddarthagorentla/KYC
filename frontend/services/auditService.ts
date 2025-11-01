// frontend/services/auditService.ts

import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

// Get token from localStorage
const getToken = () => localStorage.getItem('kyc_admin_token');

// Configure axios
axios.interceptors.request.use(
    (config) => {
        const token = getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export interface AuditLogEntry {
    id: string;
    timestamp: string;
    action: string;
    category: string;
    severity: string;
    actor: {
        id: string | null;
        type: 'system' | 'admin' | 'ai' | 'user';
        username?: string;
        ipAddress?: string;
        userAgent?: string;
    };
    target: {
        type: 'application' | 'document' | 'user' | 'system';
        id: string;
        metadata?: any;
    };
    details: {
        message: string;
        previousState?: any;
        newState?: any;
        reasoning?: string;
        confidence?: number;
        errorDetails?: any;
    };
    request?: {
        method: string;
        endpoint: string;
        params?: any;
        duration?: number;
    };
}

export interface AuditStats {
    total: number;
    byCategory: {
        application: number;
        document: number;
        aiDecision: number;
        authentication: number;
        admin: number;
        system: number;
    };
    bySeverity: {
        info: number;
        warning: number;
        error: number;
        critical: number;
    };
    byAction: Record<string, number>;
}

/**
 * Fetch all audit logs with optional filtering
 */
export const fetchAuditLogs = async (filters?: {
    startDate?: string;
    endDate?: string;
    action?: string;
    category?: string;
    severity?: string;
    searchTerm?: string;
    limit?: number;
}): Promise<{ logs: AuditLogEntry[]; count: number }> => {
    try {
        const token = getToken();
        const params = new URLSearchParams();

        if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
                if (value) params.append(key, value.toString());
            });
        }

        const response = await axios.get(
            `${API_BASE_URL}/admin/audit/logs?${params.toString()}`,
            {
                headers: {Authorization: `Bearer ${token}`},
            }
        );

        return {
            logs: response.data.logs,
            count: response.data.count,
        };
    } catch (error: any) {
        console.error('Error fetching audit logs:', error);
        throw new Error(error.response?.data?.error || 'Failed to fetch audit logs');
    }
};

/**
 * Fetch audit logs for specific application
 */
export const fetchApplicationAuditLogs = async (
    applicationId: string
): Promise<{ logs: AuditLogEntry[]; count: number }> => {
    try {
        const token = getToken();
        const response = await axios.get(
            `${API_BASE_URL}/admin/audit/applications/${applicationId}`,
            {
                headers: {Authorization: `Bearer ${token}`},
            }
        );

        return {
            logs: response.data.logs,
            count: response.data.count,
        };
    } catch (error: any) {
        console.error('Error fetching application audit logs:', error);
        throw new Error(error.response?.data?.error || 'Failed to fetch application audit logs');
    }
};

/**
 * Fetch audit statistics
 */
export const fetchAuditStats = async (filters?: {
    startDate?: string;
    endDate?: string;
}): Promise<AuditStats> => {
    try {
        const token = getToken();
        const params = new URLSearchParams();

        if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
                if (value) params.append(key, value);
            });
        }

        const response = await axios.get(
            `${API_BASE_URL}/admin/audit/stats?${params.toString()}`,
            {
                headers: {Authorization: `Bearer ${token}`},
            }
        );

        return response.data.statistics;
    } catch (error: any) {
        console.error('Error fetching audit statistics:', error);
        throw new Error(error.response?.data?.error || 'Failed to fetch audit statistics');
    }
};

/**
 * Export audit logs as CSV
 */
export const exportAuditLogs = async (): Promise<void> => {
    try {
        const token = getToken();
        const response = await axios.get(
            `${API_BASE_URL}/admin/audit/export`,
            {
                headers: {Authorization: `Bearer ${token}`},
                responseType: 'blob',
            }
        );

        // Create download link
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `audit_logs_${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
    } catch (error: any) {
        console.error('Error exporting audit logs:', error);
        throw new Error(error.response?.data?.error || 'Failed to export audit logs');
    }
};
