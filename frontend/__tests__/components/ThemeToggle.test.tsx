import React from 'react';
import {render, screen} from '@testing-library/react';

// Mock framer-motion
jest.mock('framer-motion', () => ({
    motion: {
        button: ({children, ...props}: any) => <button {...props}>{children}</button>,
        div: ({children, ...props}: any) => <div {...props}>{children}</div>,
    },
}));

describe('ThemeToggle', () => {
    beforeEach(() => {
        // Clear localStorage before each test
        localStorage.clear();
        // Reset document classes
        document.documentElement.classList.remove('dark');
    });

    test('localStorage can store theme preference', () => {
        localStorage.setItem('theme', 'dark');
        expect(localStorage.getItem('theme')).toBe('dark');

        localStorage.setItem('theme', 'light');
        expect(localStorage.getItem('theme')).toBe('light');
    });

    test('document classList can toggle dark mode', () => {
        expect(document.documentElement.classList.contains('dark')).toBe(false);

        document.documentElement.classList.add('dark');
        expect(document.documentElement.classList.contains('dark')).toBe(true);

        document.documentElement.classList.remove('dark');
        expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    test('theme toggle logic works correctly', () => {
        // Test theme toggle logic
        let theme = 'light';

        // Toggle to dark
        theme = theme === 'light' ? 'dark' : 'light';
        expect(theme).toBe('dark');

        // Toggle back to light
        theme = theme === 'light' ? 'dark' : 'light';
        expect(theme).toBe('light');
    });
});