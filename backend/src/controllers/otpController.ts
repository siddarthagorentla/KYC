import {Request, Response} from 'express';
import {logSystemError} from '../utils/auditHelper.js';
import twilio from 'twilio';

// In-memory OTP storage (in production, use Redis or database)
const otpStorage = new Map<string, { otp: string; expiresAt: number; attempts: number }>();

// Twilio Account Configuration
interface TwilioAccount {
    client: any;
    accountSid: string;
    authToken: string;
    phoneNumber: string;
    quotaExceeded: boolean;
    quotaExceededTimestamp: number | null;
    name: string;
}

const QUOTA_RESET_CHECK_INTERVAL = 3600000; // 1 hour

// Initialize Twilio accounts
const twilioAccounts: TwilioAccount[] = [];

// Primary Account
const PRIMARY_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const PRIMARY_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const PRIMARY_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;

// Secondary Account (Fallback)
const SECONDARY_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID_2 || 'ACd48cecbc21c3662a0f6db1e6845ee320';
const SECONDARY_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN_2 || '60a3c1f17d08cd811c408b83f34aaa9a';
const SECONDARY_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER_2; // You'll need to add this

// Initialize primary account
if (PRIMARY_ACCOUNT_SID && PRIMARY_AUTH_TOKEN && PRIMARY_PHONE_NUMBER) {
    twilioAccounts.push({
        client: twilio(PRIMARY_ACCOUNT_SID, PRIMARY_AUTH_TOKEN),
        accountSid: PRIMARY_ACCOUNT_SID,
        authToken: PRIMARY_AUTH_TOKEN,
        phoneNumber: PRIMARY_PHONE_NUMBER,
        quotaExceeded: false,
        quotaExceededTimestamp: null,
        name: 'Primary'
    });
    console.log('✅ Twilio Primary Account initialized');
}

// Initialize secondary account
if (SECONDARY_ACCOUNT_SID && SECONDARY_AUTH_TOKEN && SECONDARY_PHONE_NUMBER) {
    twilioAccounts.push({
        client: twilio(SECONDARY_ACCOUNT_SID, SECONDARY_AUTH_TOKEN),
        accountSid: SECONDARY_ACCOUNT_SID,
        authToken: SECONDARY_AUTH_TOKEN,
        phoneNumber: SECONDARY_PHONE_NUMBER,
        quotaExceeded: false,
        quotaExceededTimestamp: null,
        name: 'Secondary'
    });
    console.log('✅ Twilio Secondary Account initialized');
}

if (twilioAccounts.length === 0) {
    console.log('⚠️  No Twilio accounts configured - OTP will be logged to console only');
    console.log('   Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER to .env file');
    console.log('   Optionally add TWILIO_ACCOUNT_SID_2, TWILIO_AUTH_TOKEN_2, and TWILIO_PHONE_NUMBER_2 for fallback');
} else {
    console.log(`📱 ${twilioAccounts.length} Twilio account(s) configured for SMS sending`);
}

// Periodically check if quota is reset for all accounts
setInterval(() => {
    twilioAccounts.forEach(account => {
        if (account.quotaExceeded &&
            account.quotaExceededTimestamp &&
            Date.now() - account.quotaExceededTimestamp > QUOTA_RESET_CHECK_INTERVAL) {
            console.log(`📱 [OTP] ${account.name} account quota has been reset. Resuming OTP SMS sending.`);
            account.quotaExceeded = false;
            account.quotaExceededTimestamp = null;
        }
    });
}, 60000); // Check every minute

// Generate a 6-digit OTP
function generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Get the first available Twilio account that hasn't exceeded quota
 */
function getAvailableTwilioAccount(): TwilioAccount | null {
    return twilioAccounts.find(account => !account.quotaExceeded) || null;
}

/**
 * Check if all Twilio accounts have exceeded their quota
 */
function allAccountsExceeded(): boolean {
    if (twilioAccounts.length === 0) return true;
    return twilioAccounts.every(account => account.quotaExceeded);
}

/**
 * Mark an account as quota exceeded
 */
function markAccountQuotaExceeded(accountSid: string): void {
    const account = twilioAccounts.find(a => a.accountSid === accountSid);
    if (account && !account.quotaExceeded) {
        account.quotaExceeded = true;
        account.quotaExceededTimestamp = Date.now();
        console.log(`⚠️  Twilio ${account.name} Account quota limit reached (50 messages/day for trial accounts)`);

        const availableAccount = getAvailableTwilioAccount();
        if (availableAccount) {
            console.log(`🔄 Switching to ${availableAccount.name} Account for SMS sending`);
        } else {
            console.log(`💡 All Twilio accounts exhausted. Users will be able to skip OTP verification until quota resets`);
        }
    }
}

/**
 * Send OTP via SMS using Twilio with automatic fallback
 */
async function sendSMS(phone: string, otp: string): Promise<boolean> {
    // Check if all accounts are exhausted
    if (allAccountsExceeded()) {
        console.log('⏸️  All SMS accounts quota exceeded - cannot send OTP to:', phone);
        return false;
    }

    // Get first available account
    const account = getAvailableTwilioAccount();

    if (!account) {
        // No Twilio configured - demo mode
        console.log(`📱 [DEMO MODE] OTP for ${phone}: ${otp} (expires in 10 minutes)`);
        console.log('   ℹ️  Configure Twilio credentials to send real SMS');
        return true;
    }

    try {
        const message = await account.client.messages.create({
            body: `Your SecureBank KYC verification code is: ${otp}\n\nValid for 10 minutes. Do not share this code with anyone.`,
            from: account.phoneNumber,
            to: phone
        });
        console.log(`📱 SMS sent successfully via ${account.name} Account to ${phone} (SID: ${message.sid})`);
        return true;
    } catch (error: any) {
        // Check for Twilio quota exceeded error
        if (error?.code === 63038 || error?.code === 20429 || error?.status === 429) {
            markAccountQuotaExceeded(account.accountSid);

            // Try next account if available
            if (!allAccountsExceeded()) {
                console.log(`🔄 Retrying with next available account...`);
                return await sendSMS(phone, otp); // Recursive retry with next account
            }

            return false;
        }

        console.error(`❌ Twilio ${account.name} Account SMS error:`, error.message);
        throw new Error(`Failed to send SMS: ${error.message}`);
    }
}

/**
 * Send OTP to phone number
 */
export const sendOTP = async (req: Request, res: Response) => {
    try {
        const {phone} = req.body;

        if (!phone) {
            return res.status(400).json({error: 'Phone number is required'});
        }

        // Validate phone format
        const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
        if (!phoneRegex.test(phone)) {
            return res.status(400).json({error: 'Invalid phone number format'});
        }

        // Generate OTP
        const otp = generateOTP();
        const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

        // Store OTP
        otpStorage.set(phone, {otp, expiresAt, attempts: 0});

        // Send OTP via SMS
        try {
            const smsSent = await sendSMS(phone, otp);

            // If SMS quota exceeded, inform frontend to skip OTP
            if (!smsSent && allAccountsExceeded()) {
                otpStorage.delete(phone); // Don't store OTP if we can't send it
                return res.status(200).json({
                    success: true,
                    quotaExceeded: true,
                    skipOTP: true,
                    message: 'SMS service temporarily unavailable. You can proceed without OTP verification.'
                });
            }

            // SMS sent successfully or in demo mode
            res.status(200).json({
                success: true,
                quotaExceeded: false,
                skipOTP: false,
                message: twilioAccounts.length > 0
                    ? 'OTP sent successfully to your phone'
                    : 'OTP generated (demo mode - check console)',
                // In development without Twilio, include the OTP in response for testing
                ...(!twilioAccounts.length && process.env.NODE_ENV !== 'production' && {otp})
            });
        } catch (smsError: any) {
            // If SMS fails for other reasons, remove OTP from storage
            otpStorage.delete(phone);
            return res.status(500).json({
                error: 'Failed to send SMS. Please check your phone number and try again.',
                details: smsError.message
            });
        }
    } catch (error) {
        logSystemError(error as Error, 'Error in sendOTP');
        res.status(500).json({error: 'Failed to send OTP. Please try again.'});
    }
};

/**
 * Verify OTP
 */
export const verifyOTP = async (req: Request, res: Response) => {
    try {
        const {phone, otp} = req.body;

        if (!phone || !otp) {
            return res.status(400).json({error: 'Phone number and OTP are required'});
        }

        // Check if OTP exists
        const storedData = otpStorage.get(phone);
        if (!storedData) {
            return res.status(400).json({error: 'OTP not found or expired. Please request a new one.'});
        }

        // Check expiration
        if (Date.now() > storedData.expiresAt) {
            otpStorage.delete(phone);
            return res.status(400).json({error: 'OTP has expired. Please request a new one.'});
        }

        // Check attempts (max 3 attempts)
        if (storedData.attempts >= 3) {
            otpStorage.delete(phone);
            return res.status(400).json({error: 'Maximum OTP attempts exceeded. Please request a new OTP.'});
        }

        // Verify OTP
        if (storedData.otp !== otp) {
            storedData.attempts++;
            otpStorage.set(phone, storedData);
            return res.status(400).json({
                error: 'Invalid OTP. Please check the code and try again.',
                attemptsLeft: 3 - storedData.attempts
            });
        }

        // OTP is valid - remove from storage
        otpStorage.delete(phone);

        console.log(`✅ Phone number verified successfully: ${phone}`);

        res.status(200).json({
            success: true,
            message: 'Phone number verified successfully'
        });
    } catch (error) {
        logSystemError(error as Error, 'Error in verifyOTP');
        res.status(500).json({error: 'Failed to verify OTP. Please try again.'});
    }
};

/**
 * Resend OTP
 */
export const resendOTP = async (req: Request, res: Response) => {
    try {
        const {phone} = req.body;

        if (!phone) {
            return res.status(400).json({error: 'Phone number is required'});
        }

        // Delete old OTP if exists
        otpStorage.delete(phone);

        // Generate new OTP
        const otp = generateOTP();
        const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

        // Store new OTP
        otpStorage.set(phone, {otp, expiresAt, attempts: 0});

        // Send OTP via SMS
        try {
            const smsSent = await sendSMS(phone, otp);

            // If SMS quota exceeded, inform frontend to skip OTP
            if (!smsSent && allAccountsExceeded()) {
                otpStorage.delete(phone); // Don't store OTP if we can't send it
                return res.status(200).json({
                    success: true,
                    quotaExceeded: true,
                    skipOTP: true,
                    message: 'SMS service temporarily unavailable. You can proceed without OTP verification.'
                });
            }

            // SMS sent successfully or in demo mode
            res.status(200).json({
                success: true,
                quotaExceeded: false,
                skipOTP: false,
                message: twilioAccounts.length > 0
                    ? 'New OTP sent successfully to your phone'
                    : 'New OTP generated (demo mode - check console)',
                // In development without Twilio, include the OTP in response for testing
                ...(!twilioAccounts.length && process.env.NODE_ENV !== 'production' && {otp})
            });
        } catch (smsError: any) {
            // If SMS fails for other reasons, remove OTP from storage
            otpStorage.delete(phone);
            return res.status(500).json({
                error: 'Failed to send SMS. Please check your phone number and try again.',
                details: smsError.message
            });
        }
    } catch (error) {
        logSystemError(error as Error, 'Error in resendOTP');
        res.status(500).json({error: 'Failed to resend OTP. Please try again.'});
    }
};
