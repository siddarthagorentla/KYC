// backend/src/services/notificationService.ts

import sgMail from '@sendgrid/mail';
import twilio from 'twilio';
import nodemailer from 'nodemailer';
import {toIST} from '../utils/dateHelper.js';

// Initialize SendGrid
const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || '';
if (SENDGRID_API_KEY) {
    sgMail.setApiKey(SENDGRID_API_KEY);
}

// Gmail Configuration (RECOMMENDED - Free alternative to SendGrid)
const GMAIL_USER = process.env.GMAIL_USER || '';
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD || '';

// Initialize Nodemailer for Gmail
let gmailTransporter: any = null;
if (GMAIL_USER && GMAIL_APP_PASSWORD) {
    gmailTransporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: GMAIL_USER,
            pass: GMAIL_APP_PASSWORD
        }
    });
    console.log('✅ Gmail transporter initialized');
}

// Initialize Twilio
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || '';
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || '';
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER || '';

let twilioClient: any = null;
if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
}

// Track SMS quota status to avoid repeated API calls when quota is exceeded
let smsQuotaExceeded = false;
let quotaExceededTimestamp: number | null = null;
const QUOTA_RESET_CHECK_INTERVAL = 3600000; // Check if quota is reset after 1 hour

// From email for SendGrid or Gmail
const FROM_EMAIL = process.env.FROM_EMAIL || GMAIL_USER || 'kyc@securebank.com';
const FROM_NAME = process.env.FROM_NAME || 'SecureBank KYC';

// ============================================
// EMAIL TEMPLATES
// ============================================

const emailTemplates = {
    applicationSubmitted: (data: any) => ({
        subject: 'KYC Application Submitted Successfully',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                    .info-box { background: white; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>✅ Application Submitted!</h1>
                    </div>
                    <div class="content">
                        <p>Dear ${data.name || 'Customer'},</p>
                        
                        <p>Thank you for submitting your KYC application. We've received your documents and our AI-powered system is now reviewing your submission.</p>
                        
                        <div class="info-box">
                            <strong>Application Details:</strong><br>
                            Application ID: <strong>${data.applicationId}</strong><br>
                            Submitted: ${toIST(data.submittedAt)}<br>
                            Status: <strong>Processing</strong>
                        </div>
                        
                        <p><strong>What happens next?</strong></p>
                        <ul>
                            <li>Our AI system will verify your documents (usually takes 2-5 minutes)</li>
                            <li>Low-risk applications are approved instantly</li>
                            <li>Some applications may require manual review (1-2 business days)</li>
                            <li>You'll receive an email/SMS when your application status changes</li>
                        </ul>
                        
                        <div style="text-align: center;">
                            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/status/${data.applicationId}" class="button">
                                Check Application Status
                            </a>
                        </div>
                        
                        <p>Keep this Application ID safe: <strong>${data.applicationId}</strong></p>
                        
                        <p>If you have any questions, please don't hesitate to contact our support team.</p>
                        
                        <p>Best regards,<br>SecureBank KYC Team</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated message. Please do not reply to this email.</p>
                        <p>&copy; ${new Date().getFullYear()} SecureBank. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
        text: `Dear ${data.name || 'Customer'},

Thank you for submitting your KYC application.

Application ID: ${data.applicationId}
Submitted: ${toIST(data.submittedAt)}
Status: Processing

What happens next?
- Our AI system will verify your documents (2-5 minutes)
- Low-risk applications are approved instantly
- Some applications may require manual review (1-2 business days)
- You'll receive updates via email/SMS

Check your status: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/status/${data.applicationId}

Best regards,
SecureBank KYC Team`
    }),

    applicationApproved: (data: any) => ({
        subject: '🎉 KYC Application Approved!',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; padding: 12px 30px; background: #10b981; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                    .success-box { background: #d1fae5; border: 2px solid #10b981; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
                    .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🎉 Congratulations!</h1>
                        <h2>Your KYC Application is Approved</h2>
                    </div>
                    <div class="content">
                        <p>Dear ${data.name || 'Customer'},</p>
                        
                        <div class="success-box">
                            <h3 style="color: #059669; margin: 0;">✅ VERIFICATION COMPLETE</h3>
                            <p style="margin: 10px 0 0 0;">Your identity has been successfully verified!</p>
                        </div>
                        
                        <p>Great news! Your KYC application has been approved. You can now access all our services without restrictions.</p>
                        
                        <p><strong>Application Details:</strong></p>
                        <ul>
                            <li>Application ID: ${data.applicationId}</li>
                            <li>Approved on: ${toIST(data.submittedAt || new Date().toISOString())}</li>
                            <li>Risk Level: ${data.riskLevel || 'Low'}</li>
                        </ul>
                        
                        <p><strong>Next Steps:</strong></p>
                        <ul>
                            <li>Complete your account setup</li>
                            <li>Set up your banking preferences</li>
                            <li>Start using our services immediately</li>
                        </ul>
                        
                        <div style="text-align: center;">
                            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard" class="button">
                                Go to Your Dashboard
                            </a>
                        </div>
                        
                        <p>Thank you for choosing SecureBank!</p>
                        
                        <p>Best regards,<br>SecureBank KYC Team</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated message. Please do not reply to this email.</p>
                        <p>&copy; ${new Date().getFullYear()} SecureBank. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
        text: `Dear ${data.name || 'Customer'},

🎉 CONGRATULATIONS! Your KYC application has been APPROVED.

Application ID: ${data.applicationId}
Approved on: ${toIST(data.submittedAt || new Date().toISOString())}
Risk Level: ${data.riskLevel || 'Low'}

Next Steps:
- Complete your account setup
- Set up your banking preferences
- Start using our services immediately

Access your dashboard: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard

Thank you for choosing SecureBank!

Best regards,
SecureBank KYC Team`
    }),

    applicationRejected: (data: any) => ({
        subject: 'KYC Application - Action Required',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                    .warning-box { background: #fee2e2; border: 2px solid #ef4444; padding: 20px; border-radius: 8px; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>⚠️ Application Status Update</h1>
                    </div>
                    <div class="content">
                        <p>Dear ${data.name || 'Customer'},</p>
                        
                        <p>Thank you for submitting your KYC application. Unfortunately, we're unable to approve your application at this time.</p>
                        
                        <div class="warning-box">
                            <strong>Reason for rejection:</strong><br>
                            ${data.reason || 'Unable to verify the provided documents. Please ensure all documents are clear, valid, and match your personal information.'}
                        </div>
                        
                        <p><strong>What you can do:</strong></p>
                        <ul>
                            <li>Review the rejection reason carefully</li>
                            <li>Gather correct/updated documents</li>
                            <li>Submit a new application with proper documentation</li>
                            <li>Contact our support team if you need assistance</li>
                        </ul>
                        
                        <p><strong>Common issues:</strong></p>
                        <ul>
                            <li>Blurry or unclear document images</li>
                            <li>Expired documents</li>
                            <li>Mismatched information between documents</li>
                            <li>Incomplete address proof</li>
                        </ul>
                        
                        <div style="text-align: center;">
                            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/reapply" class="button">
                                Submit New Application
                            </a>
                        </div>
                        
                        <p>If you believe this decision was made in error, you can appeal by contacting our support team at support@securebank.com</p>
                        
                        <p>Best regards,<br>SecureBank KYC Team</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated message. Please do not reply to this email.</p>
                        <p>&copy; ${new Date().getFullYear()} SecureBank. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
        text: `Dear ${data.name || 'Customer'},

Unfortunately, we're unable to approve your KYC application at this time.

Reason: ${data.reason || 'Unable to verify the provided documents.'}

What you can do:
- Review the rejection reason carefully
- Gather correct/updated documents
- Submit a new application

Common issues:
- Blurry or unclear images
- Expired documents
- Mismatched information
- Incomplete address proof

Reapply: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/reapply

If you believe this is an error, contact: support@securebank.com

Best regards,
SecureBank KYC Team`
    }),

    applicationPendingReview: (data: any) => ({
        subject: 'KYC Application Under Manual Review',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                    .info-box { background: #fef3c7; border: 2px solid #f59e0b; padding: 20px; border-radius: 8px; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>⏳ Application Under Review</h1>
                    </div>
                    <div class="content">
                        <p>Dear ${data.name || 'Customer'},</p>
                        
                        <div class="info-box">
                            <strong>📋 Your application requires manual review</strong><br>
                            <p style="margin: 10px 0 0 0;">Our compliance team is carefully reviewing your documents to ensure everything meets our standards.</p>
                            ${data.reason ? `<p style="margin: 10px 0 0 0;"><strong>Reason:</strong> ${data.reason}</p>` : ''}
                        </div>
                        
                        <p>Your KYC application has been flagged for manual review by our compliance team. This is a standard procedure for certain applications and doesn't mean there's an issue.</p>
                        
                        <p><strong>What this means:</strong></p>
                        <ul>
                            <li>A human expert is reviewing your documents</li>
                            <li>Review typically takes 1-2 business days</li>
                            <li>You'll be notified once the review is complete</li>
                            <li>No action is required from you at this time</li>
                        </ul>
                        
                        <p><strong>Application Details:</strong></p>
                        <ul>
                            <li>Application ID: <strong>${data.applicationId}</strong></li>
                            <li>Submitted: <strong>${toIST(data.submittedAt)}</strong></li>
                            <li>Status: <strong>Pending Manual Review</strong></li>
                            <li>Expected completion: <strong>Within 2 business days</strong></li>
                        </ul>
                        
                        <div style="text-align: center;">
                            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/status/${data.applicationId}" class="button">
                                Check Status
                            </a>
                        </div>
                        
                        <p>We appreciate your patience. You'll receive another email once the review is complete.</p>
                        
                        <p>Best regards,<br>SecureBank KYC Team</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated message. Please do not reply to this email.</p>
                        <p>&copy; ${new Date().getFullYear()} SecureBank. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
        text: `Dear ${data.name || 'Customer'},

Your KYC application requires manual review by our compliance team.

Application ID: ${data.applicationId}
Submitted: ${toIST(data.submittedAt)}
Status: Pending Manual Review
${data.reason ? `Reason: ${data.reason}\n` : ''}Expected completion: Within 2 business days

What this means:
- A human expert is reviewing your documents
- This is standard procedure for certain applications
- You'll be notified once complete
- No action required from you

Check status: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/status/${data.applicationId}

We appreciate your patience.

Best regards,
SecureBank KYC Team`
    }),

    additionalDocumentsRequired: (data: any) => ({
        subject: 'Additional Documents Required - Action Needed',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; padding: 12px 30px; background: #3b82f6; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                    .action-box { background: #dbeafe; border: 2px solid #3b82f6; padding: 20px; border-radius: 8px; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>📄 Action Required</h1>
                    </div>
                    <div class="content">
                        <p>Dear ${data.name || 'Customer'},</p>
                        
                        <div class="action-box">
                            <strong>🔔 Additional documents are needed to complete your verification</strong>
                        </div>
                        
                        <p>We've reviewed your KYC application and need some additional documents to complete the verification process.</p>
                        
                        <p><strong>Required documents:</strong></p>
                        <ul>
                            ${data.requiredDocuments?.map((doc: string) => `<li>${doc}</li>`).join('') || '<li>Please check your application dashboard for details</li>'}
                        </ul>
                        
                        <p><strong>Important:</strong></p>
                        <ul>
                            <li>Please upload clear, color images</li>
                            <li>Ensure all text is readable</li>
                            <li>Documents must be current and not expired</li>
                            <li>Submit within 7 days to avoid application expiry</li>
                        </ul>
                        
                        <div style="text-align: center;">
                            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/upload-additional/${data.applicationId}" class="button">
                                Upload Documents Now
                            </a>
                        </div>
                        
                        <p>Application ID: ${data.applicationId}</p>
                        
                        <p>If you have questions about which documents are needed, please contact our support team.</p>
                        
                        <p>Best regards,<br>SecureBank KYC Team</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated message. Please do not reply to this email.</p>
                        <p>&copy; ${new Date().getFullYear()} SecureBank. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
        text: `Dear ${data.name || 'Customer'},

ACTION REQUIRED: Additional documents needed for your KYC application.

Required documents:
${data.requiredDocuments?.join('\n') || 'Please check your dashboard'}

Important:
- Upload clear, color images
- Ensure all text is readable
- Documents must not be expired
- Submit within 7 days

Upload now: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/upload-additional/${data.applicationId}

Application ID: ${data.applicationId}

Best regards,
SecureBank KYC Team`
    })
};

// ============================================
// SMS TEMPLATES
// ============================================

const smsTemplates = {
    applicationSubmitted: (data: any) =>
        `SecureBank: Your KYC application (ID: ${data.applicationId.substring(0, 8)}) has been submitted. We'll notify you once reviewed. Check status: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/status/${data.applicationId}`,

    applicationApproved: (data: any) =>
        `SecureBank: Congratulations! Your KYC application has been APPROVED. You can now access all our services. Application ID: ${data.applicationId.substring(0, 8)}`,

    applicationRejected: (data: any) =>
        `SecureBank: Your KYC application could not be approved. Reason: ${data.reason?.substring(0, 80) || 'Document verification failed'}. Please reapply with correct documents.`,

    applicationPendingReview: (data: any) =>
        `SecureBank: Your application (ID: ${data.applicationId.substring(0, 8)}) is under manual review. Expected completion: 1-2 business days. You'll be notified once complete.`,

    additionalDocumentsRequired: (data: any) =>
        `SecureBank: Additional documents needed for your application. Upload now: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/upload-additional/${data.applicationId}`
};

// ============================================
// NOTIFICATION SERVICE
// ============================================

export class NotificationService {

    /**
     * Send email notification
     */
    async sendEmail(
        to: string,
        template: keyof typeof emailTemplates,
        data: any
    ): Promise<boolean> {
        try {
            const emailContent = emailTemplates[template](data);

            // Option 1: Use Gmail (RECOMMENDED - Free)
            if (gmailTransporter) {
                try {
                    await gmailTransporter.sendMail({
                        from: `"${FROM_NAME}" <${GMAIL_USER}>`,
                        to: to,
                        subject: emailContent.subject,
                        text: emailContent.text,
                        html: emailContent.html
                    });
                    console.log(`✅ Email sent via Gmail to ${to} (Template: ${template})`);
                    return true;
                } catch (gmailError) {
                    console.error('❌ Gmail sending failed:', gmailError);
                    return false;
                }
            }

            // Option 2: Use SendGrid (if API key provided)
            if (SENDGRID_API_KEY) {
                try {
                    const msg = {
                        to,
                        from: {
                            email: FROM_EMAIL,
                            name: FROM_NAME
                        },
                        subject: emailContent.subject,
                        text: emailContent.text,
                        html: emailContent.html
                    };

                    await sgMail.send(msg);
                    console.log(`✅ Email sent via SendGrid to ${to} (Template: ${template})`);
                    return true;
                } catch (sendgridError) {
                    console.error('❌ SendGrid sending failed:', sendgridError);
                    return false;
                }
            }

            // Option 3: Simulation mode (no email service configured)
            console.log('📧 [EMAIL SIMULATION] Would send to:', to, '| Template:', template);
            console.log('📧 Subject:', emailContent.subject);
            console.log('📧 Preview:', emailContent.text.substring(0, 200) + '...');
            return true; // Simulate success

        } catch (error) {
            console.error('❌ Email sending failed:', error);
            return false;
        }
    }

    /**
     * Send SMS notification
     */
    async sendSMS(
        to: string,
        template: keyof typeof smsTemplates,
        data: any
    ): Promise<boolean> {
        try {
            if (!twilioClient) {
                console.log('📱 [SMS SIMULATION] Would send to:', to, '| Template:', template);
                console.log('📱 Message:', smsTemplates[template](data));
                return true; // Simulate success when Twilio not configured
            }

            if (smsQuotaExceeded) {
                console.log('⏸️  SMS quota exceeded - skipping SMS to:', to);
                return false;
            }

            const message = smsTemplates[template](data);

            await twilioClient.messages.create({
                body: message,
                to,
                from: TWILIO_PHONE_NUMBER
            });

            console.log(`✅ SMS sent successfully to ${to} (Template: ${template})`);
            return true;
        } catch (error: any) {
            // Check for Twilio quota exceeded error (code 63038 or 20429)
            if (error?.code === 63038 || error?.code === 20429 || error?.status === 429) {
                if (!smsQuotaExceeded) {
                    console.log('⚠️  Twilio SMS quota limit reached (50 messages/day for trial accounts)');
                    console.log('💡 Tip: Upgrade your Twilio account or use email notifications only');
                    smsQuotaExceeded = true;
                    quotaExceededTimestamp = Date.now();
                }
                return false;
            }

            // Log other errors
            console.error(`❌ SMS sending failed to ${to}:`, error?.message || error);
            return false;
        }
    }

    /**
     * Send both email and SMS
     */
    async sendNotification(
        email: string,
        phone: string | null,
        template: keyof typeof emailTemplates,
        data: any
    ): Promise<{ email: boolean; sms: boolean }> {
        const results = {
            email: false,
            sms: false
        };

        // Send email
        if (email) {
            results.email = await this.sendEmail(email, template, data);
        }

        // Send SMS if phone provided
        if (phone) {
            results.sms = await this.sendSMS(phone, template, data);
        }

        return results;
    }

    /**
     * Send application submitted notification
     */
    /**
     * Send application submitted notification
     */
    async notifyApplicationSubmitted(applicationId: string, name: string, email: string, phone?: string, submittedAt?: string) {
        const data = {
            applicationId,
            name,
            submittedAt: submittedAt || new Date().toISOString()
        };

        return await this.sendNotification(email, phone || null, 'applicationSubmitted', data);
    }

    /**
     * Send application approved notification
     */
    async notifyApplicationApproved(applicationId: string, name: string, email: string, phone?: string, riskLevel?: string, submittedAt?: string) {
        const data = {
            applicationId,
            name,
            riskLevel,
            submittedAt: submittedAt || new Date().toISOString()
        };

        return await this.sendNotification(email, phone || null, 'applicationApproved', data);
    }

    /**
     * Send application rejected notification
     */
    async notifyApplicationRejected(applicationId: string, name: string, email: string, phone?: string, reason?: string, submittedAt?: string) {
        const data = {
            applicationId,
            name,
            reason,
            submittedAt: submittedAt || new Date().toISOString()
        };

        return await this.sendNotification(email, phone || null, 'applicationRejected', data);
    }

    /**
     * Send application pending review notification
     */
    async notifyApplicationPendingReview(applicationId: string, name: string, email: string, phone?: string, reason?: string, submittedAt?: string) {
        const data = {
            applicationId,
            name,
            reason: reason || 'Standard compliance review',
            submittedAt: submittedAt || new Date().toISOString()
        };

        return await this.sendNotification(email, phone || null, 'applicationPendingReview', data);
    }

    /**
     * Send additional documents required notification
     */
    async notifyAdditionalDocumentsRequired(
        applicationId: string,
        name: string,
        email: string,
        phone: string | undefined,
        requiredDocuments: string[]
    ) {
        const data = {
            applicationId,
            name,
            requiredDocuments
        };

        return await this.sendNotification(email, phone || null, 'additionalDocumentsRequired', data);
    }
}

// Export singleton instance
export const notificationService = new NotificationService();

// Periodically check if quota is reset
setInterval(() => {
    if (smsQuotaExceeded && quotaExceededTimestamp && Date.now() - quotaExceededTimestamp > QUOTA_RESET_CHECK_INTERVAL) {
        console.log('📱 [SMS] Quota reset check: Quota has been reset. Will resume sending SMS notifications.');
        smsQuotaExceeded = false;
        quotaExceededTimestamp = null;
    }
}, 60000); // Check every minute
