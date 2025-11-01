// backend/src/index.ts

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
// 1. Import the new handleChat function
import { extractDocument, verifySelfieWithAI, assessRiskWithAI, handleChat } from './controllers/geminiController.js';
// 2. Import new admin controllers
import {adminLogin, getApplications, getApplicationById, adjudicateApplication} from './controllers/adminController.js';

// Load environment variables
dotenv.config();

const app = express();
const port = process.env.PORT || 8000;

// Middleware Setup
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json({limit: '50mb'})); // Increased limit for base64 images
app.use(express.urlencoded({limit: '50mb', extended: true}));

const upload = multer({ storage: multer.memoryStorage() });

// --- API ROUTES ---

app.post('/api/extract-document', upload.single('file'), extractDocument);

app.post(
  '/api/verify-selfie',
  upload.fields([
    { name: 'idFile', maxCount: 1 },
    { name: 'selfieFile', maxCount: 1 },
  ]),
  verifySelfieWithAI
);

app.post('/api/assess-risk', assessRiskWithAI);

// 2. Add the new route for the chatbot
app.post('/api/chat', handleChat);

// --- ADMIN ROUTES ---
app.post('/api/admin/login', adminLogin);
app.get('/api/admin/applications', getApplications);
app.get('/api/admin/applications/:id', getApplicationById);
app.post('/api/admin/applications/:id/adjudicate', adjudicateApplication);

// Start the server
app.listen(port, () => {
  console.log(`🚀 Backend server is running at http://localhost:${port}`);
});