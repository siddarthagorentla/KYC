# Admin Portal - KYC Verification System

## Overview

The Admin Portal is a secure interface for bank staff and compliance officers to review, manage, and manually adjudicate
KYC applications. It provides comprehensive application management capabilities with full transparency and audit trails.

## Features

### 1. **Secure Authentication**

- Username/password login system
- Session management with token storage
- Protected routes (admin-only access)

**Demo Credentials:**

- Username: `admin`
- Password: `admin123`

### 2. **Dashboard & Statistics**

- Real-time application metrics
- Total, Pending, Approved, and Rejected counts
- Visual stat cards with color coding
- Auto-refresh every 30 seconds

### 3. **Application Queues**

- **All Applications**: Complete list of all submissions
- **Pending Review**: Applications flagged for manual review
- **Approved**: Successfully verified applications
- **Rejected**: Failed verification applications
- Filterable tabs with live counts
- Sorted by submission date (newest first)

### 4. **Detailed Application View**

Each application displays:

- **Status Banner**: Current status with color coding
- **Document Images**:
    - ID Document (full-size view)
    - Selfie (full-size view)
    - Address Proof (full-size view)
- **Extracted Data**:
    - Identity information (name, DOB, document ID)
    - Address details
    - Selfie verification results (match status, confidence, notes)
    - Risk assessment (level, AI justification)
- **Complete Audit Trail**: Timestamped log of all AI decisions
- **Manual Review History**: If previously reviewed by staff

### 5. **Manual Adjudication Controls**

For applications with "Pending Review" status:

- **Approve** or **Reject** buttons
- **Mandatory Notes Field**: Staff must provide reasoning
- **Submit Decision**: Updates status and logs review
- All actions are tracked in the audit trail

## Architecture

### Backend Components

#### `backend/src/models/applicationStore.ts`

```typescript
- In-memory storage for KYC applications
- Application interface with all required fields
- Production-ready structure (use database in prod)
```

#### `backend/src/controllers/adminController.ts`

```typescript
- adminLogin(): Authentication endpoint
- getApplications(): Fetch all/filtered applications
- getApplicationById(): Get single application details
- adjudicateApplication(): Manual approve/reject
```

#### `backend/src/controllers/geminiController.ts`

```typescript
Updated assessRiskWithAI() to:
- Accept document images as base64
- Accept audit log array
- Save complete application to store
- Return applicationId with risk profile
```

### Frontend Components

#### `frontend/admin/Admin.tsx`

- Main entry point for admin portal
- Handles authentication state
- Routes between login and dashboard

#### `frontend/admin/AdminLogin.tsx`

- Secure login form
- Error handling
- Token storage

#### `frontend/admin/AdminDashboard.tsx`

- Statistics overview
- Filter tabs (All/Pending/Approved/Rejected)
- Application grid layout
- Auto-refresh functionality

#### `frontend/admin/ApplicationCard.tsx`

- Compact application summary
- Status indicators
- Quick info (risk level, face match)
- Click to view details

#### `frontend/admin/ApplicationDetailModal.tsx`

- Full-screen modal with all application data
- Document image gallery
- Complete data sections
- Audit log viewer
- Manual adjudication interface (for pending apps)

#### `frontend/services/adminService.ts`

- API client for admin endpoints
- Type-safe request/response handling
- Error management

## API Endpoints

### POST `/api/admin/login`

**Body:**

```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**

```json
{
  "success": true,
  "token": "admin-session-token",
  "message": "Login successful"
}
```

### GET `/api/admin/applications?status=<optional>`

**Query Params:**

- `status` (optional): "Pending Review", "Approved", or "Rejected"

**Response:** Array of applications

### GET `/api/admin/applications/:id`

**Response:** Single application object

### POST `/api/admin/applications/:id/adjudicate`

**Body:**

```json
{
  "decision": "Approved",  // or "Rejected"
  "notes": "Manual review notes explaining the decision"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Application adjudicated successfully",
  "application": { /* updated application */ }
}
```

## How to Use

### For Customers

1. Visit `http://localhost:3000`
2. Complete the normal KYC verification process
3. Submit application

### For Admin Staff

1. Visit `http://localhost:3000/admin`
2. Login with credentials (admin/admin123)
3. View dashboard with all applications
4. Filter by status using tabs
5. Click any application card to view details
6. For "Pending Review" applications:
    - Review all extracted data
    - Examine document images
    - Check audit trail
    - Select Approve or Reject
    - **Must** provide notes explaining decision
    - Submit decision
7. Application is updated and customer can see new status

## Data Flow

```
Customer Submission (Frontend)
    ↓
Extract & Verify Documents (Backend AI)
    ↓
Capture Selfie & Verify Face (Backend AI)
    ↓
Risk Assessment (Backend AI)
    ↓
Save Application to Store (Backend)
    ↓
Admin Portal Lists Applications
    ↓
Staff Reviews & Adjudicates
    ↓
Status Updated in Store
    ↓
Customer Sees Updated Status
```

## Security Considerations

### Current Implementation (Demo)

- Hardcoded admin credentials
- Simple token-based auth
- In-memory storage
- No encryption at rest

### Production Recommendations

1. **Authentication**:
    - Use proper JWT tokens
    - Implement token refresh
    - Add role-based access control (RBAC)
    - Use OAuth2/SAML for enterprise SSO

2. **Authorization**:
    - Verify token on every request
    - Add middleware for protected routes
    - Implement different admin roles (reviewer, approver, auditor)

3. **Data Storage**:
    - Use PostgreSQL/MongoDB for persistence
    - Encrypt sensitive data at rest
    - Store images in secure object storage (S3, Azure Blob)
    - Implement data retention policies

4. **Audit & Compliance**:
    - Log all admin actions to immutable log
    - Implement data access tracking
    - Add GDPR compliance features (data export, deletion)
    - Regular security audits

5. **API Security**:
    - Rate limiting on all endpoints
    - Input validation and sanitization
    - HTTPS only
    - CORS properly configured
    - Add API versioning

## Testing

### Manual Testing Steps

1. Submit several KYC applications as a customer
2. Ensure some result in "Pending Review" status
3. Login to admin portal
4. Verify all applications appear in dashboard
5. Test filtering by each status
6. Open application details
7. Verify all images load correctly
8. Check extracted data accuracy
9. Test manual adjudication
10. Verify status updates reflect immediately
11. Check audit log includes manual review entry

### Production Testing

- Unit tests for all admin controllers
- Integration tests for API endpoints
- E2E tests for admin workflow
- Load testing for dashboard performance
- Security penetration testing

## Future Enhancements

1. **Advanced Search & Filtering**:
    - Search by name, document ID
    - Filter by date range
    - Sort by various fields

2. **Bulk Actions**:
    - Approve/reject multiple applications
    - Export selected applications to CSV

3. **Analytics Dashboard**:
    - Approval/rejection trends
    - Average processing time
    - AI accuracy metrics
    - Reviewer performance stats

4. **Notifications**:
    - Real-time alerts for new pending applications
    - Email notifications to customers on status change
    - In-app notification system

5. **Document Verification Tools**:
    - Zoom/pan on document images
    - Side-by-side comparison view
    - Highlight detected anomalies

6. **Collaboration**:
    - Assign applications to specific reviewers
    - Add comments/notes visible to other admins
    - Escalation workflows

7. **Compliance Reports**:
    - Generate audit reports
    - SLA tracking
    - Regulatory compliance dashboards

## Troubleshooting

### Applications Not Appearing

- Check backend is running on port 8000
- Verify applications are being saved in `assessRiskWithAI()`
- Check browser console for API errors

### Login Not Working

- Verify credentials: admin/admin123
- Check backend `/api/admin/login` endpoint
- Clear localStorage and retry

### Images Not Loading

- Ensure images are being converted to base64 in App.tsx
- Check image data is being sent in `assessRisk()` call
- Verify images are stored in application object

### Manual Review Not Working

- Ensure notes field is filled
- Check decision is selected (Approve/Reject)
- Verify API call completes successfully

## License & Credits

Part of the AI-Powered KYC Verification System
Built with React, TypeScript, Express, and Google Gemini AI

© 2024 SecureBank Inc. All rights reserved.
