//ResultStep

import React from 'react';
import { KYCResult, RiskLevel } from '../types';
import CheckCircleIcon from './icons/CheckCircleIcon';
import InformationCircleIcon from './icons/InformationCircleIcon';
import ExclamationTriangleIcon from './icons/ExclamationTriangleIcon';
import { motion } from 'framer-motion';
import AuditTrail from './AuditTrail';

interface ResultStepProps {
  result: KYCResult | null;
  auditLog: string[];
  onRestart: () => void;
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

const ResultStep: React.FC<ResultStepProps> = ({ result, auditLog, onRestart }) => {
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
      </div>

      <AuditTrail log={auditLog} />
      
      <button
        type="button"
        onClick={onRestart}
        className="mt-8 w-full max-w-xs mx-auto rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        Start New Verification
      </button>
    </div>
  );
};

export default ResultStep;