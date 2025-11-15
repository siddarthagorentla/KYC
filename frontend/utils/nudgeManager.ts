import {KYCStep} from '../types';

export interface NudgeConfig {
    type: 'tip' | 'success' | 'warning' | 'error' | 'info' | 'progress';
    title?: string;
    message: string;
    autoHide?: boolean;
    duration?: number;
}

// Smart tips for document upload
export const getDocumentUploadTips = (): NudgeConfig[] => {
    return [
        {
            type: 'tip',
            title: '📸 Photo Tips',
            message: 'Make sure all 4 corners of your document are visible and the image is in focus.',
            autoHide: false,
        },
        {
            type: 'tip',
            title: '💡 Good Lighting',
            message: 'Take photos in bright, natural light. Avoid glare and shadows on the document.',
            autoHide: false,
        },
        {
            type: 'tip',
            title: '📄 Document Quality',
            message: 'Use the original document - photocopies may not be accepted.',
            autoHide: false,
        },
    ];
};

// Tips for selfie capture
export const getSelfieTips = (): NudgeConfig[] => {
    return [
        {
            type: 'tip',
            title: '😊 Face Forward',
            message: 'Look directly at the camera with a neutral expression. Remove glasses if possible.',
            autoHide: false,
        },
        {
            type: 'tip',
            title: '💡 Lighting',
            message: 'Face a light source. Avoid backlighting or shadows on your face.',
            autoHide: false,
        },
        {
            type: 'tip',
            title: '📏 Distance',
            message: 'Position your face to fill about 70% of the frame.',
            autoHide: false,
        },
    ];
};

// Progress encouragement messages
export const getProgressNudge = (step: KYCStep): NudgeConfig => {
    const messages: Record<KYCStep, NudgeConfig> = {
        [KYCStep.CONTACT_INFO]: {
            type: 'info',
            title: '👋 Welcome!',
            message: 'Let\'s get you verified. This will only take a few minutes.',
            autoHide: true,
            duration: 5000,
        },
        [KYCStep.OTP_VERIFICATION]: {
            type: 'info',
            title: '🔐 Verify Your Phone',
            message: 'Enter the OTP code sent to your phone to verify your number.',
            autoHide: false,
        },
        [KYCStep.ID_UPLOAD]: {
            type: 'progress',
            title: '🎯 Step 1 of 4',
            message: 'Upload your ID document. We support passports, driver\'s licenses, and national IDs.',
            autoHide: false,
        },
        [KYCStep.SELFIE_UPLOAD]: {
            type: 'progress',
            title: '✨ Great! Now Step 2 of 4',
            message: 'Time for a quick selfie to verify your identity.',
            autoHide: true,
            duration: 4000,
        },
        [KYCStep.ADDRESS_UPLOAD]: {
            type: 'progress',
            title: '🚀 Almost there! Step 3 of 4',
            message: 'Last document - upload proof of address (utility bill, bank statement, etc.).',
            autoHide: true,
            duration: 4000,
        },
        [KYCStep.ADDITIONAL_DOCS]: {
            type: 'info',
            title: '📄 Optional Documents',
            message: 'You can add additional supporting documents to strengthen your application.',
            autoHide: false,
        },
        [KYCStep.REVIEW]: {
            type: 'success',
            title: '🎉 You\'re 75% done!',
            message: 'Review your information carefully before submitting.',
            autoHide: true,
            duration: 4000,
        },
        [KYCStep.RESULT]: {
            type: 'success',
            title: '✅ Submission Complete',
            message: 'Your application has been submitted for review.',
            autoHide: false,
        },
    };

    return messages[step];
};

// Actionable error messages
export const getErrorNudge = (errorType: string, details?: string): NudgeConfig => {
    const errorMessages: Record<string, NudgeConfig> = {
        document_blurry: {
            type: 'error',
            title: '⚠️ Document Unclear',
            message: 'Photo appears blurry. Please hold your phone steady and retake the photo.',
            autoHide: false,
        },
        document_dark: {
            type: 'error',
            title: '🌑 Photo Too Dark',
            message: 'Image is too dark to read. Try taking the photo near a window or in better lighting.',
            autoHide: false,
        },
        document_glare: {
            type: 'error',
            title: '✨ Too Much Glare',
            message: 'There\'s glare on the document. Turn off flash and avoid direct light reflection.',
            autoHide: false,
        },
        document_incomplete: {
            type: 'error',
            title: '📐 Document Cut Off',
            message: 'All corners of the document must be visible. Please retake ensuring full document is in frame.',
            autoHide: false,
        },
        document_expired: {
            type: 'error',
            title: '⏰ Document Expired',
            message: `This document expired ${details || 'recently'}. Please upload a valid, current document.`,
            autoHide: false,
        },
        address_mismatch: {
            type: 'warning',
            title: '🏠 Address Mismatch',
            message: `Address on this document doesn't match your ID. ${details || 'Please verify or upload a matching document.'}`,
            autoHide: false,
        },
        name_mismatch: {
            type: 'warning',
            title: '👤 Name Mismatch',
            message: 'Name on documents doesn\'t match. Ensure all documents belong to the same person.',
            autoHide: false,
        },
        face_match_low: {
            type: 'warning',
            title: '😐 Face Match Confidence Low',
            message: 'Face verification confidence is low. Try retaking selfie in better lighting with clear face view.',
            autoHide: false,
        },
        file_too_large: {
            type: 'error',
            title: '📦 File Too Large',
            message: `File size exceeds 10MB limit. ${details || 'Please compress or resize the image.'}`,
            autoHide: false,
        },
        invalid_format: {
            type: 'error',
            title: '📄 Invalid File Format',
            message: 'Unsupported file type. Please upload JPG, PNG, or PDF only.',
            autoHide: false,
        },
        network_error: {
            type: 'error',
            title: '🌐 Connection Issue',
            message: 'Network error occurred. Please check your internet connection and try again.',
            autoHide: false,
        },
        upload_failed: {
            type: 'error',
            title: '❌ Upload Failed',
            message: details || 'Upload failed. Please try again.',
            autoHide: false,
        },
    };

    return errorMessages[errorType] || {
        type: 'error',
        title: '❌ Error',
        message: details || 'An error occurred. Please try again.',
        autoHide: false,
    };
};

// Success messages
export const getSuccessNudge = (action: string, details?: string): NudgeConfig => {
    const successMessages: Record<string, NudgeConfig> = {
        document_uploaded: {
            type: 'success',
            title: '✅ Document Uploaded',
            message: 'Document received successfully. Processing...',
            autoHide: true,
            duration: 3000,
        },
        document_verified: {
            type: 'success',
            title: '🎉 Document Verified!',
            message: details || 'Your document has been verified successfully.',
            autoHide: true,
            duration: 4000,
        },
        selfie_verified: {
            type: 'success',
            title: '✨ Identity Verified!',
            message: 'Face match successful. Moving to next step...',
            autoHide: true,
            duration: 3000,
        },
        address_verified: {
            type: 'success',
            title: '🏠 Address Confirmed!',
            message: 'Address proof verified successfully.',
            autoHide: true,
            duration: 3000,
        },
        application_submitted: {
            type: 'success',
            title: '🎊 Application Submitted!',
            message: 'Your KYC application is now under review. We\'ll notify you within 24 hours.',
            autoHide: false,
        },
        instant_approval: {
            type: 'success',
            title: '⚡ Instant Approval!',
            message: 'Congratulations! Your application has been automatically approved. You\'re all set!',
            autoHide: false,
        },
    };

    return successMessages[action] || {
        type: 'success',
        title: '✅ Success',
        message: details || 'Action completed successfully.',
        autoHide: true,
        duration: 3000,
    };
};

// Info messages for guidance
export const getInfoNudge = (context: string): NudgeConfig => {
    const infoMessages: Record<string, NudgeConfig> = {
        processing: {
            type: 'info',
            title: '⏳ Processing...',
            message: 'AI is analyzing your document. This usually takes 10-30 seconds.',
            autoHide: false,
        },
        under_review: {
            type: 'info',
            title: '👀 Under Review',
            message: 'Your application is being reviewed by our team. Expected time: 2-4 hours.',
            autoHide: false,
        },
        fast_track: {
            type: 'info',
            title: '🚀 Fast-Track Eligible',
            message: 'You qualify for instant verification! Complete the steps to get approved immediately.',
            autoHide: false,
        },
        manual_review_required: {
            type: 'warning',
            title: '🔍 Manual Review Required',
            message: 'Your application needs additional review by our team. This is normal and helps ensure security.',
            autoHide: false,
        },
    };

    return infoMessages[context] || {
        type: 'info',
        title: 'ℹ️ Info',
        message: context,
        autoHide: false,
    };
};

// Context-aware nudges based on user behavior
export const getContextualNudge = (
    context: {
        action: string;
        attempts?: number;
        timeSpent?: number;
        documentType?: string;
    }
): NudgeConfig | null => {
    // User struggling with uploads
    if (context.attempts && context.attempts >= 3) {
        return {
            type: 'tip',
            title: '💡 Need Help?',
            message: 'Having trouble? Try these tips: Use good lighting, ensure document is flat, and hold phone steady.',
            autoHide: false,
        };
    }

    // User taking too long
    if (context.timeSpent && context.timeSpent > 180) { // 3 minutes
        return {
            type: 'tip',
            title: '⏱️ Quick Tip',
            message: 'Taking your time is good! But if you need help, refer to the tips above or contact support.',
            autoHide: true,
            duration: 6000,
        };
    }

    return null;
};

// Pre-upload checklist
export const getPreUploadChecklist = (documentType: string): NudgeConfig => {
    return {
        type: 'info',
        title: `📋 ${documentType} Checklist`,
        message: 'Before uploading: ✓ Document in color ✓ All text readable ✓ No parts cut off ✓ File under 10MB ✓ Format: JPG, PNG, or PDF',
        autoHide: false,
    };
};