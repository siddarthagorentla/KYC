// src/context/KYCContext.tsx
import React, { createContext, useReducer, Dispatch, useContext } from 'react';
import { KYCStep, DocumentData, KYCResult, SelfieVerificationResult } from '../types';

// 1. Define the State Shape
interface KYCState {
  currentStep: KYCStep;
  idDocumentFile: File | null;
  selfieFile: File | null;
  addressDocumentFile: File | null;
  extractedIdData: DocumentData | null;
  selfieVerificationResult: SelfieVerificationResult | null;
  extractedAddressData: DocumentData | null;
  kycResult: KYCResult | null;
  auditLog: string[];
  isLoading: boolean;
  error: string | null;
}

// 2. Define Action Types
type KYCAction =
  | { type: 'SET_STEP'; payload: KYCStep }
  | { type: 'SET_ID_FILE'; payload: File | null }
  | { type: 'SET_SELFIE_FILE'; payload: File | null }
  | { type: 'SET_ADDRESS_FILE'; payload: File | null }
  | { type: 'SET_ID_DATA'; payload: DocumentData | null }
  | { type: 'SET_SELFIE_RESULT'; payload: SelfieVerificationResult | null }
  | { type: 'SET_ADDRESS_DATA'; payload: DocumentData | null }
  | { type: 'SET_KYC_RESULT'; payload: KYCResult | null }
  | { type: 'ADD_AUDIT_LOG'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'RESET_STATE' };

// 3. Define the Initial State
const initialState: KYCState = {
  currentStep: KYCStep.ID_UPLOAD,
  idDocumentFile: null,
  selfieFile: null,
  addressDocumentFile: null,
  extractedIdData: null,
  selfieVerificationResult: null,
  extractedAddressData: null,
  kycResult: null,
  auditLog: [],
  isLoading: false,
  error: null,
};

// 4. Create the Reducer Function
const kycReducer = (state: KYCState, action: KYCAction): KYCState => {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, currentStep: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'ADD_AUDIT_LOG':
       const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
       return { ...state, auditLog: [...state.auditLog, `[${timestamp}] ${action.payload}`] };
    case 'SET_ID_DATA':
        return { ...state, extractedIdData: action.payload };
    // ... add cases for all other actions
    case 'RESET_STATE':
        const initialLog = initialState.auditLog;
        const timestampedLog = `[${new Date().toISOString().replace('T', ' ').substring(0, 19)}] New verification process started.`;
        return { ...initialState, auditLog: [...initialLog, timestampedLog] };
    default:
      return state;
  }
};

// 5. Create the Context and Provider
const KYCContext = createContext<{ state: KYCState; dispatch: Dispatch<KYCAction> }>({
  state: initialState,
  dispatch: () => null,
});

export const KYCProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(kycReducer, initialState);
  return <KYCContext.Provider value={{ state, dispatch }}>{children}</KYCContext.Provider>;
};

// 6. Create a custom hook for easy access
export const useKYC = () => useContext(KYCContext);