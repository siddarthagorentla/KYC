
//ThemeToggle
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SunIcon from './icons/SunIcon';
import MoonIcon from './icons/MoonIcon';
import ComputerDesktopIcon from './icons/ComputerDesktopIcon';

type Theme = 'light' | 'dark' | 'system';

// Fix: Used React.ReactNode instead of JSX.Element to resolve namespace error.
const themes: { name: Theme; icon: React.ReactNode }[] = [
  { name: 'light', icon: <SunIcon className="w-5 h-5" /> },
  { name: 'dark', icon: <MoonIcon className="w-5 h-5" /> },
  { name: 'system', icon: <ComputerDesktopIcon className="w-5 h-5" /> },
];

const ThemeToggle: React.FC = () => {
  const [theme, setTheme] = useState<Theme>('system');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    const applyTheme = () => {
        if (theme === 'system') {
            localStorage.removeItem('theme');
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            if (mediaQuery.matches) {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
        } else {
            localStorage.setItem('theme', theme);
            if (theme === 'dark') {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
        }
    };
    
    applyTheme();

    if (theme === 'system') {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = () => applyTheme();
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [theme]);
  
  const cycleTheme = () => {
    const currentIndex = themes.findIndex(t => t.name === theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex].name);
  };

  const currentThemeConfig = themes.find(t => t.name === theme);

  return (
    <button
      onClick={cycleTheme}
      className="relative w-10 h-10 flex items-center justify-center rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      aria-label={`Switch to ${themes[(themes.findIndex(t => t.name === theme) + 1) % themes.length].name} mode`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={theme}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {currentThemeConfig?.icon}
        </motion.div>
      </AnimatePresence>
    </button>
  );
};

export default ThemeToggle;
