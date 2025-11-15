-- ============================================
-- DATABASE OPTIMIZATION SCRIPT
-- KYC Application System
-- ============================================

-- ============================================
-- 1. ADDITIONAL INDEXES FOR QUERY PERFORMANCE
-- ============================================

-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_kyc_applications_status_risk
    ON kyc_applications(status, risk_level);

CREATE INDEX IF NOT EXISTS idx_kyc_applications_submitted_status
    ON kyc_applications(submitted_at DESC, status);

CREATE INDEX IF NOT EXISTS idx_kyc_applications_risk_submitted
    ON kyc_applications(risk_level, submitted_at DESC);

-- Index for date range queries
CREATE INDEX IF NOT EXISTS idx_kyc_applications_submitted_date
    ON kyc_applications(DATE (submitted_at));

-- Indexes for audit logs filtering
CREATE INDEX IF NOT EXISTS idx_audit_logs_event_created
    ON audit_logs(event_category, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_actor
    ON audit_logs(actor_type, created_at DESC);

-- Index for user lookups
CREATE INDEX IF NOT EXISTS idx_users_active
    ON users(is_active, created_at DESC);

-- Partial indexes for specific queries
CREATE INDEX IF NOT EXISTS idx_kyc_pending_review
    ON kyc_applications(submitted_at DESC)
    WHERE status = 'pending_review';

CREATE INDEX IF NOT EXISTS idx_kyc_high_risk
    ON kyc_applications(submitted_at DESC)
    WHERE risk_level = 'high';

-- Full-text search index for extracted data
CREATE INDEX IF NOT EXISTS idx_extracted_data_fullname
    ON extracted_data(full_name);

CREATE INDEX IF NOT EXISTS idx_extracted_data_document_number
    ON extracted_data(document_number);

-- ============================================
-- 2. DATA VALIDATION CONSTRAINTS
-- ============================================

-- Add constraints for data integrity
ALTER TABLE kyc_applications
    ADD CONSTRAINT check_reviewed_dates
        CHECK (reviewed_at IS NULL OR reviewed_at >= submitted_at);

ALTER TABLE kyc_applications
    ADD CONSTRAINT check_completed_dates
        CHECK (completed_at IS NULL OR completed_at >= submitted_at);

-- Ensure risk score matches risk level
ALTER TABLE kyc_applications
    ADD CONSTRAINT check_risk_consistency
        CHECK (
            (risk_level = 'low' AND risk_score BETWEEN 0 AND 40) OR
            (risk_level = 'medium' AND risk_score BETWEEN 41 AND 70) OR
            (risk_level = 'high' AND risk_score BETWEEN 71 AND 100) OR
            (risk_level IS NULL AND risk_score IS NULL)
            );

-- Ensure valid confidence scores
ALTER TABLE extracted_data
    ADD CONSTRAINT check_confidence_range
        CHECK (confidence_score IS NULL OR (confidence_score >= 0 AND confidence_score <= 100));

ALTER TABLE selfie_verifications
    ADD CONSTRAINT check_match_score_range
        CHECK (match_score IS NULL OR (match_score >= 0 AND match_score <= 100));

-- ============================================
-- 3. PERFORMANCE MONITORING VIEWS
-- ============================================

-- View: Application processing performance
CREATE
OR REPLACE VIEW vw_processing_performance AS
SELECT
    DATE (submitted_at) as date, COUNT (*) as total_applications, COUNT (*) FILTER (WHERE reviewed_at IS NOT NULL) as reviewed_count, ROUND(AVG (EXTRACT (EPOCH FROM (reviewed_at - submitted_at)) / 3600), 2) as avg_processing_hours, ROUND(MIN (EXTRACT (EPOCH FROM (reviewed_at - submitted_at)) / 3600), 2) as min_processing_hours, ROUND(MAX (EXTRACT (EPOCH FROM (reviewed_at - submitted_at)) / 3600), 2) as max_processing_hours
FROM kyc_applications
WHERE submitted_at >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY DATE (submitted_at)
ORDER BY date DESC;

-- View: Risk distribution trends
CREATE
OR REPLACE VIEW vw_risk_trends AS
SELECT
    DATE (submitted_at) as date, risk_level, COUNT (*) as count, ROUND(COUNT (*) * 100.0 / SUM (COUNT (*)) OVER (PARTITION BY DATE (submitted_at)), 2) as percentage
FROM kyc_applications
WHERE submitted_at >= CURRENT_DATE - INTERVAL '90 days'
  AND risk_level IS NOT NULL
GROUP BY DATE (submitted_at), risk_level
ORDER BY date DESC, risk_level;

-- View: Approval rates by risk level
CREATE
OR REPLACE VIEW vw_approval_rates AS
SELECT risk_level,
       COUNT(*)                                                                 as total_applications,
       COUNT(*)                                                                    FILTER (WHERE status = 'approved') as approved_count, COUNT(*) FILTER (WHERE status = 'rejected') as rejected_count, COUNT(*) FILTER (WHERE status = 'pending_review') as pending_count, ROUND(COUNT(*) FILTER (WHERE status = 'approved') * 100.0 / COUNT(*), 2) as approval_rate,
       ROUND(COUNT(*) FILTER (WHERE status = 'rejected') * 100.0 / COUNT(*), 2) as rejection_rate
FROM kyc_applications
WHERE risk_level IS NOT NULL
  AND submitted_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY risk_level
ORDER BY risk_level;

-- View: System health metrics
CREATE
OR REPLACE VIEW vw_system_health AS
SELECT COUNT(*) FILTER (WHERE submitted_at >= CURRENT_DATE) as today_submissions, COUNT(*) FILTER (WHERE submitted_at >= CURRENT_DATE AND status = 'pending_review') as today_pending, COUNT(*) FILTER (WHERE status = 'pending_review') as total_pending, ROUND(
        AVG(EXTRACT(EPOCH FROM (NOW() - submitted_at)) / 3600) FILTER (WHERE status = 'pending_review'),
        2) as avg_pending_age_hours,
       COUNT(*) FILTER (WHERE status = 'pending_review'
        AND submitted_at < NOW() - INTERVAL '24 hours') as overdue_count
FROM kyc_applications;

-- ============================================
-- 4. AUTOMATIC DATA CLEANUP FUNCTION
-- ============================================

-- Function to archive old applications (soft delete)
CREATE
OR REPLACE FUNCTION archive_old_applications()
RETURNS INTEGER AS $$
DECLARE
archived_count INTEGER;
BEGIN
    -- Archive applications older than 2 years
UPDATE kyc_applications
SET status = 'archived'
WHERE submitted_at < NOW() - INTERVAL '2 years'
  AND status IN ('approved'
    , 'rejected')
  AND status != 'archived';

GET DIAGNOSTICS archived_count = ROW_COUNT;

RETURN archived_count;
END;
$$
LANGUAGE plpgsql;

-- ============================================
-- 5. TABLE STATISTICS UPDATE FUNCTION
-- ============================================

-- Function to update table statistics for better query planning
CREATE
OR REPLACE FUNCTION update_statistics()
RETURNS VOID AS $$
BEGIN
    ANALYZE
kyc_applications;
    ANALYZE
documents;
    ANALYZE
extracted_data;
    ANALYZE
selfie_verifications;
    ANALYZE
risk_assessments;
    ANALYZE
audit_logs;
END;
$$
LANGUAGE plpgsql;

-- ============================================
-- 6. BACKUP STRATEGY DOCUMENTATION
-- ============================================

/*
RECOMMENDED BACKUP STRATEGY:

1. Daily Full Backups:
   pg_dump -U postgres -F c -b -v -f backup_$(date +%Y%m%d).backup kyc_database

2. Point-in-Time Recovery (WAL archiving):
   archive_mode = on
   archive_command = 'cp %p /backup/wal/%f'
   wal_level = replica

3. Automated Backup Script (run via cron):
   #!/bin/bash
   BACKUP_DIR="/backup/postgresql"
   DATE=$(date +%Y%m%d_%H%M%S)
   pg_dump -U postgres kyc_database | gzip > $BACKUP_DIR/kyc_db_$DATE.sql.gz
   
   # Keep only last 30 days of backups
   find $BACKUP_DIR -name "kyc_db_*.sql.gz" -mtime +30 -delete

4. Replication (for high availability):
   - Set up streaming replication to a standby server
   - Configure automatic failover

5. Cloud Backup (optional):
   - Sync backups to AWS S3, Google Cloud Storage, or Azure Blob
   - Use encryption for sensitive data
*/

-- ============================================
-- 7. PERFORMANCE MONITORING QUERIES
-- ============================================

-- Query to find slow queries (requires pg_stat_statements extension)
/*
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- View slow queries
SELECT 
    calls,
    ROUND(total_exec_time::numeric, 2) as total_time_ms,
    ROUND(mean_exec_time::numeric, 2) as avg_time_ms,
    query
FROM pg_stat_statements
WHERE query NOT LIKE '%pg_stat_statements%'
ORDER BY total_exec_time DESC
LIMIT 10;
*/

-- ============================================
-- 8. TABLE MAINTENANCE PROCEDURES
-- ============================================

-- Vacuum and analyze procedure
CREATE
OR REPLACE FUNCTION maintain_tables()
RETURNS VOID AS $$
BEGIN
    -- Vacuum to reclaim storage
    VACUUM
ANALYZE kyc_applications;
    VACUUM
ANALYZE documents;
    VACUUM
ANALYZE extracted_data;
    VACUUM
ANALYZE selfie_verifications;
    VACUUM
ANALYZE risk_assessments;
    VACUUM
ANALYZE audit_logs;
    
    -- Update statistics
    PERFORM
update_statistics();
    
    -- Log maintenance
    RAISE
NOTICE 'Table maintenance completed at %', NOW();
END;
$$
LANGUAGE plpgsql;

-- ============================================
-- 9. DATA INTEGRITY CHECKS
-- ============================================

-- Function to check data integrity
CREATE
OR REPLACE FUNCTION check_data_integrity()
RETURNS TABLE(check_name TEXT, passed BOOLEAN, details TEXT) AS $$
BEGIN
    -- Check for orphaned documents
RETURN QUERY
SELECT 'Orphaned Documents'::TEXT, NOT EXISTS (SELECT 1
                                               FROM documents d
                                                        LEFT JOIN kyc_applications ka ON d.application_id = ka.id
                                               WHERE ka.id IS NULL),
       (SELECT COUNT(*) ::TEXT
        FROM documents d
                 LEFT JOIN kyc_applications ka ON d.application_id = ka.id
        WHERE ka.id IS NULL) || ' orphaned documents found';

-- Check for missing required data
RETURN QUERY
SELECT 'Missing Extracted Data'::TEXT, NOT EXISTS (SELECT 1
                                                   FROM kyc_applications ka
                                                            LEFT JOIN extracted_data ed ON ka.id = ed.application_id
                                                   WHERE ed.id IS NULL
                                                     AND ka.status != 'pending'),
       (SELECT COUNT(*) ::TEXT
        FROM kyc_applications ka
                 LEFT JOIN extracted_data ed ON ka.id = ed.application_id
        WHERE ed.id IS NULL
          AND ka.status != 'pending') || ' applications missing extracted data';

-- Check for invalid risk levels
RETURN QUERY
SELECT 'Invalid Risk Levels'::TEXT, NOT EXISTS (SELECT 1
                                                FROM kyc_applications
                                                WHERE status IN ('approved', 'rejected')
                                                  AND risk_level IS NULL),
       (SELECT COUNT(*) ::TEXT
        FROM kyc_applications
        WHERE status IN ('approved', 'rejected')
          AND risk_level IS NULL) || ' completed applications without risk level';
END;
$$
LANGUAGE plpgsql;

-- ============================================
-- 10. SCHEDULED MAINTENANCE (Optional - use pg_cron)
-- ============================================

/*
-- Install pg_cron extension for scheduled tasks
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule daily statistics update at 2 AM
SELECT cron.schedule('update-stats', '0 2 * * *', 'SELECT update_statistics()');

-- Schedule weekly maintenance on Sunday at 3 AM
SELECT cron.schedule('weekly-maintenance', '0 3 * * 0', 'SELECT maintain_tables()');

-- Schedule monthly archival on 1st of each month at 4 AM
SELECT cron.schedule('monthly-archive', '0 4 1 * *', 'SELECT archive_old_applications()');
*/

-- ============================================
-- EXECUTION INSTRUCTIONS
-- ============================================

/*
To apply these optimizations:

1. Run this script on your PostgreSQL database:
   psql -U postgres -d kyc_database -f optimizations.sql

2. Monitor query performance:
   SELECT * FROM vw_processing_performance;
   SELECT * FROM vw_system_health;

3. Check data integrity:
   SELECT * FROM check_data_integrity();

4. Run maintenance manually:
   SELECT maintain_tables();

5. Update statistics after bulk operations:
   SELECT update_statistics();
*/

-- ============================================
-- COMPLETION MESSAGE
-- ============================================

DO
$$
BEGIN
    RAISE
NOTICE '============================================';
    RAISE
NOTICE 'Database optimization script completed!';
    RAISE
NOTICE 'Indexes created, constraints added, views created';
    RAISE
NOTICE 'Run: SELECT * FROM vw_system_health; to check system status';
    RAISE
NOTICE '============================================';
END $$;
