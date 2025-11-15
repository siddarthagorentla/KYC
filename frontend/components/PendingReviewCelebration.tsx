import React, {useEffect, useState} from 'react';
import {motion, AnimatePresence} from 'framer-motion';

interface PendingReviewCelebrationProps {
    onComplete: () => void;
}

const PendingReviewCelebration: React.FC<PendingReviewCelebrationProps> = ({onComplete}) => {
    const [showContent, setShowContent] = useState(false);

    useEffect(() => {
        setShowContent(true);

        // Auto-close after 8 seconds
        const timer = setTimeout(() => {
            setShowContent(false);
            setTimeout(onComplete, 500);
        }, 8000);

        return () => clearTimeout(timer);
    }, [onComplete]);

    // Generate animated particles (less intense than confetti)
    const particles = Array.from({length: 30}).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 2,
        duration: 3 + Math.random() * 2,
        size: 4 + Math.random() * 8,
    }));

    return (
        <AnimatePresence>
            {showContent && (
                <motion.div
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    exit={{opacity: 0}}
                    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm"
                    onClick={() => {
                        setShowContent(false);
                        setTimeout(onComplete, 500);
                    }}
                >
                    {/* Animated Particles */}
                    {particles.map((particle) => (
                        <motion.div
                            key={particle.id}
                            className="absolute rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 opacity-30"
                            style={{
                                left: `${particle.x}%`,
                                width: particle.size,
                                height: particle.size,
                            }}
                            initial={{y: -20, opacity: 0}}
                            animate={{
                                y: '100vh',
                                opacity: [0, 0.6, 0.4, 0],
                            }}
                            transition={{
                                duration: particle.duration,
                                delay: particle.delay,
                                repeat: Infinity,
                                ease: 'linear',
                            }}
                        />
                    ))}

                    {/* Main Card */}
                    <motion.div
                        initial={{scale: 0, rotate: -180}}
                        animate={{scale: 1, rotate: 0}}
                        exit={{scale: 0, rotate: 180}}
                        transition={{type: 'spring', duration: 0.8, bounce: 0.4}}
                        className="relative max-w-md w-full mx-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Glow Effect */}
                        <div
                            className="absolute inset-0 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-3xl blur-2xl opacity-50 animate-pulse"/>

                        {/* Card Content */}
                        <div
                            className="relative bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border-4 border-blue-500/30">
                            {/* Close Button */}
                            <button
                                onClick={() => {
                                    setShowContent(false);
                                    setTimeout(onComplete, 500);
                                }}
                                className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                            >
                                <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none"
                                     stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M6 18L18 6M6 6l12 12"/>
                                </svg>
                            </button>

                            {/* Header Gradient */}
                            <div className="h-2 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"/>

                            <div className="p-8 text-center">
                                {/* Icon with Animation */}
                                <motion.div
                                    initial={{scale: 0}}
                                    animate={{scale: 1}}
                                    transition={{delay: 0.3, type: 'spring', bounce: 0.6}}
                                    className="relative inline-block mb-6"
                                >
                                    {/* Pulsing Rings */}
                                    <motion.div
                                        animate={{
                                            scale: [1, 1.5, 1.5],
                                            opacity: [0.5, 0.2, 0],
                                        }}
                                        transition={{
                                            duration: 2,
                                            repeat: Infinity,
                                            ease: 'easeOut',
                                        }}
                                        className="absolute inset-0 rounded-full border-4 border-blue-500"
                                    />
                                    <motion.div
                                        animate={{
                                            scale: [1, 1.5, 1.5],
                                            opacity: [0.5, 0.2, 0],
                                        }}
                                        transition={{
                                            duration: 2,
                                            repeat: Infinity,
                                            ease: 'easeOut',
                                            delay: 0.5,
                                        }}
                                        className="absolute inset-0 rounded-full border-4 border-indigo-500"
                                    />

                                    {/* Clock Icon */}
                                    <div
                                        className="relative w-32 h-32 bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-2xl">
                                        <motion.svg
                                            initial={{rotate: 0}}
                                            animate={{rotate: 360}}
                                            transition={{duration: 2, repeat: Infinity, ease: 'linear'}}
                                            className="w-16 h-16 text-white"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                            />
                                        </motion.svg>

                                        {/* Magnifying Glass Overlay */}
                                        <motion.div
                                            initial={{scale: 0, opacity: 0}}
                                            animate={{scale: 1, opacity: 1}}
                                            transition={{delay: 0.5}}
                                            className="absolute -bottom-2 -right-2 w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center shadow-lg border-4 border-white dark:border-gray-900"
                                        >
                                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor"
                                                 viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                                            </svg>
                                        </motion.div>
                                    </div>
                                </motion.div>

                                {/* Title */}
                                <motion.div
                                    initial={{opacity: 0, y: 20}}
                                    animate={{opacity: 1, y: 0}}
                                    transition={{delay: 0.5}}
                                >
                                    <h2 className="text-3xl md:text-4xl font-bold mb-3">
                                        <span
                                            className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                                            Under Review 🔍
                                        </span>
                                    </h2>
                                </motion.div>

                                {/* Subtitle */}
                                <motion.p
                                    initial={{opacity: 0, y: 20}}
                                    animate={{opacity: 1, y: 0}}
                                    transition={{delay: 0.7}}
                                    className="text-lg text-gray-700 dark:text-gray-300 mb-6"
                                >
                                    Your application needs specialist review
                                </motion.p>

                                {/* Info Text */}
                                <motion.p
                                    initial={{opacity: 0}}
                                    animate={{opacity: 1}}
                                    transition={{delay: 0.9}}
                                    className="text-sm text-gray-600 dark:text-gray-400 mb-6"
                                >
                                    Our verification team will carefully review your documents and get back to you soon.
                                </motion.p>

                                {/* Features List */}
                                <motion.div
                                    initial={{opacity: 0, y: 20}}
                                    animate={{opacity: 1, y: 0}}
                                    transition={{delay: 1.1}}
                                    className="space-y-3 mb-6"
                                >
                                    {[
                                        {icon: '📋', text: 'Application Received', delay: 1.2},
                                        {icon: '🔍', text: 'Specialist Review In Progress', delay: 1.3},
                                        {icon: '⏱️', text: 'Estimated Time: 24-48 hours', delay: 1.4},
                                        {icon: '📧', text: 'We\'ll notify you via email', delay: 1.5},
                                    ].map((item, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{opacity: 0, x: -20}}
                                            animate={{opacity: 1, x: 0}}
                                            transition={{delay: item.delay}}
                                            className="flex items-center justify-center gap-3 text-gray-700 dark:text-gray-300"
                                        >
                                            <span className="text-2xl">{item.icon}</span>
                                            <span className="text-sm font-medium">{item.text}</span>
                                        </motion.div>
                                    ))}
                                </motion.div>

                                {/* Status Badge */}
                                <motion.div
                                    initial={{opacity: 0, scale: 0}}
                                    animate={{opacity: 1, scale: 1}}
                                    transition={{delay: 1.6, type: 'spring'}}
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full shadow-lg"
                                >
                                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"/>
                                    <span className="text-white font-bold text-sm">Status: Pending Review</span>
                                </motion.div>

                                {/* Redirecting Message */}
                                <motion.p
                                    initial={{opacity: 0}}
                                    animate={{opacity: 1}}
                                    transition={{delay: 2}}
                                    className="text-xs text-gray-500 dark:text-gray-400 mt-6"
                                >
                                    Redirecting to results page...
                                </motion.p>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default PendingReviewCelebration;