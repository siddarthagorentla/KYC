import React, {useState, useEffect} from 'react';
import {motion} from 'framer-motion';

interface ApplicationStatus {
    id: string;
    status: 'approved' | 'pending_review' | 'rejected';
    submittedAt: string;
    riskLevel: string;
    justification: string;
}

interface ApplicationStatusTrackerProps {
    applicationId: string;
}

const ApplicationStatusTracker: React.FC<ApplicationStatusTrackerProps> = ({applicationId}) => {
    const [status, setStatus] = useState<ApplicationStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchApplicationStatus();
        // Poll every 30 seconds for status updates
        const interval = setInterval(fetchApplicationStatus, 30000);
        return () => clearInterval(interval);
    }, [applicationId]);

    const fetchApplicationStatus = async () => {
        try {
            const response = await fetch(`http://localhost:8000/api/applications/status/${applicationId}`);
            if (!response.ok) {
                throw new Error('Failed to fetch application status');
            }
            const data = await response.json();
            setStatus(data);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved':
                return 'from-green-500 to-emerald-600';
            case 'pending_review':
                return 'from-yellow-500 to-orange-600';
            case 'rejected':
                return 'from-red-500 to-pink-600';
            default:
                return 'from-gray-500 to-gray-600';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'approved':
                return (
                    <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                );
            case 'pending_review':
                return (
                    <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                );
            case 'rejected':
                return (
                    <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                );
            default:
                return null;
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'approved':
                return 'Application Approved';
            case 'pending_review':
                return 'Under Review';
            case 'rejected':
                return 'Application Rejected';
            default:
                return 'Unknown Status';
        }
    };

    const getStatusDescription = (status: string) => {
        switch (status) {
            case 'approved':
                return 'Your KYC verification has been successfully completed. You can now proceed with your account setup.';
            case 'pending_review':
                return 'Your application is currently under manual review by our compliance team. We\'ll notify you once the review is complete.';
            case 'rejected':
                return 'Unfortunately, we were unable to verify your application. Please check your email for more details or submit a new application.';
            default:
                return '';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div
                    className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 bg-red-50 dark:bg-red-900/20 rounded-2xl border border-red-200 dark:border-red-800">
                <p className="text-red-600 dark:text-red-400">Error: {error}</p>
            </div>
        );
    }

    if (!status) {
        return (
            <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                <p className="text-gray-600 dark:text-gray-400">Application not found</p>
            </div>
        );
    }

    return (
        <motion.div
            initial={{opacity: 0, y: 20}}
            animate={{opacity: 1, y: 0}}
            className="max-w-3xl mx-auto"
        >
            {/* Status Card */}
            <div
                className="backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 rounded-3xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
                {/* Header with Status */}
                <div className={`bg-gradient-to-r ${getStatusColor(status.status)} p-8`}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <motion.div
                                initial={{scale: 0}}
                                animate={{scale: 1}}
                                transition={{delay: 0.2, type: 'spring'}}
                                className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center"
                            >
                                {getStatusIcon(status.status)}
                            </motion.div>
                            <div>
                                <h2 className="text-3xl font-bold text-white">{getStatusText(status.status)}</h2>
                                <p className="text-white/80 mt-1">Application ID: {status.id}</p>
                            </div>
                        </div>
                        <motion.button
                            whileHover={{scale: 1.05}}
                            whileTap={{scale: 0.95}}
                            onClick={fetchApplicationStatus}
                            className="p-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl transition-colors"
                            title="Refresh status"
                        >
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                            </svg>
                        </motion.button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-8">
                    <p className="text-lg text-gray-700 dark:text-gray-300 mb-6">
                        {getStatusDescription(status.status)}
                    </p>

                    {/* Timeline */}
                    <div className="space-y-4 mb-6">
                        <div className="flex items-start space-x-4">
                            <div
                                className="flex-shrink-0 w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor"
                                     viewBox="0 0 20 20">
                                    <path fillRule="evenodd"
                                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                          clipRule="evenodd"/>
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-900 dark:text-white">Application Submitted</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {new Date(status.submittedAt).toLocaleString()}
                                </p>
                            </div>
                        </div>

                        <div
                            className={`flex items-start space-x-4 ${status.status === 'pending_review' ? 'opacity-50' : ''}`}>
                            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                                status.status !== 'pending_review' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-800'
                            }`}>
                                {status.status !== 'pending_review' ? (
                                    <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor"
                                         viewBox="0 0 20 20">
                                        <path fillRule="evenodd"
                                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                              clipRule="evenodd"/>
                                    </svg>
                                ) : (
                                    <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
                                )}
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-900 dark:text-white">Review Process</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {status.status === 'pending_review' ? 'In progress...' : 'Completed'}
                                </p>
                            </div>
                        </div>

                        <div
                            className={`flex items-start space-x-4 ${status.status === 'pending_review' ? 'opacity-30' : ''}`}>
                            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                                status.status === 'approved' ? 'bg-green-100 dark:bg-green-900/30' :
                                    status.status === 'rejected' ? 'bg-red-100 dark:bg-red-900/30' :
                                        'bg-gray-100 dark:bg-gray-800'
                            }`}>
                                {status.status === 'approved' && (
                                    <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor"
                                         viewBox="0 0 20 20">
                                        <path fillRule="evenodd"
                                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                              clipRule="evenodd"/>
                                    </svg>
                                )}
                                {status.status === 'rejected' && (
                                    <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="currentColor"
                                         viewBox="0 0 20 20">
                                        <path fillRule="evenodd"
                                              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                              clipRule="evenodd"/>
                                    </svg>
                                )}
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-900 dark:text-white">Final Decision</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {status.status === 'pending_review' ? 'Pending' : getStatusText(status.status)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Risk Information */}
                    <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-6 mb-6">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Risk Assessment</h3>
                        <div className="flex items-center space-x-2 mb-2">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Risk Level:</span>
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                status.riskLevel.toLowerCase() === 'low' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                                    status.riskLevel.toLowerCase() === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                        'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                            }`}>
                {status.riskLevel}
              </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{status.justification}</p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4">
                        {status.status === 'rejected' && (
                            <button
                                onClick={() => window.location.href = '/kyc'}
                                className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-xl shadow-lg transition-all duration-200"
                            >
                                Submit New Application
                            </button>
                        )}
                        <button
                            onClick={() => window.location.href = '/'}
                            className={`${status.status === 'rejected' ? 'flex-1' : 'w-full'} bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold py-3 px-6 rounded-xl shadow-lg border border-gray-300 dark:border-gray-600 transition-all duration-200`}
                        >
                            Back to Home
                        </button>
                    </div>
                </div>
            </div>

            {/* Help Card */}
            <motion.div
                initial={{opacity: 0, y: 20}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 0.3}}
                className="mt-6 backdrop-blur-xl bg-blue-50/80 dark:bg-blue-900/20 rounded-2xl p-6 border border-blue-200/50 dark:border-blue-800/50"
            >
                <div className="flex items-start space-x-4">
                    <div
                        className="flex-shrink-0 w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor"
                             viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                    </div>
                    <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Need Help?</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            If you have questions about your application status, please contact our support team.
                        </p>
                        <a
                            href="mailto:support@securebank.com"
                            className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium"
                        >
                            support@securebank.com
                        </a>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default ApplicationStatusTracker;
