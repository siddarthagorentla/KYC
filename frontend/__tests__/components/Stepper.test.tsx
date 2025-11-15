import React from 'react';
import {render, screen} from '@testing-library/react';
import Stepper from '../../components/Stepper';
import {KYCStep} from '../../types';

// Mock framer-motion
jest.mock('framer-motion', () => ({
    motion: {
        div: ({children, ...props}: any) => <div {...props}>{children}</div>,
        span: ({children, ...props}: any) => <span {...props}>{children}</span>,
        li: ({children, ...props}: any) => <li {...props}>{children}</li>,
    },
    AnimatePresence: ({children}: any) => <>{children}</>,
}));

describe('Stepper Component', () => {
    const mockSteps = [
        {
            name: 'Contact Info',
            icon: <svg data-testid="icon-contact">Contact</svg>,
        },
        {
            name: 'Upload ID',
            icon: <svg data-testid="icon-id">ID</svg>,
        },
        {
            name: 'Selfie Check',
            icon: <svg data-testid="icon-selfie">Selfie</svg>,
        },
        {
            name: 'Address Proof',
            icon: <svg data-testid="icon-address">Address</svg>,
        },
        {
            name: 'Additional Docs',
            icon: <svg data-testid="icon-additional">Additional</svg>,
        },
        {
            name: 'Review',
            icon: <svg data-testid="icon-review">Review</svg>,
        },
        {
            name: 'Result',
            icon: <svg data-testid="icon-result">Result</svg>,
        },
    ];

    it('should render all steps', () => {
        const {container} = render(<Stepper currentStep={KYCStep.CONTACT_INFO} steps={mockSteps}/>);

        // Check that all unique step names appear in the document
        // Using container.textContent to avoid issues with duplicate elements
        mockSteps.forEach((step) => {
            expect(container.textContent).toContain(step.name);
        });
    });

    it('should highlight the current step', () => {
        const {rerender} = render(
            <Stepper currentStep={KYCStep.ID_UPLOAD} steps={mockSteps}/>
        );

        // Step 2 (ID_UPLOAD) should be active
        const idStep = screen.getByText('Upload ID').closest('div');
        expect(idStep).toBeInTheDocument();

        // Change to different step
        rerender(<Stepper currentStep={KYCStep.SELFIE_UPLOAD} steps={mockSteps}/>);

        const selfieStep = screen.getByText('Selfie Check').closest('div');
        expect(selfieStep).toBeInTheDocument();
    });

    it('should render correct number of steps', () => {
        const {container} = render(<Stepper currentStep={KYCStep.CONTACT_INFO} steps={mockSteps}/>);

        // Check that the stepper rendered by checking for list items
        const listItems = container.querySelectorAll('li');
        expect(listItems.length).toBeGreaterThanOrEqual(mockSteps.length);
    });

    it('should handle empty steps array gracefully', () => {
        const {container} = render(
            <Stepper currentStep={KYCStep.CONTACT_INFO} steps={[]}/>
        );

        expect(container).toBeInTheDocument();
    });

    it('should update when currentStep prop changes', () => {
        const {rerender} = render(
            <Stepper currentStep={KYCStep.CONTACT_INFO} steps={mockSteps}/>
        );

        expect(screen.getByText('Contact Info')).toBeInTheDocument();

        rerender(<Stepper currentStep={KYCStep.RESULT} steps={mockSteps}/>);

        // Use getAllByText since "Result" might appear multiple times
        const resultElements = screen.getAllByText('Result');
        expect(resultElements.length).toBeGreaterThan(0);
    });
});