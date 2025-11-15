import React from 'react';
import {motion, AnimatePresence} from 'framer-motion';

export type NudgeType = 'tip' | 'success' | 'warning' | 'error' | 'info' | 'progress';

export interface SmartNudgeProps {
    type: NudgeType;
    title?: string;
    message: string;
    icon?: React.ReactNode;
    action?: {
        label: string;
        onClick: () => void;
    };
    progress?: number; // 0-100 for progress type
    autoHide?: boolean;
    duration?: number; // milliseconds
    onClose?: () => void;
}

const SmartNudge: React.FC<SmartNudgeProps> = ({
                                                   type,
                                                   title,
                                                   message,
                                                   icon,
                                                   action,
                                                   progress,
                                                   autoHide = false,
                                                   duration = 5000,
                                                   onClose,
                                               }) => {
    const [isVisible, setIsVisible] = React.useState(true);

    React.useEffect(() => {
        if (autoHide && duration > 0) {
            const timer = setTimeout(() => {
                setIsVisible(false);
                if (onClose) onClose();
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [autoHide, duration, onClose]);

    const getStyles = () => {
        switch (type) {
            case 'success':
                return {
                    bg: 'bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20',
                    border: 'border-green-200 dark:border-green-800',
                    icon: 'text-green-600 dark:text-green-400',
                    text: 'text-green-800 dark:text-green-200',
                };
            case 'warning':
                return {
                    bg: 'bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20',
                    border: 'border-yellow-200 dark:border-yellow-800',
                    icon: 'text-yellow-600 dark:text-yellow-400',
                    text: 'text-yellow-800 dark:text-yellow-200',
                };
            case 'error':
                return {
                    bg: 'bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20',
                    border: 'border-red-200 dark:border-red-800',
                    icon: 'text-red-600 dark:text-red-400',
                    text: 'text-red-800 dark:text-red-200',
                };
            case 'progress':
                return {
                    bg: 'bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20',
                    border: 'border-purple-200 dark:border-purple-800',
                    icon: 'text-purple-600 dark:text-purple-400',
                    text: 'text-purple-800 dark:text-purple-200',
                };
            case 'info':
                return {
                    bg: 'bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20',
                    border: 'border-blue-200 dark:border-blue-800',
                    icon: 'text-blue-600 dark:text-blue-400',
                    text: 'text-blue-800 dark:text-blue-200',
                };
            default: // tip
                return {
                    bg: 'bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20',
                    border: 'border-indigo-200 dark:border-indigo-800',
                    icon: 'text-indigo-600 dark:text-indigo-400',
                    text: 'text-indigo-800 dark:text-indigo-200',
                };
        }
    };

    const getDefaultIcon = () => {
        switch (type) {
            case 'success':
                return (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                );
            case 'warning':
                return (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                    </svg>
                );
            case 'error':
                return (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                );
            case 'progress':
                return (
                    <svg className="w-6 h-6 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                    </svg>
                );
            case 'info':
                return (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                );
            default: // tip
                return (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                    </svg>
                );
        }
    };

    const styles = getStyles();

    if (!isVisible) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{opacity: 0, y: -20, scale: 0.95}}
                animate={{opacity: 1, y: 0, scale: 1}}
                exit={{opacity: 0, y: -20, scale: 0.95}}
                transition={{duration: 0.3, ease: 'easeOut'}}
                className={`${styles.bg} ${styles.border} border-2 rounded-xl p-4 shadow-lg backdrop-blur-sm`}
            >
                <div className="flex items-start gap-3">
                    {/* Icon */}
                    <div className={`flex-shrink-0 ${styles.icon}`}>
                        {icon || getDefaultIcon()}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        {title && (
                            <h4 className={`font-semibold mb-1 ${styles.text}`}>
                                {title}
                            </h4>
                        )}
                        <p className={`text-sm ${styles.text} opacity-90`}>
                            {message}
                        </p>

                        {/* Progress Bar */}
                        {type === 'progress' && progress !== undefined && (
                            <div className="mt-3">
                                <div className="flex items-center justify-between text-xs mb-1">
                                    <span className={styles.text}>Progress</span>
                                    <span className={`font-semibold ${styles.text}`}>{progress}%</span>
                                </div>
                                <div className="h-2 bg-white/50 dark:bg-gray-800/50 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{width: 0}}
                                        animate={{width: `${progress}%`}}
                                        transition={{duration: 0.5, ease: 'easeOut'}}
                                        className="h-full bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Action Button */}
                        {action && (
                            <button
                                onClick={action.onClick}
                                className={`mt-3 px-4 py-2 ${styles.icon} bg-white dark:bg-gray-800 rounded-lg text-sm font-medium hover:shadow-md transition-all duration-200`}
                            >
                                {action.label}
                            </button>
                        )}
                    </div>

                    {/* Close Button */}
                    {onClose && (
                        <button
                            onClick={() => {
                                setIsVisible(false);
                                onClose();
                            }}
                            className={`flex-shrink-0 ${styles.icon} hover:opacity-70 transition-opacity`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M6 18L18 6M6 6l12 12"/>
                            </svg>
                        </button>
                    )}
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default SmartNudge;