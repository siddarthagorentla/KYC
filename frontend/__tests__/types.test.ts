import {KYCStep, DocumentType, RiskLevel} from '../types';

describe('KYC Types', () => {
    describe('KYCStep enum', () => {
        it('should have correct step values', () => {
            expect(KYCStep.CONTACT_INFO).toBe(0);
            expect(KYCStep.ID_UPLOAD).toBe(1);
            expect(KYCStep.SELFIE_UPLOAD).toBe(2);
            expect(KYCStep.ADDRESS_UPLOAD).toBe(3);
            expect(KYCStep.ADDITIONAL_DOCS).toBe(4);
            expect(KYCStep.REVIEW).toBe(5);
            expect(KYCStep.RESULT).toBe(6);
        });

        it('should have 7 steps in total', () => {
            const stepCount = Object.keys(KYCStep).filter(key => !isNaN(Number(key))).length;
            expect(stepCount).toBe(7);
        });
    });

    describe('DocumentType enum', () => {
        it('should have ID_DOCUMENT type', () => {
            expect(DocumentType.ID_DOCUMENT).toBe('ID Document');
        });

        it('should have ADDRESS_PROOF type', () => {
            expect(DocumentType.ADDRESS_PROOF).toBe('Address Proof');
        });

        it('should have utility bill types', () => {
            expect(DocumentType.UTILITY_BILL_ELECTRICITY).toBe('Utility Bill - Electricity');
            expect(DocumentType.UTILITY_BILL_WATER).toBe('Utility Bill - Water');
            expect(DocumentType.UTILITY_BILL_GAS).toBe('Utility Bill - Gas');
        });

        it('should have financial document types', () => {
            expect(DocumentType.BANK_STATEMENT).toBe('Bank Statement');
            expect(DocumentType.PAYSLIP).toBe('Payslip/Salary Slip');
        });

        it('should have tax document types', () => {
            expect(DocumentType.TAX_DOCUMENT_W2).toBe('Tax Document - W2');
            expect(DocumentType.TAX_DOCUMENT_1099).toBe('Tax Document - 1099');
        });

        it('should have at least 12 document types', () => {
            const typeCount = Object.keys(DocumentType).length;
            expect(typeCount).toBeGreaterThanOrEqual(12);
        });
    });

    describe('RiskLevel enum', () => {
        it('should have LOW risk level', () => {
            expect(RiskLevel.LOW).toBe('Low');
        });

        it('should have MEDIUM risk level', () => {
            expect(RiskLevel.MEDIUM).toBe('Medium');
        });

        it('should have HIGH risk level', () => {
            expect(RiskLevel.HIGH).toBe('High');
        });

        it('should have exactly 3 risk levels', () => {
            const levelCount = Object.keys(RiskLevel).length;
            expect(levelCount).toBe(3);
        });
    });
});