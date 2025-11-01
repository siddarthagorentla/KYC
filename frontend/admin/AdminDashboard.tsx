import React, {useState, useEffect} from 'react';
import {motion} from 'framer-motion';
import {fetchApplications, AdminApplication} from '../services/adminService';
import ApplicationCard from './ApplicationCard';
import ApplicationDetailModal from './ApplicationDetailModal';
import Spinner from '../components/Spinner';
import ThemeToggle from '../components/ThemeToggle';

interface AdminDashboardProps {
    onLogout: () => void;
}

type FilterStatus = 'all' | 'pending_review' | 'approved' | 'rejected';

// Helper function to display status with proper formatting
const getStatusDisplay = (status: string): string => {
    const statusMap: Record<string, string> = {
        'approved': 'Approved',
        'pending_review': 'Pending Review',
        'rejected': 'Rejected',
        'all': 'All'
    };
    return statusMap[status] || status;
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({onLogout}) => {
    const [applications, setApplications] = useState<AdminApplication[]>([]);
    const [filteredApps, setFilteredApps] = useState<AdminApplication[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeFilter, setActiveFilter] = useState<FilterStatus>('all');
    const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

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
    }, [activeFilter]);

    const filterApplications = (apps: AdminApplication[], filter: FilterStatus) => {
        if (filter === 'all') {
            setFilteredApps(apps);
        } else {
            setFilteredApps(apps.filter(app => app.status === filter));
        }
    };

    const handleFilterChange = (filter: FilterStatus) => {
        setActiveFilter(filter);
        filterApplications(applications, filter);
    };

    const stats = [
        {
            label: 'Total',
            count: applications.length,
            icon: '📊',
            gradient: 'from-indigo-500 to-purple-600',
            bgGradient: 'from-indigo-100 to-purple-100'
        },
        {
            label: 'Pending',
            count: applications.filter(a => a.status === 'pending_review').length,
            icon: '⏳',
            gradient: 'from-yellow-500 to-orange-600',
            bgGradient: 'from-yellow-100 to-orange-100'
        },
        {
            label: 'Approved',
            count: applications.filter(a => a.status === 'approved').length,
            icon: '✅',
            gradient: 'from-green-500 to-emerald-600',
            bgGradient: 'from-green-100 to-emerald-100'
        },
        {
            label: 'Rejected',
            count: applications.filter(a => a.status === 'rejected').length,
            icon: '❌',
            gradient: 'from-red-500 to-rose-600',
            bgGradient: 'from-red-100 to-rose-100'
        },
    ];

    const filters: FilterStatus[] = ['all', 'pending_review', 'approved', 'rejected'];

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
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50/30 to-pink-50/30">
            {/* Modern Header with Glassmorphism */}
            <motion.header
                initial={{y: -20, opacity: 0}}
                animate={{y: 0, opacity: 1}}
                className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 shadow-lg border-b border-gray-200/50"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        {/* Logo Section */}
                        <motion.div
                            className="flex items-center gap-4"
                            initial={{x: -20, opacity: 0}}
                            animate={{x: 0, opacity: 1}}
                            transition={{delay: 0.1}}
                        >
                            <div className="relative">
                                <div
                                    className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl blur-md opacity-50 animate-pulse"></div>
                                <div
                                    className="relative w-12 h-12 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor"
                                         viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                                    </svg>
                                </div>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
                                    KYC Admin Portal
                                </h1>
                                <p className="text-sm text-gray-600">
                                    Manage and review customer applications
                                </p>
                            </div>
                        </motion.div>

                        {/* Right Actions */}
                        <motion.div
                            className="flex items-center gap-3"
                            initial={{x: 20, opacity: 0}}
                            animate={{x: 0, opacity: 1}}
                            transition={{delay: 0.2}}
                        >
                            {/* Status Indicator */}
                            <div
                                className="hidden md:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-50 to-emerald-50 rounded-full border border-green-200">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                <span className="text-sm font-medium text-green-700">Live</span>
                            </div>

                            {/* Theme Toggle */}
                            <ThemeToggle/>

                            {/* Back to Home Button */}
                            <motion.button
                                onClick={goHome}
                                whileHover={{scale: 1.05}}
                                whileTap={{scale: 0.95}}
                                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-700 rounded-xl font-semibold shadow-md transition-all duration-300"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                                </svg>
                                <span className="hidden sm:inline">Home</span>
                            </motion.button>

                            {/* Logout Button */}
                            <motion.button
                                onClick={onLogout}
                                whileHover={{scale: 1.05}}
                                whileTap={{scale: 0.95}}
                                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-semibold rounded-xl shadow-lg shadow-red-500/30 transition-all duration-300"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                                </svg>
                                <span className="hidden sm:inline">Logout</span>
                            </motion.button>
                        </motion.div>
                    </div>
                </div>
            </motion.header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={stat.label}
                            initial={{opacity: 0, y: 20}}
                            animate={{opacity: 1, y: 0}}
                            transition={{delay: index * 0.1}}
                            whileHover={{scale: 1.05, y: -5}}
                            className="backdrop-blur-xl bg-white/80 rounded-2xl p-6 border border-gray-200/50 shadow-xl hover:shadow-2xl transition-all cursor-pointer"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div
                                    className={`w-12 h-12 bg-gradient-to-br ${stat.gradient} rounded-xl flex items-center justify-center text-2xl shadow-lg`}>
                                    {stat.icon}
                                </div>
                                <div className={`px-3 py-1 bg-gradient-to-r ${stat.bgGradient} rounded-full`}>
                                    <span className="text-xs font-semibold text-gray-700">Live</span>
                                </div>
                            </div>

                            <motion.div
                                initial={{scale: 0}}
                                animate={{scale: 1}}
                                transition={{delay: index * 0.1 + 0.2, type: "spring"}}
                                className={`text-4xl font-bold bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent mb-2`}
                            >
                                {stat.count}
                            </motion.div>

                            <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Filter Chips */}
                <motion.div
                    initial={{opacity: 0, y: 20}}
                    animate={{opacity: 1, y: 0}}
                    transition={{delay: 0.5}}
                    className="flex gap-3 mb-6 flex-wrap"
                >
                    {filters.map((filter) => (
                        <motion.button
                            key={filter}
                            whileHover={{scale: 1.05}}
                            whileTap={{scale: 0.95}}
                            onClick={() => handleFilterChange(filter)}
                            className={`
                                px-6 py-3 rounded-xl font-semibold transition-all shadow-lg
                                ${activeFilter === filter
                                ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-xl scale-105'
                                : 'backdrop-blur-xl bg-white/60 text-gray-700 hover:bg-white/80'}
                            `}
                        >
                            {getStatusDisplay(filter)}
                            {activeFilter === filter && (
                                <span
                                    className="ml-2 inline-flex items-center justify-center w-6 h-6 bg-white/20 rounded-full text-xs">
                                    {filteredApps.length}
                                </span>
                            )}
                        </motion.button>
                    ))}
                </motion.div>

                {/* Applications Grid */}
                {isLoading ? (
                    <div className="flex items-center justify-center h-64">
                        <div className="flex flex-col items-center">
                            <div
                                className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"/>
                            <p className="mt-4 text-gray-600 font-medium">Loading applications...</p>
                        </div>
                    </div>
                ) : error ? (
                    <motion.div
                        initial={{opacity: 0, scale: 0.9}}
                        animate={{opacity: 1, scale: 1}}
                        className="backdrop-blur-xl bg-red-50/60 rounded-2xl p-12 text-center border border-red-200/50"
                    >
                        <p className="text-red-600">{error}</p>
                    </motion.div>
                ) : filteredApps.length === 0 ? (
                    <motion.div
                        initial={{opacity: 0, scale: 0.9}}
                        animate={{opacity: 1, scale: 1}}
                        className="backdrop-blur-xl bg-white/60 rounded-2xl p-12 text-center border border-gray-200/50"
                    >
                        <div
                            className="w-24 h-24 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
                            📭
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">No Applications Found</h3>
                        <p className="text-gray-600">
                            {activeFilter === 'all' ? 'No applications have been submitted yet.' : `No ${getStatusDisplay(activeFilter)} applications.`}
                        </p>
                    </motion.div>
                ) : (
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
                )}
            </main>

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
