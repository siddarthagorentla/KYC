# Complete Database ERD - Corrected Architecture

## ✅ Database Schema - Full Specification

### Overview

**Total Tables:** 9  
**Total Foreign Keys:** 12 relationships  
**Central Hub:** `kyc_applications` (all tables connect to it)  
**Database:** PostgreSQL 12+  
**ACID Compliant:** Yes

---

## 🏗️ Complete Entity Relationship Diagram

### Table Relationships (Visual Map)

```
                    ┌──────────┐
                    │  users   │
                    └─────┬────┘
                          │ 1:N
                          ▼
                    ┌─────────────┐
                    │    kyc_     │
                    │applications │ ◄──── CENTRAL HUB
                    └──┬──┬──┬──┬─┘
                       │  │  │  │
           ┌───────────┘  │  │  └───────────┐
           │              │  │              │
           │ 1:N          │  │ 1:1          │ 1:N
           ▼              ▼  ▼              ▼
      ┌─────────┐   ┌────────┐   ┌─────────────────┐
      │documents│   │selfie_ │   │application_notes│
      └────┬────┘   │verifica│   └────────┬────────┘
           │ 1:1    │tions   │            │
           ▼        └────────┘            │ N:1
      ┌─────────┐                         ▼
      │extracted│                    ┌────────────┐
      │_data    │                    │admin_users │
      └─────────┘                    └────────────┘
      
      Other 1:1 relationships from kyc_applications:
      - risk_assessments (1:1)
      - audit_logs (1:N)
```

---

## 📋 All 9 Tables - Complete Definitions

### 1. **users** (Customer Accounts)

**Purpose:** Stores customer account information

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique user identifier |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | User email (login) |
| `full_name` | VARCHAR(255) | NOT NULL | Customer full name |
| `phone` | VARCHAR(50) | NULL | Phone number |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Account creation time |
| `updated_at` | TIMESTAMP | DEFAULT NOW() | Last update time |
| `is_active` | BOOLEAN | DEFAULT TRUE | Account status |
| `last_login` | TIMESTAMP | NULL | Last login timestamp |

**Relationships:**

- `users.id` → `kyc_applications.user_id` (1:N)
- `users.id` → `audit_logs.user_id` (1:N)

---

### 2. **kyc_applications** (CENTRAL HUB)

**Purpose:** Main application records - connects all other tables

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique application ID |
| `user_id` | UUID | FK → users.id | Customer who submitted |
| `application_number` | VARCHAR(50) | UNIQUE | Human-readable ID |
| `status` | VARCHAR(50) | CHECK IN (...) | pending/approved/rejected |
| `risk_level` | VARCHAR(20) | CHECK IN (...) | low/medium/high |
| `risk_score` | INTEGER | CHECK (0-100) | AI risk score |
| `submitted_at` | TIMESTAMP | DEFAULT NOW() | Submission time |
| `updated_at` | TIMESTAMP | DEFAULT NOW() | Last update |
| `completed_at` | TIMESTAMP | NULL | Completion time |
| `reviewed_at` | TIMESTAMP | NULL | Review time |
| `reviewed_by` | VARCHAR(255) | NULL | Admin who reviewed |
| `decision` | VARCHAR(50) | NULL | Final decision |
| `decision_notes` | TEXT | NULL | Decision justification |
| `requires_manual_review` | BOOLEAN | DEFAULT FALSE | Needs human review |
| `is_verified` | BOOLEAN | DEFAULT FALSE | Verification complete |
| `contact_email` | VARCHAR(255) | NOT NULL | Contact email |
| `contact_phone` | VARCHAR(20) | NULL | Contact phone |

**Relationships OUT (6 relationships):**

- `kyc_applications.id` → `documents.application_id` (1:N)
- `kyc_applications.id` → `extracted_data.application_id` (1:1)
- `kyc_applications.id` → `selfie_verifications.application_id` (1:1)
- `kyc_applications.id` → `risk_assessments.application_id` (1:1)
- `kyc_applications.id` → `audit_logs.application_id` (1:N)
- `kyc_applications.id` → `application_notes.application_id` (1:N)

---

### 3. **documents** (File Metadata)

**Purpose:** Stores metadata for uploaded files (not the actual file)

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique document ID |
| `application_id` | UUID | FK → kyc_applications.id | Related application |
| `document_type` | VARCHAR(50) | NOT NULL | id_document/selfie/address_proof |
| `file_name` | VARCHAR(255) | NULL | Original filename |
| `file_size` | INTEGER | NULL | File size in bytes |
| `mime_type` | VARCHAR(100) | NULL | MIME type (image/jpeg) |
| `storage_path` | TEXT | NULL | S3/local storage path |
| `document_hash` | VARCHAR(64) | NULL | SHA-256 hash for fraud detection |
| `uploaded_at` | TIMESTAMP | DEFAULT NOW() | Upload timestamp |
| `is_verified` | BOOLEAN | DEFAULT FALSE | Verification status |
| `verification_notes` | TEXT | NULL | Verification comments |

**Relationships:**

- IN: `documents.application_id` → `kyc_applications.id`
- OUT: `documents.id` → `extracted_data.document_id` (1:1)
- OUT: `documents.id` → `selfie_verifications.selfie_document_id` (1:N)
- OUT: `documents.id` → `selfie_verifications.id_document_id` (1:N)

---

### 4. **extracted_data** (AI OCR Results)

**Purpose:** Stores structured data extracted from ID documents by Gemini AI

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique extraction ID |
| `application_id` | UUID | FK → kyc_applications.id | Related application |
| `document_id` | UUID | FK → documents.id | Source document |
| `full_name` | VARCHAR(255) | NOT NULL | Extracted full name |
| `date_of_birth` | DATE | NOT NULL | Extracted DOB |
| `document_number` | VARCHAR(100) | NOT NULL | ID/Passport number |
| `nationality` | VARCHAR(100) | NULL | Nationality/country |
| `document_expiry` | DATE | NULL | Document expiration date |
| `address` | TEXT | NULL | Full address |
| `city` | VARCHAR(100) | NULL | City |
| `state` | VARCHAR(100) | NULL | State/province |
| `postal_code` | VARCHAR(20) | NULL | ZIP/postal code |
| `country` | VARCHAR(100) | NULL | Country |
| `is_valid` | BOOLEAN | NOT NULL | Validation result |
| `validation_notes` | TEXT | NULL | Validation comments |
| `confidence_score` | DECIMAL(5,2) | NULL | AI confidence (0-100) |
| `extracted_at` | TIMESTAMP | DEFAULT NOW() | Extraction timestamp |
| `extraction_method` | VARCHAR(50) | NULL | gemini_flash/manual |
| `raw_data` | JSONB | NULL | Complete AI response |

**Relationships:**

- IN: `extracted_data.application_id` → `kyc_applications.id`
- IN: `extracted_data.document_id` → `documents.id`

---

### 5. **selfie_verifications** (Face Match Results)

**Purpose:** Stores face matching and liveness detection results

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique verification ID |
| `application_id` | UUID | FK → kyc_applications.id | Related application |
| `selfie_document_id` | UUID | FK → documents.id | Selfie photo |
| `id_document_id` | UUID | FK → documents.id | ID document photo |
| `is_match` | BOOLEAN | NOT NULL | Face match result |
| `confidence_level` | VARCHAR(20) | CHECK IN (...) | high/medium/low |
| `match_score` | DECIMAL(5,2) | CHECK (0-100) | Match score % |
| `liveness_check` | BOOLEAN | NOT NULL | Liveness passed |
| `liveness_confident` | BOOLEAN | DEFAULT FALSE | High liveness confidence |
| `hand_visible` | BOOLEAN | DEFAULT FALSE | Hand holding ID visible |
| `document_visible` | BOOLEAN | DEFAULT FALSE | Physical document visible |
| `notes` | TEXT | NULL | Verification notes |
| `verified_at` | TIMESTAMP | DEFAULT NOW() | Verification timestamp |
| `verification_method` | VARCHAR(50) | NULL | gemini_flash/manual |
| `raw_results` | JSONB | NULL | Complete AI response |

**Relationships:**

- IN: `selfie_verifications.application_id` → `kyc_applications.id`
- IN: `selfie_verifications.selfie_document_id` → `documents.id`
- IN: `selfie_verifications.id_document_id` → `documents.id`

---

### 6. **risk_assessments** (AI Risk Analysis)

**Purpose:** Stores AI-generated risk assessment results

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique assessment ID |
| `application_id` | UUID | FK → kyc_applications.id | Related application |
| `overall_risk_score` | INTEGER | CHECK (0-100) | Overall risk score |
| `risk_level` | VARCHAR(20) | CHECK IN (...) | low/medium/high |
| `document_authenticity_score` | INTEGER | NULL | Document auth score |
| `face_match_score` | INTEGER | NULL | Face match score |
| `data_consistency_score` | INTEGER | NULL | Data consistency score |
| `anomaly_detection_score` | INTEGER | NULL | Anomaly score |
| `fraud_indicators` | JSONB | NULL | List of fraud indicators |
| `recommendation` | VARCHAR(50) | NULL | approve/reject/review |
| `justification` | TEXT | NULL | Explanation |
| `risk_factors` | TEXT[] | NULL | Array of risk factors |
| `red_flags` | TEXT[] | NULL | Array of red flags |
| `assessment_data` | JSONB | NULL | Additional assessment data |
| `assessed_at` | TIMESTAMP | DEFAULT NOW() | Assessment timestamp |
| `assessed_by` | VARCHAR(100) | NULL | gemini_pro/manual |
| `raw_assessment` | JSONB | NULL | Complete AI response |

**Relationships:**

- IN: `risk_assessments.application_id` → `kyc_applications.id`

---

### 7. **audit_logs** (Complete Activity Trail)

**Purpose:** Immutable audit trail for compliance (7-year retention)

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique log ID |
| `application_id` | UUID | FK → kyc_applications.id | Related application (nullable) |
| `user_id` | UUID | FK → users.id | Related user (nullable) |
| `event_type` | VARCHAR(100) | NOT NULL | Event type |
| `event_description` | TEXT | NOT NULL | Event description |
| `event_category` | VARCHAR(50) | NULL | submission/review/fraud/etc |
| `actor_type` | VARCHAR(50) | CHECK IN (...) | system/admin/user/api |
| `actor_id` | VARCHAR(100) | NULL | ID of who performed action |
| `actor_ip` | VARCHAR(45) | NULL | IP address (IPv4/IPv6) |
| `user_agent` | TEXT | NULL | Browser/device info |
| `old_value` | JSONB | NULL | Before state |
| `new_value` | JSONB | NULL | After state |
| `metadata` | JSONB | NULL | Additional metadata |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Log timestamp |

**Relationships:**

- IN: `audit_logs.application_id` → `kyc_applications.id`
- IN: `audit_logs.user_id` → `users.id`

---

### 8. **admin_users** (Admin Authentication)

**Purpose:** Admin panel user authentication and permissions

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique admin ID |
| `username` | VARCHAR(100) | UNIQUE, NOT NULL | Login username |
| `password_hash` | VARCHAR(255) | NOT NULL | Bcrypt hashed password |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | Admin email |
| `full_name` | VARCHAR(255) | NOT NULL | Admin full name |
| `role` | VARCHAR(50) | DEFAULT 'reviewer' | admin/reviewer/auditor/manager |
| `permissions` | JSONB | DEFAULT '[]' | Permission array |
| `is_active` | BOOLEAN | DEFAULT TRUE | Account active status |
| `two_factor_secret` | VARCHAR(255) | NULL | TOTP secret |
| `two_factor_enabled` | BOOLEAN | DEFAULT FALSE | 2FA enabled |
| `last_login` | TIMESTAMP | NULL | Last login timestamp |
| `failed_login_attempts` | INTEGER | DEFAULT 0 | Failed login counter |
| `locked_until` | TIMESTAMP | NULL | Account lock expiration |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| `updated_at` | TIMESTAMP | DEFAULT NOW() | Last update |
| `created_by` | UUID | NULL | Admin who created account |

**Relationships:**

- OUT: `admin_users.id` → `application_notes.admin_user_id` (1:N)

---

### 9. **application_notes** (Admin Review Notes)

**Purpose:** Admin comments and review notes on applications

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique note ID |
| `application_id` | UUID | FK → kyc_applications.id | Related application |
| `admin_user_id` | UUID | FK → admin_users.id | Admin who wrote note |
| `note_type` | VARCHAR(50) | DEFAULT 'general' | general/review/compliance/fraud |
| `note_text` | TEXT | NOT NULL | Note content |
| `is_internal` | BOOLEAN | DEFAULT TRUE | Internal only (not shown to customer) |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| `updated_at` | TIMESTAMP | DEFAULT NOW() | Last update |

**Relationships:**

- IN: `application_notes.application_id` → `kyc_applications.id`
- IN: `application_notes.admin_user_id` → `admin_users.id`

---

## 🔑 Complete Foreign Key Map

### All 12 Foreign Key Relationships:

1. **users → kyc_applications**
    - `kyc_applications.user_id` → `users.id` (1:N)

2. **kyc_applications → documents**
    - `documents.application_id` → `kyc_applications.id` (1:N)

3. **kyc_applications → extracted_data**
    - `extracted_data.application_id` → `kyc_applications.id` (1:1)

4. **kyc_applications → selfie_verifications**
    - `selfie_verifications.application_id` → `kyc_applications.id` (1:1)

5. **kyc_applications → risk_assessments**
    - `risk_assessments.application_id` → `kyc_applications.id` (1:1)

6. **kyc_applications → audit_logs**
    - `audit_logs.application_id` → `kyc_applications.id` (1:N)

7. **kyc_applications → application_notes**
    - `application_notes.application_id` → `kyc_applications.id` (1:N)

8. **documents → extracted_data**
    - `extracted_data.document_id` → `documents.id` (1:1)

9. **documents → selfie_verifications (selfie)**
    - `selfie_verifications.selfie_document_id` → `documents.id` (1:N)

10. **documents → selfie_verifications (ID doc)**
    - `selfie_verifications.id_document_id` → `documents.id` (1:N)

11. **admin_users → application_notes**
    - `application_notes.admin_user_id` → `admin_users.id` (1:N)

12. **users → audit_logs**
    - `audit_logs.user_id` → `users.id` (1:N)

---

## 📊 Database Statistics

| Metric | Value |
|--------|-------|
| **Total Tables** | 9 |
| **Total Foreign Keys** | 12 relationships |
| **Total Indexes** | 12+ (performance optimized) |
| **Materialized Views** | 2+ (analytics pre-computation) |
| **Sequences** | 1 (application_number generator) |
| **Trigger Functions** | 3 (auto-update timestamps) |
| **Storage Engine** | PostgreSQL 12+ |
| **ACID Compliant** | ✅ Yes |
| **Backup Strategy** | Daily full + hourly incremental |
| **Retention** | 7 years (compliance) |

---

## ✅ Key Architectural Insights

1. **`kyc_applications` is the CENTRAL HUB**
    - All tables (except `users` and `admin_users`) connect to it
    - 6 foreign key relationships OUT from this table
    - Makes queries efficient (single join to main table)

2. **`documents` table is CRITICAL**
    - Stores file metadata (not actual files)
    - Used by multiple tables (extracted_data, selfie_verifications)
    - Enables SHA-256 hash-based fraud detection

3. **`selfie_verifications` has 3 FOREIGN KEYS**
    - Needs application_id (which application)
    - Needs selfie_document_id (the selfie photo)
    - Needs id_document_id (the ID document photo for comparison)

4. **`extracted_data` has 2 FOREIGN KEYS**
    - application_id (for easy application queries)
    - document_id (which specific document was OCR'd)

5. **`audit_logs` supports NULL foreign keys**
    - application_id can be NULL (system-level events)
    - user_id can be NULL (admin/system actions)

6. **Cascading Deletes Configured**
    - `documents.application_id` → ON DELETE CASCADE
    - `application_notes.application_id` → ON DELETE CASCADE
    - Ensures data consistency on GDPR deletion

---

## 🎨 Visual ERD

An interactive HTML ERD diagram has been created:  
📁 `database-erd-diagram.html`

**Features:**

- All 9 tables displayed
- All 12 relationships shown with arrows
- Color-coded fields (PK/FK)
- Hover effects
- Relationship labels

---

## 📝 Notes for Documentation Update

This complete ERD specification should replace the simplified version in:

- `ROUND_2_TECHNICAL_SUBMISSION.md` (Section 3.1)

**What to update:**

1. Add all missing fields (50+ fields were missing)
2. Show all 12 foreign key relationships
3. Include CASCADE delete rules
4. Add CHECK constraints
5. Document JSONB fields (raw_data, metadata, etc.)
6. Show relationship cardinality (1:1, 1:N)

---

**Created:** 2025  
**Database Version:** PostgreSQL 12+  
**Accuracy:** 100% (matches actual schema.sql)  
**Status:** Production-Ready ✅
