// backend/src/index.ts

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
// 1. Import the new handleChat function
import { extractDocument, verifySelfieWithAI, assessRiskWithAI, handleChat } from './controllers/geminiController.js';

// Load environment variables
dotenv.config();

const app = express();
const port = process.env.PORT || 8000;

// Middleware Setup
app.use(cors({ origin: 'http://localhost:3000' })); 
app.use(express.json());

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


// Start the server
app.listen(port, () => {
  console.log(`🚀 Backend server is running at http://localhost:${port}`);
});