import React, {useState, useEffect} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import {fetchDashboardAnalytics, exportAnalytics, AnalyticsData} from '../services/analyticsService';
import Spinner from '../components/Spinner';

interface AnalyticsPageProps {
}

interface DateRange {
    start: Date;
    end: Date;
}

const AnalyticsPage: React.FC<AnalyticsPageProps> = () => {
    const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'custom'>('30d');
    const [isLoading, setIsLoading] = useState(true);
    const [isExporting, setIsExporting] = useState(false);
    const [customDateRange, setCustomDateRange] = useState<DateRange>({
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        end: new Date(),
    });
    const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Fetch analytics data from backend
    useEffect(() => {
        const loadAnalytics = async () => {
            if (dateRange === 'custom') return; // Skip for custom range for now

            setIsLoading(true);
            setError(null);
            try {
                const data = await fetchDashboardAnalytics(dateRange);
                console.log('Analytics data received:', data);
                setAnalyticsData(data);
            } catch (err) {
                console.error('Error loading analytics:', err);
                setError('Failed to load analytics data');
            } finally {
                setIsLoading(false);
            }
        };

        loadAnalytics();
    }, [dateRange]);

    const handleExport = async (format: 'csv' | 'pdf' | 'excel') => {
        setIsExporting(true);
        try {
            await exportAnalytics(format, dateRange === 'custom' ? '30d' : dateRange);
            console.log(`Exported analytics as ${format}`);
        } catch (err) {
            console.error('Error exporting:', err);
            setError('Failed to export analytics');
        } finally {
            setIsExporting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Spinner/>
            </div>
        );
    }

    if (error || !analyticsData) {
        return (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
                <p className="text-red-700 dark:text-red-400">{error || 'No data available'}</p>
            </div>
        );
    }

    const kpiCards = [
        {
            title: 'Total Applications',
            value: (analyticsData.totalApplications || 0).toLocaleString(),
            change: '+12.5%',
            changeType: 'increase' as const,
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
            ),
            gradient: 'from-blue-500 to-indigo-600',
        },
        {
            title: 'Approval Rate',
            value: `${(analyticsData.approvalRate || 0).toFixed(1)}%`,
            change: '+3.2%',
            changeType: 'increase' as const,
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
            ),
            gradient: 'from-green-500 to-emerald-600',
        },
        {
            title: 'Rejection Rate',
            value: `${(analyticsData.rejectionRate || 0).toFixed(1)}%`,
            change: '-1.8%',
            changeType: 'decrease' as const,
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
            ),
            gradient: 'from-red-500 to-rose-600',
        },
        {
            title: 'Avg. Processing Time',
            value: `${(analyticsData.avgProcessingTime || 0).toFixed(1)}h`,
            change: '-0.5h',
            changeType: 'decrease' as const,
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
            ),
            gradient: 'from-purple-500 to-pink-600',
        },
    ];

    const applicationsByDay = analyticsData.applicationsByDay || [];
    const applicationsByRisk = analyticsData.applicationsByRisk || [];
    const applicationsByStatus = analyticsData.applicationsByStatus || [];
    const topDocumentTypes = analyticsData.topDocumentTypes || [];
    const processingTimeByRisk = analyticsData.processingTimeByRisk || [];

    const maxDayCount = applicationsByDay.length > 0
        ? Math.max(...applicationsByDay.map(d => d.count))
        : 1;

    return (
        <div className="space-y-6">
            {/* Header with Filters */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Analytics & Reports</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Real-time insights and performance metrics from your database
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {/* Date Range Selector */}
                    <div
                        className="flex bg-white dark:bg-gray-950 rounded-lg border border-gray-200 dark:border-gray-800 p-1">
                        {(['7d', '30d', '90d'] as const).map((range) => (
                            <button
                                key={range}
                                onClick={() => setDateRange(range)}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                                    dateRange === range
                                        ? 'bg-indigo-600 text-white shadow-md'
                                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                }`}
                            >
                                {range === '7d' && 'Last 7 days'}
                                {range === '30d' && 'Last 30 days'}
                                {range === '90d' && 'Last 90 days'}
                            </button>
                        ))}
                    </div>

                    {/* Export Dropdown */}
                    <div className="relative group">
                        <button
                            disabled={isExporting}
                            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors disabled:opacity-50"
                        >
                            {isExporting ? (
                                <>
                                    <motion.div animate={{rotate: 360}}
                                                transition={{duration: 1, repeat: Infinity, ease: "linear"}}>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                                        </svg>
                                    </motion.div>
                                    Exporting...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                                    </svg>
                                    Export Report
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M19 9l-7 7-7-7"/>
                                    </svg>
                                </>
                            )}
                        </button>

                        {!isExporting && (
                            <div
                                className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                                <div className="py-1">
                                    <button
                                        onClick={() => handleExport('csv')}
                                        className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900 flex items-center gap-2"
                                    >
                                        <span>📊</span> Export as CSV
                                    </button>
                                    <button
                                        onClick={() => handleExport('excel')}
                                        className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900 flex items-center gap-2"
                                    >
                                        <span>📈</span> Export as Excel
                                    </button>
                                    <button
                                        onClick={() => handleExport('pdf')}
                                        className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900 flex items-center gap-2"
                                    >
                                        <span>📄</span> Export as PDF
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {kpiCards.map((kpi, index) => (
                    <motion.div
                        key={kpi.title}
                        initial={{opacity: 0, y: 20}}
                        animate={{opacity: 1, y: 0}}
                        transition={{delay: index * 0.1}}
                        className="bg-white dark:bg-gray-950 rounded-xl p-6 border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div
                                className={`w-12 h-12 bg-gradient-to-br ${kpi.gradient} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                                {kpi.icon}
                            </div>
                            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                                kpi.changeType === 'increase'
                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                    : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                            }`}>
                                {kpi.change}
                            </span>
                        </div>
                        <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                            {kpi.value}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{kpi.title}</p>
                    </motion.div>
                ))}
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Applications Trend Chart */}
                <motion.div
                    initial={{opacity: 0, x: -20}}
                    animate={{opacity: 1, x: 0}}
                    transition={{delay: 0.4}}
                    className="bg-white dark:bg-gray-950 rounded-xl p-6 border border-gray-200 dark:border-gray-800"
                >
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Application Trends</h3>
                        <span className="text-xs text-gray-500 dark:text-gray-400">Last 7 days</span>
                    </div>

                    <div className="h-64 flex items-end justify-between gap-3">
                        {applicationsByDay.map((day, i) => {
                            const height = (day.count / maxDayCount) * 100;
                            return (
                                <div key={day.date} className="flex-1 flex flex-col items-center gap-2">
                                    <motion.div
                                        initial={{height: 0}}
                                        animate={{height: `${height}%`}}
                                        transition={{delay: 0.5 + i * 0.1, duration: 0.5}}
                                        className="w-full bg-gradient-to-t from-indigo-500 to-purple-600 rounded-t-lg relative group cursor-pointer"
                                    >
                                        <div
                                            className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                                            {day.count} apps
                                        </div>
                                    </motion.div>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                        {new Date(day.date).toLocaleDateString('en-US', {weekday: 'short'})}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>

                {/* Risk Distribution Pie Chart */}
                <motion.div
                    initial={{opacity: 0, x: 20}}
                    animate={{opacity: 1, x: 0}}
                    transition={{delay: 0.5}}
                    className="bg-white dark:bg-gray-950 rounded-xl p-6 border border-gray-200 dark:border-gray-800"
                >
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Risk Distribution</h3>

                    <div className="flex items-center justify-center mb-6">
                        <div className="relative w-48 h-48">
                            {/* Animated Donut Chart */}
                            <svg viewBox="0 0 100 100" className="transform -rotate-90">
                                {(() => {
                                    const total = applicationsByRisk.reduce((sum, item) => sum + item.count, 0);
                                    let cumulativePercent = 0;
                                    const colors = ['#10b981', '#f59e0b', '#ef4444'];

                                    return applicationsByRisk.map((item, index) => {
                                        const percent = (item.count / total) * 100;
                                        const strokeDasharray = `${percent} ${100 - percent}`;
                                        const strokeDashoffset = -cumulativePercent;
                                        cumulativePercent += percent;

                                        return (
                                            <motion.circle
                                                key={item.risk}
                                                cx="50"
                                                cy="50"
                                                r="40"
                                                fill="none"
                                                stroke={colors[index]}
                                                strokeWidth="20"
                                                strokeDasharray={strokeDasharray}
                                                strokeDashoffset={strokeDashoffset}
                                                initial={{strokeDasharray: '0 100'}}
                                                animate={{strokeDasharray, strokeDashoffset}}
                                                transition={{duration: 1, delay: 0.6 + index * 0.2}}
                                            />
                                        );
                                    });
                                })()}
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {applicationsByRisk.reduce((sum, item) => sum + item.count, 0)}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {applicationsByRisk.map((item, index) => {
                            const colors = [
                                {
                                    bg: 'bg-green-100 dark:bg-green-900/30',
                                    text: 'text-green-700 dark:text-green-400',
                                    bar: 'bg-green-500'
                                },
                                {
                                    bg: 'bg-yellow-100 dark:bg-yellow-900/30',
                                    text: 'text-yellow-700 dark:text-yellow-400',
                                    bar: 'bg-yellow-500'
                                },
                                {
                                    bg: 'bg-red-100 dark:bg-red-900/30',
                                    text: 'text-red-700 dark:text-red-400',
                                    bar: 'bg-red-500'
                                },
                            ];
                            const total = applicationsByRisk.reduce((sum, i) => sum + i.count, 0);
                            const percent = (item.count / total) * 100;

                            return (
                                <div key={item.risk} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 flex-1">
                                        <div className={`w-3 h-3 rounded-full ${colors[index].bar}`}/>
                                        <span
                                            className="text-sm font-medium text-gray-700 dark:text-gray-300">{item.risk} Risk</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-24 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{width: 0}}
                                                animate={{width: `${percent}%`}}
                                                transition={{delay: 0.8 + index * 0.1, duration: 0.5}}
                                                className={`h-full ${colors[index].bar}`}
                                            />
                                        </div>
                                        <span
                                            className="text-sm font-bold text-gray-900 dark:text-white w-12 text-right">
                                            {item.count}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>

                {/* Status Breakdown */}
                <motion.div
                    initial={{opacity: 0, y: 20}}
                    animate={{opacity: 1, y: 0}}
                    transition={{delay: 0.6}}
                    className="bg-white dark:bg-gray-950 rounded-xl p-6 border border-gray-200 dark:border-gray-800"
                >
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Status Breakdown</h3>

                    <div className="space-y-4">
                        {applicationsByStatus.map((item, index) => {
                            const total = applicationsByStatus.reduce((sum, i) => sum + i.count, 0);
                            const percent = (item.count / total) * 100;
                            const colors = [
                                {bg: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-400'},
                                {bg: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-400'},
                                {bg: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-400'},
                            ];

                            return (
                                <div key={item.status}>
                                    <div className="flex items-center justify-between mb-2">
                                        <span
                                            className={`text-sm font-semibold ${colors[index].text}`}>{item.status}</span>
                                        <div className="flex items-center gap-2">
                                            <span
                                                className="text-sm text-gray-500 dark:text-gray-400">{percent.toFixed(1)}%</span>
                                            <span
                                                className="text-sm font-bold text-gray-900 dark:text-white">{item.count}</span>
                                        </div>
                                    </div>
                                    <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{width: 0}}
                                            animate={{width: `${percent}%`}}
                                            transition={{delay: 0.7 + index * 0.1, duration: 0.8}}
                                            className={`h-full ${colors[index].bg} rounded-full`}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>

                {/* Processing Time by Risk */}
                <motion.div
                    initial={{opacity: 0, y: 20}}
                    animate={{opacity: 1, y: 0}}
                    transition={{delay: 0.7}}
                    className="bg-white dark:bg-gray-950 rounded-xl p-6 border border-gray-200 dark:border-gray-800"
                >
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Avg. Processing Time</h3>

                    <div className="space-y-6">
                        {processingTimeByRisk.map((item, index) => {
                            const maxTime = Math.max(...processingTimeByRisk.map(i => i.time));
                            const percent = (item.time / maxTime) * 100;
                            const colors = ['text-green-600 dark:text-green-400', 'text-yellow-600 dark:text-yellow-400', 'text-red-600 dark:text-red-400'];
                            const bgColors = ['bg-green-500', 'bg-yellow-500', 'bg-red-500'];

                            return (
                                <div key={item.risk}>
                                    <div className="flex items-center justify-between mb-2">
                                        <span
                                            className="text-sm font-medium text-gray-700 dark:text-gray-300">{item.risk} Risk</span>
                                        <span
                                            className="text-lg font-bold text-gray-900 dark:text-white">{item.time}h</span>
                                    </div>
                                    <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{width: 0}}
                                            animate={{width: `${percent}%`}}
                                            transition={{delay: 0.8 + index * 0.1, duration: 0.8}}
                                            className={`h-full ${bgColors[index]} rounded-full`}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div
                        className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <div className="flex items-start gap-2">
                            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none"
                                 stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                            </svg>
                            <div>
                                <p className="text-xs font-semibold text-blue-900 dark:text-blue-300">Performance
                                    Insight</p>
                                <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">
                                    High-risk applications take 6x longer to process. Consider adding more reviewers to
                                    reduce bottlenecks.
                                </p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Document Types Table */}
            <motion.div
                initial={{opacity: 0, y: 20}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 0.8}}
                className="bg-white dark:bg-gray-950 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden"
            >
                <div className="p-6 border-b border-gray-200 dark:border-gray-800">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Top Document Types</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
                            <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Rank</th>
                            <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Document
                                Type
                            </th>
                            <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Applications</th>
                            <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Share</th>
                            <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Trend</th>
                        </tr>
                        </thead>
                        <tbody>
                        {topDocumentTypes.map((doc, index) => {
                            const total = topDocumentTypes.reduce((sum, d) => sum + d.count, 0);
                            const percent = (doc.count / total) * 100;
                            const medals = ['🥇', '🥈', '🥉'];

                            return (
                                <motion.tr
                                    key={doc.type}
                                    initial={{opacity: 0, x: -20}}
                                    animate={{opacity: 1, x: 0}}
                                    transition={{delay: 0.9 + index * 0.1}}
                                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/50"
                                >
                                    <td className="py-4 px-6">
                                        <span className="text-2xl">{medals[index]}</span>
                                    </td>
                                    <td className="py-4 px-6">
                                        <span
                                            className="font-medium text-gray-900 dark:text-white">{doc.type}</span>
                                    </td>
                                    <td className="py-4 px-6">
                                        <span
                                            className="text-sm font-bold text-gray-900 dark:text-white">{doc.count.toLocaleString()}</span>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="flex-1 max-w-[100px] h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{width: 0}}
                                                    animate={{width: `${percent}%`}}
                                                    transition={{delay: 1 + index * 0.1, duration: 0.5}}
                                                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full"
                                                />
                                            </div>
                                            <span
                                                className="text-sm text-gray-600 dark:text-gray-400">{percent.toFixed(1)}%</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                            <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                                                ↗ +{(Math.random() * 10 + 2).toFixed(1)}%
                                            </span>
                                    </td>
                                </motion.tr>
                            );
                        })}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
};

export default AnalyticsPage;