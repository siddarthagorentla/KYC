import * as React from 'react';

const {useState, useEffect} = React;
import {motion, AnimatePresence} from 'framer-motion';
import {fetchApplications, AdminApplication} from '../services/adminService';
import ApplicationCard from './ApplicationCard';
import ApplicationDetailModal from './ApplicationDetailModal';
import Spinner from '../components/Spinner';
import ThemeToggle from '../components/ThemeToggle';
import BiasDashboard from './BiasDashboard';

interface AdminDashboardProps {
    onLogout: () => void;
}

type FilterStatus = 'all' | 'pending_review' | 'approved' | 'rejected';
type ViewMode = 'grid' | 'table';

// Helper function to display status with proper formatting
const getStatusDisplay = (status: string): string => {
    const statusMap: Record<string, string> = {
        'approved': 'Approved',
        'pending_review': 'Pending Review',
        'rejected': 'Rejected',
        'all': 'All Applications'
    };
    return statusMap[status] || status;
};

// Status badge component
const StatusBadge: React.FC<{ status: string }> = ({status}) => {
    const statusConfig = {
        approved: {
            bg: 'bg-emerald-100 dark:bg-emerald-900/30',
            text: 'text-emerald-700 dark:text-emerald-400',
            icon: '✓',
            ring: 'ring-emerald-600/20'
        },
        pending_review: {
            bg: 'bg-amber-100 dark:bg-amber-900/30',
            text: 'text-amber-700 dark:text-amber-400',
            icon: '⏳',
            ring: 'ring-amber-600/20'
        },
        rejected: {
            bg: 'bg-rose-100 dark:bg-rose-900/30',
            text: 'text-rose-700 dark:text-rose-400',
            icon: '✕',
            ring: 'ring-rose-600/20'
        }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending_review;

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text} ring-1 ${config.ring}`}>
            <span>{config.icon}</span>
            {getStatusDisplay(status)}
        </span>
    );
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({onLogout}) => {
    const [applications, setApplications] = useState<AdminApplication[]>([]);
    const [filteredApps, setFilteredApps] = useState<AdminApplication[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeFilter, setActiveFilter] = useState<FilterStatus>('all');
    const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<ViewMode>('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [activeView, setActiveView] = useState<'dashboard' | 'applications' | 'analytics' | 'settings' | 'fairness'>('dashboard');

    const loadApplications = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await fetchApplications();
            setApplications(data);
            filterApplications(data, activeFilter);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch applications');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadApplications();
        const interval = setInterval(loadApplications, 30000);
        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        filterApplications(applications, activeFilter);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeFilter, searchQuery]);

    const filterApplications = (apps: AdminApplication[], filter: FilterStatus) => {
        let filtered = filter === 'all' ? apps : apps.filter(app => app.status === filter);

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(app =>
                app.id.toLowerCase().includes(query) ||
                app.idData?.fullName?.toLowerCase().includes(query)
            );
        }

        setFilteredApps(filtered);
    };

    const handleFilterChange = (filter: FilterStatus) => {
        setActiveFilter(filter);
        filterApplications(applications, filter);
    };

    interface Stat {
        label: string;
        count: number;
        suffix?: string;
        icon: React.ReactElement;
        gradient: string;
        change: string;
        changeType: 'increase' | 'decrease';
    }

    const stats: Stat[] = [
        {
            label: 'Total Applications',
            count: applications.length,
            suffix: undefined,
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
            ),
            gradient: 'from-indigo-500 to-purple-600',
            change: '+12%',
            changeType: 'increase' as const
        },
        {
            label: 'Pending Review',
            count: applications.filter(a => a.status === 'pending_review').length,
            suffix: undefined,
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
            ),
            gradient: 'from-amber-500 to-orange-600',
            change: '+3',
            changeType: 'increase' as const
        },
        {
            label: 'Approved Today',
            count: applications.filter(a => a.status === 'approved').length,
            suffix: undefined,
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
            ),
            gradient: 'from-emerald-500 to-teal-600',
            change: '+8%',
            changeType: 'increase' as const
        },
        {
            label: 'Rejection Rate',
            count: applications.length > 0 ? Math.round((applications.filter(a => a.status === 'rejected').length / applications.length) * 100) : 0,
            suffix: '%',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                </svg>
            ),
            gradient: 'from-rose-500 to-pink-600',
            change: '-2%',
            changeType: 'decrease' as const
        },
    ];

    const handleApplicationClick = (app: AdminApplication) => {
        setSelectedAppId(app.id);
    };

    const handleCloseModal = () => {
        setSelectedAppId(null);
    };

    const goHome = () => {
        window.location.href = '/';
    };

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
            {/* Sidebar */}
            <motion.aside
                initial={false}
                animate={{width: sidebarCollapsed ? 80 : 280}}
                className="bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 flex flex-col relative z-20"
            >
                {/* Logo */}
                <div
                    className="h-16 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-800">
                    <motion.div
                        className="flex items-center gap-3"
                        animate={{opacity: sidebarCollapsed ? 0 : 1}}
                    >
                        <div
                            className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                            </svg>
                        </div>
                        {!sidebarCollapsed && (
                            <div>
                                <h1 className="text-sm font-bold text-gray-900 dark:text-white">SecureBank</h1>
                                <p className="text-xs text-gray-500 dark:text-gray-400">KYC Admin</p>
                            </div>
                        )}
                    </motion.div>
                    <button
                        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                        className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d={sidebarCollapsed ? "M13 5l7 7-7 7M5 5l7 7-7 7" : "M11 19l-7-7 7-7m8 14l-7-7 7-7"}/>
                        </svg>
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
                    {[
                        {
                            id: 'dashboard',
                            label: 'Dashboard',
                            icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6'
                        },
                        {
                            id: 'applications',
                            label: 'Applications',
                            icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
                            badge: applications.filter(a => a.status === 'pending_review').length
                        },
                        {
                            id: 'analytics',
                            label: 'Analytics',
                            icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'
                        },
                        {
                            id: 'settings',
                            label: 'Settings',
                            icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37.996.608 2.296.07 2.572-1.065z'
                        },
                        {
                            id: 'fairness',
                            label: 'Fairness',
                            icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37.996.608 2.296.07 2.572-1.065z'
                        },
                    ].map((item) => (
                        <motion.button
                            key={item.id}
                            onClick={() => setActiveView(item.id as any)}
                            whileHover={{x: 4}}
                            whileTap={{scale: 0.98}}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group relative ${
                                activeView === item.id
                                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                            }`}
                        >
                            {activeView === item.id && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute inset-0 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg"
                                    transition={{type: "spring", bounce: 0.2, duration: 0.6}}
                                />
                            )}
                            <svg
                                className={`w-5 h-5 relative z-10 ${activeView === item.id ? 'text-indigo-600 dark:text-indigo-400' : ''}`}
                                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon}/>
                            </svg>
                            {!sidebarCollapsed && (
                                <span className="font-medium text-sm relative z-10">{item.label}</span>
                            )}
                            {item.badge && item.badge > 0 && !sidebarCollapsed && (
                                <span
                                    className="ml-auto bg-indigo-600 text-white text-xs font-bold px-2 py-0.5 rounded-full relative z-10">
                                    {item.badge}
                                </span>
                            )}
                        </motion.button>
                    ))}
                </nav>

                {/* User Profile & Logout */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-800 space-y-2">
                    <motion.button
                        onClick={goHome}
                        whileHover={{scale: 1.02}}
                        whileTap={{scale: 0.98}}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${sidebarCollapsed ? 'justify-center' : ''}`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                        </svg>
                        {!sidebarCollapsed && <span className="text-sm font-medium">Home</span>}
                    </motion.button>
                    <motion.button
                        onClick={onLogout}
                        whileHover={{scale: 1.02}}
                        whileTap={{scale: 0.98}}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors ${sidebarCollapsed ? 'justify-center' : ''}`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                        </svg>
                        {!sidebarCollapsed && <span className="text-sm font-medium">Logout</span>}
                    </motion.button>
                </div>
            </motion.aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Top Header */}
                <header
                    className="h-16 bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-6">
                    <div className="flex items-center gap-4 flex-1">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                            {activeView === 'dashboard' && 'Dashboard Overview'}
                            {activeView === 'applications' && 'KYC Applications'}
                            {activeView === 'analytics' && 'Analytics & Reports'}
                            {activeView === 'settings' && 'Settings'}
                            {activeView === 'fairness' && 'Fairness & Bias'}
                        </h2>

                        {activeView === 'applications' && (
                            <div className="flex-1 max-w-md">
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Search applications..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white text-sm"
                                    />
                                    <svg className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
                                         fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                                    </svg>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Live Indicator */}
                        <div
                            className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"/>
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Live</span>
                        </div>

                        {/* Theme Toggle */}
                        <ThemeToggle/>

                        {/* Notifications */}
                        <button
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors relative">
                            <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor"
                                 viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                            </svg>
                            {applications.filter(a => a.status === 'pending_review').length > 0 && (
                                <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full"/>
                            )}
                        </button>

                        {/* User Avatar */}
                        <div className="flex items-center gap-3 pl-3 border-l border-gray-200 dark:border-gray-800">
                            <div className="text-right">
                                <p className="text-sm font-semibold text-gray-900 dark:text-white">Admin User</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">admin@securebank.com</p>
                            </div>
                            <div
                                className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                A
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Content Area */}
                <main className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900">
                    <div className="p-6 space-y-6">
                        {/* Dashboard View */}
                        {activeView === 'dashboard' && (
                            <>
                                {/* Stats Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {stats.map((stat, index) => (
                                        <motion.div
                                            key={stat.label}
                                            initial={{opacity: 0, y: 20}}
                                            animate={{opacity: 1, y: 0}}
                                            transition={{delay: index * 0.1}}
                                            className="bg-white dark:bg-gray-950 rounded-xl p-6 border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-shadow"
                                        >
                                            <div className="flex items-center justify-between mb-4">
                                                <div
                                                    className={`w-12 h-12 bg-gradient-to-br ${stat.gradient} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                                                    {stat.icon}
                                                </div>
                                                <span
                                                    className={`text-xs font-semibold ${stat.changeType === 'increase' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                                    {stat.change}
                                                </span>
                                            </div>
                                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                                                {stat.count}{stat.suffix || ''}
                                            </h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
                                        </motion.div>
                                    ))}
                                </div>

                                {/* Charts Row */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Application Trends */}
                                    <div
                                        className="bg-white dark:bg-gray-950 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Application
                                                Trends</h3>
                                            <select
                                                className="text-sm border border-gray-200 dark:border-gray-800 rounded-lg px-3 py-1.5 bg-gray-50 dark:bg-gray-900 dark:text-white">
                                                <option>Last 7 days</option>
                                                <option>Last 30 days</option>
                                                <option>Last 3 months</option>
                                            </select>
                                        </div>
                                        <div className="h-64 flex items-end justify-between gap-2">
                                            {[65, 45, 78, 52, 89, 67, 95].map((height, i) => (
                                                <motion.div
                                                    key={i}
                                                    initial={{height: 0}}
                                                    animate={{height: `${height}%`}}
                                                    transition={{delay: i * 0.1, duration: 0.5}}
                                                    className="flex-1 bg-gradient-to-t from-indigo-500 to-purple-600 rounded-t-lg relative group cursor-pointer"
                                                >
                                                    <div
                                                        className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                                                        {Math.round(height * 1.2)} apps
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                        <div
                                            className="flex justify-between mt-4 text-xs text-gray-500 dark:text-gray-400">
                                            <span>Mon</span>
                                            <span>Tue</span>
                                            <span>Wed</span>
                                            <span>Thu</span>
                                            <span>Fri</span>
                                            <span>Sat</span>
                                            <span>Sun</span>
                                        </div>
                                    </div>

                                    {/* Status Distribution */}
                                    <div
                                        className="bg-white dark:bg-gray-950 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Status
                                            Distribution</h3>
                                        <div className="space-y-4">
                                            {[
                                                {
                                                    label: 'Approved',
                                                    count: applications.filter(a => a.status === 'approved').length,
                                                    color: 'bg-emerald-500',
                                                    percentage: 45
                                                },
                                                {
                                                    label: 'Pending Review',
                                                    count: applications.filter(a => a.status === 'pending_review').length,
                                                    color: 'bg-amber-500',
                                                    percentage: 30
                                                },
                                                {
                                                    label: 'Rejected',
                                                    count: applications.filter(a => a.status === 'rejected').length,
                                                    color: 'bg-rose-500',
                                                    percentage: 25
                                                },
                                            ].map((item, i) => (
                                                <div key={item.label}>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span
                                                            className="text-sm font-medium text-gray-700 dark:text-gray-300">{item.label}</span>
                                                        <span
                                                            className="text-sm font-bold text-gray-900 dark:text-white">{item.count}</span>
                                                    </div>
                                                    <div
                                                        className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                                        <motion.div
                                                            initial={{width: 0}}
                                                            animate={{width: `${(item.count / applications.length) * 100 || 0}%`}}
                                                            transition={{delay: i * 0.1, duration: 0.8}}
                                                            className={`h-full ${item.color} rounded-full`}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Recent Applications */}
                                <div
                                    className="bg-white dark:bg-gray-950 rounded-xl border border-gray-200 dark:border-gray-800">
                                    <div
                                        className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Recent
                                            Applications</h3>
                                        <button
                                            onClick={() => setActiveView('applications')}
                                            className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                                        >
                                            View all →
                                        </button>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead>
                                            <tr className="border-b border-gray-200 dark:border-gray-800">
                                                <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Applicant</th>
                                                <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Application
                                                    ID
                                                </th>
                                                <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Submitted</th>
                                                <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Risk
                                                    Level
                                                </th>
                                                <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Status</th>
                                                <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Actions</th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            {applications.slice(0, 5).map((app, i) => (
                                                <motion.tr
                                                    key={app.id}
                                                    initial={{opacity: 0, x: -20}}
                                                    animate={{opacity: 1, x: 0}}
                                                    transition={{delay: i * 0.05}}
                                                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/50 cursor-pointer"
                                                    onClick={() => handleApplicationClick(app)}
                                                >
                                                    <td className="py-4 px-6">
                                                        <div className="flex items-center gap-3">
                                                            <div
                                                                className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                                                {app.idData?.fullName?.charAt(0) || 'U'}
                                                            </div>
                                                            <span
                                                                className="font-medium text-gray-900 dark:text-white">{app.idData?.fullName || 'Unknown'}</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-4 px-6">
                                                        <code
                                                            className="text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                                                            {app.id.substring(0, 8)}...
                                                        </code>
                                                    </td>
                                                    <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-400">
                                                        {new Date(app.submittedAt).toLocaleDateString()}
                                                    </td>
                                                    <td className="py-4 px-6">
                                                            <span
                                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                                    app.riskLevel === 'low' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                                        app.riskLevel === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                                                                            'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                                                                }`}>
                                                                {app.riskLevel}
                                                            </span>
                                                    </td>
                                                    <td className="py-4 px-6">
                                                        <StatusBadge status={app.status}/>
                                                    </td>
                                                    <td className="py-4 px-6">
                                                        <button
                                                            className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium text-sm">
                                                            Review →
                                                        </button>
                                                    </td>
                                                </motion.tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* Applications View */}
                        {activeView === 'applications' && (
                            <>
                                {/* Filters */}
                                <div className="flex items-center justify-between">
                                    <div className="flex gap-2">
                                        {(['all', 'pending_review', 'approved', 'rejected'] as FilterStatus[]).map((filter) => (
                                            <button
                                                key={filter}
                                                onClick={() => handleFilterChange(filter)}
                                                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                                                    activeFilter === filter
                                                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                                                        : 'bg-white dark:bg-gray-950 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900'
                                                }`}
                                            >
                                                {getStatusDisplay(filter)}
                                                {filter !== 'all' && (
                                                    <span className="ml-2 text-xs opacity-75">
                                                        ({filter === 'pending_review' ? applications.filter(a => a.status === 'pending_review').length :
                                                        filter === 'approved' ? applications.filter(a => a.status === 'approved').length :
                                                            applications.filter(a => a.status === 'rejected').length})
                                                    </span>
                                                )}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setViewMode('grid')}
                                            className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor"
                                                 viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                      d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
                                            </svg>
                                        </button>
                                        <button
                                            onClick={() => setViewMode('table')}
                                            className={`p-2 rounded-lg transition-colors ${viewMode === 'table' ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor"
                                                 viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                      d="M4 6h16M4 10h16M4 14h16M4 18h16"/>
                                            </svg>
                                        </button>
                                    </div>
                                </div>

                                {/* Applications Grid/Table */}
                                {isLoading ? (
                                    <div className="flex items-center justify-center h-64">
                                        <Spinner/>
                                    </div>
                                ) : filteredApps.length === 0 ? (
                                    <div
                                        className="bg-white dark:bg-gray-950 rounded-xl p-12 text-center border border-gray-200 dark:border-gray-800">
                                        <div
                                            className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor"
                                                 viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                                            </svg>
                                        </div>
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No
                                            applications found</h3>
                                        <p className="text-gray-600 dark:text-gray-400">
                                            {searchQuery ? 'Try adjusting your search query' : `No ${getStatusDisplay(activeFilter).toLowerCase()}`}
                                        </p>
                                    </div>
                                ) : viewMode === 'grid' ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {filteredApps.map((app, index) => (
                                            <motion.div
                                                key={app.id}
                                                initial={{opacity: 0, y: 20}}
                                                animate={{opacity: 1, y: 0}}
                                                transition={{delay: index * 0.05}}
                                            >
                                                <ApplicationCard
                                                    application={app}
                                                    onClick={() => handleApplicationClick(app)}
                                                />
                                            </motion.div>
                                        ))}
                                    </div>
                                ) : (
                                    <div
                                        className="bg-white dark:bg-gray-950 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                                        <div className="overflow-x-auto">
                                            <table className="w-full">
                                                <thead>
                                                <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
                                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Applicant</th>
                                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Application
                                                        ID
                                                    </th>
                                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Submitted</th>
                                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Risk
                                                        Level
                                                    </th>
                                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Status</th>
                                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Actions</th>
                                                </tr>
                                                </thead>
                                                <tbody>
                                                {filteredApps.map((app, i) => (
                                                    <motion.tr
                                                        key={app.id}
                                                        initial={{opacity: 0, x: -20}}
                                                        animate={{opacity: 1, x: 0}}
                                                        transition={{delay: i * 0.03}}
                                                        className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/50 cursor-pointer"
                                                        onClick={() => handleApplicationClick(app)}
                                                    >
                                                        <td className="py-4 px-6">
                                                            <div className="flex items-center gap-3">
                                                                <div
                                                                    className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                                                    {app.idData?.fullName?.charAt(0) || 'U'}
                                                                </div>
                                                                <div>
                                                                    <p className="font-medium text-gray-900 dark:text-white">{app.idData?.fullName || 'Unknown'}</p>
                                                                    <p className="text-xs text-gray-500 dark:text-gray-400">{app.idData?.dateOfBirth || 'N/A'}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-6">
                                                            <code
                                                                className="text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                                                                {app.id.substring(0, 8)}...
                                                            </code>
                                                        </td>
                                                        <td className="py-4 px-6">
                                                            <div
                                                                className="text-sm text-gray-900 dark:text-white">{new Date(app.submittedAt).toLocaleDateString()}</div>
                                                            <div
                                                                className="text-xs text-gray-500 dark:text-gray-400">{new Date(app.submittedAt).toLocaleTimeString()}</div>
                                                        </td>
                                                        <td className="py-4 px-6">
                                                                <span
                                                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                                        app.riskLevel === 'low' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                                            app.riskLevel === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                                                                                'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                                                                    }`}>
                                                                    {app.riskLevel}
                                                                </span>
                                                        </td>
                                                        <td className="py-4 px-6">
                                                            <StatusBadge status={app.status}/>
                                                        </td>
                                                        <td className="py-4 px-6">
                                                            <button
                                                                className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium text-sm">
                                                                Review →
                                                            </button>
                                                        </td>
                                                    </motion.tr>
                                                ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                        {/* Analytics View */}
                        {activeView === 'analytics' && (
                            <div
                                className="bg-white dark:bg-gray-950 rounded-xl p-12 text-center border border-gray-200 dark:border-gray-800">
                                <div
                                    className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-indigo-600 dark:text-indigo-400" fill="none"
                                         stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Analytics
                                    Dashboard</h3>
                                <p className="text-gray-600 dark:text-gray-400">Advanced analytics and reporting
                                    features coming soon</p>
                            </div>
                        )}

                        {/* Settings View */}
                        {activeView === 'settings' && (
                            <div
                                className="bg-white dark:bg-gray-950 rounded-xl p-12 text-center border border-gray-200 dark:border-gray-800">
                                <div
                                    className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-gray-600 dark:text-gray-400" fill="none"
                                         stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Settings</h3>
                                <p className="text-gray-600 dark:text-gray-400">Application settings and preferences
                                    coming soon</p>
                            </div>
                        )}

                        {/* Fairness View */}
                        {activeView === 'fairness' && (
                            <div
                                className="bg-white dark:bg-gray-950 rounded-xl p-12 text-center border border-gray-200 dark:border-gray-800">
                                <BiasDashboard/>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* Application Detail Modal */}
            {selectedAppId && (
                <ApplicationDetailModal
                    applicationId={selectedAppId}
                    onClose={handleCloseModal}
                    onUpdate={loadApplications}
                />
            )}
        </div>
    );
};

export default AdminDashboard;
