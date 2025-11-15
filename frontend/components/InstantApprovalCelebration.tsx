import React, {useEffect, useState} from 'react';
import {motion, AnimatePresence} from 'framer-motion';

interface InstantApprovalCelebrationProps {
    onComplete?: () => void;
}

const InstantApprovalCelebration: React.FC<InstantApprovalCelebrationProps> = ({onComplete}) => {
    const [show, setShow] = useState(true);

    useEffect(() => {
        // Auto-hide after 8 seconds
        const timer = setTimeout(() => {
            setShow(false);
            if (onComplete) onComplete();
        }, 8000);

        return () => clearTimeout(timer);
    }, [onComplete]);

    // Generate confetti pieces
    const confettiPieces = Array.from({length: 50}, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 2 + Math.random() * 2,
        color: ['bg-yellow-400', 'bg-pink-400', 'bg-blue-400', 'bg-green-400', 'bg-purple-400', 'bg-red-400'][Math.floor(Math.random() * 6)],
        size: Math.random() * 8 + 4,
    }));

    if (!show) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                exit={{opacity: 0}}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            >
                {/* Confetti */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {confettiPieces.map((piece) => (
                        <motion.div
                            key={piece.id}
                            initial={{y: -20, x: `${piece.left}vw`, opacity: 1, rotate: 0}}
                            animate={{
                                y: '110vh',
                                rotate: 360 * 3,
                                opacity: [1, 1, 0],
                            }}
                            transition={{
                                duration: piece.duration,
                                delay: piece.delay,
                                ease: 'linear',
                            }}
                            className={`absolute ${piece.color} rounded-sm`}
                            style={{
                                width: `${piece.size}px`,
                                height: `${piece.size}px`,
                            }}
                        />
                    ))}
                </div>

                {/* Main Card */}
                <motion.div
                    initial={{scale: 0, rotate: -180}}
                    animate={{scale: 1, rotate: 0}}
                    exit={{scale: 0, rotate: 180}}
                    transition={{type: 'spring', duration: 0.8, bounce: 0.5}}
                    className="relative z-10 max-w-2xl mx-4"
                >
                    {/* Glow effect */}
                    <div
                        className="absolute inset-0 bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 rounded-3xl blur-3xl opacity-50 animate-pulse"/>

                    {/* Card content */}
                    <div
                        className="relative backdrop-blur-xl bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border-2 border-green-200 dark:border-green-800 overflow-hidden">
                        {/* Animated background gradient */}
                        <div
                            className="absolute inset-0 bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-900/20 dark:via-emerald-900/20 dark:to-teal-900/20 animate-gradient"/>

                        {/* Content */}
                        <div className="relative p-12 text-center">
                            {/* Success Icon with pulse animation */}
                            <motion.div
                                initial={{scale: 0}}
                                animate={{scale: [0, 1.2, 1]}}
                                transition={{delay: 0.3, duration: 0.6}}
                                className="mb-6 flex justify-center"
                            >
                                <div className="relative">
                                    {/* Pulse rings */}
                                    <motion.div
                                        animate={{scale: [1, 2, 2], opacity: [0.5, 0, 0]}}
                                        transition={{repeat: Infinity, duration: 2}}
                                        className="absolute inset-0 bg-green-400 rounded-full"
                                    />
                                    <motion.div
                                        animate={{scale: [1, 2.5, 2.5], opacity: [0.5, 0, 0]}}
                                        transition={{repeat: Infinity, duration: 2, delay: 0.5}}
                                        className="absolute inset-0 bg-emerald-400 rounded-full"
                                    />

                                    {/* Main icon */}
                                    <div
                                        className="relative w-32 h-32 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-2xl">
                                        <motion.svg
                                            initial={{pathLength: 0}}
                                            animate={{pathLength: 1}}
                                            transition={{delay: 0.5, duration: 0.8, ease: 'easeOut'}}
                                            className="w-20 h-20 text-white"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <motion.path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={3}
                                                d="M5 13l4 4L19 7"
                                            />
                                        </motion.svg>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Lightning bolt icon */}
                            <motion.div
                                initial={{y: -20, opacity: 0}}
                                animate={{y: 0, opacity: 1}}
                                transition={{delay: 0.8}}
                                className="mb-4 flex justify-center"
                            >
                                <div className="bg-yellow-400 rounded-full p-3 shadow-lg">
                                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd"
                                              d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"
                                              clipRule="evenodd"/>
                                    </svg>
                                </div>
                            </motion.div>

                            {/* Main heading */}
                            <motion.h1
                                initial={{y: 20, opacity: 0}}
                                animate={{y: 0, opacity: 1}}
                                transition={{delay: 1}}
                                className="text-5xl font-bold mb-4 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent"
                            >
                                ⚡ Instant Approval!
                            </motion.h1>

                            {/* Subtitle */}
                            <motion.p
                                initial={{y: 20, opacity: 0}}
                                animate={{y: 0, opacity: 1}}
                                transition={{delay: 1.2}}
                                className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6"
                            >
                                Congratulations! You're Verified! 🎉
                            </motion.p>

                            {/* Description */}
                            <motion.p
                                initial={{y: 20, opacity: 0}}
                                animate={{y: 0, opacity: 1}}
                                transition={{delay: 1.4}}
                                className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto"
                            >
                                Your application has been automatically approved. Access granted immediately!
                            </motion.p>

                            {/* Features list */}
                            <motion.div
                                initial={{y: 20, opacity: 0}}
                                animate={{y: 0, opacity: 1}}
                                transition={{delay: 1.6}}
                                className="space-y-3 mb-8"
                            >
                                {[
                                    {icon: '✅', text: 'Identity Verified', color: 'text-green-600'},
                                    {icon: '✅', text: 'Documents Approved', color: 'text-emerald-600'},
                                    {icon: '✅', text: 'Risk Assessment: Low', color: 'text-teal-600'},
                                    {icon: '🚀', text: 'Full Access Granted', color: 'text-blue-600'},
                                ].map((item, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{x: -20, opacity: 0}}
                                        animate={{x: 0, opacity: 1}}
                                        transition={{delay: 1.8 + index * 0.1}}
                                        className="flex items-center justify-center gap-3 text-lg font-medium"
                                    >
                                        <span className="text-2xl">{item.icon}</span>
                                        <span className={item.color}>{item.text}</span>
                                    </motion.div>
                                ))}
                            </motion.div>

                            {/* Success badges */}
                            <motion.div
                                initial={{scale: 0, opacity: 0}}
                                animate={{scale: 1, opacity: 1}}
                                transition={{delay: 2.2}}
                                className="flex justify-center gap-4 flex-wrap"
                            >
                                <div
                                    className="px-4 py-2 bg-green-100 dark:bg-green-900/30 rounded-full border-2 border-green-300 dark:border-green-700">
                                    <span className="text-sm font-bold text-green-700 dark:text-green-300">⚡ Instant Approval</span>
                                </div>
                                <div
                                    className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-full border-2 border-blue-300 dark:border-blue-700">
                                    <span
                                        className="text-sm font-bold text-blue-700 dark:text-blue-300">🛡️ Verified</span>
                                </div>
                                <div
                                    className="px-4 py-2 bg-purple-100 dark:bg-purple-900/30 rounded-full border-2 border-purple-300 dark:border-purple-700">
                                    <span
                                        className="text-sm font-bold text-purple-700 dark:text-purple-300">✨ Low Risk</span>
                                </div>
                            </motion.div>

                            {/* Auto-close message */}
                            <motion.p
                                initial={{opacity: 0}}
                                animate={{opacity: 1}}
                                transition={{delay: 2.5}}
                                className="mt-8 text-sm text-gray-500 dark:text-gray-400"
                            >
                                Redirecting to your results... ⏱️
                            </motion.p>
                        </div>
                    </div>
                </motion.div>

                {/* Close button */}
                <motion.button
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    transition={{delay: 2}}
                    onClick={() => {
                        setShow(false);
                        if (onComplete) onComplete();
                    }}
                    className="absolute top-8 right-8 w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 hover:scale-110"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                </motion.button>
            </motion.div>
        </AnimatePresence>
    );
};

export default InstantApprovalCelebration;