// backend/src/controllers/adminController.ts

import {Request, Response} from 'express';
import {applications, Application} from '../models/applicationStore.js';

// Simple hardcoded credentials for demo purposes
// In production, use proper authentication with hashed passwords
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123' // Change this!
};

/**
 * Admin login endpoint
 */
export const adminLogin = async (req: Request, res: Response) => {
    try {
        const {username, password} = req.body;

        if (!username || !password) {
            return res.status(400).json({error: 'Username and password are required.'});
        }

        if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
            // In production, generate a proper JWT token
            return res.status(200).json({
                success: true,
                token: 'admin-session-token',
                message: 'Login successful'
            });
        }

        return res.status(401).json({error: 'Invalid credentials.'});
    } catch (error) {
        console.error('Error in adminLogin:', error);
        res.status(500).json({error: 'Login failed.'});
    }
};

/**
 * Get all applications with optional filtering
 */
export const getApplications = async (req: Request, res: Response) => {
    try {
        const {status} = req.query;

        let filteredApps = Array.from(applications.values());

        if (status && typeof status === 'string') {
            filteredApps = filteredApps.filter(app => app.status === status);
        }

        // Sort by submission date (newest first)
        filteredApps.sort((a, b) =>
            new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
        );

        res.status(200).json(filteredApps);
    } catch (error) {
        console.error('Error in getApplications:', error);
        res.status(500).json({error: 'Failed to fetch applications.'});
    }
};

/**
 * Get a single application by ID
 */
export const getApplicationById = async (req: Request, res: Response) => {
    try {
        const {id} = req.params;

        const application = applications.get(id);

        if (!application) {
            return res.status(404).json({error: 'Application not found.'});
        }

        res.status(200).json(application);
    } catch (error) {
        console.error('Error in getApplicationById:', error);
        res.status(500).json({error: 'Failed to fetch application.'});
    }
};

/**
 * Manually adjudicate an application (Approve or Reject)
 */
export const adjudicateApplication = async (req: Request, res: Response) => {
    try {
        const {id} = req.params;
        const {decision, notes} = req.body;

        if (!decision || !['Approved', 'Rejected'].includes(decision)) {
            return res.status(400).json({error: 'Valid decision (Approved or Rejected) is required.'});
        }

        if (!notes || notes.trim() === '') {
            return res.status(400).json({error: 'Notes are required for manual adjudication.'});
        }

        const application = applications.get(id);

        if (!application) {
            return res.status(404).json({error: 'Application not found.'});
        }

        // Update the application
        application.status = decision;
        application.manualReview = {
            reviewedAt: new Date().toISOString(),
            reviewedBy: 'admin', // In production, get from JWT token
            decision,
            notes: notes.trim()
        };

        // Add to audit log
        const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
        application.auditLog.push(`[${timestamp}] Manual review: ${decision} - ${notes}`);

        applications.set(id, application);

        res.status(200).json({
            success: true,
            message: 'Application adjudicated successfully.',
            application
        });
    } catch (error) {
        console.error('Error in adjudicateApplication:', error);
        res.status(500).json({error: 'Failed to adjudicate application.'});
    }
};
