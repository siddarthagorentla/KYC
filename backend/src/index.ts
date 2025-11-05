import express from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import { extractDocument, verifySelfieWithAI, assessRiskWithAI, handleChat } from './controllers/geminiController.js';
import {
    login,
    getApplications,
    getApplicationById,
    updateApplicationStatus,
    createAdminUser
} from './controllers/adminController.js';
import {getAllAuditLogs, getApplicationAudit, getAuditStats, exportAuditLogs} from './controllers/auditController.js';
import {getBiasAnalysis, exportBiasReport, getBiasReportByDateRange} from './controllers/biasController.js';
import {authMiddleware} from './middleware/auth.js';
import {testConnection} from './config/database.js';
import {ApplicationRepository} from './repositories/applicationRepository.js';
import {reminderService} from './services/reminderService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
const appRepo = new ApplicationRepository();

// Middleware
app.use(cors());
app.use(express.json({limit: '50mb'}));
app.use(express.urlencoded({limit: '50mb', extended: true}));

// Configure multer for file uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {fileSize: 10 * 1024 * 1024} // 10MB limit
});

// Health check
app.get('/', (req, res) => {
    res.send('KYC Backend Server Running');
});

// Public routes - Gemini AI endpoints
app.post('/api/gemini/extract-document', upload.single('file'), extractDocument);
app.post('/api/gemini/verify-selfie', upload.fields([
    { name: 'idFile', maxCount: 1 },
    {name: 'selfieFile', maxCount: 1}
]), verifySelfieWithAI);
app.post('/api/gemini/assess-risk', assessRiskWithAI);
app.post('/api/gemini/chat', handleChat);

// Public route - Application status tracking
app.get('/api/applications/status/:id', async (req, res) => {
    try {
        const {id} = req.params;
        const application = await appRepo.findById(id);

        if (!application) {
            return res.status(404).json({error: 'Application not found'});
        }

        res.status(200).json({
            id: application.id,
            status: application.status,
            submittedAt: application.submittedAt,
            riskLevel: application.riskProfile.riskLevel,
            justification: application.riskProfile.justification
        });
    } catch (error) {
        console.error('Error fetching application status:', error);
        res.status(500).json({error: 'Failed to fetch application status'});
    }
});

// Public route - Admin login
app.post('/api/admin/login', login);

// Protected routes - Admin endpoints (require authentication)
app.get('/api/admin/applications', authMiddleware, getApplications);
app.get('/api/admin/applications/:id', authMiddleware, getApplicationById);
app.post('/api/admin/applications/:id/decision', authMiddleware, updateApplicationStatus);
app.post('/api/admin/users', authMiddleware, createAdminUser);

// Protected routes - Audit endpoints (require authentication)
app.get('/api/admin/audit/logs', authMiddleware, getAllAuditLogs);
app.get('/api/admin/audit/applications/:id', authMiddleware, getApplicationAudit);
app.get('/api/admin/audit/stats', authMiddleware, getAuditStats);
app.get('/api/admin/audit/export', authMiddleware, exportAuditLogs);

// Protected routes - Bias detection API endpoints (require authentication)
app.get('/api/admin/bias/analysis', authMiddleware, getBiasAnalysis);
app.get('/api/admin/bias/report/export', authMiddleware, exportBiasReport);
app.get('/api/admin/bias/report/range', authMiddleware, getBiasReportByDateRange);

// Start server and test database connection
app.listen(PORT, async () => {
    console.log(`🚀 Backend server is running at http://localhost:${PORT}`);

    // Test database connection
    const dbConnected = await testConnection();
    if (dbConnected) {
        console.log('✅ PostgreSQL database connected - data will be persisted');

        // Start reminder scheduler only if database is connected
        reminderService.startScheduler();
    } else {
        console.warn('⚠️  PostgreSQL not connected - using in-memory storage only');
        console.warn('⚠️  Reminder service disabled (requires database)');
    }
});