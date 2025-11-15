import React from 'react';
import {motion} from 'framer-motion';
import {KYCStep} from '../types';

interface ProgressIndicatorProps {
    currentStep: KYCStep;
    totalSteps: number;
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({currentStep, totalSteps}) => {
    // Fixed: Match the Stepper calculation
    // Progress from 0% (step 0) to 100% (final step)
    const progress = totalSteps > 1 ? (currentStep / (totalSteps - 1)) * 100 : 0;

    const getEncouragementMessage = (): string => {
        if (progress <= 20) return "Let's get started! 🚀";
        if (progress <= 40) return "You're doing great! Keep going! 💪";
        if (progress <= 60) return "Halfway there! You've got this! ⭐";
        if (progress <= 80) return "Almost done! Just a bit more! 🎯";
        return "You're crushing it! Final stretch! 🎉";
    };

    const getProgressEmoji = (): string => {
        if (progress <= 25) return "🌱";
        if (progress <= 50) return "🌿";
        if (progress <= 75) return "🌳";
        return "🎊";
    };

    return (
        <div className="w-full space-y-3">
            {/* Progress Bar */}
            <div className="relative">
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden shadow-inner">
                    <motion.div
                        initial={{width: 0}}
                        animate={{width: `${progress}%`}}
                        transition={{duration: 0.8, ease: "easeOut"}}
                        className="h-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-full relative overflow-hidden"
                    >
                        {/* Shimmer Effect */}
                        <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                            animate={{
                                x: ['-100%', '200%'],
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: "linear",
                            }}
                        />
                    </motion.div>
                </div>

                {/* Progress Percentage */}
                <motion.div
                    initial={{scale: 0}}
                    animate={{scale: 1}}
                    className="absolute -top-8 right-0 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg"
                >
                    {Math.round(progress)}%
                </motion.div>
            </div>

            {/* Encouragement Message */}
            <motion.div
                key={progress}
                initial={{opacity: 0, y: -10}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.5}}
                className="flex items-center justify-between px-2"
            >
                <div className="flex items-center gap-2">
                    <motion.span
                        animate={{rotate: [0, 10, -10, 0]}}
                        transition={{duration: 0.5, repeat: 3}}
                        className="text-2xl"
                    >
                        {getProgressEmoji()}
                    </motion.span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {getEncouragementMessage()}
                    </span>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                    Step {currentStep + 1} of {totalSteps}
                </span>
            </motion.div>

            {/* Milestone Markers */}
            <div className="flex justify-between px-1">
                {Array.from({length: totalSteps}).map((_, index) => {
                    const stepProgress = ((index + 1) / totalSteps) * 100;
                    const isCompleted = progress >= stepProgress;
                    const isCurrent = index === currentStep;

                    return (
                        <motion.div
                            key={index}
                            initial={{scale: 0}}
                            animate={{scale: 1}}
                            transition={{delay: index * 0.1}}
                            className="flex flex-col items-center"
                        >
                            <div
                                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                                    isCompleted
                                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg'
                                        : isCurrent
                                            ? 'bg-purple-400 animate-pulse'
                                            : 'bg-gray-300 dark:bg-gray-600'
                                }`}
                            />
                            {isCurrent && (
                                <motion.div
                                    initial={{opacity: 0}}
                                    animate={{opacity: 1}}
                                    className="mt-1 text-xs font-medium text-purple-600 dark:text-purple-400"
                                >
                                    •
                                </motion.div>
                            )}
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};

export default ProgressIndicator;