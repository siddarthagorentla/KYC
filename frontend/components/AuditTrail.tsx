// AuditTrial

import React from 'react';
import { motion } from 'framer-motion';

interface AuditTrailProps {
  log: string[];
}

const AuditTrail: React.FC<AuditTrailProps> = ({ log }) => {
  return (
    <div className="mt-6 w-full text-left">
      <details className="group">
        <summary className="cursor-pointer text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 list-none flex items-center justify-between">
          <span>Show AI Decision Log</span>
          <svg className="w-5 h-5 transition-transform duration-200 group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </summary>
        <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
        >
            <div className="mt-4 p-4 h-48 overflow-y-auto rounded-lg bg-gray-100 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700">
                <ul className="space-y-2">
                {log.map((entry, index) => (
                    <li key={index} className="text-xs text-gray-500 dark:text-gray-400 font-mono whitespace-pre-wrap">
                    {entry}
                    </li>
                ))}
                </ul>
            </div>
        </motion.div>
      </details>
    </div>
  );
};

export default AuditTrail;
