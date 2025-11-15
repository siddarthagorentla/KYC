import React, {useState, useRef, useEffect} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import axios from 'axios';

interface OTPVerificationStepProps {
    phone: string;
    onVerified: () => void;
    onBack: () => void;
    isLoading?: boolean;
}

const OTPVerificationStep: React.FC<OTPVerificationStepProps> = ({
                                                                     phone,
                                                                     onVerified,
                                                                     onBack,
                                                                     isLoading = false
                                                                 }) => {
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [error, setError] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [resendTimer, setResendTimer] = useState(60);
    const [canResend, setCanResend] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [canSkipOTP, setCanSkipOTP] = useState(false); // New state for skip functionality
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        // Focus first input on mount
        inputRefs.current[0]?.focus();
    }, []);

    useEffect(() => {
        // Timer for resend
        if (resendTimer > 0) {
            const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
            return () => clearTimeout(timer);
        } else {
            setCanResend(true);
        }
    }, [resendTimer]);

    const handleChange = (index: number, value: string) => {
        if (value.length > 1) {
            value = value[value.length - 1];
        }

        if (!/^\d*$/.test(value)) {
            return;
        }

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        setError('');

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }

        // Auto-submit when all digits are entered
        if (index === 5 && value) {
            const completeOtp = newOtp.join('');
            if (completeOtp.length === 6) {
                handleVerify(completeOtp);
            }
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text/plain').slice(0, 6);
        if (!/^\d+$/.test(pastedData)) {
            return;
        }

        const newOtp = [...otp];
        for (let i = 0; i < pastedData.length && i < 6; i++) {
            newOtp[i] = pastedData[i];
        }
        setOtp(newOtp);

        // Focus last filled input or next empty
        const nextIndex = Math.min(pastedData.length, 5);
        inputRefs.current[nextIndex]?.focus();

        // Auto-submit if complete
        if (pastedData.length === 6) {
            handleVerify(pastedData);
        }
    };

    const handleVerify = async (otpCode?: string) => {
        const code = otpCode || otp.join('');
        if (code.length !== 6) {
            setError('Please enter the complete 6-digit code');
            return;
        }

        setIsVerifying(true);
        setError('');

        try {
            const response = await axios.post('http://localhost:8000/api/otp/verify', {
                phone,
                otp: code
            });

            if (response.data.success) {
                setSuccessMessage('Phone number verified successfully!');
                setTimeout(() => {
                    onVerified();
                }, 1000);
            }
        } catch (err: any) {
            const errorMessage = err.response?.data?.error || 'Failed to verify OTP';
            setError(errorMessage);
            setOtp(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();
        } finally {
            setIsVerifying(false);
        }
    };

    const handleResend = async () => {
        if (!canResend) return;

        setIsResending(true);
        setError('');

        try {
            const response = await axios.post('http://localhost:8000/api/otp/resend', {phone});
            if (response.data.success) {
                // Check if OTP was skipped due to quota
                if (response.data.skipOTP && response.data.quotaExceeded) {
                    setCanSkipOTP(true);
                    setSuccessMessage('SMS service unavailable. You can skip OTP verification.');
                    setTimeout(() => setSuccessMessage(''), 5000);
                } else {
                    // Normal flow - OTP was sent
                    setSuccessMessage('New code sent successfully!');
                    setResendTimer(60);
                    setCanResend(false);
                    setOtp(['', '', '', '', '', '']);
                    inputRefs.current[0]?.focus();
                    setTimeout(() => setSuccessMessage(''), 3000);
                }
            }
        } catch (err: any) {
            const errorMessage = err.response?.data?.error || 'Failed to resend OTP';
            setError(errorMessage);

            // Check if error is due to quota
            if (errorMessage.includes('quota') || errorMessage.includes('limit')) {
                setCanSkipOTP(true);
            }
        } finally {
            setIsResending(false);
        }
    };

    const handleSkipOTP = async () => {
        // Add logic to handle skip OTP scenario
        onVerified();
    };

    return (
        <motion.div
            initial={{opacity: 0, y: 20}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -20}}
            transition={{duration: 0.4, ease: "easeOut"}}
            className="max-w-xl mx-auto"
        >
            <motion.div
                initial={{opacity: 0, y: -20}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 0.1, duration: 0.5}}
                className="text-center mb-8"
            >
                <motion.div
                    initial={{scale: 0, rotate: -180}}
                    animate={{scale: 1, rotate: 0}}
                    transition={{delay: 0.2, type: "spring", stiffness: 200, damping: 15}}
                    className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 rounded-2xl mb-4 shadow-xl shadow-green-500/20 relative"
                >
                    <motion.div
                        className="absolute inset-0 rounded-2xl bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 blur-lg opacity-50"
                        animate={{
                            scale: [1, 1.2, 1],
                            opacity: [0.5, 0.3, 0.5],
                        }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                    />
                    <svg className="w-8 h-8 text-white relative z-10" fill="none" stroke="currentColor"
                         viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                    </svg>
                </motion.div>

                <motion.h2
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    transition={{delay: 0.3}}
                    className="text-2xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2"
                >
                    Verify Your Phone
                </motion.h2>
                <motion.p
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    transition={{delay: 0.4}}
                    className="text-sm text-gray-600 dark:text-gray-400 max-w-md mx-auto"
                >
                    We've sent a 6-digit verification code to
                </motion.p>
                <motion.p
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    transition={{delay: 0.5}}
                    className="text-base font-bold text-gray-900 dark:text-white mt-1"
                >
                    {phone}
                </motion.p>
            </motion.div>

            {/* OTP Input Boxes */}
            <motion.div
                initial={{opacity: 0, scale: 0.9}}
                animate={{opacity: 1, scale: 1}}
                transition={{delay: 0.6}}
                className="flex justify-center gap-2 sm:gap-3 mb-6"
            >
                {otp.map((digit, index) => (
                    <motion.input
                        key={index}
                        ref={(el) => (inputRefs.current[index] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        onPaste={index === 0 ? handlePaste : undefined}
                        disabled={isVerifying || isLoading}
                        initial={{opacity: 0, y: 20}}
                        animate={{opacity: 1, y: 0}}
                        transition={{delay: 0.7 + index * 0.05}}
                        className={`w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-bold rounded-xl border-2 transition-all duration-200 ${
                            error
                                ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                                : digit
                                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                                    : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
                        } focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed`}
                    />
                ))}
            </motion.div>

            {/* Error Message */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{opacity: 0, y: -10, height: 0}}
                        animate={{opacity: 1, y: 0, height: "auto"}}
                        exit={{opacity: 0, y: -10, height: 0}}
                        className="mb-4"
                    >
                        <div
                            className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-4 py-3 rounded-xl border-2 border-red-200 dark:border-red-800">
                            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor"
                                 viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                            </svg>
                            {error}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Success Message */}
            <AnimatePresence>
                {successMessage && (
                    <motion.div
                        initial={{opacity: 0, y: -10, height: 0}}
                        animate={{opacity: 1, y: 0, height: "auto"}}
                        exit={{opacity: 0, y: -10, height: 0}}
                        className="mb-4"
                    >
                        <div
                            className="flex items-center gap-2 text-sm font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-4 py-3 rounded-xl border-2 border-green-200 dark:border-green-800">
                            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor"
                                 viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
                            </svg>
                            {successMessage}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Verify Button */}
            <motion.button
                onClick={() => handleVerify()}
                disabled={otp.join('').length !== 6 || isVerifying || isLoading}
                initial={{opacity: 0, y: 20}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 1}}
                whileHover={{scale: isVerifying ? 1 : 1.02, y: isVerifying ? 0 : -2}}
                whileTap={{scale: isVerifying ? 1 : 0.98}}
                className="relative w-full overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed mb-4"
            >
                <div
                    className="absolute inset-0 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 rounded-lg transition-all duration-300 group-hover:shadow-xl group-hover:shadow-green-500/40"/>
                <span
                    className="relative flex items-center justify-center gap-2 px-6 py-3 text-white font-bold text-base">
                    {isVerifying ? (
                        <>
                            <motion.svg
                                animate={{rotate: 360}}
                                transition={{duration: 1, repeat: Infinity, ease: "linear"}}
                                className="w-5 h-5"
                                fill="none"
                                viewBox="0 0 24 24"
                            >
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"
                                        strokeWidth="4"/>
                                <path className="opacity-75" fill="currentColor"
                                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                            </motion.svg>
                            Verifying...
                        </>
                    ) : (
                        <>
                            Verify Code
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                                      d="M5 13l4 4L19 7"/>
                            </svg>
                        </>
                    )}
                </span>
            </motion.button>

            {/* Resend OTP */}
            <motion.div
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                transition={{delay: 1.1}}
                className="text-center mb-6"
            >
                {canSkipOTP ? (
                    <div className="space-y-3">
                        <div
                            className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                            <p className="text-sm text-blue-800 dark:text-blue-300 mb-2">
                                📱 SMS service is temporarily unavailable. You can proceed without OTP verification.
                            </p>
                        </div>
                        <button
                            onClick={handleSkipOTP}
                            className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md"
                        >
                            Skip OTP Verification & Continue →
                        </button>
                    </div>
                ) : canResend ? (
                    <button
                        onClick={handleResend}
                        disabled={isResending}
                        className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors disabled:opacity-50"
                    >
                        {isResending ? 'Sending...' : 'Resend Code'}
                    </button>
                ) : (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Didn't receive the code?{' '}
                        <span className="font-semibold text-gray-900 dark:text-white">
                            Resend in {resendTimer}s
                        </span>
                    </p>
                )}
            </motion.div>

            {/* Info Box */}
            <motion.div
                initial={{opacity: 0, y: 20}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 1.2}}
                className="relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 border border-blue-200/50 dark:border-blue-800/50 p-4 mb-6"
            >
                <div className="flex items-start gap-3">
                    <div
                        className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/30">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                    </div>
                    <div className="flex-1">
                        <h4 className="text-sm font-bold text-blue-900 dark:text-blue-300 mb-1">
                            Security Tips
                        </h4>
                        <ul className="text-xs text-blue-800 dark:text-blue-400 space-y-1">
                            <li>• Code expires in 10 minutes</li>
                            <li>• Never share your OTP with anyone</li>
                            <li>• Check your SMS/messages for the code</li>
                        </ul>
                    </div>
                </div>
            </motion.div>

            {/* Back Button */}
            <motion.button
                onClick={onBack}
                disabled={isVerifying || isLoading}
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                transition={{delay: 1.3}}
                whileHover={{scale: 1.02}}
                whileTap={{scale: 0.98}}
                className="w-full py-3 text-gray-700 dark:text-gray-300 font-semibold rounded-xl border-2 border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
                ← Change Phone Number
            </motion.button>
        </motion.div>
    );
};

export default OTPVerificationStep;
