// backend/src/services/reminderService.ts

import {pool} from '../config/database.js';
import {notificationService} from './notificationService.js';

interface IncompleteApplication {
    id: string;
    email: string;
    phone?: string;
    customerName: string;
    submittedAt: string;
    status: string;
    hoursSinceSubmission: number;
}

class ReminderService {
    /**
     * Find applications that are incomplete/pending and need reminders
     */
    async findApplicationsNeedingReminders(): Promise<IncompleteApplication[]> {
        try {
            const result = await pool.query(`
                SELECT ka.id,
                       u.email,
                       u.phone,
                       u.full_name                                          as "customerName",
                       ka.submitted_at                                      as "submittedAt",
                       ka.status,
                       EXTRACT(EPOCH FROM (NOW() - ka.submitted_at)) / 3600 as "hoursSinceSubmission"
                FROM kyc_applications ka
                         LEFT JOIN users u ON ka.user_id = u.id
                WHERE ka.status = 'pending_review'
                  AND ka.reviewed_at IS NULL
                  AND ka.submitted_at < NOW() - INTERVAL '24 hours'
                  AND NOT EXISTS (
                    SELECT 1 FROM audit_logs al
                    WHERE al.application_id = ka.id
                  AND al.event_type = 'reminder_sent'
                  AND al.created_at
                    > NOW() - INTERVAL '24 hours'
                    )
                ORDER BY ka.submitted_at ASC
            `);

            return result.rows;
        } catch (error) {
            console.error('❌ Error finding applications needing reminders:', error);
            return [];
        }
    }

    /**
     * Send reminder notification to customer
     */
    async sendReminder(application: IncompleteApplication): Promise<boolean> {
        try {
            const daysWaiting = Math.floor(application.hoursSinceSubmission / 24);

            // Send reminder using custom email (not using template since we need custom HTML)
            const reminderData = {
                name: application.customerName,
                applicationId: application.id,
                submittedAt: application.submittedAt,
                daysWaiting,
                statusLink: `http://localhost:5173/status/${application.id}`
            };

            // Send email reminder - Create inline since it's a custom template
            try {
                await notificationService.sendEmail(
                    application.email,
                    'applicationPendingReview', // Use pending review template as base
                    reminderData
                );
            } catch (emailError) {
                console.error(`❌ Error sending reminder email to ${application.email}:`, emailError);
            }

            // Send SMS reminder if phone is available
            if (application.phone) {
                try {
                    await notificationService.sendSMS(
                        application.phone,
                        'applicationPendingReview',
                        reminderData
                    );
                } catch (smsError) {
                    console.error(`❌ Error sending reminder SMS to ${application.phone}:`, smsError);
                }
            }

            // Log the reminder
            await pool.query(
                `INSERT INTO audit_logs (id, application_id, event_type, event_description,
                                         event_category, actor_type)
                 VALUES (gen_random_uuid(), $1, $2, $3, $4, $5)`,
                [
                    application.id,
                    'reminder_sent',
                    `Reminder notification sent after ${daysWaiting} days of waiting`,
                    'system',
                    'system'
                ]
            );

            console.log(`✅ Reminder sent to ${application.email} for application ${application.id}`);
            return true;
        } catch (error) {
            console.error(`❌ Error sending reminder for application ${application.id}:`, error);
            return false;
        }
    }

    /**
     * Run reminder check and send reminders
     */
    async runReminderCheck(): Promise<{ sent: number; failed: number }> {
        console.log('🔔 Running reminder check for pending applications...');

        const applications = await this.findApplicationsNeedingReminders();
        console.log(`📋 Found ${applications.length} applications needing reminders`);

        let sent = 0;
        let failed = 0;

        for (const app of applications) {
            const success = await this.sendReminder(app);
            if (success) {
                sent++;
            } else {
                failed++;
            }

            // Add a small delay between reminders to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        console.log(`✅ Reminder check complete: ${sent} sent, ${failed} failed`);
        return {sent, failed};
    }

    /**
     * Start automatic reminder scheduler (runs every hour)
     */
    startScheduler(): void {
        console.log('🕐 Starting reminder scheduler (runs every hour)');

        // Run immediately on start
        this.runReminderCheck();

        // Then run every hour
        setInterval(() => {
            this.runReminderCheck();
        }, 60 * 60 * 1000); // Every hour
    }
}

// Export singleton instance
export const reminderService = new ReminderService();
