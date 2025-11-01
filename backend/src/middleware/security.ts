// backend/src/middleware/security.ts

import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import {Request, Response, NextFunction} from 'express';

// Extend Express Request to include session
declare module 'express-serve-static-core' {
    interface Request {
        session?: {
            lastActivity?: number;
            destroy: (callback: (err: any) => void) => void;
        };
    }
}

/**
 * Helmet Security Headers
 * Protects against common web vulnerabilities
 */
export const securityHeaders = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"], // Allow inline styles for React
            scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // Needed for dev mode
            imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
            connectSrc: ["'self'", 'https://generativelanguage.googleapis.com'],
            fontSrc: ["'self'", 'data:'],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: [],
        },
    },
    hsts: {
        maxAge: 31536000, // 1 year
        includeSubDomains: true,
        preload: true,
    },
    frameguard: {
        action: 'deny', // Prevent clickjacking
    },
    noSniff: true, // Prevent MIME type sniffing
    xssFilter: true, // XSS protection
    referrerPolicy: {
        policy: 'strict-origin-when-cross-origin',
    },
});

/**
 * Global Rate Limiter
 * Prevents DDoS and brute force attacks
 */
export const globalRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: {
        error: 'Too many requests from this IP, please try again after 15 minutes',
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    handler: (req: Request, res: Response) => {
        console.warn(`⚠️  Rate limit exceeded for IP: ${req.ip}`);
        res.status(429).json({
            error: 'Too many requests',
            message: 'You have exceeded the rate limit. Please try again later.',
            retryAfter: '15 minutes',
        });
    },
});

/**
 * Strict Rate Limiter for Sensitive Endpoints
 * (Login, Signup, Password Reset)
 */
export const strictRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Only 5 attempts per 15 minutes
    message: {
        error: 'Too many attempts from this IP, please try again after 15 minutes',
    },
    skipSuccessfulRequests: true, // Don't count successful requests
    handler: (req: Request, res: Response) => {
        console.warn(`⚠️  Strict rate limit exceeded for IP: ${req.ip} on ${req.path}`);
        res.status(429).json({
            error: 'Too many login attempts',
            message: 'Account temporarily locked. Please try again after 15 minutes.',
            retryAfter: '15 minutes',
        });
    },
});

/**
 * API Rate Limiter for KYC Submissions
 */
export const kycSubmissionRateLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // Max 10 KYC submissions per hour per IP
    message: {
        error: 'Too many KYC submissions from this IP',
    },
    handler: (req: Request, res: Response) => {
        console.warn(`⚠️  KYC submission rate limit exceeded for IP: ${req.ip}`);
        res.status(429).json({
            error: 'Too many KYC submissions',
            message: 'You have submitted too many KYC applications. Please try again later.',
            retryAfter: '1 hour',
        });
    },
});

/**
 * Input Sanitization Middleware
 * Removes potentially dangerous characters
 */
export const sanitizeInput = (req: Request, res: Response, next: NextFunction) => {
    // Sanitize query parameters
    if (req.query) {
        Object.keys(req.query).forEach((key) => {
            if (typeof req.query[key] === 'string') {
                req.query[key] = sanitizeString(req.query[key] as string);
            }
        });
    }

    // Sanitize body parameters
    if (req.body) {
        Object.keys(req.body).forEach((key) => {
            if (typeof req.body[key] === 'string') {
                req.body[key] = sanitizeString(req.body[key]);
            }
        });
    }

    next();
};

/**
 * Helper function to sanitize strings
 */
function sanitizeString(str: string): string {
    // Remove HTML tags
    let sanitized = str.replace(/<[^>]*>/g, '');

    // Remove SQL injection patterns
    sanitized = sanitized.replace(/(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/gi, '');

    // Remove script injection patterns
    sanitized = sanitized.replace(/<script[^>]*>.*?<\/script>/gi, '');
    sanitized = sanitized.replace(/javascript:/gi, '');
    sanitized = sanitized.replace(/on\w+\s*=/gi, '');

    return sanitized.trim();
}

/**
 * File Upload Validation Middleware
 * Validates file types, sizes, and content
 */
export const validateFileUpload = (req: Request, res: Response, next: NextFunction) => {
    // Check if there's a file
    if (!req.file) {
        return next();
    }

    const file = req.file;

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
        return res.status(400).json({
            error: 'File too large',
            message: 'File size must be less than 10MB',
        });
    }

    // Validate MIME type
    const allowedMimeTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'application/pdf',
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
        return res.status(400).json({
            error: 'Invalid file type',
            message: 'Only JPEG, PNG, WEBP, and PDF files are allowed',
            allowedTypes: allowedMimeTypes,
        });
    }

    // Validate file extension
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];
    const fileExtension = file.originalname.toLowerCase().match(/\.[^.]*$/)?.[0];

    if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
        return res.status(400).json({
            error: 'Invalid file extension',
            message: 'File extension does not match allowed types',
            allowedExtensions,
        });
    }

    // Check for double extensions (e.g., file.pdf.exe)
    const fileName = file.originalname.toLowerCase();
    const extensionCount = (fileName.match(/\./g) || []).length;
    if (extensionCount > 1) {
        return res.status(400).json({
            error: 'Invalid file name',
            message: 'File names with multiple extensions are not allowed',
        });
    }

    console.log(`✅ File validation passed: ${file.originalname} (${(file.size / 1024).toFixed(2)} KB)`);
    next();
};

/**
 * IP Logging Middleware
 * Logs all requests with IP addresses for security auditing
 */
export const logRequest = (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'Unknown';
    const method = req.method;
    const path = req.path;
    const userAgent = req.headers['user-agent'] || 'Unknown';

    console.log(`🔒 [${new Date().toISOString()}] ${method} ${path} | IP: ${ip} | User-Agent: ${userAgent.substring(0, 50)}...`);

    next();
};

/**
 * Session Timeout Middleware
 * Auto-logout users after 30 minutes of inactivity
 */
export const checkSessionTimeout = (req: Request, res: Response, next: NextFunction) => {
    if (req.session && req.session.lastActivity) {
        const now = Date.now();
        const lastActivity = req.session.lastActivity;
        const timeout = 30 * 60 * 1000; // 30 minutes

        if (now - lastActivity > timeout) {
            req.session.destroy((err) => {
                if (err) {
                    console.error('Error destroying session:', err);
                }
            });

            return res.status(401).json({
                error: 'Session expired',
                message: 'Your session has expired due to inactivity. Please login again.',
            });
        }
    }

    // Update last activity time
    if (req.session) {
        req.session.lastActivity = Date.now();
    }

    next();
};

/**
 * Prevent Parameter Pollution
 * Ensures no duplicate query parameters
 */
export const preventParameterPollution = (req: Request, res: Response, next: NextFunction) => {
    if (req.query) {
        Object.keys(req.query).forEach((key) => {
            if (Array.isArray(req.query[key])) {
                // If parameter appears multiple times, take only the first one
                req.query[key] = req.query[key][0];
            }
        });
    }

    next();
};
