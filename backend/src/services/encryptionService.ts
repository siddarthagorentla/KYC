// backend/src/services/encryptionService.ts

import crypto from 'crypto';

/**
 * Encryption Service
 *
 * Provides AES-256-GCM encryption for sensitive data at rest.
 * Uses environment variable for encryption key or generates one automatically.
 *
 * Features:
 * - AES-256-GCM encryption (authenticated encryption)
 * - Unique IV (Initialization Vector) for each encryption
 * - Base64 encoding for storage
 * - Automatic key management
 */
class EncryptionService {
    private algorithm: string = 'aes-256-gcm';
    private key: Buffer;

    constructor() {
        // Get encryption key from environment or generate one
        const encryptionKey = process.env.ENCRYPTION_KEY || this.generateKey();

        // Ensure key is 32 bytes for AES-256
        this.key = crypto.scryptSync(encryptionKey, 'salt', 32);

        if (!process.env.ENCRYPTION_KEY) {
            console.warn('⚠️  ENCRYPTION_KEY not set in .env - using auto-generated key (data will be lost on restart!)');
            console.warn('⚠️  Add this to .env for persistent encryption: ENCRYPTION_KEY=' + encryptionKey);
        } else {
            console.log('✅ Encryption service initialized with custom key');
        }
    }

    /**
     * Generate a random encryption key
     */
    private generateKey(): string {
        return crypto.randomBytes(32).toString('hex');
    }

    /**
     * Encrypt sensitive data
     * @param plainText - The text to encrypt
     * @returns Encrypted data as base64 string with IV and auth tag
     */
    encrypt(plainText: string): string {
        try {
            // Generate a random IV for each encryption
            const iv = crypto.randomBytes(16);

            // Create cipher
            const cipher = crypto.createCipheriv(this.algorithm, this.key, iv) as crypto.CipherGCM;

            // Encrypt the data
            let encrypted = cipher.update(plainText, 'utf8', 'hex');
            encrypted += cipher.final('hex');

            // Get authentication tag (for GCM mode)
            const authTag = cipher.getAuthTag();

            // Combine IV + authTag + encrypted data
            const combined = iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted;

            // Return as base64 for easy storage
            return Buffer.from(combined).toString('base64');
        } catch (error) {
            console.error('❌ Encryption error:', error);
            throw new Error('Failed to encrypt data');
        }
    }

    /**
     * Decrypt encrypted data
     * @param encryptedData - The encrypted data (base64 string)
     * @returns Decrypted plain text
     */
    decrypt(encryptedData: string): string {
        try {
            // Decode from base64
            const combined = Buffer.from(encryptedData, 'base64').toString('utf8');

            // Split IV : authTag : encrypted
            const parts = combined.split(':');
            if (parts.length !== 3) {
                throw new Error('Invalid encrypted data format');
            }

            const iv = Buffer.from(parts[0], 'hex');
            const authTag = Buffer.from(parts[1], 'hex');
            const encrypted = parts[2];

            // Create decipher
            const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv) as crypto.DecipherGCM;
            decipher.setAuthTag(authTag);

            // Decrypt the data
            let decrypted = decipher.update(encrypted, 'hex', 'utf8');
            decrypted += decipher.final('utf8');

            return decrypted;
        } catch (error) {
            console.error('❌ Decryption error:', error);
            throw new Error('Failed to decrypt data');
        }
    }

    /**
     * Hash sensitive data (one-way, for comparison only)
     * @param data - Data to hash
     * @returns SHA-256 hash
     */
    hash(data: string): string {
        return crypto.createHash('sha256').update(data).digest('hex');
    }

    /**
     * Compare data with hash
     * @param data - Plain text data
     * @param hash - Hash to compare against
     * @returns True if match
     */
    compareHash(data: string, hash: string): boolean {
        return this.hash(data) === hash;
    }

    /**
     * Encrypt an object (for storing complex data)
     * @param obj - Object to encrypt
     * @returns Encrypted string
     */
    encryptObject(obj: any): string {
        const jsonString = JSON.stringify(obj);
        return this.encrypt(jsonString);
    }

    /**
     * Decrypt to object
     * @param encryptedData - Encrypted string
     * @returns Decrypted object
     */
    decryptObject<T>(encryptedData: string): T {
        const jsonString = this.decrypt(encryptedData);
        return JSON.parse(jsonString) as T;
    }

    /**
     * Encrypt file buffer
     * @param buffer - File buffer to encrypt
     * @returns Encrypted buffer
     */
    encryptBuffer(buffer: Buffer): Buffer {
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv(this.algorithm, this.key, iv) as crypto.CipherGCM;

        const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
        const authTag = cipher.getAuthTag();

        // Combine IV + authTag + encrypted
        return Buffer.concat([iv, authTag, encrypted]);
    }

    /**
     * Decrypt file buffer
     * @param encryptedBuffer - Encrypted buffer
     * @returns Decrypted buffer
     */
    decryptBuffer(encryptedBuffer: Buffer): Buffer {
        const iv = encryptedBuffer.subarray(0, 16);
        const authTag = encryptedBuffer.subarray(16, 32);
        const encrypted = encryptedBuffer.subarray(32);

        const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv) as crypto.DecipherGCM;
        decipher.setAuthTag(authTag);

        return Buffer.concat([decipher.update(encrypted), decipher.final()]);
    }
}

// Export singleton instance
export const encryptionService = new EncryptionService();
