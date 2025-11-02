// frontend/components/ContactInfoStep.tsx

import React, {useState} from 'react';
import {motion, AnimatePresence} from 'framer-motion';

interface ContactInfoStepProps {
    onSubmit: (email: string, phone: string) => void;
    isLoading?: boolean;
}

const ContactInfoStep: React.FC<ContactInfoStepProps> = ({onSubmit, isLoading = false}) => {
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [emailError, setEmailError] = useState('');
    const [phoneError, setPhoneError] = useState('');
    const [emailFocused, setEmailFocused] = useState(false);
    const [phoneFocused, setPhoneFocused] = useState(false);

    const validateEmail = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const validatePhone = (phone: string): boolean => {
        const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
        return phone.length >= 10 && phoneRegex.test(phone);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        setEmailError('');
        setPhoneError('');

        if (!email.trim()) {
            setEmailError('Email is required');
            return;
        }
        if (!validateEmail(email)) {
            setEmailError('Please enter a valid email address');
            return;
        }

        if (phone.trim() && !validatePhone(phone)) {
            setPhoneError('Please enter a valid phone number');
            return;
        }

        onSubmit(email, phone.trim() || '');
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
                className="text-center mb-6"
            >
                <motion.div
                    initial={{scale: 0, rotate: -180}}
                    animate={{scale: 1, rotate: 0}}
                    transition={{delay: 0.2, type: "spring", stiffness: 200, damping: 15}}
                    className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-xl mb-4 shadow-xl shadow-purple-500/20 relative"
                >
                    <motion.div
                        className="absolute inset-0 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 blur-lg opacity-50"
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
                    <svg className="w-7 h-7 text-white relative z-10" fill="none" stroke="currentColor"
                         viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                </motion.div>

                <motion.h2
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    transition={{delay: 0.3}}
                    className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2"
                >
                    Let's Get Started
                </motion.h2>
                <motion.p
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    transition={{delay: 0.4}}
                    className="text-sm text-gray-600 dark:text-gray-400 max-w-lg mx-auto"
                >
                    We'll send you real-time status updates via email and SMS. Your information is encrypted and never
                    shared.
                </motion.p>
            </motion.div>

            <motion.form
                onSubmit={handleSubmit}
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                transition={{delay: 0.5}}
                className="space-y-5"
            >
                <motion.div
                    initial={{x: -20, opacity: 0}}
                    animate={{x: 0, opacity: 1}}
                    transition={{delay: 0.6}}
                >
                    <label htmlFor="email"
                           className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white mb-2">
                        <span
                            className="flex items-center justify-center w-5 h-5 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-full">
                            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">1</span>
                        </span>
                        Email Address
                        <span className="text-red-500">*</span>
                    </label>

                    <motion.div
                        className="relative group"
                        animate={{
                            scale: emailFocused ? 1.01 : 1,
                        }}
                        transition={{duration: 0.2}}
                    >
                        <div
                            className={`absolute -inset-0.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-lg opacity-0 blur transition-opacity duration-300 ${
                                emailFocused ? 'opacity-20' : ''
                            }`}/>

                        <div className="relative">
                            <div
                                className={`absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors duration-200 ${
                                    emailFocused ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'
                                }`}>
                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"/>
                                </svg>
                            </div>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setEmailError('');
                                }}
                                onFocus={() => setEmailFocused(true)}
                                onBlur={() => setEmailFocused(false)}
                                className={`block w-full pl-10 pr-4 py-2.5 border-2 ${
                                    emailError
                                        ? 'border-red-300 focus:ring-red-500 focus:border-red-500 bg-red-50 dark:bg-red-900/10'
                                        : emailFocused
                                            ? 'border-indigo-500 bg-white dark:bg-gray-800'
                                            : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                                } rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200 text-sm font-medium`}
                                placeholder="you@example.com"
                                disabled={isLoading}
                            />

                            <AnimatePresence>
                                {email && validateEmail(email) && !emailError && (
                                    <motion.div
                                        initial={{scale: 0, rotate: -180}}
                                        animate={{scale: 1, rotate: 0}}
                                        exit={{scale: 0, rotate: 180}}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                    >
                                        <div
                                            className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor"
                                                 viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3}
                                                      d="M5 13l4 4L19 7"/>
                                            </svg>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>

                    <AnimatePresence mode="wait">
                        {emailError ? (
                            <motion.div
                                initial={{opacity: 0, y: -10, height: 0}}
                                animate={{opacity: 1, y: 0, height: "auto"}}
                                exit={{opacity: 0, y: -10, height: 0}}
                                className="mt-2 flex items-center gap-2 text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-1.5 rounded-md"
                            >
                                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor"
                                     viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                </svg>
                                {emailError}
                            </motion.div>
                        ) : (
                            <motion.p
                                initial={{opacity: 0}}
                                animate={{opacity: 1}}
                                className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5"
                            >
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                </svg>
                                We'll send your application status updates to this email
                            </motion.p>
                        )}
                    </AnimatePresence>
                </motion.div>

                <motion.div
                    initial={{x: -20, opacity: 0}}
                    animate={{x: 0, opacity: 1}}
                    transition={{delay: 0.7}}
                >
                    <label htmlFor="phone"
                           className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white mb-2">
                        <span
                            className="flex items-center justify-center w-5 h-5 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-full">
                            <span className="text-xs font-bold text-purple-600 dark:text-purple-400">2</span>
                        </span>
                        Phone Number
                        <span
                            className="px-1.5 py-0.5 text-xs font-semibold text-gray-500 bg-gray-100 dark:bg-gray-800 rounded-full">Optional</span>
                    </label>

                    <motion.div
                        className="relative group"
                        animate={{
                            scale: phoneFocused ? 1.01 : 1,
                        }}
                        transition={{duration: 0.2}}
                    >
                        <div
                            className={`absolute -inset-0.5 bg-gradient-to-r from-purple-600 via-pink-600 to-red-500 rounded-lg opacity-0 blur transition-opacity duration-300 ${
                                phoneFocused ? 'opacity-20' : ''
                            }`}/>

                        <div className="relative">
                            <div
                                className={`absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors duration-200 ${
                                    phoneFocused ? 'text-purple-600 dark:text-purple-400' : 'text-gray-400'
                                }`}>
                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                                </svg>
                            </div>
                            <input
                                type="tel"
                                id="phone"
                                value={phone}
                                onChange={(e) => {
                                    setPhone(e.target.value);
                                    setPhoneError('');
                                }}
                                onFocus={() => setPhoneFocused(true)}
                                onBlur={() => setPhoneFocused(false)}
                                className={`block w-full pl-10 pr-4 py-2.5 border-2 ${
                                    phoneError
                                        ? 'border-red-300 focus:ring-red-500 focus:border-red-500 bg-red-50 dark:bg-red-900/10'
                                        : phoneFocused
                                            ? 'border-purple-500 bg-white dark:bg-gray-800'
                                            : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                                } rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all duration-200 text-sm font-medium`}
                                placeholder="+1 (555) 123-4567"
                                disabled={isLoading}
                            />

                            <AnimatePresence>
                                {phone && validatePhone(phone) && !phoneError && (
                                    <motion.div
                                        initial={{scale: 0, rotate: -180}}
                                        animate={{scale: 1, rotate: 0}}
                                        exit={{scale: 0, rotate: 180}}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                    >
                                        <div
                                            className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor"
                                                 viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3}
                                                      d="M5 13l4 4L19 7"/>
                                            </svg>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>

                    <AnimatePresence mode="wait">
                        {phoneError ? (
                            <motion.div
                                initial={{opacity: 0, y: -10, height: 0}}
                                animate={{opacity: 1, y: 0, height: "auto"}}
                                exit={{opacity: 0, y: -10, height: 0}}
                                className="mt-2 flex items-center gap-2 text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-1.5 rounded-md"
                            >
                                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor"
                                     viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                </svg>
                                {phoneError}
                            </motion.div>
                        ) : (
                            <motion.p
                                initial={{opacity: 0}}
                                animate={{opacity: 1}}
                                className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5"
                            >
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                </svg>
                                Get instant SMS notifications (recommended but optional)
                            </motion.p>
                        )}
                    </AnimatePresence>
                </motion.div>

                <motion.div
                    initial={{opacity: 0, y: 20}}
                    animate={{opacity: 1, y: 0}}
                    transition={{delay: 0.8}}
                    className="relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 border border-blue-200/50 dark:border-blue-800/50 p-3"
                >
                    <div
                        className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full blur-2xl"/>

                    <div className="relative flex items-start gap-3">
                        <motion.div
                            animate={{
                                rotate: [0, 5, -5, 0],
                            }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                                ease: "easeInOut"
                            }}
                            className="flex-shrink-0 w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/30"
                        >
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                            </svg>
                        </motion.div>
                        <div className="flex-1">
                            <h4 className="text-sm font-bold text-blue-900 dark:text-blue-300 mb-1 flex items-center gap-1.5">
                                🔐 Your Privacy Matters
                            </h4>
                            <p className="text-xs text-blue-800 dark:text-blue-400 leading-relaxed">
                                We only use your contact information to send you KYC-related updates.
                                Your data is <span className="font-semibold">AES-256 encrypted</span> and will never be
                                sold or shared with third parties.
                            </p>
                        </div>
                    </div>
                </motion.div>

                <motion.button
                    type="submit"
                    disabled={isLoading}
                    initial={{opacity: 0, y: 20}}
                    animate={{opacity: 1, y: 0}}
                    transition={{delay: 0.9}}
                    whileHover={{scale: isLoading ? 1 : 1.02, y: isLoading ? 0 : -2}}
                    whileTap={{scale: isLoading ? 1 : 0.98}}
                    className="relative w-full overflow-hidden group"
                >
                    <div
                        className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-lg transition-all duration-300 group-hover:shadow-xl group-hover:shadow-purple-500/40"/>

                    <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                        initial={{x: "-100%"}}
                        whileHover={{x: "100%"}}
                        transition={{duration: 0.6}}
                    />

                    <span
                        className="relative flex items-center justify-center gap-2 px-6 py-3 text-white font-bold text-base">
                        {isLoading ? (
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
                                Processing...
                            </>
                        ) : (
                            <>
                                Continue to Verification
                                <motion.svg
                                    className="w-5 h-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                    animate={{x: [0, 4, 0]}}
                                    transition={{duration: 1.5, repeat: Infinity}}
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                                          d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                                </motion.svg>
                            </>
                        )}
                    </span>
                </motion.button>

                <motion.div
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    transition={{delay: 1}}
                    className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3"
                >
                    {[
                        {icon: "⚡", text: "Real-time status updates", delay: 1.1},
                        {icon: "✅", text: "Instant approval notifications", delay: 1.2},
                        {icon: "🔗", text: "Application tracking link", delay: 1.3}
                    ].map((item, index) => (
                        <motion.div
                            key={index}
                            initial={{opacity: 0, x: -20}}
                            animate={{opacity: 1, x: 0}}
                            transition={{delay: item.delay}}
                            className="flex items-center gap-2 p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow duration-200"
                        >
                            <div
                                className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-md flex items-center justify-center">
                                <span className="text-base">{item.icon}</span>
                            </div>
                            <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                {item.text}
                            </p>
                        </motion.div>
                    ))}
                </motion.div>
            </motion.form>
        </motion.div>
    );
};

export default ContactInfoStep;
