// services/adminService.ts

const API_BASE_URL = 'http://localhost:8000';

async function handleApiResponse(response: Response) {
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error || `Server responded with status: ${response.status}`;
        throw new Error(errorMessage);
    }
    return response.json();
}

export interface AdminApplication {
    id: string;
    status: 'Approved' | 'Pending Review' | 'Rejected';
    submittedAt: string;
    idData: any;
    addressData: any;
    selfieResult: any;
    riskProfile: any;
    idImage: string;
    addressImage: string;
    selfieImage: string;
    auditLog: string[];
    manualReview?: {
        reviewedAt: string;
        reviewedBy: string;
        decision: 'Approved' | 'Rejected';
        notes: string;
    };
}

/**
 * Admin login
 */
export const adminLogin = async (username: string, password: string) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({username, password}),
        });
        return handleApiResponse(response);
    } catch (error) {
        console.error("Admin login error:", error);
        throw error;
    }
};

/**
 * Get all applications with optional status filter
 */
export const getApplications = async (status?: string) => {
    try {
        const url = status
            ? `${API_BASE_URL}/api/admin/applications?status=${encodeURIComponent(status)}`
            : `${API_BASE_URL}/api/admin/applications`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {'Content-Type': 'application/json'},
        });
        return handleApiResponse(response) as Promise<AdminApplication[]>;
    } catch (error) {
        console.error("Error fetching applications:", error);
        throw error;
    }
};

/**
 * Get a single application by ID
 */
export const getApplicationById = async (id: string) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/admin/applications/${id}`, {
            method: 'GET',
            headers: {'Content-Type': 'application/json'},
        });
        return handleApiResponse(response) as Promise<AdminApplication>;
    } catch (error) {
        console.error("Error fetching application:", error);
        throw error;
    }
};

/**
 * Adjudicate an application
 */
export const adjudicateApplication = async (
    id: string,
    decision: 'Approved' | 'Rejected',
    notes: string
) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/admin/applications/${id}/adjudicate`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({decision, notes}),
        });
        return handleApiResponse(response);
    } catch (error) {
        console.error("Error adjudicating application:", error);
        throw error;
    }
};
