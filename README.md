# 🔐 AI-Powered KYC Verification System

> **An intelligent, end-to-end Know Your Customer (KYC) application powered by Google Gemini AI**

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Gemini AI](https://img.shields.io/badge/Google_Gemini-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Running the Application](#-running-the-application)
- [API Documentation](#-api-documentation)
- [Security Features](#-security-features)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

This **AI-Powered KYC Verification System** automates the customer onboarding process using advanced artificial
intelligence. It leverages Google's Gemini AI for document analysis, facial recognition, and risk assessment, making
identity verification fast, secure, and compliant.

### Key Highlights

- **🤖 AI-Powered**: Uses Google Gemini 2.5 Flash for intelligent document processing
- **📄 Document Verification**: Automatic extraction and validation of ID cards and address proofs
- **👤 Face Matching**: Compares ID photo with live selfie for identity verification
- **⚖️ Risk Assessment**: Real-time risk profiling with automated decision-making
- **🔐 Secure**: JWT authentication, bcrypt password hashing, and data encryption
- **💬 AI Chatbot**: Interactive assistant to guide users through the KYC process
- **📊 Admin Dashboard**: Comprehensive application management and review system
- **🌓 Dark Mode**: Modern UI with theme support

---

## ✨ Features

### User Features

- ✅ Multi-step KYC form with progress tracking
- ✅ Document upload (ID card, address proof)
- ✅ Live selfie capture with webcam
- ✅ AI-powered document data extraction
- ✅ Real-time verification status
- ✅ Instant low-risk approval
- ✅ Interactive AI chatbot for assistance
- ✅ Dark/Light theme toggle
- ✅ Fully responsive design

### Admin Features

- ✅ Secure JWT-based authentication
- ✅ Dashboard with real-time statistics
- ✅ Application filtering and search
- ✅ Detailed application review
- ✅ Approve/Reject with notes
- ✅ Comprehensive audit trail
- ✅ Risk level visualization
- ✅ Document preview and zoom

### AI Capabilities

- 🧠 **OCR & Data Extraction**: Automatically extracts name, DOB, ID number, address
- 🧠 **Document Authenticity**: Validates document quality and authenticity
- 🧠 **Face Matching**: Compares facial features between ID and selfie
- 🧠 **Liveness Detection**: Ensures selfie is from a real person
- 🧠 **Risk Scoring**: Assigns risk levels (Low, Medium, High)
- 🧠 **Conversational AI**: Provides contextual help and guidance

---

## 🛠️ Technology Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.3.1 | UI Framework |
| **TypeScript** | 5.6.2 | Type Safety |
| **Vite** | 6.0.1 | Build Tool |
| **Tailwind CSS** | 3.4.15 | Styling |
| **Framer Motion** | 11.11.17 | Animations |
| **Axios** | Latest | HTTP Client |
| **Lucide React** | 0.460.0 | Icons |

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 18+ | Runtime |
| **Express.js** | 4.21.1 | Web Framework |
| **TypeScript** | 5.x | Type Safety |
| **PostgreSQL** | 17.x | Database |
| **Gemini AI** | 2.5-flash | AI Processing |
| **JWT** | Latest | Authentication |
| **Bcrypt** | Latest | Password Hashing |
| **Multer** | 1.4.5 | File Upload |

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────┐
│                   CLIENT LAYER                       │
│  ┌─────────────────────────────────────────────┐   │
│  │  React SPA (Vite + TypeScript)              │   │
│  │  - Landing Page                              │   │
│  │  - Multi-step KYC Form                      │   │
│  │  - Admin Dashboard                           │   │
│  │  - Chatbot Interface                        │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
                       ↕ REST API (JWT Auth)
┌─────────────────────────────────────────────────────┐
│                APPLICATION LAYER                     │
│  ┌─────────────────────────────────────────────┐   │
│  │  Express.js Server (Node.js + TypeScript)   │   │
│  │  - Controllers (Gemini, Admin)              │   │
│  │  - Repositories (Database Layer)            │   │
│  │  - Middleware (Auth, CORS)                  │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
                       ↕ SQL Queries
┌─────────────────────────────────────────────────────┐
│                   DATA LAYER                         │
│  ┌─────────────────────────────────────────────┐   │
│  │  PostgreSQL Database                         │   │
│  │  - kyc_applications                         │   │
│  │  - documents                                 │   │
│  │  - extracted_data                           │   │
│  │  - selfie_verifications                     │   │
│  │  - risk_assessments                         │   │
│  │  - audit_logs                               │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
                       ↕ API Calls
┌─────────────────────────────────────────────────────┐
│                EXTERNAL SERVICES                     │
│  ┌─────────────────────────────────────────────┐   │
│  │  Google Gemini AI                           │   │
│  │  - Document Analysis                        │   │
│  │  - Face Verification                        │   │
│  │  - Risk Assessment                          │   │
│  │  - Chatbot                                  │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher)
- **PostgreSQL** (v12.0 or higher)
- **Git**

### Get Your API Keys

1. **Google Gemini API Key**
    - Visit: https://aistudio.google.com/apikey
    - Sign in with your Google account
    - Create a new API key
    - Copy the key for configuration

---

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/kyc-verification-system.git
cd kyc-verification-system
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

---

## ⚙️ Configuration

### Backend Configuration

1. **Create `.env` file** in the `backend` directory:

```bash
cd backend
cp .env.example .env
```

2. **Edit `backend/.env`** with your configuration:

```env
# Server Configuration
PORT=8000

# Gemini API Key (REQUIRED)
GEMINI_API_KEY=your_gemini_api_key_here

# JWT Secret (Change in production!)
JWT_SECRET=your_super_secret_jwt_key_here

# PostgreSQL Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=kyc_database
DB_USER=postgres
DB_PASSWORD=your_postgres_password
```

### Frontend Configuration

1. **Create `.env` file** in the `frontend` directory:

```bash
cd frontend
cp .env.example .env
```

2. **Edit `frontend/.env`**:

```env
VITE_API_URL=http://localhost:8000
```

### Database Setup

1. **Start PostgreSQL Service**

```bash
# Windows
net start postgresql-x64-17

# macOS
brew services start postgresql

# Linux
sudo systemctl start postgresql
```

2. **Create Database**

```bash
psql -U postgres
CREATE DATABASE kyc_database;
\q
```

3. **Run Database Schema**

```bash
cd backend
psql -U postgres -d kyc_database -f database/schema.sql
```

---

## 🎮 Running the Application

### Option 1: Run Both Servers

**Terminal 1 - Backend:**

```bash
cd backend
npm run dev
```

Expected output:

```
🚀 Backend server is running at http://localhost:8000
✅ Database connected successfully
✅ PostgreSQL database connected - data will be persisted
```

**Terminal 2 - Frontend:**

```bash
cd frontend
npm run dev
```

Expected output:

```
VITE v6.0.1  ready in XXX ms

➜  Local:   http://localhost:3000/
```

### Option 2: Build for Production

**Backend:**

```bash
cd backend
npm run build
npm start
```

**Frontend:**

```bash
cd frontend
npm run build
npm run preview
```

---

## 🌐 Access the Application

- **User Portal**: http://localhost:3000
- **Admin Portal**: http://localhost:3000/#/admin/login
- **Backend API**: http://localhost:8000

### Default Admin Credentials

```
Username: admin
Password: admin123
```

⚠️ **IMPORTANT**: Change these credentials in production!

---

## 📡 API Documentation

### Public Endpoints

#### 1. Extract Document Data

```http
POST /api/gemini/extract-document
Content-Type: multipart/form-data

Body:
- file: <file>
- documentType: "ID" | "Address Proof"

Response:
{
  "fullName": "John Doe",
  "dateOfBirth": "1990-01-01",
  "documentId": "ABC123456",
  "isValid": true,
  "validationNotes": "Document appears authentic"
}
```

#### 2. Verify Selfie

```http
POST /api/gemini/verify-selfie
Content-Type: multipart/form-data

Body:
- idFile: <file>
- selfieFile: <file>

Response:
{
  "isMatch": true,
  "confidence": "high",
  "notes": "Facial features match with high confidence"
}
```

#### 3. Assess Risk

```http
POST /api/gemini/assess-risk
Content-Type: application/json

Body:
{
  "idData": {...},
  "addressData": {...},
  "selfieResult": {...}
}

Response:
{
  "riskLevel": "low",
  "justification": "All documents verified successfully",
  "applicationId": "uuid"
}
```

#### 4. Chatbot

```http
POST /api/gemini/chat
Content-Type: application/json

Body:
{
  "message": "What documents do I need?",
  "history": []
}

Response:
{
  "response": "You need a valid ID card and address proof..."
}
```

### Admin Endpoints (Requires Authentication)

#### 5. Admin Login

```http
POST /api/admin/login
Content-Type: application/json

Body:
{
  "username": "admin",
  "password": "admin123"
}

Response:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "1",
    "username": "admin",
    "role": "admin",
    "email": "admin@kyc.com"
  }
}
```

#### 6. Get All Applications

```http
GET /api/admin/applications?status=pending_review
Authorization: Bearer <token>

Response:
[
  {
    "id": "uuid",
    "status": "pending_review",
    "submittedAt": "2025-11-01T10:00:00Z",
    "idData": {...},
    "riskProfile": {...}
  }
]
```

#### 7. Update Application Status

```http
POST /api/admin/applications/:id/decision
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "decision": "approved",
  "notes": "All documents verified"
}

Response:
{
  "success": true,
  "application": {...}
}
```

---

## 🔐 Security Features

### Phase 1 Implemented (Current)

✅ **JWT Authentication**

- Token-based authentication
- 24-hour token expiration
- Secure token storage

✅ **Password Security**

- Bcrypt hashing (10 rounds)
- Password visibility toggle
- Secure credential storage

✅ **API Security**

- CORS configuration
- Request validation
- Error sanitization

✅ **Database Security**

- Parameterized queries (SQL injection prevention)
- Connection pooling
- Transaction support

### Recommended for Production

⚠️ **Must Implement Before Production:**

1. **HTTPS/TLS** - Enable SSL certificates
2. **Rate Limiting** - Prevent DDoS attacks
3. **Input Sanitization** - XSS prevention
4. **API Key Rotation** - Regular key updates
5. **CSRF Protection** - Token-based protection
6. **File Scanning** - Malware detection
7. **Data Encryption** - At rest and in transit
8. **Audit Logging** - Complete activity tracking
9. **MFA** - Multi-factor authentication
10. **Penetration Testing** - Regular security audits

---

## 📁 Project Structure

```
kyc-verification-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts          # Database configuration
│   │   ├── controllers/
│   │   │   ├── geminiController.ts  # AI processing logic
│   │   │   └── adminController.ts   # Admin operations
│   │   ├── middleware/
│   │   │   └── auth.ts              # JWT authentication
│   │   ├── models/
│   │   │   └── applicationStore.ts  # Data models
│   │   ├── repositories/
│   │   │   └── applicationRepository.ts  # Database operations
│   │   └── index.ts                 # Server entry point
│   ├── database/
│   │   └── schema.sql               # PostgreSQL schema
│   ├── .env                         # Environment variables
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── admin/
│   │   ├── Admin.tsx
│   │   ├── AdminLogin.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── ApplicationCard.tsx
│   │   └── ApplicationDetailModal.tsx
│   ├── components/
│   │   ├── icons/                   # SVG icon components
│   │   ├── LandingPage.tsx
│   │   ├── Stepper.tsx
│   │   ├── FileUpload.tsx
│   │   ├── SelfieCaptureStep.tsx
│   │   ├── ReviewStep.tsx
│   │   ├── ResultStep.tsx
│   │   ├── Chatbot.tsx
│   │   ├── AuditTrail.tsx
│   │   └── ThemeToggle.tsx
│   ├── context/
│   │   └── KYCContext.tsx           # Global state
│   ├── services/
│   │   ├── geminiService.ts         # API client
│   │   └── adminService.ts          # Admin API client
│   ├── App.tsx                      # Main application
│   ├── Router.tsx                   # Route configuration
│   ├── index.tsx                    # Entry point
│   ├── types.ts                     # TypeScript types
│   ├── package.json
│   └── tsconfig.json
│
├── .gitignore
├── README.md
└── LICENSE
```

---

## 🧪 Testing

### Manual Testing

1. **User Flow Test**
    - Visit http://localhost:3000
    - Click "Start Verification"
    - Fill personal information
    - Upload ID and address proof
    - Capture selfie
    - Review and submit
    - Check results

2. **Admin Flow Test**
    - Visit http://localhost:3000/#/admin/login
    - Login with admin/admin123
    - View applications
    - Filter by status
    - Click application to review
    - Approve/Reject with notes

### Future: Automated Testing

```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
```

---

## 🐛 Troubleshooting

### Backend won't start

```bash
# Check if port 8000 is already in use
netstat -ano | findstr :8000

# Kill the process if needed
taskkill /PID <process_id> /F
```

### Database connection fails

```bash
# Check PostgreSQL service status
# Windows:
net start postgresql-x64-17

# Verify connection
psql -U postgres -d kyc_database
```

### Frontend build errors

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf .vite
```

### Gemini API errors

- Verify API key is correct
- Check API quota: https://console.cloud.google.com
- Ensure model name is `gemini-2.5-flash`

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write meaningful commit messages
- Add comments for complex logic
- Update documentation
- Test your changes thoroughly

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

- **Your Name** - *Initial work* - [GitHub](https://github.com/yourusername)

---

## 🙏 Acknowledgments

- Google Gemini AI for powerful AI capabilities
- React community for amazing tools
- PostgreSQL team for robust database
- All contributors and users

---

## 📧 Contact

For questions or support:

- Email: your.email@example.com
- GitHub Issues: https://github.com/yourusername/kyc-verification-system/issues

---

## 🗺️ Roadmap

### Phase 2 (Planned)

- [ ] Data encryption at rest and in transit
- [ ] Comprehensive audit logging
- [ ] Explainable AI decisions
- [ ] Email/SMS notifications
- [ ] Multi-language support

### Phase 3 (Future)

- [ ] Advanced risk scoring with ML
- [ ] Sanctions screening integration
- [ ] Document tampering detection
- [ ] Mobile app (React Native)
- [ ] Blockchain-based verification

---

<div align="center">

**⭐ Star this repo if you find it helpful!**

Made with ❤️ using React, Node.js, and Gemini AI

</div>
