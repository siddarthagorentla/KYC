// admin/ApplicationCard.tsx

import React from 'react';
import {motion} from 'framer-motion';
import {AdminApplication} from '../services/adminService';
import {CheckCircle, XCircle, Clock, AlertCircle} from 'lucide-react';

interface ApplicationCardProps {
    application: AdminApplication;
    onClick: () => void;
}

// Helper function to display status with proper formatting
const getStatusDisplay = (status: string): string => {
    const statusMap: Record<string, string> = {
        'approved': 'Approved',
        'pending_review': 'Pending Review',
        'rejected': 'Rejected'
    };
    return statusMap[status.toLowerCase()] || status;
};

const ApplicationCard: React.FC<ApplicationCardProps> = ({application, onClick}) => {
    const getStatusConfig = (status: string) => {
        switch (status.toLowerCase()) {
            case 'approved':
                return {
                    icon: CheckCircle,
                    gradient: 'from-green-500 to-emerald-600',
                    bg: 'from-green-50 to-emerald-50',
                    text: 'text-green-700',
                    badgeBg: 'bg-gradient-to-r from-green-500 to-emerald-600',
                    glow: 'shadow-green-500/30',
                };
            case 'rejected':
                return {
                    icon: XCircle,
                    gradient: 'from-red-500 to-rose-600',
                    bg: 'from-red-50 to-rose-50',
                    text: 'text-red-700',
                    badgeBg: 'bg-gradient-to-r from-red-500 to-rose-600',
                    glow: 'shadow-red-500/30',
                };
            case 'Pending Review':
                return {
                    icon: Clock,
                    gradient: 'from-yellow-500 to-orange-600',
                    bg: 'from-yellow-50 to-orange-50',
                    text: 'text-yellow-700',
                    badgeBg: 'bg-gradient-to-r from-yellow-500 to-orange-600',
                    glow: 'shadow-yellow-500/30',
                };
            default:
                return {
                    icon: AlertCircle,
                    gradient: 'from-gray-500 to-gray-600',
                    bg: 'from-gray-50 to-gray-100',
                    text: 'text-gray-700',
                    badgeBg: 'bg-gradient-to-r from-gray-500 to-gray-600',
                    glow: 'shadow-gray-500/30',
                };
        }
    };

    const statusConfig = getStatusConfig(application.status);
    const StatusIcon = statusConfig.icon;

    const getRiskColor = (riskLevel: string) => {
        switch (riskLevel?.toLowerCase()) {
            case 'low':
                return 'text-green-600 bg-green-100';
            case 'medium':
                return 'text-yellow-600 bg-yellow-100';
            case 'high':
                return 'text-red-600 bg-red-100';
            default:
                return 'text-gray-600 bg-gray-100';
        }
    };

    const submittedDate = new Date(application.submittedAt).toLocaleString();

    return (
        <motion.div
            initial={{opacity: 0, y: 20}}
            animate={{opacity: 1, y: 0}}
            whileHover={{y: -5, scale: 1.02}}
            transition={{duration: 0.3}}
            onClick={onClick}
            className="group relative backdrop-blur-xl bg-white/80 border border-gray-200/50 rounded-3xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden"
        >
            {/* Gradient Glow on Hover */}
            <div
                className={`absolute inset-0 bg-gradient-to-br ${statusConfig.bg} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}/>

            {/* Animated Border Gradient */}
            <motion.div
                className={`absolute inset-0 rounded-3xl bg-gradient-to-r ${statusConfig.gradient} opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-300`}
                animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0, 0.2, 0],
                }}
                transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            />

            <div className="relative z-10">
                {/* Header: Name and Status */}
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <motion.div
                            whileHover={{rotate: 360}}
                            transition={{duration: 0.6}}
                            className={`p-3 bg-gradient-to-br ${statusConfig.bg} rounded-2xl shadow-md`}
                        >
                            <CheckCircle className={`w-6 h-6 ${statusConfig.text}`}/>
                        </motion.div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-800 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-indigo-600 group-hover:via-purple-600 group-hover:to-pink-600 transition-all duration-300">
                                {application.idData.fullName || 'Unknown'}
                            </h3>
                            <p className="text-sm text-gray-500">ID: {application.id.substring(0, 8)}...</p>
                        </div>
                    </div>

                    {/* Status Badge */}
                    <motion.div
                        whileHover={{scale: 1.1}}
                        className={`${statusConfig.badgeBg} ${statusConfig.glow} shadow-lg px-3 py-1.5 rounded-full flex items-center gap-2`}
                    >
                        <StatusIcon className="w-4 h-4 text-white"/>
                        <span className="text-xs font-bold text-white uppercase tracking-wide">
                            {getStatusDisplay(application.status)}
                        </span>
                    </motion.div>
                </div>

                {/* Details Grid */}
                <div className="space-y-3">
                    {/* Risk Level */}
                    <div className="flex items-center gap-3 text-sm">
                        <div className="p-2 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg">
                            <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor"
                                 viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
                            </svg>
                        </div>
                        <span className="text-gray-600">Risk Level:</span>
                        <span className={`font-medium ${getRiskColor(application.riskProfile.riskLevel)}`}>
                            {application.riskProfile.riskLevel}
                        </span>
                    </div>

                    {/* Face Match */}
                    <div className="flex items-center gap-3 text-sm">
                        <div className="p-2 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg">
                            <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor"
                                 viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
                            </svg>
                        </div>
                        <span className="text-gray-600">Face Match:</span>
                        <span
                            className={`font-medium ${application.selfieResult.isMatch ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'}`}>
                            {application.selfieResult.isMatch ? 'Yes' : 'No'}
                        </span>
                    </div>

                    {/* Date */}
                    <div className="flex items-center gap-3 text-sm">
                        <div className="p-2 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg">
                            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor"
                                 viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
                            </svg>
                        </div>
                        <span className="text-gray-600">Submitted:</span>
                        <span className="text-gray-600">
                            {submittedDate}
                        </span>
                    </div>
                </div>

                {/* Manual Review Badge */}
                {application.manualReview && (
                    <motion.div
                        initial={{opacity: 0, x: -20}}
                        animate={{opacity: 1, x: 0}}
                        transition={{delay: 0.2}}
                        className="mt-4 pt-4 border-t border-gray-200"
                    >
                        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                            ✓ Manually Reviewed
                        </p>
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
};

export default ApplicationCard;
