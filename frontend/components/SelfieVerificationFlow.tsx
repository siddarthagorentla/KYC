import React, {useState, useCallback} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import SelfieCaptureStep from './SelfieCaptureStep';
import FileUpload from './FileUpload';
import LivenessDetectionStep from './LivenessDetectionStep';
import Spinner from './Spinner';

interface SelfieVerificationFlowProps {
    idDocumentFile: File;
    onVerificationSuccess: (file: File, verificationResult: any) => void;
    onBack: () => void;
}

type VerificationStep = 'capture' | 'verifying' | 'result' | 'retry' | 'alternative_doc' | 'liveness' | 'manual_review';

interface VerificationResult {
    isMatch: boolean;
    confidence: 'high' | 'medium' | 'low';
    notes: string;
    documentVisible?: boolean;
    livenessConfident?: boolean;
    handVisible?: boolean;
}

const SelfieVerificationFlow: React.FC<SelfieVerificationFlowProps> = ({
                                                                           idDocumentFile,
                                                                           onVerificationSuccess,
                                                                           onBack
                                                                       }) => {
    const [currentStep, setCurrentStep] = useState<VerificationStep>('capture');
    const [attemptCount, setAttemptCount] = useState(0);
    const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
    const [currentSelfieFile, setCurrentSelfieFile] = useState<File | null>(null);
    const [alternativeDocFile, setAlternativeDocFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isManualReview, setIsManualReview] = useState(false);

    const MAX_ATTEMPTS = 5; // Maximum 5 attempts before manual review

    // Verify selfie against ID document
    const verifySelfie = useCallback(async (selfieFile: File, idFile: File) => {
        setIsLoading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('idFile', idFile);
            formData.append('selfieFile', selfieFile);

            const response = await fetch('http://localhost:8000/api/gemini/verify-selfie', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('Failed to verify selfie');
            }

            const result = await response.json();
            return result as VerificationResult;
        } catch (err) {
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Handle initial selfie capture
    const handleSelfieCapture = useCallback(async (file: File) => {
        console.log('🔍 handleSelfieCapture - Current attempt count:', attemptCount, 'MAX:', MAX_ATTEMPTS);

        // Manual Review Escalation - check BEFORE attempting
        if (attemptCount >= MAX_ATTEMPTS) {
            console.log('⚠️ Max attempts reached, showing manual review');
            setIsManualReview(true);
            setCurrentStep('manual_review');
            return;
        }

        setCurrentSelfieFile(file);
        setCurrentStep('verifying');
        const newAttemptCount = attemptCount + 1;
        setAttemptCount(newAttemptCount);
        console.log('📝 New attempt count:', newAttemptCount);

        try {
            const result = await verifySelfie(file, idDocumentFile);
            setVerificationResult(result);
            console.log('✅ Verification result:', {isMatch: result.isMatch, confidence: result.confidence});

            // Check if this was the last attempt and it failed
            if ((!result.isMatch || result.confidence === 'low') && newAttemptCount >= MAX_ATTEMPTS) {
                console.log('🔔 Last attempt failed, triggering manual review');
                setIsManualReview(true);
                setCurrentStep('manual_review');
            } else {
                setCurrentStep('result');
            }
        } catch (err: any) {
            setError(err.message || 'Verification failed');
            console.log('❌ Verification error, attempt:', newAttemptCount);

            // Check if this was the last attempt
            if (newAttemptCount >= MAX_ATTEMPTS) {
                console.log('🔔 Last attempt (error), triggering manual review');
                setIsManualReview(true);
                setCurrentStep('manual_review');
            } else {
                setCurrentStep('result');
            }
        }
    }, [attemptCount, idDocumentFile, verifySelfie]);

    // Handle retry selfie
    const handleRetrySelfie = useCallback(() => {
        // Manual Review Escalation
        if (attemptCount >= MAX_ATTEMPTS) {
            setIsManualReview(true);
            setCurrentStep('manual_review');
            return;
        }

        setVerificationResult(null);
        setCurrentSelfieFile(null);
        setError(null);
        setCurrentStep('capture');
    }, [attemptCount]);

    // Handle alternative document selection
    const handleAlternativeDocument = useCallback(() => {
        setCurrentStep('alternative_doc');
    }, []);

    // Handle liveness detection
    const handleLivenessCheck = useCallback(() => {
        // Clear previous results and errors before starting liveness
        setVerificationResult(null);
        setError(null);
        setCurrentStep('liveness');
    }, []);

    // Handle alternative document upload
    const handleAlternativeDocUpload = useCallback(async (file: File) => {
        setAlternativeDocFile(file);
        setCurrentStep('capture');
        // Clear previous errors when uploading new document
        setError(null);
        setVerificationResult(null);
        // Don't reset attempt count - accumulate across all documents
        // This ensures liveness detection appears after 3 total failures
    }, []);

    // Handle liveness detection complete
    const handleLivenessComplete = useCallback(async (file: File) => {
        // Manual Review Escalation - check BEFORE attempting
        if (attemptCount >= MAX_ATTEMPTS) {
            setIsManualReview(true);
            setCurrentStep('manual_review');
            return;
        }

        setCurrentSelfieFile(file);
        setCurrentStep('verifying');
        setIsLoading(true);
        setError(null);
        // Clear previous regular selfie verification result
        setVerificationResult(null);

        const newAttemptCount = attemptCount + 1;
        setAttemptCount(newAttemptCount);

        try {
            // Send ONLY the liveness photo (not comparing with uploaded document)
            // The AI will analyze the person's face and the ID document visible in the same photo
            const formData = new FormData();
            formData.append('livenessFile', file);

            const response = await fetch('http://localhost:8000/api/gemini/verify-liveness', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('Failed to verify liveness photo');
            }

            const result = await response.json();

            // Set the NEW liveness verification result
            setVerificationResult(result);

            // Always show result screen (success or failure)
            // If liveness detection and verification succeed, show success result screen
            if (result.isMatch && result.confidence === 'high' && result.documentVisible && result.livenessConfident) {
                // SUCCESS - Show the result screen with "Continue to Next Step" button
                setCurrentStep('result');
            } else {
                // FAILED - Show result screen with retry options
                // Enhanced error message based on what failed
                if (!result.documentVisible) {
                    setError('⚠️ ID document not clearly visible in the photo. Please hold your ID document closer to your face and ensure it\'s in focus.');
                } else if (!result.handVisible) {
                    setError('⚠️ Hand not visible. Please ensure your hand holding the document is visible in the frame.');
                } else if (!result.livenessConfident) {
                    setError('⚠️ Liveness check failed. Please ensure you\'re in good lighting and the photo shows a real person (not a screen or photo).');
                } else if (!result.isMatch) {
                    setError('⚠️ Face does not match the photo on the ID document. Please ensure the ID document being held is yours.');
                } else if (result.confidence === 'low' || result.confidence === 'medium') {
                    setError('⚠️ Low confidence match. Please ensure better lighting and hold your face and ID document clearly in the frame.');
                }

                // Check if this was the last attempt
                if (newAttemptCount >= MAX_ATTEMPTS) {
                    setIsManualReview(true);
                    setCurrentStep('manual_review');
                } else {
                    setCurrentStep('result');
                }
            }
        } catch (err: any) {
            setError(err.message || 'Liveness verification failed');
            // Create a failed verification result for liveness
            setVerificationResult({
                isMatch: false,
                confidence: 'low',
                notes: err.message || 'Liveness verification failed. Please ensure your face and ID document are clearly visible and try again.',
                documentVisible: false,
                livenessConfident: false
            });

            // Check if this was the last attempt
            if (newAttemptCount >= MAX_ATTEMPTS) {
                setIsManualReview(true);
                setCurrentStep('manual_review');
            } else {
                setCurrentStep('result');
            }
        } finally {
            setIsLoading(false);
        }
    }, [attemptCount]);

    // Handle final success
    const handleProceed = useCallback(() => {
        if (currentSelfieFile && verificationResult) {
            onVerificationSuccess(currentSelfieFile, verificationResult);
        }
    }, [currentSelfieFile, verificationResult, onVerificationSuccess]);

    return (
        <div className="w-full">
            <AnimatePresence mode="wait">
                {/* Step 1: Capture Selfie */}
                {currentStep === 'capture' && !isManualReview && (
                    <motion.div
                        key="capture"
                        initial={{opacity: 0, x: -20}}
                        animate={{opacity: 1, x: 0}}
                        exit={{opacity: 0, x: 20}}
                    >
                        {alternativeDocFile && (
                            <div
                                className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                                <p className="text-sm text-blue-700 dark:text-blue-300">
                                    📄 Using alternative document: {alternativeDocFile.name}
                                </p>
                            </div>
                        )}
                        <SelfieCaptureStep
                            onSelfieCapture={handleSelfieCapture}
                            isLoading={isLoading}
                        />
                    </motion.div>
                )}

                {/* Step: Manual Review Escalation Screen */}
                {currentStep === 'manual_review' && (
                    <motion.div
                        key="manual_review"
                        initial={{opacity: 0, scale: 0.95}}
                        animate={{opacity: 1, scale: 1}}
                        exit={{opacity: 0, scale: 0.95}}
                        className="flex items-center justify-center min-h-[480px] py-12"
                    >
                        <div
                            className="max-w-xl w-full mx-auto bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-2 border-yellow-500 rounded-2xl shadow-2xl p-8 text-center">
                            <motion.div
                                initial={{scale: 0}}
                                animate={{scale: 1}}
                                transition={{delay: 0.15, type: "spring", stiffness: 230}}
                                className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-full mb-5 shadow-lg"
                            >
                                <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor"
                                     viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3}
                                          d="M13 16h-1v-4h-1m1 8v.01M12 2a10 10 0 1010 10A10 10 0 0012 2z"/>
                                </svg>
                            </motion.div>
                            <h2 className="text-3xl font-black text-yellow-700 dark:text-yellow-400 mb-3">Manual Review
                                Required</h2>
                            <p className="text-lg text-gray-800 dark:text-gray-200 mb-2 font-medium">
                                You have reached the maximum of {MAX_ATTEMPTS} verification attempts.
                            </p>
                            <p className="text-base text-gray-700 dark:text-gray-300 mb-6">
                                To protect your account, automatic verification is paused.<br/>
                                Please submit your application for manual review by our support team.
                            </p>
                            <div
                                className="bg-yellow-100 dark:bg-yellow-900/30 px-6 py-4 rounded-xl mb-6 border border-yellow-200 dark:border-yellow-800 flex flex-col items-center space-y-2">
                                <div className="font-bold text-yellow-700 dark:text-yellow-300 text-base">
                                    What happens next?
                                </div>
                                <div className="flex flex-col items-center">
                                    <span
                                        className="block text-sm text-yellow-700 dark:text-yellow-400">
                                            Our team will review your submission and contact you by email within 1–2 business days.
                                    </span>
                                    <span className="block text-xs text-gray-500 dark:text-gray-400 mt-1">You will not be able to retry until reviewed.</span>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    // Submit the application for manual review
                                    // Create a special verification result that indicates manual review is needed
                                    const manualReviewResult = {
                                        isMatch: false,
                                        confidence: 'low' as 'low',
                                        notes: `Application escalated to manual review after ${MAX_ATTEMPTS} failed verification attempts. Requires human verification.`,
                                        requiresManualReview: true
                                    };

                                    // Use the last captured selfie file, or create a placeholder
                                    const fileToSubmit = currentSelfieFile || new File([], 'manual-review.jpg', {type: 'image/jpeg'});

                                    // Continue with the flow - this will trigger risk assessment with manual review flag
                                    onVerificationSuccess(fileToSubmit, manualReviewResult);
                                }}
                                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-600 text-white font-bold rounded-xl border border-yellow-400 dark:border-yellow-700 hover:bg-yellow-600 dark:hover:bg-orange-700 transition-all mt-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M8 17l-5-5m0 0l5-5m-5 5h16"/>
                                </svg>
                                Submit for Manual Review
                            </button>
                            <button
                                onClick={onBack}
                                className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-gray-700/50 text-gray-800 dark:text-gray-300 font-bold rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M15 19l-7-7 7-7"/>
                                </svg>
                                Back to Home
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* Step 2: Verifying */}
                {currentStep === 'verifying' && (
                    <motion.div
                        key="verifying"
                        initial={{opacity: 0, scale: 0.9}}
                        animate={{opacity: 1, scale: 1}}
                        exit={{opacity: 0, scale: 0.9}}
                        className="flex flex-col items-center justify-center py-12"
                    >
                        <Spinner size="lg" variant="primary"/>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 mt-8">
                            Verifying Your Selfie...
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                            Comparing with your ID photo
                        </p>
                    </motion.div>
                )}

                {/* Step 3: Verification Result */}
                {currentStep === 'result' && verificationResult && (
                    <motion.div
                        key="result"
                        initial={{opacity: 0, y: 20}}
                        animate={{opacity: 1, y: 0}}
                        exit={{opacity: 0, y: -20}}
                        className="w-full max-w-2xl mx-auto"
                    >
                        {/* Success Result */}
                        {verificationResult.isMatch && verificationResult.confidence === 'high' && (
                            <motion.div
                                initial={{scale: 0.8}}
                                animate={{scale: 1}}
                                className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-500 rounded-2xl p-8 text-center"
                            >
                                <motion.div
                                    initial={{scale: 0}}
                                    animate={{scale: 1}}
                                    transition={{delay: 0.2, type: "spring", stiffness: 200}}
                                    className="inline-flex items-center justify-center w-20 h-20 bg-green-500 rounded-full mb-4"
                                >
                                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor"
                                         viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3}
                                              d="M5 13l4 4L19 7"/>
                                    </svg>
                                </motion.div>
                                <h3 className="text-3xl font-bold text-green-700 dark:text-green-400 mb-2">
                                    ✅ Verification Successful!
                                </h3>
                                <p className="text-lg text-green-600 dark:text-green-500 mb-4">
                                    Your selfie matches your ID photo
                                </p>
                                <div className="flex items-center justify-center gap-2 mb-6">
                                    <div className="px-4 py-2 bg-green-500/20 rounded-full">
                    <span className="text-sm font-bold text-green-700 dark:text-green-400">
                      {verificationResult.confidence.toUpperCase()} CONFIDENCE
                    </span>
                                    </div>
                                </div>
                                <motion.button
                                    whileHover={{scale: 1.05}}
                                    whileTap={{scale: 0.95}}
                                    onClick={handleProceed}
                                    className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
                                >
                                    Continue to Next Step →
                                </motion.button>
                            </motion.div>
                        )}

                        {/* Partial Match - Medium Confidence */}
                        {verificationResult.isMatch && verificationResult.confidence === 'medium' && (
                            <motion.div
                                initial={{scale: 0.8}}
                                animate={{scale: 1}}
                                className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-2 border-yellow-500 rounded-2xl p-8 text-center"
                            >
                                <motion.div
                                    animate={{rotate: [0, 10, -10, 0]}}
                                    transition={{duration: 0.5, repeat: 3}}
                                    className="inline-flex items-center justify-center w-20 h-20 bg-yellow-500 rounded-full mb-4"
                                >
                                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor"
                                         viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                                    </svg>
                                </motion.div>
                                <h3 className="text-2xl font-bold text-yellow-700 dark:text-yellow-400 mb-2">
                                    ⚠️ Partial Match Detected
                                </h3>
                                <p className="text-gray-700 dark:text-gray-300 mb-4">
                                    {verificationResult.notes}
                                </p>
                                <div className="bg-white dark:bg-gray-800 rounded-xl p-4 mb-6">
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                                        We recommend retrying for better accuracy:
                                    </p>
                                    <ul className="text-sm text-left space-y-2">
                                        <li className="flex items-start gap-2">
                                            <span>💡</span>
                                            <span>Ensure better lighting</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span>📸</span>
                                            <span>Face the camera directly</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span>🚫</span>
                                            <span>Remove sunglasses/accessories</span>
                                        </li>
                                    </ul>
                                </div>
                                <div className="flex gap-3 justify-center">
                                    <motion.button
                                        whileHover={{scale: 1.05}}
                                        whileTap={{scale: 0.95}}
                                        onClick={handleRetrySelfie}
                                        className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
                                        disabled={attemptCount >= MAX_ATTEMPTS || isManualReview}
                                    >
                                        🔄 Retry Selfie
                                    </motion.button>
                                    <motion.button
                                        whileHover={{scale: 1.05}}
                                        whileTap={{scale: 0.95}}
                                        onClick={handleProceed}
                                        className="px-6 py-3 bg-gray-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
                                    >
                                        Proceed Anyway →
                                    </motion.button>
                                </div>
                            </motion.div>
                        )}

                        {/* Failed Verification */}
                        {(!verificationResult.isMatch || verificationResult.confidence === 'low') && (
                            <motion.div
                                initial={{scale: 0.8}}
                                animate={{scale: 1}}
                                className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border border-red-100 dark:border-red-900/30"
                            >
                                {/* Header Section with Icon */}
                                <div
                                    className="bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 p-8 text-center border-b border-red-100 dark:border-red-900/30">
                                    <motion.div
                                        animate={{rotate: [0, -5, 5, -5, 0]}}
                                        transition={{duration: 0.5, repeat: 2}}
                                        className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-red-500 to-rose-600 rounded-full mb-4 shadow-lg"
                                    >
                                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor"
                                             viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                                                  d="M6 18L18 6M6 6l12 12"/>
                                        </svg>
                                    </motion.div>

                                    <h3 className="text-2xl font-bold text-red-700 dark:text-red-400 mb-3">
                                        Verification Failed
                                    </h3>

                                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed max-w-md mx-auto mb-4">
                                        {verificationResult.notes}
                                    </p>

                                    <div
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 dark:bg-red-900/30 rounded-full">
                                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                        <span className="text-sm font-semibold text-red-700 dark:text-red-400">
                                            Attempt {attemptCount} of {MAX_ATTEMPTS}
                                        </span>
                                    </div>
                                </div>

                                {/* Options Section */}
                                <div className="p-6 space-y-3">
                                    {/* Retry Selfie - Always available */}
                                    <motion.button
                                        whileHover={{scale: 1.02, y: -2}}
                                        whileTap={{scale: 0.98}}
                                        onClick={handleRetrySelfie}
                                        className="w-full group"
                                        disabled={attemptCount >= MAX_ATTEMPTS || isManualReview}
                                    >
                                        <div
                                            className="relative overflow-hidden bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all">
                                            <div
                                                className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                            <div className="relative flex items-center gap-4">
                                                <div
                                                    className="flex-shrink-0 w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                                                    <svg className="w-6 h-6 text-white" fill="none"
                                                         stroke="currentColor"
                                                         viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round"
                                                              strokeWidth={2}
                                                              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                                                    </svg>
                                                </div>
                                                <div className="flex-1 text-left">
                                                    <p className="font-bold text-white text-base mb-0.5">Try Again with
                                                        Better Lighting</p>
                                                    <p className="text-sm text-blue-100">Retake your selfie in better
                                                        conditions</p>
                                                </div>
                                                <svg
                                                    className="w-5 h-5 text-white/70 group-hover:text-white group-hover:translate-x-1 transition-all"
                                                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                          d="M9 5l7 7-7 7"/>
                                                </svg>
                                            </div>
                                        </div>
                                    </motion.button>

                                    {/* Liveness Detection - Available after first failure */}
                                    {attemptCount >= 1 && (
                                        <motion.button
                                            initial={{opacity: 0, y: 20}}
                                            animate={{opacity: 1, y: 0}}
                                            whileHover={{scale: 1.02, y: -2}}
                                            whileTap={{scale: 0.98}}
                                            onClick={handleLivenessCheck}
                                            className="w-full group"
                                        >
                                            <div
                                                className="relative overflow-hidden bg-gradient-to-r from-orange-500 to-red-600 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all">
                                                {/* Animated shimmer effect */}
                                                <motion.div
                                                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                                                    animate={{
                                                        x: ['-100%', '200%'],
                                                    }}
                                                    transition={{
                                                        duration: 2,
                                                        repeat: Infinity,
                                                        ease: "linear",
                                                        repeatDelay: 1
                                                    }}
                                                />
                                                <div
                                                    className="absolute inset-0 bg-gradient-to-r from-orange-600 to-red-700 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                                <div className="relative flex items-center gap-4">
                                                    <div
                                                        className="flex-shrink-0 w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                                                        <svg className="w-6 h-6 text-white" fill="none"
                                                             stroke="currentColor"
                                                             viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round"
                                                                  strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                                                            <path strokeLinecap="round" strokeLinejoin="round"
                                                                  strokeWidth={2}
                                                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                                                        </svg>
                                                    </div>
                                                    <div className="flex-1 text-left">
                                                        <div className="flex items-center gap-2 mb-0.5">
                                                            <p className="font-bold text-white text-base">Try Liveness
                                                                Detection</p>
                                                            <span
                                                                className="px-2 py-0.5 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">
                                                                NEW
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-orange-100">Hold your ID next to your
                                                            face for verification</p>
                                                    </div>
                                                    <svg
                                                        className="w-5 h-5 text-white/70 group-hover:text-white group-hover:translate-x-1 transition-all"
                                                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round"
                                                              strokeWidth={2} d="M9 5l7 7-7 7"/>
                                                    </svg>
                                                </div>
                                            </div>
                                        </motion.button>
                                    )}

                                    {/* Alternative Document - Available after 2 failures */}
                                    {attemptCount >= 2 && !alternativeDocFile && (
                                        <motion.button
                                            initial={{opacity: 0, y: 20}}
                                            animate={{opacity: 1, y: 0}}
                                            whileHover={{scale: 1.02, y: -2}}
                                            whileTap={{scale: 0.98}}
                                            onClick={handleAlternativeDocument}
                                            className="w-full group"
                                        >
                                            <div
                                                className="relative overflow-hidden bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all">
                                                <div
                                                    className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-700 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                                <div className="relative flex items-center gap-4">
                                                    <div
                                                        className="flex-shrink-0 w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                                                        <svg className="w-6 h-6 text-white" fill="none"
                                                             stroke="currentColor"
                                                             viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round"
                                                                  strokeWidth={2}
                                                                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                                                        </svg>
                                                    </div>
                                                    <div className="flex-1 text-left">
                                                        <p className="font-bold text-white text-base mb-0.5">Upload
                                                            Alternative Document</p>
                                                        <p className="text-sm text-purple-100">Try with Voter ID,
                                                            Passport, or other ID</p>
                                                    </div>
                                                    <svg
                                                        className="w-5 h-5 text-white/70 group-hover:text-white group-hover:translate-x-1 transition-all"
                                                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round"
                                                              strokeWidth={2} d="M9 5l7 7-7 7"/>
                                                    </svg>
                                                </div>
                                            </div>
                                        </motion.button>
                                    )}

                                    {/* Divider */}
                                    <div className="relative py-2">
                                        <div className="absolute inset-0 flex items-center">
                                            <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
                                        </div>
                                        <div className="relative flex justify-center text-xs">
                                            <span
                                                className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                                                Need help?
                                            </span>
                                        </div>
                                    </div>

                                    {/* Go Back Button */}
                                    <motion.button
                                        whileHover={{scale: 1.01}}
                                        whileTap={{scale: 0.99}}
                                        onClick={onBack}
                                        className="w-full p-3 bg-gray-100 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-all border border-gray-200 dark:border-gray-700 flex items-center justify-center gap-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                  d="M15 19l-7-7 7-7"/>
                                        </svg>
                                        Go Back to Upload Different ID
                                    </motion.button>
                                </div>
                            </motion.div>
                        )}
                    </motion.div>
                )}

                {/* Step 4: Alternative Document Upload */}
                {currentStep === 'alternative_doc' && (
                    <motion.div
                        key="alternative_doc"
                        initial={{opacity: 0, x: -20}}
                        animate={{opacity: 1, x: 0}}
                        exit={{opacity: 0, x: 20}}
                    >
                        <div
                            className="mb-6 p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl">
                            <h3 className="font-bold text-purple-900 dark:text-purple-300 mb-2">
                                📄 Upload Alternative ID Document
                            </h3>
                            <p className="text-sm text-purple-700 dark:text-purple-400">
                                Please upload a different ID document (Voter ID, Passport, etc.) and we'll try
                                verification again.
                            </p>
                        </div>
                        <FileUpload
                            title="Upload Alternative ID Document"
                            description="Voter ID, Passport, or any other government-issued ID"
                            onFileSelect={handleAlternativeDocUpload}
                            isLoading={isLoading}
                        />
                        <motion.button
                            whileHover={{scale: 1.02}}
                            whileTap={{scale: 0.98}}
                            onClick={() => setCurrentStep('capture')}
                            className="mt-4 w-full p-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-xl font-semibold"
                        >
                            ← Back to Selfie
                        </motion.button>
                    </motion.div>
                )}

                {/* Step 5: Liveness Detection */}
                {currentStep === 'liveness' && (
                    <motion.div
                        key="liveness"
                        initial={{opacity: 0, x: -20}}
                        animate={{opacity: 1, x: 0}}
                        exit={{opacity: 0, x: 20}}
                    >
                        <LivenessDetectionStep
                            onComplete={handleLivenessComplete}
                            onBack={() => setCurrentStep('result')}
                            isLoading={isLoading}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Error Display */}
            {error && (
                <motion.div
                    initial={{opacity: 0, y: -10}}
                    animate={{opacity: 1, y: 0}}
                    className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl"
                >
                    <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                </motion.div>
            )}
        </div>
    );
};

export default SelfieVerificationFlow;
