// backend/src/services/twoFactorAuthService.ts

import speakeasy from 'speakeasy';
import QRCode from 'qrcode';

/**
 * Two-Factor Authentication Service
 *
 * Implements TOTP (Time-based One-Time Password) authentication
 * Compatible with Google Authenticator, Authy, Microsoft Authenticator, etc.
 *
 * Features:
 * - Generate secret keys
 * - Generate QR codes for easy setup
 * - Verify TOTP tokens
 * - Backup codes generation
 */
class TwoFactorAuthService {
    private appName: string = 'SecureBank KYC';

    /**
     * Generate a new 2FA secret for a user
     * @param userEmail - User's email address
     * @returns Secret object with base32 secret and otpauth URL
     */
    generateSecret(userEmail: string): { secret: string; otpauthUrl: string } {
        const secret = speakeasy.generateSecret({
            name: `${this.appName} (${userEmail})`,
            issuer: this.appName,
            length: 32,
        });

        return {
            secret: secret.base32,
            otpauthUrl: secret.otpauth_url || '',
        };
    }

    /**
     * Generate QR code as Data URL for user to scan
     * @param otpauthUrl - The otpauth:// URL from generateSecret
     * @returns Promise<string> - Data URL of QR code image
     */
    async generateQRCode(otpauthUrl: string): Promise<string> {
        try {
            const dataUrl = await QRCode.toDataURL(otpauthUrl);
            return dataUrl;
        } catch (error) {
            console.error('❌ Error generating QR code:', error);
            throw new Error('Failed to generate QR code');
        }
    }

    /**
     * Verify a TOTP token against a secret
     * @param token - 6-digit code from user's authenticator app
     * @param secret - User's base32 secret
     * @returns boolean - True if token is valid
     */
    verifyToken(token: string, secret: string): boolean {
        try {
            const verified = speakeasy.totp.verify({
                secret: secret,
                encoding: 'base32',
                token: token,
                window: 2, // Allow 2 time steps before/after (60 seconds total window)
            });

            return verified;
        } catch (error) {
            console.error('❌ Error verifying token:', error);
            return false;
        }
    }

    /**
     * Generate backup codes for 2FA recovery
     * @param count - Number of backup codes to generate (default 10)
     * @returns Array of backup codes
     */
    generateBackupCodes(count: number = 10): string[] {
        const backupCodes: string[] = [];

        for (let i = 0; i < count; i++) {
            // Generate 8-character alphanumeric code
            const code = this.generateRandomCode(8);
            backupCodes.push(code);
        }

        return backupCodes;
    }

    /**
     * Generate a random alphanumeric code
     * @param length - Length of the code
     * @returns Random code
     */
    private generateRandomCode(length: number): string {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code = '';

        for (let i = 0; i < length; i++) {
            const randomIndex = Math.floor(Math.random() * chars.length);
            code += chars[randomIndex];

            // Add hyphen every 4 characters for readability
            if (i === 3 && length > 4) {
                code += '-';
            }
        }

        return code;
    }

    /**
     * Validate token format (6 digits)
     * @param token - Token to validate
     * @returns boolean - True if format is valid
     */
    isValidTokenFormat(token: string): boolean {
        return /^\d{6}$/.test(token);
    }

    /**
     * Generate complete 2FA setup data for a user
     * @param userEmail - User's email
     * @returns Complete setup data including secret, QR code, and backup codes
     */
    async generateComplete2FASetup(userEmail: string): Promise<{
        secret: string;
        qrCodeDataUrl: string;
        backupCodes: string[];
    }> {
        const {secret, otpauthUrl} = this.generateSecret(userEmail);
        const qrCodeDataUrl = await this.generateQRCode(otpauthUrl);
        const backupCodes = this.generateBackupCodes(10);

        return {
            secret,
            qrCodeDataUrl,
            backupCodes,
        };
    }
}

// Export singleton instance
export const twoFactorAuthService = new TwoFactorAuthService();
