// components/XAIExplanation.tsx
// Explainable AI (XAI) Dashboard — shows factor-by-factor breakdown of AI risk decisions

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XAIExplanation as XAIExplanationType, XAIFactor } from '../types';

interface XAIExplanationProps {
    explanation: XAIExplanationType;
    compact?: boolean; // For customer-facing simplified view
}

// Factor icon mapping
const factorIcons: Record<string, string> = {
    'Document Authenticity': '🔐',
    'Face Match Verification': '👤',
    'Data Consistency': '📊',
    'Document Validity': '📄',
    'Identity Confidence': '🛡️',
    'Address Verification': '📍',
};

// Score color gradient
const getScoreColor = (score: number): string => {
    if (score >= 80) return 'from-green-500 to-emerald-500';
    if (score >= 60) return 'from-blue-500 to-cyan-500';
    if (score >= 40) return 'from-yellow-500 to-orange-500';
    return 'from-red-500 to-rose-500';
};

const getScoreBgColor = (score: number): string => {
    if (score >= 80) return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
    if (score >= 60) return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
    if (score >= 40) return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
    return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
};

const getScoreTextColor = (score: number): string => {
    if (score >= 80) return 'text-green-700 dark:text-green-300';
    if (score >= 60) return 'text-blue-700 dark:text-blue-300';
    if (score >= 40) return 'text-yellow-700 dark:text-yellow-300';
    return 'text-red-700 dark:text-red-300';
};

const getImpactBadge = (impact: string) => {
    switch (impact) {
        case 'positive':
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                    Positive
                </span>
            );
        case 'negative':
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Concern
                </span>
            );
        default:
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M20 12H4" />
                    </svg>
                    Neutral
                </span>
            );
    }
};

const getConfidenceBadge = (level: string) => {
    const configs: Record<string, { bg: string; text: string; icon: string }> = {
        high: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-300', icon: '🟢' },
        medium: { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-300', icon: '🟡' },
        low: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-300', icon: '🔴' },
    };
    const config = configs[level] || configs.medium;
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${config.bg} ${config.text}`}>
            {config.icon} {level.charAt(0).toUpperCase() + level.slice(1)} Confidence
        </span>
    );
};

// Animated score bar component
const ScoreBar: React.FC<{ score: number; delay?: number }> = ({ score, delay = 0 }) => (
    <div className="relative w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 1.2, delay, ease: 'easeOut' }}
            className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${getScoreColor(score)} shadow-sm`}
        />
        {/* Score threshold markers */}
        <div className="absolute inset-y-0 left-[40%] w-px bg-gray-400/30 dark:bg-gray-500/30" />
        <div className="absolute inset-y-0 left-[70%] w-px bg-gray-400/30 dark:bg-gray-500/30" />
    </div>
);

// Circular progress component for overall score
const CircularScore: React.FC<{ score: number; size?: number }> = ({ score, size = 120 }) => {
    const strokeWidth = 8;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="transform -rotate-90">
                {/* Background circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    className="text-gray-200 dark:text-gray-700"
                />
                {/* Progress circle */}
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    className={score >= 70 ? 'text-green-500' : score >= 40 ? 'text-yellow-500' : 'text-red-500'}
                    stroke="currentColor"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <motion.span
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                    className="text-2xl font-bold text-gray-900 dark:text-white"
                >
                    {score}
                </motion.span>
                <span className="text-xs text-gray-500 dark:text-gray-400">/ 100</span>
            </div>
        </div>
    );
};

// Factor card component
const FactorCard: React.FC<{ factor: XAIFactor; index: number; isExpanded: boolean; onToggle: () => void }> = ({
    factor,
    index,
    isExpanded,
    onToggle,
}) => {
    const icon = factorIcons[factor.name] || '📋';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
            className={`border rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer ${getScoreBgColor(factor.score)}`}
            onClick={onToggle}
        >
            <div className="p-4">
                {/* Factor header */}
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">{icon}</span>
                        <div>
                            <h4 className="font-bold text-gray-900 dark:text-white text-sm">{factor.name}</h4>
                            <div className="flex items-center gap-2 mt-0.5">
                                {getImpactBadge(factor.impact)}
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    Weight: {Math.round(factor.weight * 100)}%
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className={`text-2xl font-bold ${getScoreTextColor(factor.score)}`}>
                            {factor.score}
                        </span>
                        <motion.svg
                            className="w-5 h-5 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            animate={{ rotate: isExpanded ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </motion.svg>
                    </div>
                </div>

                {/* Score bar */}
                <ScoreBar score={factor.score} delay={index * 0.1 + 0.3} />

                {/* Description */}
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{factor.description}</p>
            </div>

            {/* Expandable details */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                    >
                        <div className="px-4 pb-4 pt-1 border-t border-gray-200/50 dark:border-gray-700/50">
                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                                Evidence & Details
                            </p>
                            <ul className="space-y-1.5">
                                {factor.details.map((detail, i) => (
                                    <motion.li
                                        key={i}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.1 }}
                                        className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300"
                                    >
                                        <span className={`mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                                            factor.impact === 'positive' ? 'bg-green-500' :
                                            factor.impact === 'negative' ? 'bg-red-500' : 'bg-gray-400'
                                        }`} />
                                        {detail}
                                    </motion.li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

// Decision boundary visualization
const DecisionBoundary: React.FC<{ score: number; approvalThreshold: number; reviewThreshold: number }> = ({
    score,
    approvalThreshold,
    reviewThreshold,
}) => (
    <div className="relative mt-4">
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
            <span>High Risk</span>
            <span>Medium</span>
            <span>Low Risk</span>
        </div>
        <div className="relative h-6 rounded-full overflow-hidden bg-gradient-to-r from-red-500 via-yellow-500 to-green-500">
            {/* Threshold markers */}
            <div
                className="absolute top-0 bottom-0 w-0.5 bg-white/80"
                style={{ left: `${reviewThreshold}%` }}
            />
            <div
                className="absolute top-0 bottom-0 w-0.5 bg-white/80"
                style={{ left: `${approvalThreshold}%` }}
            />
            {/* Score indicator */}
            <motion.div
                initial={{ left: '0%' }}
                animate={{ left: `${score}%` }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
            >
                <div className="w-5 h-5 bg-white rounded-full shadow-lg border-2 border-gray-800 dark:border-white flex items-center justify-center">
                    <div className="w-2 h-2 bg-gray-800 dark:bg-white rounded-full" />
                </div>
            </motion.div>
        </div>
        <div className="flex justify-between text-xs mt-1">
            <span className="text-red-600 dark:text-red-400 font-semibold">0</span>
            <span className="text-yellow-600 dark:text-yellow-400 font-semibold">{reviewThreshold}</span>
            <span className="text-green-600 dark:text-green-400 font-semibold">{approvalThreshold}</span>
            <span className="text-green-600 dark:text-green-400 font-semibold">100</span>
        </div>
    </div>
);

// Main XAI Explanation Component
const XAIExplanation: React.FC<XAIExplanationProps> = ({ explanation, compact = false }) => {
    const [expandedFactor, setExpandedFactor] = useState<number | null>(null);
    const [showAllFactors, setShowAllFactors] = useState(!compact);

    const displayedFactors = showAllFactors ? explanation.factors : explanation.factors.slice(0, 3);

    if (compact) {
        // Simplified customer-facing view
        return (
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 border border-gray-200 dark:border-gray-700 rounded-2xl bg-white dark:bg-gray-800 overflow-hidden"
            >
                {/* Header */}
                <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-2">
                        <span className="text-xl">🧠</span>
                        <h3 className="font-bold text-gray-900 dark:text-white">AI Decision Explained</h3>
                        {getConfidenceBadge(explanation.confidenceLevel)}
                    </div>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        {explanation.summary}
                    </p>
                </div>

                {/* Score + Factors Preview */}
                <div className="p-4">
                    <div className="flex items-center gap-6 mb-4">
                        <CircularScore score={explanation.overallScore} size={80} />
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Trust Score
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                Based on {explanation.factors.length} verification factors
                            </p>
                            <DecisionBoundary
                                score={explanation.overallScore}
                                approvalThreshold={explanation.decisionBoundary.approvalThreshold}
                                reviewThreshold={explanation.decisionBoundary.reviewThreshold}
                            />
                        </div>
                    </div>

                    {/* Top factors */}
                    <div className="space-y-2">
                        {displayedFactors.map((factor, i) => (
                            <FactorCard
                                key={factor.name}
                                factor={factor}
                                index={i}
                                isExpanded={expandedFactor === i}
                                onToggle={() => setExpandedFactor(expandedFactor === i ? null : i)}
                            />
                        ))}
                    </div>

                    {!showAllFactors && explanation.factors.length > 3 && (
                        <button
                            onClick={() => setShowAllFactors(true)}
                            className="mt-3 w-full py-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors flex items-center justify-center gap-1"
                        >
                            Show all {explanation.factors.length} factors
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                    )}
                </div>

                {/* Footer */}
                <div className="px-4 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span>Model: {explanation.modelVersion}</span>
                        <span>Assessed: {new Date(explanation.assessedAt).toLocaleString()}</span>
                    </div>
                </div>
            </motion.div>
        );
    }

    // Full admin view
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
        >
            {/* Overview Card */}
            <div className="backdrop-blur-xl bg-gradient-to-br from-indigo-50/80 to-purple-50/80 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-200/50 dark:border-indigo-800/50 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                    <span className="text-2xl">🧠</span>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        AI Explainability Report
                    </h3>
                    {getConfidenceBadge(explanation.confidenceLevel)}
                </div>

                {/* Summary */}
                <p className="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
                    {explanation.summary}
                </p>

                {/* Score Overview */}
                <div className="flex items-center gap-8">
                    <CircularScore score={explanation.overallScore} size={130} />
                    <div className="flex-1">
                        <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                            Decision Boundary
                        </h4>
                        <DecisionBoundary
                            score={explanation.overallScore}
                            approvalThreshold={explanation.decisionBoundary.approvalThreshold}
                            reviewThreshold={explanation.decisionBoundary.reviewThreshold}
                        />
                        <div className="mt-4 grid grid-cols-3 gap-4">
                            <div className="text-center p-2 rounded-lg bg-red-50 dark:bg-red-900/20">
                                <p className="text-xs text-red-600 dark:text-red-400 font-semibold">Reject</p>
                                <p className="text-xs text-red-500 dark:text-red-400">0 - {explanation.decisionBoundary.reviewThreshold - 1}</p>
                            </div>
                            <div className="text-center p-2 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
                                <p className="text-xs text-yellow-600 dark:text-yellow-400 font-semibold">Review</p>
                                <p className="text-xs text-yellow-500 dark:text-yellow-400">{explanation.decisionBoundary.reviewThreshold} - {explanation.decisionBoundary.approvalThreshold - 1}</p>
                            </div>
                            <div className="text-center p-2 rounded-lg bg-green-50 dark:bg-green-900/20">
                                <p className="text-xs text-green-600 dark:text-green-400 font-semibold">Approve</p>
                                <p className="text-xs text-green-500 dark:text-green-400">{explanation.decisionBoundary.approvalThreshold} - 100</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Factor Breakdown */}
            <div>
                <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Factor-by-Factor Breakdown
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {explanation.factors.map((factor, i) => (
                        <FactorCard
                            key={factor.name}
                            factor={factor}
                            index={i}
                            isExpanded={expandedFactor === i}
                            onToggle={() => setExpandedFactor(expandedFactor === i ? null : i)}
                        />
                    ))}
                </div>
            </div>

            {/* Weight Distribution */}
            <div className="backdrop-blur-xl bg-white/60 dark:bg-gray-800/60 border border-gray-200/50 dark:border-gray-700/50 rounded-2xl p-6">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                    </svg>
                    Factor Weight Distribution
                </h4>
                <div className="space-y-3">
                    {explanation.factors
                        .sort((a, b) => b.weight - a.weight)
                        .map((factor, i) => (
                            <div key={factor.name} className="flex items-center gap-3">
                                <span className="text-sm w-40 truncate text-gray-600 dark:text-gray-400">
                                    {factorIcons[factor.name] || '📋'} {factor.name}
                                </span>
                                <div className="flex-1 h-4 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${factor.weight * 100}%` }}
                                        transition={{ duration: 0.8, delay: i * 0.1 }}
                                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                                    />
                                </div>
                                <span className="text-sm font-mono font-semibold text-gray-700 dark:text-gray-300 w-12 text-right">
                                    {Math.round(factor.weight * 100)}%
                                </span>
                            </div>
                        ))}
                </div>
            </div>

            {/* Metadata Footer */}
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 px-2">
                <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        Model: {explanation.modelVersion}
                    </span>
                    <span className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {new Date(explanation.assessedAt).toLocaleString()}
                    </span>
                </div>
                <span className="italic">Powered by Explainable AI (XAI)</span>
            </div>
        </motion.div>
    );
};

export default XAIExplanation;
