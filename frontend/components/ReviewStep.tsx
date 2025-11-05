// ReviewStep
import React, {useState} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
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
    onDataUpdate?: (idData: DocumentData, addressData: DocumentData) => void;
}

interface EditableDataRowProps {
    label: string;
    value?: string;
    isHighlighted?: boolean;
    onEdit?: (newValue: string) => void;
    multiline?: boolean;
}

const EditableDataRow: React.FC<EditableDataRowProps> = ({label, value, isHighlighted, onEdit, multiline}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(value || '');

    const handleSave = () => {
        if (onEdit) {
            onEdit(editValue);
        }
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditValue(value || '');
        setIsEditing(false);
    };

    return (
        <motion.div
            initial={{opacity: 0, x: -10}}
            animate={{opacity: 1, x: 0}}
            className={`grid grid-cols-1 gap-1 sm:grid-cols-3 sm:gap-4 transition-all duration-300 ${
                isHighlighted ? 'bg-gradient-to-r from-yellow-50 via-amber-50 to-yellow-50 dark:from-yellow-900/20 dark:via-amber-900/20 dark:to-yellow-900/20 rounded-lg p-3 border border-yellow-300 dark:border-yellow-700' : 'py-3'
            }`}
        >
            <dt className={`text-xs font-bold ${isHighlighted ? 'text-yellow-900 dark:text-yellow-200 flex items-center gap-1.5' : 'text-gray-600 dark:text-gray-400'}`}>
                {isHighlighted && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                    </svg>
                )}
                {label}
            </dt>
            <dd className={`text-xs sm:col-span-2 ${isHighlighted ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-900 dark:text-gray-200 font-medium'}`}>
                {isEditing && onEdit ? (
                    <div className="flex flex-col gap-2">
                        {multiline ? (
                            <textarea
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-indigo-300 dark:border-indigo-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                                rows={3}
                            />
                        ) : (
                            <input
                                type="text"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-indigo-300 dark:border-indigo-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                            />
                        )}
                        <div className="flex gap-2">
                            <button
                                onClick={handleSave}
                                className="px-3 py-1 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition-colors"
                            >
                                Save
                            </button>
                            <button
                                onClick={handleCancel}
                                className="px-3 py-1 bg-gray-500 text-white text-xs rounded-lg hover:bg-gray-600 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-between group">
                        <span>{value || 'Not extracted'}</span>
                        {onEdit && (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="ml-2 px-2 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
                            >
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
                                </svg>
                                Edit
                            </button>
                        )}
                    </div>
                )}
            </dd>
        </motion.div>
    );
};

interface DataRowProps {
    label: string;
    value?: string;
    isHighlighted?: boolean;
}

const DataRow: React.FC<DataRowProps> = ({ label, value, isHighlighted }) => (
    <motion.div
        initial={{opacity: 0, x: -10}}
        animate={{opacity: 1, x: 0}}
        className={`grid grid-cols-1 gap-1 sm:grid-cols-3 sm:gap-4 transition-all duration-300 ${
            isHighlighted ? 'bg-gradient-to-r from-yellow-50 via-amber-50 to-yellow-50 dark:from-yellow-900/20 dark:via-amber-900/20 dark:to-yellow-900/20 rounded-lg p-3 border border-yellow-300 dark:border-yellow-700' : 'py-3'
        }`}
    >
        <dt className={`text-xs font-bold ${isHighlighted ? 'text-yellow-900 dark:text-yellow-200 flex items-center gap-1.5' : 'text-gray-600 dark:text-gray-400'}`}>
            {isHighlighted && (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                </svg>
            )}
            {label}
        </dt>
        <dd className={`text-xs sm:col-span-2 ${isHighlighted ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-900 dark:text-gray-200 font-medium'}`}>{value || 'Not extracted'}</dd>
    </motion.div>
);

const ReviewStep: React.FC<ReviewStepProps> = ({
                                                   idData,
                                                   addressData,
                                                   selfieResult,
                                                   onConfirm,
                                                   onRestart,
                                                   isLoading,
                                                   onPrevious,
                                                   onDataUpdate
                                               }) => {
    // Create local editable copies of the data
    const [editableIdData, setEditableIdData] = useState<DocumentData>(idData || {} as DocumentData);
    const [editableAddressData, setEditableAddressData] = useState<DocumentData>(addressData || {} as DocumentData);

    // Update editable data when props change
    React.useEffect(() => {
        if (idData) setEditableIdData(idData);
        if (addressData) setEditableAddressData(addressData);
    }, [idData, addressData]);

    const handleIdDataEdit = (field: string, value: string) => {
        const updated = {...editableIdData, [field]: value};
        setEditableIdData(updated);
        if (onDataUpdate) {
            onDataUpdate(updated, editableAddressData);
        }
    };

    const handleAddressDataEdit = (field: string, value: string) => {
        const updated = {...editableAddressData, [field]: value};
        setEditableAddressData(updated);
        if (onDataUpdate) {
            onDataUpdate(editableIdData, updated);
        }
    };

    const name1 = editableIdData?.fullName?.trim().toLowerCase();
    const name2 = editableAddressData?.fullName?.trim().toLowerCase();
  const namesMismatch = !!(name1 && name2 && name1 !== name2);

  return (
      <motion.div
          initial={{opacity: 0, y: 20}}
          animate={{opacity: 1, y: 0}}
          className="w-full max-w-3xl mx-auto"
      >
          {/* Header */}
          <motion.div
              initial={{opacity: 0, y: -20}}
              animate={{opacity: 1, y: 0}}
              transition={{delay: 0.1}}
              className="text-center mb-6"
          >
              <motion.div
                  initial={{scale: 0, rotate: -180}}
                  animate={{scale: 1, rotate: 0}}
                  transition={{delay: 0.2, type: "spring", stiffness: 200, damping: 15}}
                  className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 rounded-xl mb-4 shadow-xl shadow-green-500/20 relative"
              >
                  <motion.div
                      className="absolute inset-0 rounded-xl bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 blur-lg opacity-50"
                      animate={{
                          scale: [1, 1.2, 1],
                          opacity: [0.5, 0.3, 0.5],
                      }}
                      transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut"
                      }}
                  />
                  <svg className="w-7 h-7 text-white relative z-10" fill="none" stroke="currentColor"
                       viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
            </motion.div>

            <motion.h2
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                transition={{delay: 0.3}}
                className="text-2xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2"
            >
                Review Your Information
            </motion.h2>
            <motion.p
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                transition={{delay: 0.4}}
                className="text-sm text-gray-600 dark:text-gray-400 max-w-2xl mx-auto"
            >
                Please verify all the data extracted by our AI from your documents before final submission.
            </motion.p>
        </motion.div>

        {/* Notification Info Box */}
        <motion.div
            initial={{opacity: 0, y: 20}}
            animate={{opacity: 1, y: 0}}
            transition={{delay: 0.5}}
            className="mb-6 relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 border border-blue-200/50 dark:border-blue-800/50 p-3"
        >
            <div
                className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full blur-2xl"/>

            <div className="relative flex items-start gap-3">
                <motion.div
                    animate={{
                        rotate: [0, 5, -5, 0],
                    }}
                    transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                    className="flex-shrink-0 w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/30"
                >
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                </motion.div>
                <div className="flex-1">
                    <h4 className="text-sm font-bold text-blue-900 dark:text-blue-300 mb-1 flex items-center gap-1.5">
                        📧 You'll Receive Instant Notifications
                    </h4>
                    <p className="text-xs text-blue-800 dark:text-blue-400 leading-relaxed">
                        We'll send you an email and SMS (if provided) with your application status once submitted.
                        <span className="font-bold"> Low-risk applications are typically approved within minutes!</span>
                    </p>
                </div>
            </div>
        </motion.div>
      
      {namesMismatch && (
          <motion.div
              initial={{opacity: 0, scale: 0.95}}
              animate={{opacity: 1, scale: 1}}
              className="mt-4 w-full p-4 rounded-xl bg-gradient-to-r from-yellow-100 via-amber-100 to-orange-100 dark:from-yellow-900/30 dark:via-amber-900/30 dark:to-orange-900/30 border border-yellow-400 dark:border-yellow-700 shadow-md"
          >
              <div className="flex items-start gap-3">
                  <ExclamationTriangleIcon
                      className="w-6 h-6 flex-shrink-0 mt-0.5 text-yellow-600 dark:text-yellow-400"/>
                  <div>
                      <p className="text-sm font-bold text-yellow-900 dark:text-yellow-200">⚠️ Name Mismatch
                          Detected</p>
                      <p className="text-xs text-yellow-800 dark:text-yellow-300 mt-1">The full name on your ID does not
                          match the name on your address proof. This may require manual review and affect your
                          verification outcome.</p>
                  </div>
            </div>
        </motion.div>
      )}

        <div className="mt-5 space-y-4">
        {/* Identity Document Section */}
          <motion.div
              initial={{opacity: 0, x: -20}}
              animate={{opacity: 1, x: 0}}
              transition={{delay: 0.6}}
              className="overflow-hidden rounded-xl bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700"
          >
              <div className="px-4 py-3 bg-gradient-to-r from-indigo-500 to-purple-600">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"/>
                      </svg>
                      Identity Document
                  </h3>
          </div>
            <div className="px-4 py-1">
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                    <EditableDataRow label="Full Name" value={editableIdData?.fullName} isHighlighted={namesMismatch}
                                     onEdit={(value) => handleIdDataEdit('fullName', value)}/>
                    <EditableDataRow label="Date of Birth" value={editableIdData?.dateOfBirth}
                                     onEdit={(value) => handleIdDataEdit('dateOfBirth', value)}/>
                    <EditableDataRow label="Document ID" value={editableIdData?.documentId}
                                     onEdit={(value) => handleIdDataEdit('documentId', value)}/>
                    <EditableDataRow label="AI Validation" value={editableIdData?.validationNotes}
                                     onEdit={(value) => handleIdDataEdit('validationNotes', value)}/>
            </div>
          </div>
        </motion.div>

        {/* Selfie Verification Section */}
          <motion.div
              initial={{opacity: 0, x: -20}}
              animate={{opacity: 1, x: 0}}
              transition={{delay: 0.7}}
              className="overflow-hidden rounded-xl bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700"
          >
              <div className="px-4 py-3 bg-gradient-to-r from-pink-500 to-rose-600">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
                      </svg>
                      Selfie Verification
                  </h3>
          </div>
            <div className="px-4 py-1">
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                    <motion.div
                        initial={{opacity: 0, x: -10}}
                        animate={{opacity: 1, x: 0}}
                        className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4"
                    >
                        <dt className="text-xs font-bold text-gray-600 dark:text-gray-400">Face Match</dt>
                        <dd className="text-xs sm:col-span-2 flex items-center gap-2">
                            {selfieResult?.isMatch ? (
                    <motion.div
                        initial={{scale: 0}}
                        animate={{scale: 1}}
                        transition={{type: "spring", stiffness: 200}}
                        className="flex items-center gap-1.5 px-2 py-1 bg-green-100 dark:bg-green-900/30 rounded-full"
                    >
                        <CheckCircleIcon className="h-4 w-4 text-green-600 dark:text-green-400"/>
                        <span className="text-green-700 dark:text-green-300 font-bold">Successful Match</span>
                    </motion.div>
                  ) : (
                      <motion.div
                          initial={{scale: 0}}
                          animate={{scale: 1}}
                          transition={{type: "spring", stiffness: 200}}
                          className="flex items-center gap-1.5 px-2 py-1 bg-red-100 dark:bg-red-900/30 rounded-full"
                      >
                          <ExclamationTriangleIcon className="h-4 w-4 text-red-600 dark:text-red-400"/>
                          <span className="text-red-700 dark:text-red-300 font-bold">Match Failed</span>
                      </motion.div>
                  )}
                </dd>
               </motion.div>
              <DataRow label="Match Confidence" value={selfieResult?.confidence} />
              <DataRow label="AI Notes" value={selfieResult?.notes} />
            </div>
          </div>
        </motion.div>

        {/* Address Proof Section */}
          <motion.div
              initial={{opacity: 0, x: -20}}
              animate={{opacity: 1, x: 0}}
              transition={{delay: 0.8}}
              className="overflow-hidden rounded-xl bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700"
          >
              <div className="px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-600">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M3 12l2-2m0 0l7-7 7 7M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                      </svg>
                      Address Proof
                  </h3>
          </div>
            <div className="px-4 py-1">
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                    <EditableDataRow label="Full Name" value={editableAddressData?.fullName}
                                     isHighlighted={namesMismatch}
                                     onEdit={(value) => handleAddressDataEdit('fullName', value)}/>
                    <EditableDataRow label="Address" value={editableAddressData?.address} multiline
                                     onEdit={(value) => handleAddressDataEdit('address', value)}/>
                    <EditableDataRow label="AI Validation" value={editableAddressData?.validationNotes}
                                     onEdit={(value) => handleAddressDataEdit('validationNotes', value)}/>
            </div>
          </div>
        </motion.div>
      </div>


        <motion.div
            initial={{opacity: 0, y: 20}}
            animate={{opacity: 1, y: 0}}
            transition={{delay: 0.9}}
            className="mt-6 flex flex-col sm:flex-row justify-between gap-3"
        >
            <motion.button
          type="button"
          onClick={onRestart}
          whileHover={{scale: 1.02, y: -2}}
          whileTap={{scale: 0.98}}
          className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-bold shadow-lg border-2 border-gray-300 dark:border-gray-600 hover:border-red-500 dark:hover:border-red-500 transition-all duration-200 text-sm"
        >
            <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                </svg>
                Start Over
            </span>
        </motion.button>
          {onPrevious && (
              <motion.button
                  type="button"
                  onClick={onPrevious}
                  disabled={isLoading}
                  whileHover={{scale: isLoading ? 1 : 1.02, y: isLoading ? 0 : -2}}
                  whileTap={{scale: isLoading ? 1 : 0.98}}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-bold shadow-lg border-2 border-gray-300 dark:border-gray-600 hover:border-purple-500 dark:hover:border-purple-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                  <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
                      </svg>
                      Back to Edit
                  </span>
              </motion.button>
          )}
            <motion.button
          type="button"
          onClick={onConfirm}
          disabled={isLoading}
          whileHover={{scale: isLoading ? 1 : 1.02, y: isLoading ? 0 : -2}}
          whileTap={{scale: isLoading ? 1 : 0.98}}
          className="relative w-full sm:flex-1 overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
        >
            <div
                className="absolute inset-0 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 rounded-lg transition-all duration-300 group-hover:shadow-xl group-hover:shadow-green-500/40"/>

            <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                initial={{x: "-100%"}}
                whileHover={{x: "100%"}}
                transition={{duration: 0.6}}
            />

            <span
                className="relative flex items-center justify-center gap-2 px-6 py-2.5 text-white font-bold text-base">
                {isLoading ? (
                    <>
                        <motion.div
                            animate={{rotate: 360}}
                            transition={{duration: 1, repeat: Infinity, ease: "linear"}}
                        >
                            <Spinner/>
                        </motion.div>
                        Assessing Risk...
                    </>
                ) : (
                    <>
                        Confirm & Complete Verification
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/>
                        </svg>
                    </>
                )}
            </span>
        </motion.button>
        </motion.div>
    </motion.div>
  );
};

export default ReviewStep;
