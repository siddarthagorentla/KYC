//App

import React, { useState, useCallback, useEffect } from 'react';
import Stepper from './components/Stepper';
import FileUpload from './components/FileUpload';
import SelfieVerificationFlow from './components/SelfieVerificationFlow';
import ReviewStep from './components/ReviewStep';
import ResultStep from './components/ResultStep';
import ContactInfoStep from './components/ContactInfoStep';
import OTPVerificationStep from './components/OTPVerificationStep';
import AdditionalDocumentsStep from './components/AdditionalDocumentsStep';
import ProgressIndicator from './components/ProgressIndicator';
import SmartNudge from './components/SmartNudge';
import InstantApprovalCelebration from './components/InstantApprovalCelebration';
import PendingReviewCelebration from './components/PendingReviewCelebration';
import {KYCStep, DocumentData, KYCResult, RiskLevel, SelfieVerificationResult, AdditionalDocument} from './types';
import {extractAndVerifyDocument, verifySelfie, assessRisk} from './services/geminiService';
import {getProgressNudge, getSuccessNudge, getInfoNudge} from './utils/nudgeManager';
import ExclamationTriangleIcon from './components/icons/ExclamationTriangleIcon';
import { motion, AnimatePresence } from 'framer-motion';
import Chatbot from './components/Chatbot';
import ChatBubbleOvalLeftIcon from './components/icons/ChatBubbleOvalLeftIcon';
import ThemeToggle from './components/ThemeToggle';
import axios from 'axios';

// Icons for stepper
import { IdCardIcon, CameraIcon, MapPinIcon, MagnifyingGlassIcon, SparklesIcon } from './components/icons/StepIcons';


const App: React.FC = () => {
  const steps = [
      {name: 'Contact Info',
          icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
          </svg>
      },
      {
          name: 'OTP Verify',
          icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
          </svg>
      },
    { name: 'Upload ID', icon: <IdCardIcon /> },
    { name: 'Selfie Check', icon: <CameraIcon /> },
    { name: 'Address Proof', icon: <MapPinIcon /> },
      {
          name: 'Additional Docs', icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
          </svg>
      },
    { name: 'Review', icon: <MagnifyingGlassIcon /> },
    { name: 'Result', icon: <SparklesIcon /> },
  ];
    const [currentStep, setCurrentStep] = useState<KYCStep>(KYCStep.CONTACT_INFO);
    const [activeNudge, setActiveNudge] = useState<any>(null);
    const [showInstantApproval, setShowInstantApproval] = useState(false);
    const [showPendingReview, setShowPendingReview] = useState(false);

    // Contact information state
    const [email, setEmail] = useState<string>('');
    const [phone, setPhone] = useState<string>('');

    const [idDocumentFile, setIdDocumentFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [addressDocumentFile, setAddressDocumentFile] = useState<File | null>(null);
    const [additionalDocuments, setAdditionalDocuments] = useState<AdditionalDocument[]>([]);

    const [idImageBase64, setIdImageBase64] = useState<string>('');
    const [selfieImageBase64, setSelfieImageBase64] = useState<string>('');
    const [addressImageBase64, setAddressImageBase64] = useState<string>('');

    const [extractedIdData, setExtractedIdData] = useState<DocumentData | null>(null);
  const [selfieVerificationResult, setSelfieVerificationResult] = useState<SelfieVerificationResult | null>(null);
  const [extractedAddressData, setExtractedAddressData] = useState<DocumentData | null>(null);

  const [kycResult, setKycResult] = useState<KYCResult | null>(null);
  const [auditLog, setAuditLog] = useState<string[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
    const [showChatbot, setShowChatbot] = useState(false);
    const [errorRetryHandler, setErrorRetryHandler] = useState<(() => void) | null>(null);

  const addToLog = useCallback((message: string) => {
      // Format timestamp in IST (UTC+5:30)
      const now = new Date();
      const istDate = new Date(now.toLocaleString('en-US', {timeZone: 'Asia/Kolkata'}));

      const year = istDate.getFullYear();
      const month = String(istDate.getMonth() + 1).padStart(2, '0');
      const day = String(istDate.getDate()).padStart(2, '0');
      const hours = String(istDate.getHours()).padStart(2, '0');
      const minutes = String(istDate.getMinutes()).padStart(2, '0');
      const seconds = String(istDate.getSeconds()).padStart(2, '0');

      const timestamp = `${year}-${month}-${day} ${hours}:${minutes}:${seconds} IST`;
    setAuditLog(prev => [...prev, `[${timestamp}] ${message}`]);
  }, []);

  useEffect(() => {
      addToLog('Verification process started.');
  }, [addToLog]);

    // Show progress nudge when step changes
    useEffect(() => {
        const nudge = getProgressNudge(currentStep);
        if (nudge) {
            setActiveNudge(nudge);
        }
    }, [currentStep]);

    const resetState = () => {
      setCurrentStep(KYCStep.CONTACT_INFO);
      setEmail('');
      setPhone('');
    setIdDocumentFile(null);
    setSelfieFile(null);
    setAddressDocumentFile(null);
    setExtractedIdData(null);
    setSelfieVerificationResult(null);
    setExtractedAddressData(null);
    setKycResult(null);
    setAuditLog([]);
    setIsLoading(false);
    setError(null);
      setIdImageBase64('');
      setSelfieImageBase64('');
      setAddressImageBase64('');
    addToLog('New verification process started.');
  };

    const handleContactInfoSubmit = useCallback(async (submittedEmail: string, submittedPhone: string) => {
        setEmail(submittedEmail);
        setPhone(submittedPhone);
        addToLog(`Contact information provided: ${submittedEmail}${submittedPhone ? ', ' + submittedPhone : ''}`);

      // Send OTP to phone number
      try {
          setIsLoading(true);
          const response = await axios.post('http://localhost:8000/api/otp/send', {
              phone: submittedPhone
          });

          if (response.data.success) {
              // Check if OTP was skipped due to quota
              if (response.data.skipOTP && response.data.quotaExceeded) {
                  addToLog(`SMS service unavailable - OTP verification skipped`);
                  setActiveNudge({
                      title: 'Info',
                      message: 'SMS service temporarily unavailable. You can proceed without OTP verification.',
                      type: 'info' as const,
                      icon: '📝'
                  });
                  // Skip OTP step and proceed directly to ID upload
                  setCurrentStep(KYCStep.ID_UPLOAD);
              } else {
                  // Normal flow - OTP was sent
                  addToLog(`OTP sent to ${submittedPhone}`);
                  setActiveNudge(getInfoNudge('processing'));
                  setCurrentStep(KYCStep.OTP_VERIFICATION);
              }
          }
      } catch (error: any) {
          const errorMsg = error.response?.data?.error || 'Failed to send OTP. Please try again.';
          setError(errorMsg);
          addToLog(`Failed to send OTP: ${errorMsg}`);
      } finally {
          setIsLoading(false);
      }
    }, [addToLog]);

    const handleOTPVerified = useCallback(() => {
        addToLog(`Phone number ${phone} verified successfully`);
        setActiveNudge(getSuccessNudge('phone_verified', 'Phone number verified! You can now proceed with document upload.'));
        setCurrentStep(KYCStep.ID_UPLOAD);
    }, [phone, addToLog]);

    const handleOTPBack = useCallback(() => {
        setCurrentStep(KYCStep.CONTACT_INFO);
    }, []);

    const handleIdUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
      setErrorRetryHandler(null);
    setIdDocumentFile(file);
    addToLog(`ID document uploaded: ${file.name}`);

      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
          const base64String = reader.result as string;
          setIdImageBase64(base64String);

          try {
              addToLog('AI analysis of ID document started.');
              setActiveNudge(getInfoNudge('processing'));
              const data = await extractAndVerifyDocument(file, 'ID');
              if (!data.isValid) {
                  const errorMsg = `ID document invalid: ${data.validationNotes}. Please upload a different one.`;
                  setError(errorMsg);
                  addToLog(`ID analysis failed: ${data.validationNotes}`);
                  setIdDocumentFile(null);
                  setIdImageBase64('');
                  setIsLoading(false);
                  return;
              }
              addToLog('ID analysis successful.');
              setExtractedIdData(data);
              setActiveNudge(getSuccessNudge('document_verified', 'Your ID document has been verified successfully.'));
              setCurrentStep(KYCStep.SELFIE_UPLOAD);
          } catch (e: any) {
              const errorMsg = e instanceof Error ? e.message : 'An unknown error occurred.';
              setError(errorMsg);
              addToLog(`ID analysis error: ${errorMsg}`);

              // If error is retryable (API overload), allow user to retry
              if (e.retryable) {
                  setErrorRetryHandler(() => () => handleIdUpload(file));
              } else {
                  setIdDocumentFile(null);
                  setIdImageBase64('');
              }
      } finally {
        setIsLoading(false);
      }
    };
      reader.readAsDataURL(file);
  }, [addToLog]);

    const handleSelfieUpload = useCallback(async (file: File, verificationResult?: any) => {
    if (!idDocumentFile) {
        const errorMsg = "ID Document not found. Please start over.";
        setError(errorMsg);
        addToLog(`Selfie verification error: ${errorMsg}`);
        resetState();
        return;
    }

      // If verificationResult is provided, we already have the verification (from SelfieVerificationFlow)
      if (verificationResult) {
          setSelfieFile(file);
          addToLog(`Selfie captured and verified. Match: ${verificationResult.isMatch}, Confidence: ${verificationResult.confidence}.`);

          // Convert to base64
          const reader = new FileReader();
          reader.onloadend = async () => {
              const base64String = reader.result as string;
              setSelfieImageBase64(base64String);
              setSelfieVerificationResult(verificationResult);
              setActiveNudge(getSuccessNudge('selfie_verified'));
              setCurrentStep(KYCStep.ADDRESS_UPLOAD);
          };
          reader.readAsDataURL(file);
          return;
      }

      // Legacy path - if called without verificationResult (shouldn't happen now)
    setIsLoading(true);
    setError(null);
      setErrorRetryHandler(null);
    setSelfieFile(file);
    addToLog(`Selfie captured.`);

      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
          const base64String = reader.result as string;
          setSelfieImageBase64(base64String);

        try {
            addToLog('AI selfie verification started.');
            const result = await verifySelfie(idDocumentFile, file);
            addToLog(`Selfie verification complete. Match: ${result.isMatch}, Confidence: ${result.confidence}.`);
            setSelfieVerificationResult(result);
            setActiveNudge(getSuccessNudge('selfie_verified'));
            setCurrentStep(KYCStep.ADDRESS_UPLOAD);
        } catch (e: any) {
            const errorMsg = e instanceof Error ? e.message : 'An unknown error occurred.';
            setError(errorMsg);
            addToLog(`Selfie verification error: ${errorMsg}`);

            // If error is retryable (API overload), allow user to retry
            if (e.retryable) {
                setErrorRetryHandler(() => () => handleSelfieUpload(file));
            } else {
                setSelfieFile(null);
                setSelfieImageBase64('');
            }
        } finally {
            setIsLoading(false);
        }
    };
      reader.readAsDataURL(file);
  }, [idDocumentFile, addToLog]);

  const handleAddressUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
      setErrorRetryHandler(null);
    setAddressDocumentFile(file);
    addToLog(`Address proof uploaded: ${file.name}`);

      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
          const base64String = reader.result as string;
          setAddressImageBase64(base64String);

        try {
            addToLog('AI analysis of address proof started.');
            setActiveNudge(getInfoNudge('processing'));
            const data = await extractAndVerifyDocument(file, 'Address Proof');
            if (!data.isValid) {
                const errorMsg = `Address proof invalid: ${data.validationNotes}. Please upload a different one.`;
                setError(errorMsg);
                addToLog(`Address analysis failed: ${data.validationNotes}`);
                setAddressDocumentFile(null);
                setAddressImageBase64('');
                setIsLoading(false);
                return;
            }
            addToLog('Address analysis successful.');
            setExtractedAddressData(data);
            setActiveNudge(getSuccessNudge('address_verified'));
            setCurrentStep(KYCStep.ADDITIONAL_DOCS);
        } catch (e: any) {
            const errorMsg = e instanceof Error ? e.message : 'An unknown error occurred.';
        setError(errorMsg);
          addToLog(`Address analysis error: ${errorMsg}`);

          // If error is retryable (API overload), allow user to retry
          if (e.retryable) {
              setErrorRetryHandler(() => () => handleAddressUpload(file));
          } else {
              setAddressDocumentFile(null);
          setAddressImageBase64('');
        }
      } finally {
        setIsLoading(false);
      }
    };
      reader.readAsDataURL(file);
  }, [addToLog]);

    const handleAdditionalDocsComplete = useCallback((docs: AdditionalDocument[]) => {
        setAdditionalDocuments(docs);
        addToLog(`${docs.length} additional document(s) uploaded`)
        setCurrentStep(KYCStep.REVIEW);
    }, [addToLog]);

    const handleAdditionalDocsSkip = useCallback(() => {
        addToLog('Additional documents step skipped')
        setCurrentStep(KYCStep.REVIEW);
    }, [addToLog]);

    const handleConfirmAndAssess = useCallback(async () => {
        if (!extractedIdData || !extractedAddressData || !selfieVerificationResult) {
            const errorMsg = "Missing extracted data. Please start over.";
            setError(errorMsg);
            addToLog(`Final assessment error: ${errorMsg}`);
            return;
    }
    setIsLoading(true);
    setError(null);
    addToLog('Final risk assessment started.');
      addToLog(`Notifications will be sent to: ${email}${phone ? ', ' + phone : ''}`);
    try {
        const profile = await assessRisk(
            extractedIdData,
            extractedAddressData,
            selfieVerificationResult,
            idImageBase64,
            addressImageBase64,
            selfieImageBase64,
            auditLog,
            email,
            phone
        );
        let status: 'approved' | 'pending_review' | 'rejected';
        const riskLevelStr = String(profile.riskLevel).toLowerCase();
        if (riskLevelStr === 'low') {
            status = 'approved';
        } else if (riskLevelStr === 'medium') {
            status = 'pending_review';
        } else {
            status = 'rejected';
        }
        addToLog(`Risk assessment complete. Level: ${profile.riskLevel}. Final Status: ${status}.`);
        console.log('🔍 DEBUG: Risk Assessment Complete', {
            riskLevel: profile.riskLevel,
            riskLevelStr,
            riskLevelType: typeof riskLevelStr,
            status,
            willShowCelebration: (riskLevelStr === 'low' && status === 'approved')
        });

        if (profile.applicationId) {
            addToLog(`Application saved with ID: ${profile.applicationId}`);
            addToLog(`📧 Email notification sent to: ${email}`);
            if (phone) {
                addToLog(`📱 SMS notification sent to: ${phone}`);
        }
      }

        // Show instant approval celebration for low-risk applications
        if (riskLevelStr === 'low' && status === 'approved') {
            setShowInstantApproval(true);
            addToLog('⚡ Instant Approval! Low risk application automatically approved.');
            console.log('🎉 INSTANT APPROVAL TRIGGERED!', {riskLevelStr, status});

          // Delay setting the result to let celebration show first
          setTimeout(() => {
              setKycResult({status, profile});
              setCurrentStep(KYCStep.RESULT);
          }, 100);
      } else if (riskLevelStr === 'medium' && status === 'pending_review') {
          setShowPendingReview(true);
          addToLog('⏳ Pending Review! Medium risk application requires manual review.');
          console.log('🕒 PENDING REVIEW TRIGGERED!', {riskLevelStr, status});

          // Delay setting the result to let celebration show first
          setTimeout(() => {
              setKycResult({status, profile});
              setCurrentStep(KYCStep.RESULT);
          }, 100);
      } else {
          setKycResult({status, profile});
          setCurrentStep(KYCStep.RESULT);
      }
    } catch (e) {
        const errorMsg = e instanceof Error ? e.message : 'An unknown error occurred.';
        setError(errorMsg);
        addToLog(`Risk assessment error: ${errorMsg}`);
    } finally {
        setIsLoading(false);
    }
  }, [extractedIdData, extractedAddressData, selfieVerificationResult, idImageBase64, addressImageBase64, selfieImageBase64, auditLog, email, phone, addToLog]);

    const handleDataUpdate = useCallback((updatedIdData: DocumentData, updatedAddressData: DocumentData) => {
        setExtractedIdData(updatedIdData);
        setExtractedAddressData(updatedAddressData);
        addToLog('User edited extracted data.');
    }, [addToLog]);

    const goHome = () => {
        window.location.href = '/';
  };

    const handleNext = () => {
        if (currentStep < KYCStep.RESULT) {
            setCurrentStep((prev) => (prev + 1) as KYCStep);
        }
    };

    const handlePrevious = () => {
        if (currentStep > KYCStep.CONTACT_INFO) {
            setCurrentStep((prev) => (prev - 1) as KYCStep);
            setError(null);
        }
    };

    const canProceedToNext = () => {
        switch (currentStep) {
            case KYCStep.CONTACT_INFO:
                return email !== '';
            case KYCStep.OTP_VERIFICATION:
                return true;
            case KYCStep.ID_UPLOAD:
                return extractedIdData !== null && idDocumentFile !== null;
            case KYCStep.SELFIE_UPLOAD:
                return selfieVerificationResult !== null && selfieFile !== null;
            case KYCStep.ADDRESS_UPLOAD:
                return extractedAddressData !== null && addressDocumentFile !== null;
            case KYCStep.ADDITIONAL_DOCS:
                return additionalDocuments.length > 0;
            case KYCStep.REVIEW:
                return false; // Review step uses Confirm button
            default:
                return false;
        }
    };

    return (
        <div
            className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950 transition-all duration-500">
            {/* Enhanced Header with Glassmorphism */}
            <motion.header
                initial={{y: -100}}
                animate={{y: 0}}
                className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 border-b border-gray-200/50 dark:border-gray-700/50 shadow-lg shadow-indigo-100/50 dark:shadow-purple-900/20"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex justify-between items-center">
                        {/* Logo with animation */}
                        <motion.div
                            className="flex items-center space-x-3 cursor-pointer"
                            onClick={goHome}
                            whileHover={{scale: 1.05}}
                            whileTap={{scale: 0.95}}
                            initial={{scale: 0}}
                            animate={{scale: 1}}
                            transition={{delay: 0.3}}
            >
                <div className="relative">
                    <div
                        className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl blur-md opacity-50 animate-pulse"></div>
                    <div
                        className="relative w-12 h-12 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                        <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor"
                             viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                        </svg>
                </div>
              </div>
                <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                        SecureBank
                    </h1>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">KYC Verification
                        Portal</p>
                </div>
            </motion.div>

              {/* Right side actions */}
              <div className="flex items-center space-x-4">
                  {/* AI Assistant Badge */}
                  <motion.div
                      className="hidden md:flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 dark:from-indigo-500/20 dark:to-purple-500/20 rounded-full border border-indigo-200 dark:border-indigo-800"
                      initial={{opacity: 0, x: 20}}
                      animate={{opacity: 1, x: 0}}
                      transition={{delay: 0.3}}
                  >
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">AI Powered</span>
                  </motion.div>

                <ThemeToggle/>

                {/* Back to Home Button */}
                <motion.button
                    onClick={goHome}
                    whileHover={{scale: 1.05}}
                    whileTap={{scale: 0.95}}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 hover:from-gray-200 hover:to-gray-300 dark:hover:from-gray-700 dark:hover:to-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold shadow-md transition-all duration-300"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor"
                         viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                    </svg>
                    <span className="hidden sm:inline">Back to Home</span>
                </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
            {/* Page Title with animation */}
            <motion.div
                className="text-center mb-12"
                initial={{opacity: 0, y: -20}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 0.2}}
            >
                <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span
                className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Identity Verification
            </span>
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                    Complete your verification in just a few simple steps. Powered by advanced AI technology.
                </p>
            </motion.div>

          {/* Enhanced Stepper */}
          <motion.div
              initial={{opacity: 0, scale: 0.95}}
              animate={{opacity: 1, scale: 1}}
              transition={{delay: 0.3}}
              className="mb-12"
          >
              <Stepper currentStep={currentStep} steps={steps}/>
              <div className="mt-6">
                  <ProgressIndicator currentStep={currentStep} totalSteps={steps.length}/>
              </div>
          </motion.div>

          {/* Smart Nudges for progress encouragement */}
          {activeNudge && (
              <motion.div
                  initial={{opacity: 0, y: -20}}
                  animate={{opacity: 1, y: 0}}
                  className="mb-6"
              >
                  <SmartNudge {...activeNudge} onClose={() => setActiveNudge(null)}/>
              </motion.div>
          )}

          {/* Card Container with Glassmorphism */}
          <AnimatePresence mode="wait">
              <motion.div
                  key={currentStep}
                  initial={{opacity: 0, y: 20}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: -20}}
                  transition={{duration: 0.3}}
                  className="relative"
              >
                  {/* Decorative background elements */}
                  <div className="absolute inset-0 -z-10">
                      <div
                          className="absolute top-0 left-1/4 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                      <div
                          className="absolute top-0 right-1/4 w-72 h-72 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
                      <div
                          className="absolute bottom-0 left-1/3 w-72 h-72 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
                  </div>

              {/* Main Card */}
              <div
                  className="backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 rounded-3xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
                  {/* Card Header */}
                  <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-6">
                      <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                    <div
                        className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                        <span className="text-2xl font-bold text-white">{currentStep + 1}</span>
                    </div>
                      <div>
                          <h3 className="text-xl font-bold text-white">
                              {currentStep === 0 && 'Contact Information'}
                              {currentStep === 1 && 'OTP Verification'}
                              {currentStep === 2 && 'Upload ID Document'}
                              {currentStep === 3 && 'Selfie Verification'}
                              {currentStep === 4 && 'Address Proof'}
                              {currentStep === 5 && 'Additional Documents'}
                              {currentStep === 6 && 'Review & Confirm'}
                              {currentStep === 7 && 'Verification Result'}
                          </h3>
                          <p className="text-sm text-white/80">
                              {currentStep === 0 && 'Get notified about your application status'}
                              {currentStep === 1 && 'Verify your phone number'}
                              {currentStep === 2 && 'Passport, Driver\'s License, or National ID (Image or PDF)'}
                              {currentStep === 3 && 'Live photo for identity verification'}
                              {currentStep === 4 && 'Utility bill or bank statement (Image or PDF)'}
                              {currentStep === 5 && 'Additional documents to support your application'}
                              {currentStep === 6 && 'Verify your information before submitting'}
                              {currentStep === 7 && 'Your verification is complete'}
                          </p>
                    </div>
                  </div>
                    <div className="hidden md:block">
                        <div className="text-right">
                            <p className="text-xs text-white/60 uppercase tracking-wide">Progress</p>
                            <p className="text-2xl font-bold text-white">{Math.round((currentStep / 7) * 100)}%</p>
                        </div>
                    </div>
                </div>
              </div>

                {/* Card Body */}
                <div className="p-8 lg:p-12">
                    {currentStep === 0 &&
                        <ContactInfoStep onSubmit={handleContactInfoSubmit} isLoading={isLoading}/>}
                    {currentStep === 1 &&
                        <OTPVerificationStep
                            phone={phone}
                            onVerified={handleOTPVerified}
                            onBack={handleOTPBack}
                            isLoading={isLoading}
                        />}
                    {currentStep === 2 && <FileUpload title="Upload Identity Document"
                                                      description="Please provide a clear image or PDF of your Passport, Driver's License, or National ID."
                                                      onFileSelect={handleIdUpload} isLoading={isLoading}/>}
                    {currentStep === 3 &&
                        <SelfieVerificationFlow
                            idDocumentFile={idDocumentFile!}
                            onVerificationSuccess={(file, verificationResult) => handleSelfieUpload(file, verificationResult)}
                            onBack={() => setCurrentStep(KYCStep.ID_UPLOAD)}
                        />}
                    {currentStep === 4 &&
                        <FileUpload title="Upload Address Proof"
                                    description="Please provide a clear image or PDF of a recent utility bill or bank statement."
                                    onFileSelect={handleAddressUpload} isLoading={isLoading}/>}
                    {currentStep === 5 &&
                        <AdditionalDocumentsStep onComplete={handleAdditionalDocsComplete}
                                                 onSkip={handleAdditionalDocsSkip}
                                                 isLoading={isLoading}/>}
                    {currentStep === 6 &&
                        <ReviewStep idData={extractedIdData} addressData={extractedAddressData}
                                    selfieResult={selfieVerificationResult}
                                    onConfirm={handleConfirmAndAssess}
                                    onRestart={resetState} isLoading={isLoading} onPrevious={handlePrevious}
                                    onDataUpdate={handleDataUpdate} additionalDocs={additionalDocuments}/>}
                    {currentStep === 7 &&
                        <ResultStep
                            result={kycResult}
                            auditLog={auditLog}
                            onRestart={resetState}
                            applicationId={kycResult?.profile?.applicationId}
                        />}

                    {/* Error Display */}
                    {error && (
                        <motion.div
                            initial={{opacity: 0, y: -10}}
                            animate={{opacity: 1, y: 0}}
                            className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3"
                        >
                            <ExclamationTriangleIcon
                                className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5"/>
                            <div className="flex-1">
                                <h4 className="text-sm font-semibold text-red-800 dark:text-red-300 mb-1">Error</h4>
                                <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                                {errorRetryHandler && (
                                    <button
                                        onClick={() => {
                                            setError(null);
                                            errorRetryHandler();
                                            setErrorRetryHandler(null);
                                        }}
                                        className="mt-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-lg font-semibold shadow hover:from-indigo-600 hover:to-purple-600 transition-colors"
                        >
                            Retry
                        </button>
                      )}
                    </div>
                      <button
                          onClick={() => setError(null)}
                          className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 transition-colors"
                      >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor"
                               viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"/>
                          </svg>
                      </button>
                  </motion.div>
                )}
                  {/* Navigation Buttons - Removed since flow auto-advances after successful uploads */}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

          {/* Help & Security Section */}
          <motion.div
              className="mt-12 grid md:grid-cols-3 gap-6"
              initial={{opacity: 0, y: 20}}
              animate={{opacity: 1, y: 0}}
              transition={{delay: 0.5}}
          >
              <div
                  className="backdrop-blur-xl bg-white/60 dark:bg-gray-900/60 rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50"
              >
                  <div
                      className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mb-4"
                  >
                      <svg
                          className="w-6 h-6 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                      >
                          <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                          />
                      </svg>
                  </div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">Bank-Grade Security</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                      Your data is encrypted end-to-end and stored securely
                  </p>
              </div>

            <div
                className="backdrop-blur-xl bg-white/60 dark:bg-gray-900/60 rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50"
            >
                <div
                    className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mb-4"
                >
                    <svg
                        className="w-6 h-6 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                    </svg>
                </div>
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Instant Verification</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    AI-powered processing of images and PDFs in under 5 minutes
                </p>
            </div>

            <div
                className="backdrop-blur-xl bg-white/60 dark:bg-gray-900/60 rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50"
            >
                <div
                    className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mb-4"
            >
                <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                </svg>
            </div>
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">24/7 Support</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                  AI assistant available anytime to help
              </p>
          </div>
        </motion.div>
      </main>

        {/* Instant Approval Celebration */}
        {showInstantApproval && (
            <InstantApprovalCelebration onComplete={() => setShowInstantApproval(false)}/>
        )}

        {/* Pending Review Celebration */}
        {showPendingReview && (
            <PendingReviewCelebration onComplete={() => setShowPendingReview(false)}/>
        )}

        {/* Enhanced Chatbot Button */}
        <motion.button
            onClick={() => setShowChatbot(!showChatbot)}
            className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-full shadow-2xl flex items-center justify-center z-50 group"
            whileHover={{scale: 1.1}}
            whileTap={{scale: 0.9}}
            initial={{scale: 0}}
            animate={{scale: 1}}
            transition={{delay: 0.5, type: "spring"}}
        >
            <div
                className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-full blur-xl opacity-50 group-hover:opacity-75 transition-opacity"
            ></div>
            <svg
                className="w-7 h-7 text-white relative z-10"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                />
            </svg>
            {!showChatbot && (
                <motion.div
                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full border-2 border-white dark:border-gray-900"
                    animate={{scale: [1, 1.2, 1]}}
                    transition={{repeat: Infinity, duration: 2}}
                />
            )}
        </motion.button>

        {/* Enhanced Chatbot */}
        <AnimatePresence>
            {showChatbot && (
                <motion.div
                    initial={{opacity: 0, scale: 0.8, y: 50}}
                    animate={{opacity: 1, scale: 1, y: 0}}
                    exit={{opacity: 0, scale: 0.8, y: 50}}
                    transition={{type: "spring", damping: 25}}
                    className="fixed bottom-28 right-8 z-40"
                >
                    <Chatbot onClose={() => setShowChatbot(false)} currentStep={currentStep}/>
                </motion.div>
            )}
        </AnimatePresence>

        {/* Custom CSS for animations */}
        <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -20px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(20px, 20px) scale(1.05); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default App;
