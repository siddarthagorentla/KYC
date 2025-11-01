// backend/src/controllers/adminController.ts

import {Request, Response} from 'express';
import bcrypt from 'bcryptjs';
import {applications, Application} from '../models/applicationStore.js';
import {ApplicationRepository} from '../repositories/applicationRepository.js';
import {generateToken, AuthRequest} from '../middleware/auth.js';
import {
    logUserLogin,
    logApplicationViewed,
    logApplicationDecision,
    logDashboardAccess
} from '../utils/auditHelper.js';
import {notificationService} from '../services/notificationService.js';

// Initialize repository
const appRepo = new ApplicationRepository();

// Admin users database (in production, this would be in PostgreSQL)
const adminUsers = new Map([
    ['admin', {
        id: '1',
        username: 'admin',
        // Password: admin123 (hashed with bcrypt)
        passwordHash: '$2b$10$t7y4h2kf.hlxsvr.4RCZSuXL5qldXyUOtqsCQeNW7s.Js3/GvG.RO',
        role: 'admin',
        email: 'admin@kyc.com'
    }]
]);

/**
 * Admin login with JWT token generation
 */
export const login = async (req: Request, res: Response) => {
    try {
        const {username, password} = req.body;

        if (!username || !password) {
            return res.status(400).json({error: 'Username and password are required.'});
        }

        // Find admin user
        const admin = adminUsers.get(username);
        if (!admin) {
            logUserLogin(username, false, req, undefined, 'Invalid username');
            return res.status(401).json({error: 'Invalid credentials.'});
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, admin.passwordHash);
        if (!isValidPassword) {
            logUserLogin(username, false, req, undefined, 'Invalid password');
            return res.status(401).json({error: 'Invalid credentials.'});
        }

        // Generate JWT token
        const token = generateToken({
            id: admin.id,
            username: admin.username,
            role: admin.role
        });

        logUserLogin(admin.username, true, req, admin.id);

        res.status(200).json({
            success: true,
            token,
            user: {
                id: admin.id,
                username: admin.username,
                role: admin.role,
                email: admin.email
            }
        });
    } catch (error) {
        console.error('Error in login:', error);
        res.status(500).json({error: 'Login failed.'});
    }
};

/**
 * Get all applications with optional filtering
 */
export const getApplications = async (req: AuthRequest, res: Response) => {
    try {
        const statusFilter = req.query.status as string;

        logDashboardAccess(req);

        // Try database first
        try {
            const dbApplications = await appRepo.findAll();

            let filtered = dbApplications;
            if (statusFilter && statusFilter !== 'all') {
                filtered = dbApplications.filter(app => app.status === statusFilter);
            }

            return res.status(200).json(filtered);
        } catch (dbError) {
            console.warn('Database query failed, using in-memory store:', dbError);
        }

        // Fallback to in-memory store
        const allApplications = Array.from(applications.values());

        let filtered = allApplications;
        if (statusFilter && statusFilter !== 'all') {
            filtered = allApplications.filter(app => app.status === statusFilter);
        }

        res.status(200).json(filtered);
    } catch (error) {
        console.error('Error fetching applications:', error);
        res.status(500).json({error: 'Failed to fetch applications.'});
    }
};

/**
 * Get a single application by ID
 */
export const getApplicationById = async (req: AuthRequest, res: Response) => {
    try {
        const {id} = req.params;

        logApplicationViewed(id, req);

        // Try database first
        try {
            const dbApplication = await appRepo.findById(id);
            if (dbApplication) {
                return res.status(200).json(dbApplication);
            }
        } catch (dbError) {
            console.warn('Database query failed:', dbError);
        }

        // Fallback to in-memory store
        const application = applications.get(id);
        if (!application) {
            return res.status(404).json({error: 'Application not found.'});
        }

        res.status(200).json(application);
    } catch (error) {
        console.error('Error fetching application:', error);
        res.status(500).json({error: 'Failed to fetch application.'});
    }
};

/**
 * Update application status (requires authentication)
 */
export const updateApplicationStatus = async (req: AuthRequest, res: Response) => {
    try {
        const {id} = req.params;
        const {decision, notes} = req.body;

        if (!decision || !['approved', 'rejected'].includes(decision.toLowerCase())) {
            return res.status(400).json({error: 'Valid decision (approved or rejected) is required.'});
        }

        if (!notes || notes.trim() === '') {
            return res.status(400).json({error: 'Review notes are required.'});
        }

        const reviewedBy = req.user?.username || 'admin';

        logApplicationDecision(id, decision.toLowerCase(), notes, req);

        // Try database update first
        try {
            await appRepo.updateStatus(
                id,
                decision.toLowerCase() as 'approved' | 'rejected',
                notes,
                reviewedBy
            );

            const updatedApp = await appRepo.findById(id);
            if (updatedApp) {
                // Send notification to customer
                try {
                    const customerName = updatedApp.idData?.fullName || 'Customer';
                    const customerEmail = 'customer@example.com'; // TODO: Get from application data

                    if (decision.toLowerCase() === 'approved') {
                        await notificationService.notifyApplicationApproved(
                            id,
                            customerName,
                            customerEmail,
                            undefined,
                            updatedApp.riskProfile?.riskLevel
                        );
                        console.log(`📧 Admin approval notification sent`);
                    } else {
                        await notificationService.notifyApplicationRejected(
                            id,
                            customerName,
                            customerEmail,
                            undefined,
                            notes
                        );
                        console.log(`📧 Admin rejection notification sent`);
                    }
                } catch (notifError) {
                    console.error('⚠️  Notification error (non-fatal):', notifError);
                }

                return res.status(200).json({
                    success: true,
                    application: updatedApp
                });
            }
        } catch (dbError) {
            console.warn('Database update failed, updating in-memory store:', dbError);
        }

        // Fallback to in-memory update
        const application = applications.get(id);
        if (!application) {
            return res.status(404).json({error: 'Application not found.'});
        }

        // Update the application
        application.status = decision.toLowerCase();
        application.manualReview = {
            reviewedAt: new Date().toISOString(),
            reviewedBy: reviewedBy,
            decision: decision.toLowerCase(),
            notes: notes.trim()
        };

        // Add to audit log
        const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
        application.auditLog.push(`[${timestamp}] Manual review by ${reviewedBy}: ${decision.toLowerCase()} - ${notes}`);

        applications.set(id, application);

        // Send notification to customer
        try {
            const customerName = application.idData?.fullName || 'Customer';
            const customerEmail = 'customer@example.com'; // TODO: Get from application data

            if (decision.toLowerCase() === 'approved') {
                await notificationService.notifyApplicationApproved(
                    id,
                    customerName,
                    customerEmail,
                    undefined,
                    application.riskProfile?.riskLevel
                );
                console.log(`📧 Admin approval notification sent`);
            } else {
                await notificationService.notifyApplicationRejected(
                    id,
                    customerName,
                    customerEmail,
                    undefined,
                    notes
                );
                console.log(`📧 Admin rejection notification sent`);
            }
        } catch (notifError) {
            console.error('⚠️  Notification error (non-fatal):', notifError);
        }

        res.status(200).json({
            success: true,
            application
        });
    } catch (error) {
        console.error('Error updating application:', error);
        res.status(500).json({error: 'Failed to update application.'});
    }
};

/**
 * Create a new admin user (requires admin role)
 */
export const createAdminUser = async (req: AuthRequest, res: Response) => {
    try {
        // Check if user is admin
        if (req.user?.role !== 'admin') {
            return res.status(403).json({error: 'Only admins can create new admin users.'});
        }

        const {username, password, email, role = 'reviewer'} = req.body;

        if (!username || !password || !email) {
            return res.status(400).json({error: 'Username, password, and email are required.'});
        }

        // Check if user already exists
        if (adminUsers.has(username)) {
            return res.status(400).json({error: 'Username already exists.'});
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Create new admin user
        const newAdmin = {
            id: Date.now().toString(),
            username,
            passwordHash,
            email,
            role
        };

        adminUsers.set(username, newAdmin);

        res.status(201).json({
            success: true,
            user: {
                id: newAdmin.id,
                username: newAdmin.username,
                email: newAdmin.email,
                role: newAdmin.role
            }
        });
    } catch (error) {
        console.error('Error creating admin user:', error);
        res.status(500).json({error: 'Failed to create admin user.'});
    }
};
