# Quick Start Guide - KYC Verification System

## 🚀 Getting Started in 5 Minutes

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Step 1: Install Dependencies

#### Backend

```bash
cd backend
npm install
```

#### Frontend

```bash
cd frontend
npm install
```

### Step 2: Configure Environment Variables

#### Backend (.env)

The file `backend/.env` should already contain:

```
PORT=8000
GEMINI_API_KEY="YOUR_API_KEY_HERE"
```

Make sure your Gemini API key is set.

#### Frontend (.env)

The file `frontend/.env` should contain:

```
GEMINI_API_KEY="YOUR_API_KEY_HERE"
```

### Step 3: Start Both Servers

#### Terminal 1 - Backend

```bash
cd backend
npm run dev
```

Backend will run on `http://localhost:8000`

#### Terminal 2 - Frontend

```bash
cd frontend
npm run dev
```

Frontend will run on `http://localhost:3000`

### Step 4: Test the Application

#### Customer Portal (KYC Verification)

1. Open browser to `http://localhost:3000`
2. Upload an ID document (use sample images or real documents)
3. Take a selfie (allow camera access)
4. Upload address proof
5. Review extracted data
6. Submit for verification
7. See your result (Approved/Pending Review/Rejected)

#### Admin Portal

1. Open browser to `http://localhost:3000/admin`
2. Login with:
    - Username: `admin`
    - Password: `admin123`
3. View dashboard with application statistics
4. Click on any "Pending Review" application
5. Review all documents and extracted data
6. Select Approve or Reject
7. Add mandatory review notes
8. Submit decision

## 📁 Project Structure

```
kyc_project_2/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── geminiController.ts    # AI processing logic
│   │   │   └── adminController.ts     # Admin API handlers
│   │   ├── models/
│   │   │   └── applicationStore.ts    # In-memory storage
│   │   └── index.ts                   # Express server
│   ├── package.json
│   └── .env
│
└── frontend/
    ├── admin/
    │   ├── Admin.tsx                  # Admin portal entry
    │   ├── AdminLogin.tsx             # Login page
    │   ├── AdminDashboard.tsx         # Main dashboard
    │   ├── ApplicationCard.tsx        # Application list item
    │   └── ApplicationDetailModal.tsx # Detail view & adjudication
    ├── components/
    │   ├── FileUpload.tsx
    │   ├── SelfieCaptureStep.tsx
    │   ├── ReviewStep.tsx
    │   ├── ResultStep.tsx
    │   └── Chatbot.tsx
    ├── services/
    │   ├── geminiService.ts           # Customer API client
    │   └── adminService.ts            # Admin API client
    ├── App.tsx                        # Customer KYC flow
    ├── Router.tsx                     # Simple routing
    ├── index.tsx                      # App entry point
    └── package.json
```

## 🎯 Key Features Implemented

### Customer Portal

- ✅ Multi-step KYC workflow
- ✅ AI document extraction (ID & Address)
- ✅ Live selfie capture with face verification
- ✅ Real-time validation feedback
- ✅ Risk assessment with transparent reasoning
- ✅ Complete audit trail
- ✅ AI chatbot assistant
- ✅ Dark mode support

### Admin Portal (NEW!)

- ✅ Secure authentication
- ✅ Dashboard with live statistics
- ✅ Filterable application queues
- ✅ Detailed application viewer
- ✅ Full-size document images
- ✅ Manual adjudication interface
- ✅ Mandatory review notes
- ✅ Audit trail viewer
- ✅ Auto-refresh (30s intervals)

## 🔑 Admin Credentials

```
Username: admin
Password: admin123
```

⚠️ **IMPORTANT**: Change these in `backend/src/controllers/adminController.ts` for production!

## 📊 Testing the Full Workflow

### Scenario 1: Automatic Approval (Low Risk)

1. Use clear, high-quality documents
2. Ensure name matches exactly on ID and address proof
3. Take a clear selfie matching your ID photo
4. ✅ Result: Instant approval

### Scenario 2: Manual Review (Medium Risk)

1. Use slightly unclear documents OR
2. Have minor name discrepancies OR
3. Get "Medium" confidence on face match
4. ⚠️ Result: Pending Review
5. Login to admin portal
6. Manually review and adjudicate

### Scenario 3: Rejection (High Risk)

1. Use completely different person's selfie
2. Use invalid/fake-looking documents
3. ❌ Result: Automatic rejection

## 🛠️ Development Tips

### Hot Reload

Both backend and frontend support hot reload:

- Backend: Uses `tsx watch` (automatically restarts on changes)
- Frontend: Uses Vite HMR (instant updates in browser)

### API Testing

Test admin endpoints with curl:

```bash
# Login
curl -X POST http://localhost:8000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Get all applications
curl http://localhost:8000/api/admin/applications

# Get pending applications only
curl "http://localhost:8000/api/admin/applications?status=Pending%20Review"
```

### Debugging

- Backend logs: Check terminal running backend
- Frontend errors: Open browser DevTools console
- Network requests: Use browser Network tab
- Check application store: `applications` Map in `applicationStore.ts`

## 🔐 Security Notes

This is a **DEMO implementation**. For production:

1. **Replace hardcoded credentials** with proper authentication
2. **Use a real database** instead of in-memory storage
3. **Implement JWT tokens** with expiration and refresh
4. **Add HTTPS** for all communications
5. **Encrypt sensitive data** at rest and in transit
6. **Add rate limiting** to prevent abuse
7. **Implement RBAC** (Role-Based Access Control)
8. **Add comprehensive logging** and monitoring

## 📚 Additional Documentation

- [ADMIN_PORTAL_README.md](./ADMIN_PORTAL_README.md) - Complete admin portal documentation
- [backend/README.md](./backend/README.md) - Backend API documentation
- [frontend/README.md](./frontend/README.md) - Frontend setup guide

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 8000 (backend)
npx kill-port 8000

# Kill process on port 3000 (frontend)
npx kill-port 3000
```

### Module Not Found Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### CORS Errors

Ensure backend CORS is configured for `http://localhost:3000`
(Already set in `backend/src/index.ts`)

### Images Not Displaying in Admin Portal

1. Check that images are being converted to base64 in `App.tsx`
2. Verify `assessRisk` is sending image data
3. Check browser console for image load errors

## 🎉 Success!

If you see:

- ✅ Backend server running on port 8000
- ✅ Frontend running on port 3000
- ✅ Customer portal loads and accepts uploads
- ✅ Admin portal login works
- ✅ Applications appear in admin dashboard

You're all set! 🚀

## 📞 Support

For issues or questions:

1. Check the troubleshooting section
2. Review the detailed documentation
3. Check browser console and server logs
4. Verify all environment variables are set

---

**Built with ❤️ using React, TypeScript, Express, and Google Gemini AI**
