//App

import React, { useState, useCallback, useEffect } from 'react';
import Stepper from './components/Stepper';
import FileUpload from './components/FileUpload';
import SelfieCaptureStep from './components/SelfieCaptureStep';
import ReviewStep from './components/ReviewStep';
import ResultStep from './components/ResultStep';
import { KYCStep, DocumentData, KYCResult, RiskLevel, SelfieVerificationResult } from './types';
import { extractAndVerifyDocument, verifySelfie, assessRisk } from './services/geminiService';
import ExclamationTriangleIcon from './components/icons/ExclamationTriangleIcon';
import { motion, AnimatePresence } from 'framer-motion';
import Chatbot from './components/Chatbot';
import ChatBubbleOvalLeftIcon from './components/icons/ChatBubbleOvalLeftIcon';
import ThemeToggle from './components/ThemeToggle';

// Icons for stepper
import { IdCardIcon, CameraIcon, MapPinIcon, MagnifyingGlassIcon, SparklesIcon } from './components/icons/StepIcons';


const App: React.FC = () => {
  const steps = [
    { name: 'Upload ID', icon: <IdCardIcon /> },
    { name: 'Selfie Check', icon: <CameraIcon /> },
    { name: 'Address Proof', icon: <MapPinIcon /> },
    { name: 'Review', icon: <MagnifyingGlassIcon /> },
    { name: 'Result', icon: <SparklesIcon /> },
  ];
  const [currentStep, setCurrentStep] = useState<KYCStep>(KYCStep.ID_UPLOAD);
  
  const [idDocumentFile, setIdDocumentFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [addressDocumentFile, setAddressDocumentFile] = useState<File | null>(null);

  const [extractedIdData, setExtractedIdData] = useState<DocumentData | null>(null);
  const [selfieVerificationResult, setSelfieVerificationResult] = useState<SelfieVerificationResult | null>(null);
  const [extractedAddressData, setExtractedAddressData] = useState<DocumentData | null>(null);
  
  const [kycResult, setKycResult] = useState<KYCResult | null>(null);
  const [auditLog, setAuditLog] = useState<string[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);


  const addToLog = useCallback((message: string) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    setAuditLog(prev => [...prev, `[${timestamp}] ${message}`]);
  }, []);

  useEffect(() => {
      addToLog('Verification process started.');
  }, [addToLog]);

  const resetState = () => {
    setCurrentStep(KYCStep.ID_UPLOAD);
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
    addToLog('New verification process started.');
  };
  
  const handleIdUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setIdDocumentFile(file);
    addToLog(`ID document uploaded: ${file.name}`);
    try {
      addToLog('AI analysis of ID document started.');
      const data = await extractAndVerifyDocument(file, 'ID');
      if (!data.isValid) {
        const errorMsg = `ID document invalid: ${data.validationNotes}. Please upload a different one.`;
        setError(errorMsg);
        addToLog(`ID analysis failed: ${data.validationNotes}`);
        setIdDocumentFile(null);
        setIsLoading(false);
        return;
      }
      addToLog('ID analysis successful.');
      setExtractedIdData(data);
      setCurrentStep(KYCStep.SELFIE_UPLOAD);
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(errorMsg);
      addToLog(`ID analysis error: ${errorMsg}`);
      setIdDocumentFile(null);
    } finally {
      setIsLoading(false);
    }
  }, [addToLog]);

  const handleSelfieUpload = useCallback(async (file: File) => {
    if (!idDocumentFile) {
        const errorMsg = "ID Document not found. Please start over.";
        setError(errorMsg);
        addToLog(`Selfie verification error: ${errorMsg}`);
        resetState();
        return;
    }
    setIsLoading(true);
    setError(null);
    setSelfieFile(file);
    addToLog(`Selfie captured.`);
    try {
      addToLog('AI selfie verification started.');
      const result = await verifySelfie(idDocumentFile, file);
      addToLog(`Selfie verification complete. Match: ${result.isMatch}, Confidence: ${result.confidence}.`);
      setSelfieVerificationResult(result);
      setCurrentStep(KYCStep.ADDRESS_UPLOAD);
    } catch(e) {
        const errorMsg = e instanceof Error ? e.message : 'An unknown error occurred.';
        setError(errorMsg);
        addToLog(`Selfie verification error: ${errorMsg}`);
        setSelfieFile(null);
    } finally {
        setIsLoading(false);
    }
  }, [idDocumentFile, addToLog]);

  const handleAddressUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setAddressDocumentFile(file);
    addToLog(`Address proof uploaded: ${file.name}`);
    try {
      addToLog('AI analysis of address proof started.');
      const data = await extractAndVerifyDocument(file, 'Address Proof');
      if (!data.isValid) {
        const errorMsg = `Address proof invalid: ${data.validationNotes}. Please upload a different one.`;
        setError(errorMsg);
        addToLog(`Address analysis failed: ${data.validationNotes}`);
        setAddressDocumentFile(null);
        setIsLoading(false);
        return;
      }
      addToLog('Address analysis successful.');
      setExtractedAddressData(data);
      setCurrentStep(KYCStep.REVIEW);
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(errorMsg);
      addToLog(`Address analysis error: ${errorMsg}`);
      setAddressDocumentFile(null);
    } finally {
      setIsLoading(false);
    }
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
    try {
        const profile = await assessRisk(extractedIdData, extractedAddressData, selfieVerificationResult);
        let status: KYCResult['status'];
        if (profile.riskLevel === RiskLevel.LOW) {
            status = 'Approved';
        } else if (profile.riskLevel === RiskLevel.MEDIUM) {
            status = 'Pending Review';
        } else {
            status = 'Rejected';
        }
        addToLog(`Risk assessment complete. Level: ${profile.riskLevel}. Final Status: ${status}.`);
        setKycResult({ status, profile });
        setCurrentStep(KYCStep.RESULT);
    } catch (e) {
        const errorMsg = e instanceof Error ? e.message : 'An unknown error occurred.';
        setError(errorMsg);
        addToLog(`Risk assessment error: ${errorMsg}`);
    } finally {
        setIsLoading(false);
    }
  }, [extractedIdData, extractedAddressData, selfieVerificationResult, addToLog]);

  const renderCurrentStep = () => {
    const motionProps = {
        key: currentStep,
        initial: { opacity: 0, x: 50 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -50 },
        transition: { duration: 0.3 }
    };

    switch (currentStep) {
      case KYCStep.ID_UPLOAD:
        return (
          <motion.div {...motionProps}>
            <FileUpload
              onFileSelect={handleIdUpload}
              title="Upload Identity Document"
              description="Please provide a clear image of your Passport, Driver's License, or National ID."
              isLoading={isLoading}
            />
          </motion.div>
        );
      case KYCStep.SELFIE_UPLOAD:
        return (
            <motion.div {...motionProps}>
                <SelfieCaptureStep
                    onSelfieCapture={handleSelfieUpload}
                    isLoading={isLoading}
                />
            </motion.div>
        );
      case KYCStep.ADDRESS_UPLOAD:
        return (
          <motion.div {...motionProps}>
            <FileUpload
              onFileSelect={handleAddressUpload}
              title="Upload Address Proof"
              description="Please provide a clear image of a recent utility bill or bank statement."
              isLoading={isLoading}
            />
          </motion.div>
        );
      case KYCStep.REVIEW:
        return (
          <motion.div {...motionProps}>
            <ReviewStep
              idData={extractedIdData}
              addressData={extractedAddressData}
              selfieResult={selfieVerificationResult}
              onConfirm={handleConfirmAndAssess}
              onRestart={resetState}
              isLoading={isLoading}
            />
          </motion.div>
        );
      case KYCStep.RESULT:
        return (
            <motion.div {...motionProps}>
                <ResultStep result={kycResult} auditLog={auditLog} onRestart={resetState} />
            </motion.div>
        );
      default:
        return <div>Invalid Step</div>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 flex flex-col items-center justify-start p-4 sm:p-6 lg:p-8 relative">
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-12 mt-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-indigo-600">AI-Powered KYC Verification</h1>
          <p className="mt-3 text-base text-gray-600 dark:text-gray-400">Effortless, Secure, and Intelligent Onboarding.</p>
        </header>
        
        <div className="mb-16 w-full max-w-3xl mx-auto">
            <Stepper currentStep={currentStep} steps={steps} />
        </div>
        
        <main className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 sm:p-10 flex flex-col items-center min-h-[400px]">
          {error && (
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 w-full p-4 rounded-md bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 flex items-start space-x-3"
            >
              <ExclamationTriangleIcon className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold">Verification Error</p>
                <p className="text-sm">{error}</p>
              </div>
            </motion.div>
          )}
          <AnimatePresence mode="wait">
            {renderCurrentStep()}
          </AnimatePresence>
        </main>
      </div>
      <footer className="text-center mt-12 mb-8 text-sm text-gray-500">
        <p>&copy; {new Date().getFullYear()} SecureBank Inc. All rights reserved.</p>
      </footer>

      {/* Chatbot FAB */}
      <div className="fixed bottom-6 right-6 z-50">
          <motion.button
            onClick={() => setIsChatbotOpen(true)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="p-4 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            aria-label="Open AI assistant"
            >
            <ChatBubbleOvalLeftIcon className="h-6 w-6" />
          </motion.button>
      </div>

       {/* Chatbot Window */}
      <AnimatePresence>
        {isChatbotOpen && (
            <Chatbot onClose={() => setIsChatbotOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
