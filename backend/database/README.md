# Database Setup and Optimization Guide

This guide covers the setup, optimization, and maintenance of the PostgreSQL database for the KYC Application System.

## Prerequisites

- PostgreSQL 12 or higher installed
- PostgreSQL client (psql) installed
- Basic understanding of SQL and database administration

## Quick Start

### 1. Create the Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create the database
CREATE DATABASE kyc_database;

# Exit psql
\q
```

### 2. Run the Schema

```bash
# Apply the main schema
psql -U postgres -d kyc_database -f schema.sql
```

### 3. Apply Optimizations

```bash
# Apply performance optimizations and indexes
psql -U postgres -d kyc_database -f optimizations.sql
```

### 4. Configure Environment Variables

Update your `.env` file in the backend directory:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=kyc_database
DB_USER=postgres
DB_PASSWORD=your_password_here
```

## Database Structure

### Main Tables

1. **users** - Customer information
2. **kyc_applications** - KYC application records with status and risk data
3. **documents** - Uploaded document metadata
4. **extracted_data** - AI-extracted information from documents
5. **selfie_verifications** - Selfie vs ID photo verification results
6. **risk_assessments** - Comprehensive risk assessment data
7. **audit_logs** - Complete audit trail
8. **admin_users** - Admin users for application review
9. **application_notes** - Admin notes during review

### Indexes Created

The optimization script creates the following indexes for better performance:

- Composite indexes for common query patterns (status + risk, date + status)
- Partial indexes for pending and high-risk applications
- Full-text search indexes for names and document numbers
- Date-based indexes for analytics queries

## Performance Monitoring

### Check System Health

```sql
-- View current system health
SELECT * FROM vw_system_health;

-- View processing performance
SELECT * FROM vw_processing_performance;

-- View approval rates by risk level
SELECT * FROM vw_approval_rates;
```

### Check Data Integrity

```sql
-- Run data integrity checks
SELECT * FROM check_data_integrity();
```

### View Slow Queries (Optional)

First, enable the pg_stat_statements extension:

```sql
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
```

## Maintenance

### Manual Maintenance

```sql
-- Run table maintenance (vacuum and analyze)
SELECT maintain_tables();

-- Update statistics only
SELECT update_statistics();

-- Archive old applications (older than 2 years)
SELECT archive_old_applications();
```

### Automated Maintenance (Optional)

Install and configure pg_cron for scheduled maintenance:

```sql
-- Install pg_cron extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule daily statistics update at 2 AM
SELECT cron.schedule('update-stats', '0 2 * * *', 'SELECT update_statistics()');

-- Schedule weekly maintenance on Sunday at 3 AM
SELECT cron.schedule('weekly-maintenance', '0 3 * * 0', 'SELECT maintain_tables()');

-- Schedule monthly archival on 1st of each month at 4 AM
SELECT cron.schedule('monthly-archive', '0 4 1 * *', 'SELECT archive_old_applications()');
```

## Backup Strategy

### Daily Full Backups

```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="/backup/postgresql"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory if it doesn't exist
mkdir -p $BACKUP_DIR

# Perform backup
pg_dump -U postgres kyc_database | gzip > $BACKUP_DIR/kyc_db_$DATE.sql.gz

# Keep only last 30 days of backups
find $BACKUP_DIR -name "kyc_db_*.sql.gz" -mtime +30 -delete

echo "Backup completed: kyc_db_$DATE.sql.gz"
```

### Restore from Backup

```bash
# Decompress and restore
gunzip -c kyc_db_20250106_120000.sql.gz | psql -U postgres kyc_database
```

### Point-in-Time Recovery (PITR)

Add to `postgresql.conf`:

```conf
wal_level = replica
archive_mode = on
archive_command = 'cp %p /backup/wal/%f'
```

## Performance Tuning

### PostgreSQL Configuration

Add these settings to `postgresql.conf` for better performance:

```conf
# Memory settings
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 16MB
maintenance_work_mem = 128MB

# Query planning
random_page_cost = 1.1
effective_io_concurrency = 200

# WAL settings
wal_buffers = 16MB
min_wal_size = 1GB
max_wal_size = 4GB

# Checkpoint settings
checkpoint_completion_target = 0.9

# Connection settings
max_connections = 100
```

### Query Optimization Tips

1. **Always use indexes** for WHERE clauses
2. **Use EXPLAIN ANALYZE** to check query plans
3. **Avoid SELECT *** - select only needed columns
4. **Use connection pooling** (already configured in the app)
5. **Batch inserts** when possible

## Monitoring Queries

### Applications by Status

```sql
SELECT 
    status,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) as percentage
FROM kyc_applications
GROUP BY status;
```

### Applications by Risk Level

```sql
SELECT 
    risk_level,
    COUNT(*) as count,
    AVG(risk_score) as avg_score
FROM kyc_applications
WHERE risk_level IS NOT NULL
GROUP BY risk_level
ORDER BY 
    CASE risk_level 
        WHEN 'low' THEN 1 
        WHEN 'medium' THEN 2 
        WHEN 'high' THEN 3 
    END;
```

### Processing Time Analysis

```sql
SELECT 
    risk_level,
    COUNT(*) as applications,
    ROUND(AVG(EXTRACT(EPOCH FROM (reviewed_at - submitted_at)) / 3600), 2) as avg_hours,
    ROUND(MIN(EXTRACT(EPOCH FROM (reviewed_at - submitted_at)) / 3600), 2) as min_hours,
    ROUND(MAX(EXTRACT(EPOCH FROM (reviewed_at - submitted_at)) / 3600), 2) as max_hours
FROM kyc_applications
WHERE reviewed_at IS NOT NULL
GROUP BY risk_level;
```

## Troubleshooting

### Connection Issues

```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start PostgreSQL
sudo systemctl start postgresql

# Check connections
psql -U postgres -c "SELECT * FROM pg_stat_activity;"
```

### Performance Issues

```sql
-- Find table bloat
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Vacuum full (run during maintenance window)
VACUUM FULL ANALYZE;
```

### Deadlock Detection

```sql
-- View current locks
SELECT 
    locktype,
    relation::regclass,
    mode,
    transactionid,
    pid,
    granted
FROM pg_locks
WHERE NOT granted;
```

## Security Best Practices

1. **Never commit credentials** to version control
2. **Use strong passwords** for database users
3. **Enable SSL/TLS** for database connections
4. **Regularly update** PostgreSQL to latest patch version
5. **Limit database user permissions** to only what's needed
6. **Enable audit logging** for sensitive operations
7. **Encrypt backups** before storing them

## Data Retention Policy

- **Active applications**: Kept indefinitely
- **Archived applications**: Retained for 7 years (regulatory requirement)
- **Audit logs**: Retained for 7 years
- **Session data**: Cleared after 24 hours of inactivity

## Disaster Recovery

### High Availability Setup

1. **Streaming Replication**: Set up a standby server
2. **Automatic Failover**: Use tools like Patroni or repmgr
3. **Load Balancing**: Use pgpool-II or HAProxy
4. **Monitoring**: Set up alerts for replication lag

### Recovery Time Objectives

- **RTO (Recovery Time Objective)**: < 1 hour
- **RPO (Recovery Point Objective)**: < 15 minutes

## Support

For issues or questions:

1. Check the logs: `tail -f /var/log/postgresql/postgresql-*.log`
2. Review query performance: Use EXPLAIN ANALYZE
3. Check system resources: CPU, memory, disk I/O
4. Consult PostgreSQL documentation: https://www.postgresql.org/docs/

## Version History

- **v1.0** - Initial schema with basic tables
- **v1.1** - Added optimization indexes and views
- **v1.2** - Added maintenance functions and data integrity checks

## License

This database schema is part of the KYC Application System.
