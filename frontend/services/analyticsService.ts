import {apiClient} from './adminService';

export interface AnalyticsData {
    totalApplications: number;
    approvalRate: number;
    rejectionRate: number;
    avgProcessingTime: number;
    applicationsByDay: { date: string; count: number }[];
    applicationsByRisk: { risk: string; count: number }[];
    applicationsByStatus: { status: string; count: number }[];
    topDocumentTypes: { type: string; count: number }[];
    processingTimeByRisk: { risk: string; time: number }[];
}

export interface FraudStats {
    totalApplications: number;
    fraudulentDetected: number;
    fraudDetectionRate: number;
    dateRange: string;
}

/**
 * Fetch dashboard analytics
 */
export const fetchDashboardAnalytics = async (dateRange: '7d' | '30d' | '90d' = '30d'): Promise<AnalyticsData> => {
    const response = await apiClient.get(`/admin/analytics/dashboard?dateRange=${dateRange}`);
    return response.data;
};

/**
 * Fetch fraud detection statistics
 */
export const fetchFraudStats = async (dateRange: '7d' | '30d' | '90d' = '30d'): Promise<FraudStats> => {
    const response = await apiClient.get(`/admin/analytics/fraud-stats?dateRange=${dateRange}`);
    return response.data;
};

/**
 * Export analytics report
 */
export const exportAnalytics = async (format: 'csv' | 'pdf' | 'excel' = 'csv', dateRange: '7d' | '30d' | '90d' = '30d') => {
    const response = await apiClient.get(`/admin/analytics/export?format=${format}&dateRange=${dateRange}`, {
        responseType: format === 'csv' ? 'blob' : 'json'
    });

    if (format === 'csv') {
        // Create download link for CSV
        const blob = new Blob([response.data], {type: 'text/csv'});
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `analytics-report-${dateRange}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }

    return response.data;
};
