// ReviewStep
import React from 'react';
import { DocumentData, SelfieVerificationResult } from '../types';
import CheckCircleIcon from './icons/CheckCircleIcon';
import ExclamationTriangleIcon from './icons/ExclamationTriangleIcon';
import Spinner from './Spinner';

interface ReviewStepProps {
  idData: DocumentData | null;
  addressData: DocumentData | null;
  selfieResult: SelfieVerificationResult | null;
  onConfirm: () => void;
  onRestart: () => void;
  isLoading: boolean;
    onPrevious?: () => void;
}

interface DataRowProps {
    label: string;
    value?: string;
    isHighlighted?: boolean;
}

const DataRow: React.FC<DataRowProps> = ({ label, value, isHighlighted }) => (
    <div className={`grid grid-cols-1 gap-1 sm:grid-cols-3 sm:gap-4 transition-colors duration-300 ${isHighlighted ? 'bg-yellow-100/50 dark:bg-yellow-900/20 rounded-lg p-3' : 'py-3'}`}>
        <dt className={`text-sm font-medium ${isHighlighted ? 'text-yellow-900 dark:text-yellow-200' : 'text-gray-500 dark:text-gray-400'}`}>{label}</dt>
        <dd className={`text-sm sm:col-span-2 ${isHighlighted ? 'font-semibold text-gray-900 dark:text-gray-200' : 'text-gray-900 dark:text-gray-200'}`}>{value || 'Not extracted'}</dd>
    </div>
);

const ReviewStep: React.FC<ReviewStepProps> = ({
                                                   idData,
                                                   addressData,
                                                   selfieResult,
                                                   onConfirm,
                                                   onRestart,
                                                   isLoading,
                                                   onPrevious
                                               }) => {
  const name1 = idData?.fullName?.trim().toLowerCase();
  const name2 = addressData?.fullName?.trim().toLowerCase();
  const namesMismatch = !!(name1 && name2 && name1 !== name2);

  return (
    <div className="w-full max-w-2xl mx-auto">
        {/* Notification Info Box */}
        <div
            className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
            <div className="flex items-start space-x-3">
                <svg className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none"
                     stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <div className="flex-1">
                    <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-1">
                        📧 You'll receive instant notifications
                    </h4>
                    <p className="text-xs text-blue-800 dark:text-blue-400">
                        We'll send you an email and SMS (if provided) with your application status once submitted.
                        Low-risk applications are typically approved within minutes!
                    </p>
                </div>
            </div>
        </div>

        <div className="text-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Confirm Extracted Information</h2>
            <p className="mt-1 text-sm text-center text-gray-500 dark:text-gray-400">Please review the data extracted by
                our AI from your documents.</p>
        </div>
      
      {namesMismatch && (
        <div className="mt-6 w-full p-4 rounded-md bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 flex items-start space-x-3">
            <ExclamationTriangleIcon className="h-5 w-5 flex-shrink-0 mt-0.5 text-yellow-500" />
            <div>
                <p className="text-sm font-semibold">Name Mismatch Detected</p>
                <p className="text-sm">The full name on your ID does not match the name on your address proof. This may affect your verification outcome.</p>
            </div>
        </div>
      )}
      
      <div className="mt-6 space-y-6">
        {/* Identity Document Section */}
        <div className="overflow-hidden rounded-lg bg-white dark:bg-slate-700 shadow">
          <div className="px-4 py-4 sm:px-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-gray-100">Identity Document</h3>
          </div>
          <div className="border-t border-gray-200 dark:border-slate-600 px-4 py-5 sm:p-0">
            <dl className="sm:divide-y sm:divide-gray-200 dark:sm:divide-slate-600 sm:px-6">
              <DataRow label="Full Name" value={idData?.fullName} isHighlighted={namesMismatch} />
              <DataRow label="Date of Birth" value={idData?.dateOfBirth} />
              <DataRow label="Document ID" value={idData?.documentId} />
              <DataRow label="AI Validation" value={idData?.validationNotes} />
            </dl>
          </div>
        </div>

        {/* Selfie Verification Section */}
        <div className="overflow-hidden rounded-lg bg-white dark:bg-slate-700 shadow">
          <div className="px-4 py-4 sm:px-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-gray-100">Selfie Verification</h3>
          </div>
          <div className="border-t border-gray-200 dark:border-slate-600 px-4 py-5 sm:p-0">
            <dl className="sm:divide-y sm:divide-gray-200 dark:sm:divide-slate-600 sm:px-6">
               <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Face Match</dt>
                <dd className="text-sm sm:col-span-2 flex items-center gap-2">
                  {selfieResult?.isMatch ? (
                    <><CheckCircleIcon className="h-5 w-5 text-green-500" /> <span className="text-green-700 dark:text-green-400 font-medium">Successful</span></>
                  ) : (
                    <><ExclamationTriangleIcon className="h-5 w-5 text-red-500" /> <span className="text-red-700 dark:text-red-400 font-medium">Failed</span></>
                  )}
                </dd>
              </div>
              <DataRow label="Match Confidence" value={selfieResult?.confidence} />
              <DataRow label="AI Notes" value={selfieResult?.notes} />
            </dl>
          </div>
        </div>

        {/* Address Proof Section */}
        <div className="overflow-hidden rounded-lg bg-white dark:bg-slate-700 shadow">
          <div className="px-4 py-4 sm:px-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-gray-100">Address Proof</h3>
          </div>
          <div className="border-t border-gray-200 dark:border-slate-600 px-4 py-5 sm:p-0">
            <dl className="sm:divide-y sm:divide-gray-200 dark:sm:divide-slate-600 sm:px-6">
              <DataRow label="Full Name" value={addressData?.fullName} isHighlighted={namesMismatch} />
              <DataRow label="Address" value={addressData?.address} />
              <DataRow label="AI Validation" value={addressData?.validationNotes} />
            </dl>
          </div>
        </div>
      </div>


        <div className="mt-8 flex flex-col sm:flex-row justify-between gap-4">
        <button
          type="button"
          onClick={onRestart}
          className="w-full sm:w-auto rounded-md bg-white dark:bg-slate-600 px-4 py-2.5 text-sm font-semibold text-gray-900 dark:text-gray-200 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-slate-500 hover:bg-gray-50 dark:hover:bg-slate-500"
        >
          Start Over
        </button>
          {onPrevious && (
              <button
                  type="button"
                  onClick={onPrevious}
                  disabled={isLoading}
                  className="w-full sm:w-auto flex items-center gap-2 rounded-md bg-white dark:bg-slate-600 px-4 py-2.5 text-sm font-semibold text-gray-900 dark:text-gray-200 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-slate-500 hover:bg-gray-50 dark:hover:bg-slate-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
                  </svg>
                  Back to Edit
              </button>
          )}
        <button
          type="button"
          onClick={onConfirm}
          disabled={isLoading}
          className="w-full sm:w-auto flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-indigo-400"
        >
          {isLoading ? <><Spinner /> Assessing Risk...</> : 'Confirm & Complete Verification'}
        </button>
      </div>
    </div>
  );
};

export default ReviewStep;
