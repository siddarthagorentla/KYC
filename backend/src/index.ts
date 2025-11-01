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
import {authMiddleware} from './middleware/auth.js';
import {testConnection} from './config/database.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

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

// Start server and test database connection
app.listen(PORT, async () => {
    console.log(`🚀 Backend server is running at http://localhost:${PORT}`);

    // Test database connection
    const dbConnected = await testConnection();
    if (dbConnected) {
        console.log('✅ PostgreSQL database connected - data will be persisted');
    } else {
        console.warn('⚠️  PostgreSQL not connected - using in-memory storage only');
    }
});