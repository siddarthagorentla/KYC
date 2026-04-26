// admin/ApplicationDetailModal.tsx

import React, {useState, useEffect} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import {
    X,
    User,
    FileText,
    Camera,
    Shield,
    CheckCircle,
    XCircle,
    Calendar,
    Mail,
    Phone,
    MapPin,
    Building,
    Lightbulb
} from 'lucide-react';
import {AdminApplication, getApplicationById, adjudicateApplication} from '../services/adminService';
import Spinner from '../components/Spinner';
import XAIExplanationComponent from '../components/XAIExplanation';

interface ApplicationDetailModalProps {
    applicationId: string;
    onClose: () => void;
    onUpdate: () => void;
}

const ApplicationDetailModal: React.FC<ApplicationDetailModalProps> = ({
                                                                           applicationId,
                                                                           onClose,
                                                                           onUpdate,
                                                                       }) => {
    const [application, setApplication] = useState<AdminApplication | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'personal' | 'documents' | 'risk' | 'explain'>('personal');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isAdjudicating, setIsAdjudicating] = useState(false);
    const [adjudicationNotes, setAdjudicationNotes] = useState('');
    const [selectedDecision, setSelectedDecision] = useState<'approved' | 'rejected' | null>(null);

    useEffect(() => {
        fetchApplication();
    }, [applicationId]);

    const fetchApplication = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await getApplicationById(applicationId);
            setApplication(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch application');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAdjudicate = async () => {
        if (!selectedDecision) return;
        if (!adjudicationNotes.trim()) {
            alert('Please provide notes for your decision');
            return;
        }

        try {
            setIsAdjudicating(true);
            await adjudicateApplication(applicationId, selectedDecision, adjudicationNotes);
            onUpdate();
            onClose();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to adjudicate application');
        } finally {
            setIsAdjudicating(false);
        }
    };

    const tabs = [
        {id: 'personal', label: 'Personal Info', icon: User},
        {id: 'documents', label: 'Documents', icon: FileText},
        {id: 'risk', label: 'Risk Assessment', icon: Shield},
        {id: 'explain', label: 'AI Explain', icon: Lightbulb},
    ];

    const getRiskColor = (riskLevel: string) => {
        switch (riskLevel?.toLowerCase()) {
            case 'low':
                return 'from-green-500 to-emerald-600';
            case 'medium':
                return 'from-yellow-500 to-orange-600';
            case 'high':
                return 'from-red-500 to-rose-600';
            default:
                return 'from-gray-500 to-gray-600';
        }
    };

    const getStatusDisplay = (status: string): string => {
        const statusMap: Record<string, string> = {
            'approved': 'Approved',
            'pending_review': 'Pending Review',
            'rejected': 'Rejected'
        };
        return statusMap[status] || status;
    };

    const formatDateOfBirth = (dob: string | undefined): string => {
        if (!dob) return 'N/A';

        // If it's already in YYYY-MM-DD format, return as is
        if (/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
            return dob;
        }

        // If it's an ISO timestamp, parse and format
        try {
            const date = new Date(dob);
            // Check if date is valid
            if (isNaN(date.getTime())) {
                return dob; // Return original if can't parse
            }
            // Format as YYYY-MM-DD
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        } catch (e) {
            return dob; // Return original if error
        }
    };

    if (isLoading) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <div className="flex items-center justify-center">
                    <Spinner/>
                </div>
            </div>
        );
    }

    if (error || !application) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                 onClick={onClose}>
                <div className="backdrop-blur-xl bg-white/95 rounded-3xl p-12 text-center">
                    <p className="text-red-600">{error || 'Application not found'}</p>
                    <button onClick={onClose}
                            className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700">
                        Close
                    </button>
                </div>
            </div>
        );
    }

    const isPendingReview = application.status === 'pending_review';

    return (
        <AnimatePresence>
            <motion.div
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                exit={{opacity: 0}}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{scale: 0.9, opacity: 0, y: 20}}
                    animate={{scale: 1, opacity: 1, y: 0}}
                    exit={{scale: 0.9, opacity: 0, y: 20}}
                    transition={{type: "spring", damping: 30, stiffness: 300}}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-5xl max-h-[90vh] backdrop-blur-2xl bg-white/95 rounded-3xl shadow-2xl overflow-hidden"
                >
                    {/* Header */}
                    <div className="sticky top-0 z-10 backdrop-blur-xl bg-white/80 border-b border-gray-200/50 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
                                    Application Details
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">ID: {application.id}</p>
                            </div>
                            <motion.button
                                whileHover={{scale: 1.1, rotate: 90}}
                                whileTap={{scale: 0.9}}
                                onClick={onClose}
                                className="p-2 bg-gradient-to-br from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 rounded-full transition-all duration-200"
                            >
                                <X className="w-6 h-6 text-gray-600"/>
                            </motion.button>
                        </div>

                        {/* Tabs */}
                        <div className="flex gap-2 mt-6">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.id;
                                return (
                                    <motion.button
                                        key={tab.id}
                                        whileHover={{scale: 1.05}}
                                        whileTap={{scale: 0.95}}
                                        onClick={() => setActiveTab(tab.id as any)}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all duration-300 ${
                                            isActive
                                                ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/30'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4"/>
                                        {tab.label}
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 overflow-y-auto max-h-[calc(90vh-250px)]">
                        <AnimatePresence mode="wait">
                            {/* Personal Info Tab */}
                            {activeTab === 'personal' && (
                                <motion.div
                                    key="personal"
                                    initial={{opacity: 0, x: -20}}
                                    animate={{opacity: 1, x: 0}}
                                    exit={{opacity: 0, x: 20}}
                                    className="space-y-6"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <InfoCard icon={User} label="Full Name"
                                                  value={application.idData.fullName || 'N/A'}/>
                                        <InfoCard icon={Calendar} label="Date of Birth"
                                                  value={formatDateOfBirth(application.idData.dateOfBirth) || 'N/A'}/>
                                        <InfoCard icon={Mail} label="Document Number"
                                                  value={application.idData.documentNumber || 'N/A'}/>
                                        <InfoCard icon={Building} label="Nationality"
                                                  value={application.idData.nationality || 'N/A'}/>
                                        <InfoCard icon={MapPin} label="Address"
                                                  value={application.addressData.address || 'N/A'}
                                                  className="md:col-span-2"/>
                                        <InfoCard icon={Calendar} label="Submitted At"
                                                  value={new Date(application.submittedAt).toLocaleString()}/>
                                        <InfoCard icon={CheckCircle} label="Status"
                                                  value={getStatusDisplay(application.status)}/>
                                    </div>
                                </motion.div>
                            )}

                            {/* Documents Tab */}
                            {activeTab === 'documents' && (
                                <motion.div
                                    key="documents"
                                    initial={{opacity: 0, x: -20}}
                                    animate={{opacity: 1, x: 0}}
                                    exit={{opacity: 0, x: 20}}
                                    className="space-y-6"
                                >
                                    {/* Document Extraction Results */}
                                    {application.idData && (
                                        <div
                                            className="backdrop-blur-xl bg-gradient-to-br from-blue-50/80 to-indigo-50/80 border border-blue-200/50 rounded-2xl p-6">
                                            <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                                                <FileText className="w-5 h-5"/>
                                                Extracted Information
                                            </h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                                {Object.entries(application.idData).map(([key, value]) => (
                                                    <div key={key} className="flex justify-between">
                                                        <span className="font-medium text-blue-700">{key}:</span>
                                                        <span className="text-blue-900">
                                                            {key === 'dateOfBirth'
                                                                ? formatDateOfBirth(String(value))
                                                                : typeof value === 'boolean'
                                                                    ? (value ? 'Yes' : 'No')
                                                                    : String(value)}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Document Images */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {application.idImage && (
                                            <DocumentImage
                                                label="ID Document"
                                                src={application.idImage}
                                                onClick={() => setSelectedImage(application.idImage)}
                                            />
                                        )}
                                        {application.selfieImage && (
                                            <DocumentImage
                                                label="Selfie"
                                                src={application.selfieImage}
                                                onClick={() => setSelectedImage(application.selfieImage)}
                                            />
                                        )}
                                        {application.addressImage && (
                                            <DocumentImage
                                                label="Address Proof"
                                                src={application.addressImage}
                                                onClick={() => setSelectedImage(application.addressImage)}
                                            />
                                        )}
                                    </div>
                                </motion.div>
                            )}

                            {/* Risk Assessment Tab */}
                            {activeTab === 'risk' && (
                                <motion.div
                                    key="risk"
                                    initial={{opacity: 0, x: -20}}
                                    animate={{opacity: 1, x: 0}}
                                    exit={{opacity: 0, x: 20}}
                                    className="space-y-6"
                                >
                                    {application.riskProfile ? (
                                        <>
                                            {/* Risk Score Card */}
                                            <div
                                                className={`backdrop-blur-xl bg-gradient-to-br ${getRiskColor(application.riskProfile.riskLevel)} rounded-2xl p-8 text-white shadow-2xl`}>
                                                <div className="flex items-center justify-between mb-6">
                                                    <div>
                                                        <h3 className="text-2xl font-bold mb-2">Risk
                                                            Level: {application.riskProfile.riskLevel}</h3>
                                                        <p className="text-white/80">Overall Assessment</p>
                                                    </div>
                                                    <div className="text-5xl font-bold">
                                                        {application.riskProfile.riskScore ||
                                                            (() => {
                                                                const level = application.riskProfile.riskLevel?.toLowerCase();
                                                                if (level === 'low') return '25';
                                                                if (level === 'medium') return '55';
                                                                if (level === 'high') return '85';
                                                                return '50';
                                                            })()
                                                        }/100
                                                    </div>
                                                </div>
                                                <div className="w-full h-4 bg-white/20 rounded-full overflow-hidden">
                                                    <motion.div
                                                        initial={{width: 0}}
                                                        animate={{
                                                            width: `${application.riskProfile.riskScore ||
                                                            (() => {
                                                                const level = application.riskProfile.riskLevel?.toLowerCase();
                                                                if (level === 'low') return 25;
                                                                if (level === 'medium') return 55;
                                                                if (level === 'high') return 85;
                                                                return 50;
                                                            })()
                                                            }%`
                                                        }}
                                                        transition={{duration: 1.5, ease: "easeOut"}}
                                                        className="h-full bg-white shadow-lg"
                                                    />
                                                </div>
                                            </div>

                                            {/* Face Match Result */}
                                            {application.selfieResult && (
                                                <div
                                                    className="backdrop-blur-xl bg-gradient-to-br from-purple-50/80 to-pink-50/80 border border-purple-200/50 rounded-2xl p-6">
                                                    <h4 className="font-bold text-purple-900 mb-3 flex items-center gap-2">
                                                        <Camera className="w-5 h-5"/>
                                                        Face Match Verification
                                                    </h4>
                                                    <div className="space-y-2">
                                                        {Object.entries(application.selfieResult).map(([key, value]) => (
                                                            <div key={key} className="flex justify-between">
                                                                <span
                                                                    className="font-medium text-purple-700">{key}:</span>
                                                                <span
                                                                    className="text-purple-900">{typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="text-center py-12 text-gray-500">
                                            No risk assessment data available
                                        </div>
                                    )}
                                </motion.div>
                            )}

                            {/* AI Explainability Tab */}
                            {activeTab === 'explain' && (
                                <motion.div
                                    key="explain"
                                    initial={{opacity: 0, x: -20}}
                                    animate={{opacity: 1, x: 0}}
                                    exit={{opacity: 0, x: 20}}
                                    className="space-y-6"
                                >
                                    {application.xaiExplanation ? (
                                        <XAIExplanationComponent
                                            explanation={application.xaiExplanation}
                                            compact={false}
                                        />
                                    ) : (
                                        <div className="text-center py-12">
                                            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
                                                <Lightbulb className="w-8 h-8 text-gray-400" />
                                            </div>
                                            <p className="text-gray-500 dark:text-gray-400 font-medium">No XAI data available</p>
                                            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                                                Explainability data is generated for new applications processed after XAI was enabled.
                                            </p>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Footer Actions */}
                    {isPendingReview && (
                        <div className="sticky bottom-0 backdrop-blur-xl bg-white/80 border-t border-gray-200/50 p-6">
                            <div className="space-y-4">
                                <div className="flex gap-4">
                                    <motion.button
                                        whileHover={{scale: 1.02}}
                                        whileTap={{scale: 0.98}}
                                        onClick={() => setSelectedDecision('approved')}
                                        className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all duration-300 ${
                                            selectedDecision === 'approved'
                                                ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30'
                                                : 'border-2 border-gray-300 text-gray-700 hover:border-green-500'
                                        }`}
                                    >
                                        <CheckCircle className="w-5 h-5"/>
                                        Approve
                                    </motion.button>
                                    <motion.button
                                        whileHover={{scale: 1.02}}
                                        whileTap={{scale: 0.98}}
                                        onClick={() => setSelectedDecision('rejected')}
                                        className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all duration-300 ${
                                            selectedDecision === 'rejected'
                                                ? 'bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-lg shadow-red-500/30'
                                                : 'border-2 border-gray-300 text-gray-700 hover:border-red-500'
                                        }`}
                                    >
                                        <XCircle className="w-5 h-5"/>
                                        Reject
                                    </motion.button>
                                </div>
                                <textarea
                                    value={adjudicationNotes}
                                    onChange={(e) => setAdjudicationNotes(e.target.value)}
                                    placeholder="Add review notes (required)..."
                                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
                                    rows={3}
                                />
                                <motion.button
                                    whileHover={{scale: 1.02}}
                                    whileTap={{scale: 0.98}}
                                    onClick={handleAdjudicate}
                                    disabled={!selectedDecision || !adjudicationNotes.trim() || isAdjudicating}
                                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white font-bold rounded-xl shadow-lg shadow-purple-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isAdjudicating ? <Spinner className="w-5 h-5"/> : 'Submit Decision'}
                                </motion.button>
                            </div>
                        </div>
                    )}
                </motion.div>
            </motion.div>

            {/* Image Lightbox */}
            {selectedImage && (
                <motion.div
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    exit={{opacity: 0}}
                    className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
                    onClick={() => setSelectedImage(null)}
                >
                    <motion.img
                        initial={{scale: 0.8}}
                        animate={{scale: 1}}
                        exit={{scale: 0.8}}
                        src={selectedImage}
                        alt="Document"
                        className="max-w-full max-h-full rounded-2xl shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    />
                </motion.div>
            )}
        </AnimatePresence>
    );
};

// Helper Components
const InfoCard: React.FC<{ icon: any; label: string; value: string; className?: string }> = ({
                                                                                                 icon: Icon,
                                                                                                 label,
                                                                                                 value,
                                                                                                 className = ''
                                                                                             }) => (
    <motion.div
        whileHover={{scale: 1.02}}
        className={`backdrop-blur-xl bg-gradient-to-br from-white/80 to-gray-50/80 border border-gray-200/50 rounded-2xl p-4 ${className}`}
    >
        <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg">
                <Icon className="w-4 h-4 text-purple-600"/>
            </div>
            <span className="text-sm font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
        </div>
        <p className="text-base font-medium text-gray-800 ml-11">{value}</p>
    </motion.div>
);

const DocumentImage: React.FC<{ label: string; src: string; onClick: () => void }> = ({label, src, onClick}) => (
    <motion.div
        whileHover={{scale: 1.05}}
        className="backdrop-blur-xl bg-gradient-to-br from-white/80 to-gray-50/80 border border-gray-200/50 rounded-2xl p-4 cursor-pointer"
        onClick={onClick}
    >
        <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Camera className="w-4 h-4 text-purple-600"/>
            {label}
        </h4>
        <img src={src} alt={label} className="w-full h-48 object-cover rounded-xl shadow-md"/>
    </motion.div>
);

export default ApplicationDetailModal;