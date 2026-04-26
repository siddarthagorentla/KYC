//ResultStep

import React from 'react';
import { KYCResult, RiskLevel, XAIExplanation as XAIExplanationType } from '../types';
import XAIExplanationComponent from './XAIExplanation';
import CheckCircleIcon from './icons/CheckCircleIcon';
import InformationCircleIcon from './icons/InformationCircleIcon';
import ExclamationTriangleIcon from './icons/ExclamationTriangleIcon';
import { motion } from 'framer-motion';
import AuditTrail from './AuditTrail';
import {useNavigate} from 'react-router-dom';

interface ResultStepProps {
  result: KYCResult | null;
  auditLog: string[];
  onRestart: () => void;
    applicationId?: string;
}

// Helper function to display status with proper formatting
const getStatusDisplay = (status: string): string => {
    const statusMap: Record<string, string> = {
        'approved': 'Approved',
        'pending_review': 'Pending Review',
        'rejected': 'Rejected'
    };
    return statusMap[status] || status;
};

const ResultStep: React.FC<ResultStepProps> = ({result, auditLog, onRestart, applicationId}) => {
    const navigate = useNavigate();

    if (!result) {
    return (
      <div className="text-center">
        <p className="text-gray-600 dark:text-gray-400">An unexpected error occurred. Please try again.</p>
         <button
            type="button"
            onClick={onRestart}
            className="mt-8 w-full max-w-xs mx-auto rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
            Start Over
        </button>
      </div>
    );
  }

  const { status, profile } = result;
    const lowerCaseStatus = status.toLowerCase().replace(' ', '_');
  
  const resultConfig = {
      approved: {
      icon: <CheckCircleIcon className="h-16 w-16 text-green-500" />,
      textColor: 'text-green-800 dark:text-green-300',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
      title: 'KYC Verification Approved',
      message: 'Your identity has been successfully verified. Welcome aboard!',
    },
      pending_review: {
      icon: <InformationCircleIcon className="h-16 w-16 text-yellow-500" />,
      textColor: 'text-yellow-800 dark:text-yellow-300',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
      title: 'Application Pending Review',
      message: 'Your application requires a quick manual review from our team. We will notify you of the outcome shortly.',
    },
      rejected: {
      icon: <ExclamationTriangleIcon className="h-16 w-16 text-red-500" />,
      textColor: 'text-red-800 dark:text-red-300',
      bgColor: 'bg-red-100 dark:bg-red-900/30',
      title: 'KYC Verification Failed',
      message: 'We were unable to verify your identity. Please ensure your documents are clear and valid before trying again.',
    },
  };

    const config = resultConfig[lowerCaseStatus];

  return (
    <div className="w-full max-w-lg mx-auto text-center">
        <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, type: 'spring' }}
            className={`p-8 rounded-2xl ${config.bgColor}`}
        >
            <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, duration: 0.3 }}
                className="flex justify-center mb-4"
            >
                {config.icon}
            </motion.div>
            <h2 className={`text-2xl font-bold ${config.textColor}`}>{config.title}</h2>
            <p className={`mt-2 ${config.textColor.replace('800','700').replace('300','400')}`}>{config.message}</p>
        </motion.div>
      
      <div className="mt-6 p-4 border border-gray-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-700 text-left">
        <h3 className="font-semibold text-gray-700 dark:text-gray-300">AI Assessment Details</h3>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          <span className="font-medium text-gray-800 dark:text-gray-200">Risk Level:</span> {profile.riskLevel}
        </p>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          <span className="font-medium text-gray-800 dark:text-gray-200">Justification:</span> {profile.justification}
        </p>
          {applicationId && (
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-medium text-gray-800 dark:text-gray-200">Application ID:</span> {applicationId}
              </p>
          )}
      </div>

      {/* XAI Explanation - Customer View */}
      {result.profile.xaiExplanation && (
          <XAIExplanationComponent
              explanation={result.profile.xaiExplanation}
              compact={true}
          />
      )}

      <AuditTrail log={auditLog} />

        {/* Status Tracking Button */}
        {applicationId && (
            <motion.div
                initial={{opacity: 0, y: 20}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 0.5}}
                className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800"
            >
                <div className="flex items-start space-x-3">
                    <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none"
                         stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    <div className="flex-1 text-left">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Track Your Application</h4>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                            You can check your application status anytime using the link below. We'll also send you
                            email updates.
                        </p>
                        <button
                            onClick={() => navigate(`/status/${applicationId}`)}
                            className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
                            </svg>
                            View Status Dashboard
                        </button>
                    </div>
                </div>
            </motion.div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 mt-8">
            {status === 'rejected' && (
                <button
                    type="button"
                    onClick={onRestart}
                    className="flex-1 rounded-md bg-gradient-to-r from-indigo-600 to-purple-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-indigo-700 hover:to-purple-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                    Submit New Application
                </button>
            )}
            <button
                type="button"
                onClick={() => window.location.href = '/'}
                className={`${status === 'rejected' ? 'flex-1' : 'w-full max-w-xs mx-auto'} rounded-md bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 shadow-sm border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700`}
            >
                Back to Home
            </button>
        </div>
    </div>
  );
};

export default ResultStep;