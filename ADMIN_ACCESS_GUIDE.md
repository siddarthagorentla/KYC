# 🔐 Admin Dashboard Access Guide

## Quick Access

### **Admin Portal URL**

```
http://localhost:3000/admin
```

### **Login Credentials**

- **Username:** `admin`
- **Password:** `admin123`

---

## 📍 Two Different Portals

Your KYC application has **TWO separate portals**:

### 1. **Customer Portal** (What you see now)

- **URL:** `http://localhost:3000`
- **Purpose:** For customers to submit KYC applications
- **Features:**
    - Upload ID document
    - Take selfie
    - Upload address proof
    - Review and submit

### 2. **Admin Portal** (Staff dashboard)

- **URL:** `http://localhost:3000/admin`
- **Purpose:** For bank staff to review applications
- **Features:**
    - View all applications
    - Filter by status (Pending/Approved/Rejected)
    - Review detailed application data
    - Manually approve/reject pending cases
    - View AI decisions and audit trails

---

## 🚀 Step-by-Step Access

### Step 1: Make Sure Servers Are Running

**Backend:**

```bash
cd backend
npm run dev
# Should show: 🚀 Backend server is running at http://localhost:8000
```

**Frontend:**

```bash
cd frontend
npm run dev
# Should show: Local: http://localhost:3000/
```

### Step 2: Access Admin Portal

1. Open your browser
2. Go to: **`http://localhost:3000/admin`**
3. You'll see the admin login page

### Step 3: Login

- Enter **username:** `admin`
- Enter **password:** `admin123`
- Click **"Sign In"**

### Step 4: Explore Dashboard

After login, you'll see:

- **Statistics cards** at the top (Total, Pending, Approved, Rejected)
- **Filter buttons** to sort applications
- **Application list** with cards
- **Click any card** to see full details and approve/reject

---

## 🎯 What You Can Do in Admin Portal

### View Applications

- See all submitted KYC applications
- Filter by status (All, Pending Review, Approved, Rejected)
- Search by name or application ID

### Review Details

Click any application card to see:

- ✅ Personal information (Name, DOB, Document ID, Address)
- ✅ Full-size ID document image
- ✅ Full-size address proof image
- ✅ Selfie photo
- ✅ AI-generated audit trail
- ✅ Risk assessment and justification

### Manual Adjudication

For "Pending Review" applications:

- ✅ Approve or Reject manually
- ✅ Add mandatory notes explaining decision
- ✅ Updates application status immediately

---

## 🔄 Testing the Full Workflow

### Step 1: Submit a Customer Application

1. Go to `http://localhost:3000`
2. Upload ID document
3. Take selfie
4. Upload address proof
5. Review and submit

### Step 2: View in Admin Portal

1. Go to `http://localhost:3000/admin`
2. Login with `admin` / `admin123`
3. You'll see the submitted application
4. Click to view details
5. If status is "Pending Review", manually approve or reject

---

## 🐛 Troubleshooting

### Issue: "Cannot access /admin"

**Solution:** Make sure the frontend is running

```bash
cd frontend
npm run dev
```

### Issue: Login doesn't work

**Solution:**

- Use exactly: `admin` (lowercase, no spaces)
- Password: `admin123` (no spaces)
- Backend must be running for authentication

### Issue: No applications showing

**Solution:**

1. First submit a customer application at `http://localhost:3000`
2. Then refresh the admin dashboard
3. Applications are stored in-memory (will be lost if backend restarts)

### Issue: Can't see images

**Solution:**

- Make sure you upload actual image files (not placeholders)
- Images are sent as base64 to backend and stored

---

## 📂 Admin Files Location

All admin portal files are in:

```
frontend/admin/
├── Admin.tsx                      # Main entry point
├── AdminLogin.tsx                 # Login page
├── AdminDashboard.tsx            # Dashboard with stats
├── ApplicationCard.tsx           # Application list cards
└── ApplicationDetailModal.tsx    # Full detail view & adjudication
```

---

## 🔐 Security Notes

**⚠️ IMPORTANT FOR PRODUCTION:**

The current authentication is **demo only**:

- Hardcoded credentials
- No JWT tokens
- No session management
- No HTTPS

**For production, implement:**

1. Real authentication system (JWT, OAuth)
2. Secure password hashing (bcrypt)
3. HTTPS/SSL
4. Role-based access control
5. Session timeout
6. CSRF protection
7. Rate limiting

---

## 📸 What You Should See

### Admin Login Page

```
┌─────────────────────────────┐
│   🔒 Admin Portal Login     │
│                             │
│   Username: [admin____]     │
│   Password: [••••••••]      │
│                             │
│   [Sign In Button]          │
└─────────────────────────────┘
```

### Admin Dashboard

```
┌────────────────────────────────────────────────┐
│  [Admin Portal Header]              [Logout]   │
├────────────────────────────────────────────────┤
│  📊 Statistics                                  │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐         │
│  │Total │ │Pending│ │Approved│ │Rejected│     │
│  │  5   │ │  2   │ │   2   │ │   1   │         │
│  └──────┘ └──────┘ └──────┘ └──────┘         │
├────────────────────────────────────────────────┤
│  [All] [Pending] [Approved] [Rejected]         │
├────────────────────────────────────────────────┤
│  Application Cards...                          │
│  ┌────────────────────────┐                    │
│  │ John Doe               │                    │
│  │ ID: ABC123            │                    │
│  │ Status: Pending       │                    │
│  │ Risk: Low             │                    │
│  └────────────────────────┘                    │
└────────────────────────────────────────────────┘
```

---

## 🎉 Quick Test

**1. Open two browser tabs:**

- Tab 1: `http://localhost:3000` (Customer)
- Tab 2: `http://localhost:3000/admin` (Admin)

**2. In Tab 1 (Customer):**

- Submit a KYC application

**3. In Tab 2 (Admin):**

- Login and see the application appear
- Click to review details
- Approve or reject it

---

## 📞 Need Help?

If you still can't access the admin portal:

1. **Check the URL carefully:** `http://localhost:3000/admin` (with `/admin`)
2. **Make sure both servers are running**
3. **Try clearing browser cache**
4. **Check browser console for errors** (F12)
5. **Verify files exist** in `frontend/admin/` folder

---

## ✅ Summary

- **Customer Portal:** `http://localhost:3000`
- **Admin Portal:** `http://localhost:3000/admin`
- **Credentials:** `admin` / `admin123`
- **Two separate interfaces** for different user roles
- **Simple routing** based on URL path

**Just type `/admin` at the end of your URL and you'll see the login page!** 🚀