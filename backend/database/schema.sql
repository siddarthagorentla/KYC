-- KYC Application Database Schema
-- PostgreSQL 12+

-- ============================================
-- 1. USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users
(
    id
    UUID
    PRIMARY
    KEY
    DEFAULT
    gen_random_uuid
(
),
    email VARCHAR
(
    255
) UNIQUE NOT NULL,
    full_name VARCHAR
(
    255
) NOT NULL,
    phone VARCHAR
(
    50
),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    CONSTRAINT email_format CHECK
(
    email
    ~
    '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
)
    );

CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_users_created_at ON users (created_at DESC);

-- ============================================
-- 2. KYC APPLICATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS kyc_applications
(
    id
    UUID
    PRIMARY
    KEY
    DEFAULT
    gen_random_uuid
(
),
    user_id UUID REFERENCES users
(
    id
) ON DELETE CASCADE,
    application_number VARCHAR
(
    50
) UNIQUE NOT NULL,
    status VARCHAR
(
    50
) NOT NULL DEFAULT 'pending',

    -- Application metadata
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    reviewed_at TIMESTAMP,
    reviewed_by VARCHAR
(
    255
),

    -- Risk level
    risk_level VARCHAR
(
    20
),
    risk_score INTEGER CHECK
(
    risk_score
    >=
    0
    AND
    risk_score
    <=
    100
),

    -- Decision
    decision VARCHAR
(
    50
),
    decision_notes TEXT,

    -- Flags
    requires_manual_review BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE,
    CONSTRAINT valid_status CHECK
(
    status
    IN
(
    'pending',
    'in_progress',
    'pending_review',
    'approved',
    'rejected',
    'cancelled'
)),
    CONSTRAINT valid_risk_level CHECK
(
    risk_level
    IN
(
    'low',
    'medium',
    'high'
) OR risk_level IS NULL)
    );

CREATE INDEX idx_kyc_applications_user_id ON kyc_applications (user_id);
CREATE INDEX idx_kyc_applications_status ON kyc_applications (status);
CREATE INDEX idx_kyc_applications_submitted_at ON kyc_applications (submitted_at DESC);
CREATE INDEX idx_kyc_applications_risk_level ON kyc_applications (risk_level);

-- ============================================
-- 3. DOCUMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS documents
(
    id
    UUID
    PRIMARY
    KEY
    DEFAULT
    gen_random_uuid
(
),
    application_id UUID REFERENCES kyc_applications
(
    id
) ON DELETE CASCADE,
    document_type VARCHAR
(
    50
) NOT NULL,

    -- Document storage
    file_name VARCHAR
(
    255
),
    file_size INTEGER,
    mime_type VARCHAR
(
    100
),
    storage_path TEXT, -- Could be S3 URL, file path, or base64 (for demo)

-- Document metadata
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_verified BOOLEAN DEFAULT FALSE,
    verification_notes TEXT,
    CONSTRAINT valid_document_type CHECK
(
    document_type
    IN
(
    'id_document',
    'selfie',
    'address_proof'
))
    );

CREATE INDEX idx_documents_application_id ON documents (application_id);
CREATE INDEX idx_documents_type ON documents (document_type);

-- ============================================
-- 4. EXTRACTED DOCUMENT DATA TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS extracted_data
(
    id
    UUID
    PRIMARY
    KEY
    DEFAULT
    gen_random_uuid
(
),
    document_id UUID REFERENCES documents
(
    id
) ON DELETE CASCADE,
    application_id UUID REFERENCES kyc_applications
(
    id
)
  ON DELETE CASCADE,

    -- ID Document data
    full_name VARCHAR
(
    255
),
    date_of_birth DATE,
    document_number VARCHAR
(
    100
),
    nationality VARCHAR
(
    100
),
    document_expiry DATE,

    -- Address data
    address TEXT,
    city VARCHAR
(
    100
),
    state VARCHAR
(
    100
),
    postal_code VARCHAR
(
    20
),
    country VARCHAR
(
    100
),

    -- Validation
    is_valid BOOLEAN DEFAULT TRUE,
    validation_notes TEXT,
    confidence_score DECIMAL
(
    5,
    2
),

    -- Metadata
    extracted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    extraction_method VARCHAR
(
    50
) DEFAULT 'ai',

    -- Raw JSON data for flexibility
    raw_data JSONB
    );

CREATE INDEX idx_extracted_data_application_id ON extracted_data (application_id);
CREATE INDEX idx_extracted_data_document_id ON extracted_data (document_id);

-- ============================================
-- 5. SELFIE VERIFICATION RESULTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS selfie_verifications
(
    id
    UUID
    PRIMARY
    KEY
    DEFAULT
    gen_random_uuid
(
),
    application_id UUID REFERENCES kyc_applications
(
    id
) ON DELETE CASCADE,
    selfie_document_id UUID REFERENCES documents
(
    id
)
  ON DELETE CASCADE,
    id_document_id UUID REFERENCES documents
(
    id
)
  ON DELETE CASCADE,

    -- Verification results
    is_match BOOLEAN NOT NULL,
    confidence_level VARCHAR
(
    20
),
    match_score DECIMAL
(
    5,
    2
),

    -- Details
    liveness_check BOOLEAN,
    notes TEXT,

    -- Metadata
    verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    verification_method VARCHAR
(
    50
) DEFAULT 'ai',

    -- Raw results
    raw_results JSONB,
    CONSTRAINT valid_confidence CHECK
(
    confidence_level
    IN
(
    'high',
    'medium',
    'low'
))
    );

CREATE INDEX idx_selfie_verifications_application_id ON selfie_verifications (application_id);

-- ============================================
-- 6. RISK ASSESSMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS risk_assessments
(
    id
    UUID
    PRIMARY
    KEY
    DEFAULT
    gen_random_uuid
(
),
    application_id UUID REFERENCES kyc_applications
(
    id
) ON DELETE CASCADE,

    -- Risk scores
    overall_risk_score INTEGER CHECK
(
    overall_risk_score
    >=
    0
    AND
    overall_risk_score
    <=
    100
),
    risk_level VARCHAR
(
    20
) NOT NULL,

    -- Factor scores
    document_authenticity_score INTEGER CHECK
(
    document_authenticity_score
    >=
    0
    AND
    document_authenticity_score
    <=
    100
),
    face_match_score INTEGER CHECK
(
    face_match_score
    >=
    0
    AND
    face_match_score
    <=
    100
),
    data_consistency_score INTEGER CHECK
(
    data_consistency_score
    >=
    0
    AND
    data_consistency_score
    <=
    100
),
    anomaly_detection_score INTEGER CHECK
(
    anomaly_detection_score
    >=
    0
    AND
    anomaly_detection_score
    <=
    100
),

    -- Assessment details
    recommendation VARCHAR
(
    50
),
    justification TEXT,
    risk_factors TEXT[],
    red_flags TEXT[],

    -- Metadata
    assessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assessed_by VARCHAR
(
    100
) DEFAULT 'ai_system',

    -- Raw assessment data
    raw_assessment JSONB,
    CONSTRAINT valid_risk_level CHECK
(
    risk_level
    IN
(
    'low',
    'medium',
    'high'
))
    );

CREATE INDEX idx_risk_assessments_application_id ON risk_assessments (application_id);
CREATE INDEX idx_risk_assessments_risk_level ON risk_assessments (risk_level);

-- ============================================
-- 7. AUDIT LOG TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS audit_logs
(
    id
    UUID
    PRIMARY
    KEY
    DEFAULT
    gen_random_uuid
(
),
    application_id UUID REFERENCES kyc_applications
(
    id
) ON DELETE CASCADE,
    user_id UUID REFERENCES users
(
    id
)
  ON DELETE SET NULL,

    -- Event details
    event_type VARCHAR
(
    100
) NOT NULL,
    event_description TEXT NOT NULL,
    event_category VARCHAR
(
    50
),

    -- Actor information
    actor_type VARCHAR
(
    50
), -- 'system', 'user', 'admin', 'ai'
    actor_id VARCHAR
(
    100
),
    actor_ip VARCHAR
(
    45
),

    -- Context
    old_value JSONB,
    new_value JSONB,
    metadata JSONB,

    -- Timestamp
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_event_category CHECK
(
    event_category
    IN
(
    'application',
    'document',
    'verification',
    'risk_assessment',
    'decision',
    'system'
))
    );

CREATE INDEX idx_audit_logs_application_id ON audit_logs (application_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs (created_at DESC);
CREATE INDEX idx_audit_logs_event_type ON audit_logs (event_type);
CREATE INDEX idx_audit_logs_event_category ON audit_logs (event_category);

-- ============================================
-- 8. ADMIN USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS admin_users
(
    id
    UUID
    PRIMARY
    KEY
    DEFAULT
    gen_random_uuid
(
),
    username VARCHAR
(
    100
) UNIQUE NOT NULL,
    password_hash VARCHAR
(
    255
) NOT NULL,
    email VARCHAR
(
    255
) UNIQUE NOT NULL,
    full_name VARCHAR
(
    255
) NOT NULL,

    -- Role and permissions
    role VARCHAR
(
    50
) DEFAULT 'reviewer',
    permissions JSONB DEFAULT '["view_applications", "review_applications"]'::jsonb,

    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    failed_login_attempts INTEGER DEFAULT 0,
    locked_until TIMESTAMP,

    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    CONSTRAINT valid_role CHECK
(
    role
    IN
(
    'admin',
    'reviewer',
    'supervisor'
))
    );

CREATE INDEX idx_admin_users_username ON admin_users (username);
CREATE INDEX idx_admin_users_email ON admin_users (email);

-- ============================================
-- 9. APPLICATION NOTES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS application_notes
(
    id
    UUID
    PRIMARY
    KEY
    DEFAULT
    gen_random_uuid
(
),
    application_id UUID REFERENCES kyc_applications
(
    id
) ON DELETE CASCADE,
    admin_user_id UUID REFERENCES admin_users
(
    id
)
  ON DELETE SET NULL,

    -- Note content
    note_type VARCHAR
(
    50
) DEFAULT 'general',
    note_text TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT TRUE,

    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_note_type CHECK
(
    note_type
    IN
(
    'general',
    'review',
    'flag',
    'decision'
))
    );

CREATE INDEX idx_application_notes_application_id ON application_notes (application_id);
CREATE INDEX idx_application_notes_created_at ON application_notes (created_at DESC);

-- ============================================
-- FUNCTIONS AND TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE
OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at
= CURRENT_TIMESTAMP;
RETURN NEW;
END;
$$
LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE
    ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_kyc_applications_updated_at
    BEFORE UPDATE
    ON kyc_applications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admin_users_updated_at
    BEFORE UPDATE
    ON admin_users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate application number
CREATE
OR REPLACE FUNCTION generate_application_number()
RETURNS TRIGGER AS $$
BEGIN
    NEW.application_number
= 'KYC-' || TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDD') || '-' || LPAD(NEXTVAL('application_number_seq')::TEXT, 6, '0');
RETURN NEW;
END;
$$
LANGUAGE plpgsql;

-- Sequence for application numbers
CREATE SEQUENCE IF NOT EXISTS application_number_seq START 1;

-- Trigger for application number generation
CREATE TRIGGER generate_application_number_trigger
    BEFORE INSERT
    ON kyc_applications
    FOR EACH ROW WHEN (NEW.application_number IS NULL)
    EXECUTE FUNCTION generate_application_number();

-- ============================================
-- VIEWS FOR REPORTING
-- ============================================

-- View: Complete application details
CREATE
OR REPLACE VIEW vw_application_details AS
SELECT a.id,
       a.application_number,
       a.status,
       a.risk_level,
       a.risk_score,
       a.submitted_at,
       a.reviewed_at,
       u.email              AS user_email,
       u.full_name          AS user_name,
       COUNT(DISTINCT d.id) AS document_count,
       ra.overall_risk_score,
       ra.recommendation,
       sv.is_match          AS face_match,
       sv.confidence_level  AS face_match_confidence
FROM kyc_applications a
         LEFT JOIN users u ON a.user_id = u.id
         LEFT JOIN documents d ON a.id = d.application_id
         LEFT JOIN risk_assessments ra ON a.id = ra.application_id
         LEFT JOIN selfie_verifications sv ON a.id = sv.application_id
GROUP BY a.id, u.email, u.full_name, ra.overall_risk_score, ra.recommendation, sv.is_match, sv.confidence_level;

-- View: Daily statistics
CREATE
OR REPLACE VIEW vw_daily_statistics AS
SELECT
    DATE (submitted_at) AS submission_date, COUNT (*) AS total_applications, COUNT (*) FILTER (WHERE status = 'approved') AS approved_count, COUNT (*) FILTER (WHERE status = 'rejected') AS rejected_count, COUNT (*) FILTER (WHERE status = 'pending_review') AS pending_review_count, AVG (risk_score) AS avg_risk_score
FROM kyc_applications
GROUP BY DATE (submitted_at)
ORDER BY submission_date DESC;

-- ============================================
-- INITIAL DATA (Optional - for demo)
-- ============================================

-- Insert default admin user (password: admin123 - hashed with bcrypt)
-- Note: This should be changed in production
INSERT INTO admin_users (username, password_hash, email, full_name, role)
VALUES ('admin', '$2b$10$rGHvEWFqEWbx.CzKmJEIaOxQFVn4p7QVN.6QqGvYxJq7xVGPOZXOS', 'admin@securebank.com',
        'System Administrator', 'admin') ON CONFLICT (username) DO NOTHING;

-- ============================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================

COMMENT
ON TABLE users IS 'Stores customer/user information';
COMMENT
ON TABLE kyc_applications IS 'Main KYC application records with status and risk information';
COMMENT
ON TABLE documents IS 'Stores uploaded document metadata and references';
COMMENT
ON TABLE extracted_data IS 'AI-extracted information from documents';
COMMENT
ON TABLE selfie_verifications IS 'Results of selfie vs ID photo verification';
COMMENT
ON TABLE risk_assessments IS 'Comprehensive risk assessment results';
COMMENT
ON TABLE audit_logs IS 'Complete audit trail of all system events';
COMMENT
ON TABLE admin_users IS 'Admin users who can review applications';
COMMENT
ON TABLE application_notes IS 'Notes added by admins during review';

-- ============================================
-- GRANTS (Adjust based on your user setup)
-- ============================================

-- Grant permissions to application user
-- GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO kyc_app_user;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO kyc_app_user;