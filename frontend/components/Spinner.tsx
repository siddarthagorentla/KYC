// Spinner

import React from 'react';
import {motion} from 'framer-motion';

interface SpinnerProps {
    className?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    variant?: 'primary' | 'secondary' | 'success' | 'danger';
}

const Spinner: React.FC<SpinnerProps> = ({
                                             className = '',
                                             size = 'md',
                                             variant = 'primary'
                                         }) => {
    const sizeClasses = {
        sm: 'w-6 h-6',
        md: 'w-10 h-10',
        lg: 'w-14 h-14',
        xl: 'w-20 h-20'
    };

    const colors = {
        primary: {
            gradient: 'from-indigo-600 via-purple-600 to-pink-600',
            ring: 'border-indigo-600',
            glow: 'shadow-indigo-500/50'
        },
        secondary: {
            gradient: 'from-gray-600 via-gray-500 to-gray-600',
            ring: 'border-gray-600',
            glow: 'shadow-gray-500/50'
        },
        success: {
            gradient: 'from-green-600 via-emerald-600 to-teal-600',
            ring: 'border-green-600',
            glow: 'shadow-green-500/50'
        },
        danger: {
            gradient: 'from-red-600 via-rose-600 to-pink-600',
            ring: 'border-red-600',
            glow: 'shadow-red-500/50'
        }
    };

    const currentColor = colors[variant];

    return (
        <div className={`relative inline-flex items-center justify-center ${className}`}>
            {/* Outer rotating ring with gradient */}
            <motion.div
                className={`absolute ${sizeClasses[size]} rounded-full border-4 border-transparent bg-gradient-to-r ${currentColor.gradient} opacity-20`}
                animate={{rotate: 360}}
                transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "linear"
                }}
                style={{
                    maskImage: 'linear-gradient(transparent 50%, black 50%)',
                    WebkitMaskImage: 'linear-gradient(transparent 50%, black 50%)'
                }}
            />

            {/* Middle spinning circle */}
            <motion.div
                className={`absolute ${sizeClasses[size]} rounded-full border-4 ${currentColor.ring} border-t-transparent`}
                animate={{rotate: -360}}
                transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: "linear"
                }}
            />

            {/* Inner pulsing dot */}
            <motion.div
                className={`absolute bg-gradient-to-r ${currentColor.gradient} rounded-full shadow-lg ${currentColor.glow}`}
                style={{
                    width: size === 'sm' ? '8px' : size === 'md' ? '12px' : size === 'lg' ? '16px' : '20px',
                    height: size === 'sm' ? '8px' : size === 'md' ? '12px' : size === 'lg' ? '16px' : '20px'
                }}
                animate={{
                    scale: [1, 1.2, 1],
                    opacity: [1, 0.7, 1]
                }}
                transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />
        </div>
    );
};

export default Spinner;