// services/adminService.ts

const API_BASE_URL = 'http://localhost:8000/api';

// Token management
const TOKEN_KEY = 'kyc_admin_token';

export const getToken = (): string | null => {
    return localStorage.getItem(TOKEN_KEY);
};

export const setToken = (token: string): void => {
    localStorage.setItem(TOKEN_KEY, token);
};

export const clearToken = (): void => {
    localStorage.removeItem(TOKEN_KEY);
};

// Axios instance with interceptor for auth
import axios from 'axios';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
});

// Add token to all requests
apiClient.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 errors and network errors
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            clearToken();
            window.location.href = '/#/admin/login';
        }

        // Handle network errors
        if (error.code === 'ECONNABORTED' || error.message === 'Network Error') {
            throw new Error('Network error: Unable to connect to the server. Please check if the backend is running.');
        }

        return Promise.reject(error);
    }
);

// Export apiClient for use in other services
export {apiClient};

export interface AdminApplication {
    id: string;
    status: 'approved' | 'pending_review' | 'rejected';
    submittedAt: string;
    idData: any;
    addressData: any;
    selfieResult: any;
    riskProfile: any;
    idImage?: string;
    addressImage?: string;
    selfieImage?: string;
    auditLog?: string[];
    xaiExplanation?: any;
    manualReview?: {
        reviewedAt: string;
        reviewedBy: string;
        decision: 'approved' | 'rejected';
        notes: string;
    };
}

/**
 * Admin login
 */
export const login = async (username: string, password: string) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/admin/login`, {
            username,
            password,
        });

        if (response.data.success && response.data.token) {
            setToken(response.data.token);
        }

        return response.data;
    } catch (error: any) {
        if (error.code === 'ECONNABORTED' || error.message === 'Network Error') {
            throw new Error('Cannot connect to server. Please ensure the backend is running on http://localhost:8000');
        }
        throw new Error(error.response?.data?.error || 'Login failed');
    }
};

// Alias for login
export const adminLogin = login;

/**
 * Get all applications with optional status filter
 */
export const fetchApplications = async (status?: string): Promise<AdminApplication[]> => {
    try {
        const url = status && status !== 'all'
            ? `/admin/applications?status=${status}`
            : '/admin/applications';

        const response = await apiClient.get(url);
        return response.data;
    } catch (error: any) {
        console.error('Error fetching applications:', error);
        throw new Error(error.response?.data?.error || 'Failed to fetch applications');
    }
};

/**
 * Get a single application by ID
 */
export const getApplicationById = async (id: string): Promise<AdminApplication> => {
    try {
        const response = await apiClient.get(`/admin/applications/${id}`);
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to fetch application');
    }
};

/**
 * Adjudicate an application
 */
export const adjudicateApplication = async (
    id: string,
    decision: 'approved' | 'rejected',
    notes: string
) => {
    try {
        const response = await apiClient.post(`/admin/applications/${id}/decision`, {
            decision,
            notes,
        });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to update application');
    }
};

export const createAdminUser = async (userData: {
    username: string;
    password: string;
    email: string;
    role?: string;
}) => {
    try {
        const response = await apiClient.post('/admin/users', userData);
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to create admin user');
    }
};
