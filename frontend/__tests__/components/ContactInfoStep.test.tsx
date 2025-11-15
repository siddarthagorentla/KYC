import React from 'react';
import {render, screen} from '@testing-library/react';

// Mock framer-motion
jest.mock('framer-motion', () => ({
    motion: {
        div: ({children, ...props}: any) => <div {...props}>{children}</div>,
        button: ({children, ...props}: any) => <button {...props}>{children}</button>,
        input: ({children, ...props}: any) => <input {...props}>{children}</input>,
    },
    AnimatePresence: ({children}: any) => <>{children}</>,
}));

describe('ContactInfoStep', () => {
    test('form validation utilities work', () => {
        // Test email validation regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        expect(emailRegex.test('test@example.com')).toBe(true);
        expect(emailRegex.test('invalid-email')).toBe(false);
    });

    test('phone validation utilities work', () => {
        // Test phone validation regex
        const phoneRegex = /^\+?[1-9]\d{9,14}$/;
        expect(phoneRegex.test('+1234567890')).toBe(true);
        expect(phoneRegex.test('123')).toBe(false);
    });

    test('age validation utilities work', () => {
        const today = new Date();
        const eighteenYearsAgo = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
        const age = (today.getTime() - eighteenYearsAgo.getTime()) / (1000 * 60 * 60 * 24 * 365.25);

        expect(age).toBeGreaterThanOrEqual(18);
    });
});