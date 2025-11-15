import React, {useState, useCallback} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import {DocumentType, AdditionalDocument} from '../types';
import Spinner from './Spinner';

interface AdditionalDocumentsStepProps {
    onComplete: (documents: AdditionalDocument[]) => void;
    onSkip: () => void;
    isLoading?: boolean;
}

const AdditionalDocumentsStep: React.FC<AdditionalDocumentsStepProps> = ({onComplete, onSkip, isLoading}) => {
    const [documents, setDocuments] = useState<AdditionalDocument[]>([]);
    const [selectedType, setSelectedType] = useState<DocumentType>(DocumentType.UTILITY_BILL_ELECTRICITY);
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const documentCategories = [
        {
            category: 'Utility Bills',
            icon: '⚡',
            color: 'from-yellow-500 to-orange-600',
            types: [
                {type: DocumentType.UTILITY_BILL_ELECTRICITY, label: 'Electricity Bill', icon: '💡'},
                {type: DocumentType.UTILITY_BILL_WATER, label: 'Water Bill', icon: '💧'},
                {type: DocumentType.UTILITY_BILL_GAS, label: 'Gas Bill', icon: '🔥'},
            ]
        },
        {
            category: 'Financial Documents',
            icon: '💰',
            color: 'from-green-500 to-emerald-600',
            types: [
                {type: DocumentType.BANK_STATEMENT, label: 'Bank Statement', icon: '🏦'},
                {type: DocumentType.PAYSLIP, label: 'Payslip', icon: '💵'},
            ]
        },
        {
            category: 'Tax Documents',
            icon: '📊',
            color: 'from-blue-500 to-indigo-600',
            types: [
                {type: DocumentType.TAX_DOCUMENT_W2, label: 'W2 Form', icon: '📄'},
                {type: DocumentType.TAX_DOCUMENT_1099, label: '1099 Form', icon: '📃'},
            ]
        },
        {
            category: 'Other Documents',
            icon: '📋',
            color: 'from-purple-500 to-pink-600',
            types: [
                {type: DocumentType.EMPLOYMENT_LETTER, label: 'Employment Letter', icon: '💼'},
                {type: DocumentType.VISA_DOCUMENT, label: 'Visa Document', icon: '✈️'},
                {type: DocumentType.BUSINESS_REGISTRATION, label: 'Business Registration', icon: '🏢'},
            ]
        },
    ];

    const handleFileSelect = useCallback((files: FileList | null) => {
        if (!files || files.length === 0) return;

        setError(null);
        const file = files[0];

        // Validate file
        if (file.size > 10 * 1024 * 1024) {
            setError('File size must be less than 10MB');
            return;
        }

        if (!file.type.match(/image\/(jpeg|jpg|png|gif|webp)|application\/pdf/)) {
            setError('Only images (JPG, PNG, GIF, WEBP) and PDF files are allowed');
            return;
        }

        // Create new document
        const newDoc: AdditionalDocument = {
            id: crypto.randomUUID(),
            type: selectedType,
            file,
            fileName: file.name,
            uploadedAt: new Date(),
            status: 'processing',
        };

        setDocuments(prev => [...prev, newDoc]);

        // Simulate processing
        setTimeout(() => {
            setDocuments(prev => prev.map(doc =>
                doc.id === newDoc.id ? {...doc, status: 'verified' as const} : doc
            ));
        }, 2000);

    }, [selectedType]);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files) {
            handleFileSelect(e.dataTransfer.files);
        }
    };

    const handleRemoveDocument = (id: string) => {
        setDocuments(prev => prev.filter(doc => doc.id !== id));
    };

    const handleComplete = () => {
        onComplete(documents);
    };

    return (
        <motion.div
            initial={{opacity: 0, y: 20}}
            animate={{opacity: 1, y: 0}}
            className="w-full max-w-4xl mx-auto"
        >
            {/* Header */}
            <motion.div
                initial={{opacity: 0, y: -20}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 0.1}}
                className="text-center mb-8"
            >
                <motion.div
                    initial={{scale: 0, rotate: -180}}
                    animate={{scale: 1, rotate: 0}}
                    transition={{delay: 0.2, type: "spring", stiffness: 200, damping: 15}}
                    className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl mb-4 shadow-xl shadow-indigo-500/20 relative"
                >
                    <motion.div
                        className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 blur-lg opacity-50"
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
                    <svg className="w-8 h-8 text-white relative z-10" fill="none" stroke="currentColor"
                         viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                    </svg>
                </motion.div>

                <motion.h2
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    transition={{delay: 0.3}}
                    className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2"
                >
                    Additional Documents (Optional)
                </motion.h2>
                <motion.p
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    transition={{delay: 0.4}}
                    className="text-sm text-gray-600 dark:text-gray-400 max-w-2xl mx-auto"
                >
                    Upload supporting documents to strengthen your application. These are optional but may help speed up
                    approval.
                </motion.p>
            </motion.div>

            {/* Document Type Selection */}
            <motion.div
                initial={{opacity: 0, y: 20}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 0.5}}
                className="mb-6"
            >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Select Document Type</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {documentCategories.map((category, catIndex) => (
                        <motion.div
                            key={category.category}
                            initial={{opacity: 0, x: -20}}
                            animate={{opacity: 1, x: 0}}
                            transition={{delay: 0.6 + catIndex * 0.1}}
                            className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800"
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <div
                                    className={`w-10 h-10 bg-gradient-to-br ${category.color} rounded-lg flex items-center justify-center text-white text-xl shadow-md`}>
                                    {category.icon}
                                </div>
                                <h4 className="font-semibold text-gray-900 dark:text-white">{category.category}</h4>
                            </div>
                            <div className="space-y-2">
                                {category.types.map((docType) => (
                                    <button
                                        key={docType.type}
                                        onClick={() => setSelectedType(docType.type)}
                                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                                            selectedType === docType.type
                                                ? 'bg-indigo-50 dark:bg-indigo-900/30 border-2 border-indigo-500 dark:border-indigo-400'
                                                : 'bg-gray-50 dark:bg-gray-800 border-2 border-transparent hover:border-gray-300 dark:hover:border-gray-600'
                                        }`}
                                    >
                                        <span className="text-xl">{docType.icon}</span>
                                        <span className={`text-sm font-medium ${
                                            selectedType === docType.type
                                                ? 'text-indigo-700 dark:text-indigo-300'
                                                : 'text-gray-700 dark:text-gray-300'
                                        }`}>
                                            {docType.label}
                                        </span>
                                        {selectedType === docType.type && (
                                            <motion.div
                                                initial={{scale: 0}}
                                                animate={{scale: 1}}
                                                className="ml-auto"
                                            >
                                                <svg className="w-5 h-5 text-indigo-600 dark:text-indigo-400"
                                                     fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                          d="M5 13l4 4L19 7"/>
                                                </svg>
                                            </motion.div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </motion.div>

            {/* Upload Area */}
            <motion.div
                initial={{opacity: 0, y: 20}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 0.7}}
                className="mb-6"
            >
                <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className={`relative border-2 border-dashed rounded-2xl p-8 transition-all ${
                        dragActive
                            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                            : 'border-gray-300 dark:border-gray-700 hover:border-indigo-400 dark:hover:border-indigo-600'
                    }`}
                >
                    <input
                        type="file"
                        id="additional-doc-upload"
                        accept="image/*,application/pdf"
                        onChange={(e) => handleFileSelect(e.target.files)}
                        className="hidden"
                    />
                    <label
                        htmlFor="additional-doc-upload"
                        className="cursor-pointer flex flex-col items-center"
                    >
                        <div
                            className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-2xl flex items-center justify-center mb-4">
                            <svg className="w-8 h-8 text-indigo-600 dark:text-indigo-400" fill="none"
                                 stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
                            </svg>
                        </div>
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            Upload {selectedType}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-4">
                            Drag and drop your file here or click to browse
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500">
                            Supported formats: JPG, PNG, GIF, WEBP, PDF (Max 10MB)
                        </p>
                    </label>
                </div>

                {error && (
                    <motion.div
                        initial={{opacity: 0, y: -10}}
                        animate={{opacity: 1, y: 0}}
                        className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2"
                    >
                        <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor"
                             viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <span className="text-sm text-red-700 dark:text-red-400">{error}</span>
                    </motion.div>
                )}
            </motion.div>

            {/* Uploaded Documents List */}
            {documents.length > 0 && (
                <motion.div
                    initial={{opacity: 0, y: 20}}
                    animate={{opacity: 1, y: 0}}
                    className="mb-6"
                >
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Uploaded Documents ({documents.length})
                    </h3>
                    <div className="space-y-3">
                        <AnimatePresence>
                            {documents.map((doc, index) => (
                                <motion.div
                                    key={doc.id}
                                    initial={{opacity: 0, x: -20}}
                                    animate={{opacity: 1, x: 0}}
                                    exit={{opacity: 0, x: 20}}
                                    transition={{delay: index * 0.1}}
                                    className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800 flex items-center gap-4"
                                >
                                    {/* Document Icon */}
                                    <div
                                        className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor"
                                             viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                                        </svg>
                                    </div>

                                    {/* Document Info */}
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-semibold text-gray-900 dark:text-white truncate">{doc.type}</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 truncate">{doc.fileName}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-500">
                                            {doc.uploadedAt.toLocaleString()}
                                        </p>
                                    </div>

                                    {/* Status */}
                                    <div className="flex items-center gap-3">
                                        {doc.status === 'processing' && (
                                            <div className="flex items-center gap-2">
                                                <Spinner/>
                                                <span
                                                    className="text-sm text-gray-600 dark:text-gray-400">Processing...</span>
                                            </div>
                                        )}
                                        {doc.status === 'verified' && (
                                            <div
                                                className="flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-green-900/30 rounded-full">
                                                <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="none"
                                                     stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                          d="M5 13l4 4L19 7"/>
                                                </svg>
                                                <span
                                                    className="text-sm font-medium text-green-700 dark:text-green-400">Verified</span>
                                            </div>
                                        )}
                                        {doc.status === 'failed' && (
                                            <div
                                                className="flex items-center gap-2 px-3 py-1 bg-red-100 dark:bg-red-900/30 rounded-full">
                                                <svg className="w-4 h-4 text-red-600 dark:text-red-400" fill="none"
                                                     stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                          d="M6 18L18 6M6 6l12 12"/>
                                                </svg>
                                                <span
                                                    className="text-sm font-medium text-red-700 dark:text-red-400">Failed</span>
                                            </div>
                                        )}

                                        {/* Remove Button */}
                                        <button
                                            onClick={() => handleRemoveDocument(doc.id)}
                                            className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                        >
                                            <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none"
                                                 stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                                            </svg>
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </motion.div>
            )}

            {/* Action Buttons */}
            <motion.div
                initial={{opacity: 0, y: 20}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 0.8}}
                className="flex flex-col sm:flex-row gap-3 justify-between"
            >
                <motion.button
                    onClick={onSkip}
                    disabled={isLoading}
                    whileHover={{scale: isLoading ? 1 : 1.02, y: isLoading ? 0 : -2}}
                    whileTap={{scale: isLoading ? 1 : 0.98}}
                    className="px-6 py-3 rounded-xl bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold border-2 border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Skip This Step
                </motion.button>

                <motion.button
                    onClick={handleComplete}
                    disabled={isLoading || documents.some(doc => doc.status === 'processing')}
                    whileHover={{scale: isLoading ? 1 : 1.02, y: isLoading ? 0 : -2}}
                    whileTap={{scale: isLoading ? 1 : 0.98}}
                    className="relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed flex-1"
                >
                    <div
                        className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-xl transition-all duration-300 group-hover:shadow-xl group-hover:shadow-indigo-500/40"/>

                    <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                        initial={{x: "-100%"}}
                        whileHover={{x: "100%"}}
                        transition={{duration: 0.6}}
                    />

                    <span
                        className="relative flex items-center justify-center gap-2 px-6 py-3 text-white font-bold text-base">
                        {documents.length > 0 ? `Continue with ${documents.length} Document${documents.length > 1 ? 's' : ''}` : 'Continue Without Documents'}
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                        </svg>
                    </span>
                </motion.button>
            </motion.div>
        </motion.div>
    );
};

export default AdditionalDocumentsStep;