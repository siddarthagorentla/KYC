import {pool} from '../config/database.js';
import {Application} from '../models/applicationStore.js';

export class ApplicationRepository {
    /**
     * Create a new KYC application in the database
     */
    async create(app: Application): Promise<string> {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Insert main application
            const appResult = await client.query(
                `INSERT INTO kyc_applications (
                    id, status, submitted_at, risk_level, decision, decision_notes
                ) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
                [
                    app.id,
                    app.status,
                    app.submittedAt,
                    app.riskProfile.riskLevel.toLowerCase(),
                    app.status,
                    app.riskProfile.justification
                ]
            );

            // Insert ID document
            await client.query(
                `INSERT INTO documents (
                    id, application_id, document_type, storage_path
                ) VALUES (gen_random_uuid(), $1, $2, $3)`,
                [app.id, 'id_document', app.idImage]
            );

            // Insert selfie document
            await client.query(
                `INSERT INTO documents (
                    id, application_id, document_type, storage_path
                ) VALUES (gen_random_uuid(), $1, $2, $3)`,
                [app.id, 'selfie', app.selfieImage]
            );

            // Insert address document
            await client.query(
                `INSERT INTO documents (
                    id, application_id, document_type, storage_path
                ) VALUES (gen_random_uuid(), $1, $2, $3)`,
                [app.id, 'address_proof', app.addressImage]
            );

            // Insert extracted data
            // Debug: Log the date value to see what we're receiving
            console.log('🔍 DEBUG - Date of Birth value:', app.idData.dateOfBirth);
            console.log('🔍 DEBUG - Full idData:', JSON.stringify(app.idData, null, 2));

            // Parse and validate date - handle year-only format
            let dateOfBirth = app.idData.dateOfBirth;
            if (dateOfBirth && dateOfBirth.length === 4) {
                // If only year provided (e.g., "2003"), default to January 1st
                dateOfBirth = `${dateOfBirth}-01-01`;
                console.log('⚠️  Date was year-only, converted to:', dateOfBirth);
            }

            await client.query(
                `INSERT INTO extracted_data (
                    id, application_id, full_name, date_of_birth, 
                    document_number, nationality, address, is_valid, validation_notes
                ) VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8)`,
                [
                    app.id,
                    app.idData.fullName,
                    dateOfBirth,
                    app.idData.documentNumber || app.idData.documentId, // Support both field names
                    app.idData.nationality || 'N/A',
                    app.addressData.address,
                    app.idData.isValid && app.addressData.isValid,
                    `ID: ${app.idData.validationNotes} | Address: ${app.addressData.validationNotes}`
                ]
            );

            // Insert selfie verification
            await client.query(
                `INSERT INTO selfie_verifications (
                    id, application_id, is_match, confidence_level, notes
                ) VALUES (gen_random_uuid(), $1, $2, $3, $4)`,
                [
                    app.id,
                    app.selfieResult.isMatch,
                    app.selfieResult.confidence.toLowerCase(),
                    app.selfieResult.notes
                ]
            );

            // Insert risk assessment
            await client.query(
                `INSERT INTO risk_assessments (
                    id, application_id, overall_risk_score, risk_level, 
                    recommendation, justification
                ) VALUES (gen_random_uuid(), $1, $2, $3, $4, $5)`,
                [
                    app.id,
                    app.riskProfile.riskLevel === 'Low' ? 30 :
                        app.riskProfile.riskLevel === 'Medium' ? 60 : 90,
                    app.riskProfile.riskLevel.toLowerCase(),
                    app.status,
                    app.riskProfile.justification
                ]
            );

            // Insert audit log entries
            for (const logEntry of app.auditLog) {
                await client.query(
                    `INSERT INTO audit_logs (
                        id, application_id, event_type, event_description, 
                        event_category, actor_type
                    ) VALUES (gen_random_uuid(), $1, $2, $3, $4, $5)`,
                    [app.id, 'application', logEntry, 'application', 'system']
                );
            }

            await client.query('COMMIT');
            console.log(`✅ Application ${app.id} saved to database`);
            return appResult.rows[0].id;
        } catch (error) {
            await client.query('ROLLBACK');
            console.error('❌ Error saving to database:', error);
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get all applications
     */
    async findAll(): Promise<Application[]> {
        try {
            const result = await pool.query(`
                SELECT 
                    ka.id,
                    ka.status,
                    ka.submitted_at as "submittedAt",
                    ka.risk_level as "riskLevel",
                    ka.decision_notes as "justification",
                    ed.full_name,
                    ed.date_of_birth,
                    ed.document_number,
                    ed.nationality,
                    ed.address,
                    ed.validation_notes,
                    sv.is_match,
                    sv.confidence_level,
                    sv.notes as selfie_notes
                FROM kyc_applications ka
                LEFT JOIN extracted_data ed ON ka.id = ed.application_id
                LEFT JOIN selfie_verifications sv ON ka.id = sv.application_id
                ORDER BY ka.submitted_at DESC
            `);

            return result.rows.map(row => ({
                id: row.id,
                status: row.status,
                submittedAt: row.submittedAt,
                idData: {
                    fullName: row.full_name,
                    dateOfBirth: row.date_of_birth,
                    documentNumber: row.document_number,
                    nationality: row.nationality,
                    isValid: true,
                    validationNotes: row.validation_notes || ''
                },
                addressData: {
                    fullName: row.full_name,
                    address: row.address,
                    isValid: true,
                    validationNotes: row.validation_notes || ''
                },
                selfieResult: {
                    isMatch: row.is_match,
                    confidence: row.confidence_level,
                    notes: row.selfie_notes || ''
                },
                riskProfile: {
                    riskLevel: row.riskLevel,
                    justification: row.justification || ''
                },
                idImage: '',
                addressImage: '',
                selfieImage: '',
                auditLog: []
            }));
        } catch (error) {
            console.error('❌ Error fetching applications:', error);
            throw error;
        }
    }

    /**
     * Get application by ID
     */
    async findById(id: string): Promise<Application | null> {
        try {
            const result = await pool.query(`
                SELECT 
                    ka.id,
                    ka.status,
                    ka.submitted_at as "submittedAt",
                    ka.risk_level as "riskLevel",
                    ka.decision_notes as "justification",
                    ed.full_name,
                    ed.date_of_birth,
                    ed.document_number,
                    ed.nationality,
                    ed.address,
                    ed.validation_notes,
                    sv.is_match,
                    sv.confidence_level,
                    sv.notes as selfie_notes
                FROM kyc_applications ka
                LEFT JOIN extracted_data ed ON ka.id = ed.application_id
                LEFT JOIN selfie_verifications sv ON ka.id = sv.application_id
                WHERE ka.id = $1
            `, [id]);

            if (result.rows.length === 0) {
                return null;
            }

            const row = result.rows[0];

            // Get audit logs
            const auditResult = await pool.query(
                'SELECT event_description FROM audit_logs WHERE application_id = $1 ORDER BY created_at',
                [id]
            );

            return {
                id: row.id,
                status: row.status,
                submittedAt: row.submittedAt,
                idData: {
                    fullName: row.full_name,
                    dateOfBirth: row.date_of_birth,
                    documentNumber: row.document_number,
                    nationality: row.nationality,
                    isValid: true,
                    validationNotes: row.validation_notes || ''
                },
                addressData: {
                    fullName: row.full_name,
                    address: row.address,
                    isValid: true,
                    validationNotes: row.validation_notes || ''
                },
                selfieResult: {
                    isMatch: row.is_match,
                    confidence: row.confidence_level,
                    notes: row.selfie_notes || ''
                },
                riskProfile: {
                    riskLevel: row.riskLevel,
                    justification: row.justification || ''
                },
                idImage: '',
                addressImage: '',
                selfieImage: '',
                auditLog: auditResult.rows.map(r => r.event_description)
            };
        } catch (error) {
            console.error('❌ Error fetching application:', error);
            throw error;
        }
    }

    /**
     * Update application status (for admin adjudication)
     */
    async updateStatus(
        id: string,
        decision: 'approved' | 'rejected',
        notes: string,
        reviewedBy: string
    ): Promise<void> {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Update application
            await client.query(
                `UPDATE kyc_applications 
                 SET status = $1, decision = $2, decision_notes = $3, reviewed_at = NOW()
                 WHERE id = $4`,
                [decision, decision, notes, id]
            );

            // Add audit log
            await client.query(
                `INSERT INTO audit_logs (
                    id, application_id, event_type, event_description, 
                    event_category, actor_type
                ) VALUES (gen_random_uuid(), $1, $2, $3, $4, $5)`,
                [
                    id,
                    'decision',
                    `Manual review: ${decision} - ${notes}`,
                    'decision',
                    'admin'
                ]
            );

            await client.query('COMMIT');
            console.log(`✅ Application ${id} status updated to ${decision}`);
        } catch (error) {
            await client.query('ROLLBACK');
            console.error('❌ Error updating application:', error);
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get all applications (alias for findAll)
     */
    async getAllApplications(): Promise<Application[]> {
        return this.findAll();
    }

    /**
     * Get application by ID (alias for findById)
     */
    async getApplicationById(id: string): Promise<Application | null> {
        return this.findById(id);
    }

    /**
     * Anonymize application (for GDPR deletion)
     */
    async anonymizeApplication(id: string): Promise<void> {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Anonymize extracted data
            await client.query(
                `UPDATE extracted_data
                 SET full_name       = 'DELETED',
                     document_number = 'DELETED',
                     address         = 'DELETED',
                     date_of_birth   = NULL
                 WHERE application_id = $1`,
                [id]
            );

            // Mark application as deleted
            await client.query(
                `UPDATE kyc_applications
                 SET decision_notes = 'DATA DELETED - GDPR REQUEST'
                 WHERE id = $1`,
                [id]
            );

            await client.query('COMMIT');
            console.log(`✅ Application ${id} anonymized`);
        } catch (error) {
            await client.query('ROLLBACK');
            console.error('❌ Error anonymizing application:', error);
            throw error;
        } finally {
            client.release();
        }
    }
}

// Export singleton instance
export const applicationRepository = new ApplicationRepository();
