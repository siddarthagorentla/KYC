# Simple AI System Architecture Diagram

## For Hackathon Presentation

---

## **Option 1: High-Level System Overview (Simplest)**

```mermaid
flowchart LR
    A[Customer] --> B[Web Application]
    B --> C[API Server]
    C --> D[Gemini AI]
    C --> E[Database]
    D --> C
    E --> C
    C --> B
    B --> A
    
    style A fill:#6366f1,stroke:#4338ca,color:#fff
    style B fill:#8b5cf6,stroke:#6d28d9,color:#fff
    style C fill:#ec4899,stroke:#be185d,color:#fff
    style D fill:#f59e0b,stroke:#d97706,color:#fff
    style E fill:#10b981,stroke:#059669,color:#fff
```

---

## **Option 2: 3-Tier Architecture (Recommended)**

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[Customer Portal]
        B[Admin Dashboard]
    end
    
    subgraph "Backend Layer"
        C[Express API Server]
        D[Gemini AI Service]
        E[Fraud Detection]
    end
    
    subgraph "Data Layer"
        F[(PostgreSQL Database)]
    end
    
    A --> C
    B --> C
    C --> D
    C --> E
    C --> F
    D --> F
    E --> F
    
    style A fill:#6366f1,stroke:#4338ca,color:#fff
    style B fill:#6366f1,stroke:#4338ca,color:#fff
    style C fill:#8b5cf6,stroke:#6d28d9,color:#fff
    style D fill:#ec4899,stroke:#be185d,color:#fff
    style E fill:#f59e0b,stroke:#d97706,color:#fff
    style F fill:#10b981,stroke:#059669,color:#fff
```

---

## **Option 3: AI Automation Flow (Best for AI Focus)**

```mermaid
flowchart TD
    Start[Customer Submits Application] --> Upload[Upload ID Document]
    Upload --> AI1[Gemini AI:<br/>Extract Data]
    AI1 --> Selfie[Capture Selfie]
    Selfie --> AI2[Gemini AI:<br/>Face Match]
    AI2 --> Risk[Gemini AI:<br/>Risk Assessment]
    Risk --> Decision{Risk Level?}
    
    Decision -->|Low| Approve[✓ Auto-Approved]
    Decision -->|Medium/High| Review[→ Manual Review]
    
    Approve --> Done[Notify Customer]
    Review --> Admin[Admin Reviews]
    Admin --> Done
    
    style Start fill:#6366f1,stroke:#4338ca,color:#fff
    style AI1 fill:#ec4899,stroke:#be185d,color:#fff
    style AI2 fill:#ec4899,stroke:#be185d,color:#fff
    style Risk fill:#ec4899,stroke:#be185d,color:#fff
    style Approve fill:#10b981,stroke:#059669,color:#fff
    style Review fill:#fbbf24,stroke:#f59e0b,color:#000
    style Done fill:#6366f1,stroke:#4338ca,color:#fff
```

---

## **Option 4: End-to-End System (Balanced Detail)**

```mermaid
graph LR
    A[Customer] -->|Submits KYC| B[React Frontend]
    B -->|REST API| C[Express Backend]
    
    C -->|1. Extract| D[Gemini AI]
    C -->|2. Verify| D
    C -->|3. Assess Risk| D
    
    C -->|4. Check Fraud| E[Fraud Detection]
    C -->|5. Store| F[(Database)]
    
    C -->|6. Decision| G{Auto-Approve?}
    G -->|Yes| H[Email/SMS]
    G -->|No| I[Admin Review]
    
    H --> A
    I -->|Approve/Reject| H
    
    style A fill:#6366f1,stroke:#4338ca,color:#fff
    style B fill:#8b5cf6,stroke:#6d28d9,color:#fff
    style C fill:#ec4899,stroke:#be185d,color:#fff
    style D fill:#f59e0b,stroke:#d97706,color:#fff
    style F fill:#10b981,stroke:#059669,color:#fff
    style H fill:#06b6d4,stroke:#0891b2,color:#fff
```

---

## **Option 5: Component Architecture (Technical)**

```mermaid
graph TB
    subgraph Users
        U1[Customers]
        U2[Admins]
    end
    
    subgraph Frontend
        F1[React App]
    end
    
    subgraph Backend
        B1[API Gateway]
        B2[AI Service]
        B3[Fraud Service]
        B4[Notification Service]
    end
    
    subgraph Data
        D1[(PostgreSQL)]
    end
    
    subgraph External
        E1[Gemini AI]
    end
    
    U1 --> F1
    U2 --> F1
    F1 --> B1
    B1 --> B2
    B1 --> B3
    B1 --> B4
    B2 --> E1
    B2 --> D1
    B3 --> D1
    B4 --> D1
    
    style F1 fill:#8b5cf6,stroke:#6d28d9,color:#fff
    style B2 fill:#ec4899,stroke:#be185d,color:#fff
    style B3 fill:#f59e0b,stroke:#d97706,color:#fff
    style D1 fill:#10b981,stroke:#059669,color:#fff
    style E1 fill:#ec4899,stroke:#be185d,color:#fff
```

---

## **RECOMMENDED FOR HACKATHON: Option 3 (AI Automation Flow)**

**Why this one:**
✅ Shows AI automation clearly
✅ Easy to understand in 30 seconds
✅ Highlights 70% auto-approval
✅ Color-coded for visual appeal
✅ Not too complex, not too simple

---

## **How to Use:**

### **In Presentation:**

1. Copy the Mermaid code
2. Paste into [mermaid.live](https://mermaid.live)
3. Export as PNG (high resolution)
4. Add to your slide deck

### **In Documentation:**

1. Paste directly into GitHub markdown
2. Paste into Notion, Confluence, etc.
3. GitHub renders it automatically

### **For Demo:**

- Show **Option 3** for AI focus
- Show **Option 2** for technical architecture
- Show **Option 4** for complete system

---

## **Quick Export Instructions:**

```bash
# Go to mermaid.live
1. Paste any diagram code above
2. Click "Actions" → "PNG"
3. Download high-resolution image
4. Import into PowerPoint/Google Slides
```

---

**All diagrams are production-ready and professional!** 🎉
