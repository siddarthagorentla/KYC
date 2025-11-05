import React, {useState, useEffect} from 'react';
import {motion} from 'framer-motion';

interface BiasMetrics {
    totalApplications: number;
    approvalRateOverall: number;
    demographics: {
        [key: string]: {
            count: number;
            approvalRate: number;
            rejectionRate: number;
            avgProcessingTime: number;
            disparateImpact: number;
            demographicValue: string;
            factor: string;
        };
    };
    biasAlerts: BiasAlert[];
    fairnessScore: number;
    recommendations: string[];
}

interface BiasAlert {
    severity: 'low' | 'medium' | 'high' | 'critical';
    category: string;
    demographic: string;
    message: string;
    metric: number;
    threshold: number;
    timestamp: Date;
}

const BiasDashboard: React.FC = () => {
    const [biasMetrics, setBiasMetrics] = useState<BiasMetrics | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadBiasMetrics();
        const interval = setInterval(loadBiasMetrics, 60000); // Refresh every minute
        return () => clearInterval(interval);
    }, []);

    const loadBiasMetrics = async () => {
        try {
            setIsLoading(true);
            const token = localStorage.getItem('kyc_admin_token');

            if (!token) {
                setError('Authentication required. Please log in.');
                setIsLoading(false);
                return;
            }

            const response = await fetch('http://localhost:8000/api/admin/bias/analysis', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.status === 401) {
                setError('Session expired. Please log in again.');
                setTimeout(() => {
                    window.location.href = '/#/admin/login';
                }, 2000);
                return;
            }

            if (!response.ok) {
                throw new Error(`Failed to load bias metrics (${response.status})`);
            }

            const data = await response.json();
            setBiasMetrics(data);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load bias metrics');
        } finally {
            setIsLoading(false);
        }
    };

    const exportReport = async () => {
        try {
            const token = localStorage.getItem('kyc_admin_token');

            if (!token) {
                alert('Authentication required. Please log in.');
                return;
            }

            const response = await fetch('http://localhost:8000/api/admin/bias/report/export', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to export report');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `bias-report-${Date.now()}.json`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (err) {
            console.error('Error exporting report:', err);
            alert('Failed to export report');
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'critical':
                return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800';
            case 'high':
                return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800';
            case 'medium':
                return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800';
            default:
                return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800';
        }
    };

    const getFairnessScoreColor = (score: number) => {
        if (score >= 80) return 'text-emerald-600 dark:text-emerald-400';
        if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
        return 'text-red-600 dark:text-red-400';
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
                <div
                    className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 max-w-md">
                    <div className="flex items-start gap-3">
                        <svg className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0" fill="none"
                             stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                        </svg>
                        <div>
                            <h4 className="text-sm font-semibold text-red-800 dark:text-red-300 mb-1">Error Loading Bias
                                Metrics</h4>
                            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                        </div>
                    </div>
                </div>
                <button
                    onClick={loadBiasMetrics}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                    </svg>
                    Retry
                </button>
            </div>
        );
    }

    if (!biasMetrics) {
        return null;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Bias & Fairness Monitoring</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        AI fairness analysis based on EEOC 80% rule and demographic parity
                    </p>
                </div>
                <button
                    onClick={exportReport}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                    </svg>
                    Export Report
                </button>
            </div>

            {/* Fairness Score Card */}
            <motion.div
                initial={{opacity: 0, y: 20}}
                animate={{opacity: 1, y: 0}}
                className="bg-white dark:bg-gray-950 rounded-xl p-6 border border-gray-200 dark:border-gray-800"
            >
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Overall Fairness
                            Score</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            {biasMetrics.totalApplications} applications analyzed
                        </p>
                    </div>
                    <div className="text-center">
                        <div className={`text-6xl font-bold ${getFairnessScoreColor(biasMetrics.fairnessScore)}`}>
                            {Math.round(biasMetrics.fairnessScore)}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">out of 100</div>
                    </div>
                </div>

                {/* Fairness Score Bar */}
                <div className="mt-6">
                    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                        <motion.div
                            initial={{width: 0}}
                            animate={{width: `${biasMetrics.fairnessScore}%`}}
                            transition={{duration: 1, ease: "easeOut"}}
                            className={`h-full ${
                                biasMetrics.fairnessScore >= 80 ? 'bg-emerald-500' :
                                    biasMetrics.fairnessScore >= 60 ? 'bg-yellow-500' :
                                        'bg-red-500'
                            }`}
                        />
                    </div>
                    <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mt-2">
                        <span>0 - Critical Bias</span>
                        <span>60 - Moderate</span>
                        <span>100 - Fair</span>
                    </div>
                </div>
            </motion.div>

            {/* Bias Alerts */}
            {biasMetrics.biasAlerts.length > 0 && (
                <motion.div
                    initial={{opacity: 0, y: 20}}
                    animate={{opacity: 1, y: 0}}
                    transition={{delay: 0.1}}
                    className="bg-white dark:bg-gray-950 rounded-xl p-6 border border-gray-200 dark:border-gray-800"
                >
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Bias Alerts ({biasMetrics.biasAlerts.length})
                    </h3>
                    <div className="space-y-3">
                        {biasMetrics.biasAlerts.map((alert, index) => (
                            <div
                                key={index}
                                className={`p-4 rounded-lg border ${getSeverityColor(alert.severity)}`}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-xs font-bold uppercase">{alert.severity}</span>
                                            <span className="text-xs px-2 py-1 bg-white/50 dark:bg-black/20 rounded">
                                                {alert.category}
                                            </span>
                                        </div>
                                        <p className="text-sm font-medium">{alert.message}</p>
                                    </div>
                                    <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor"
                                         viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                                    </svg>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Demographics Analysis */}
            <motion.div
                initial={{opacity: 0, y: 20}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 0.2}}
                className="bg-white dark:bg-gray-950 rounded-xl p-6 border border-gray-200 dark:border-gray-800"
            >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Demographic Analysis</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-800">
                            <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Factor</th>
                            <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Value</th>
                            <th className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Count</th>
                            <th className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Approval
                                Rate
                            </th>
                            <th className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Disparate
                                Impact
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {Object.entries(biasMetrics.demographics).map(([key, demo]) => {
                            const demoData = demo as {
                                count: number;
                                approvalRate: number;
                                rejectionRate: number;
                                avgProcessingTime: number;
                                disparateImpact: number;
                                demographicValue: string;
                                factor: string;
                            };

                            return (
                            <tr key={key}
                                className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/50">
                                <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{demoData.factor}</td>
                                <td className="py-3 px-4 text-gray-900 dark:text-white font-medium">{demoData.demographicValue}</td>
                                <td className="py-3 px-4 text-right text-gray-700 dark:text-gray-300">{demoData.count}</td>
                                <td className="py-3 px-4 text-right">
                                        <span className={`font-medium ${
                                            demoData.approvalRate >= 0.7 ? 'text-emerald-600 dark:text-emerald-400' :
                                                demoData.approvalRate >= 0.5 ? 'text-yellow-600 dark:text-yellow-400' :
                                                    'text-red-600 dark:text-red-400'
                                        }`}>
                                            {(demoData.approvalRate * 100).toFixed(1)}%
                                        </span>
                                </td>
                                <td className="py-3 px-4 text-right">
                                        <span className={`font-medium ${
                                            demoData.disparateImpact >= 0.8 ? 'text-emerald-600 dark:text-emerald-400' :
                                                demoData.disparateImpact >= 0.6 ? 'text-yellow-600 dark:text-yellow-400' :
                                                    'text-red-600 dark:text-red-400'
                                        }`}>
                                            {(demoData.disparateImpact * 100).toFixed(0)}%
                                        </span>
                                </td>
                            </tr>
                            );
                        })}
                        </tbody>
                    </table>
                </div>
                <div
                    className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <p className="text-sm text-blue-800 dark:text-blue-300">
                        <strong>Disparate Impact Rule:</strong> Ratios below 80% indicate potential bias (EEOC 80% rule)
                    </p>
                </div>
            </motion.div>

            {/* Recommendations */}
            <motion.div
                initial={{opacity: 0, y: 20}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 0.3}}
                className="bg-white dark:bg-gray-950 rounded-xl p-6 border border-gray-200 dark:border-gray-800"
            >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recommendations</h3>
                <div className="space-y-3">
                    {biasMetrics.recommendations.map((rec, index) => (
                        <div
                            key={index}
                            className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg"
                        >
                            <svg className="w-5 h-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5"
                                 fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
                            </svg>
                            <p className="text-sm text-gray-700 dark:text-gray-300">{rec}</p>
                        </div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
};

export default BiasDashboard;
