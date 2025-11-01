import React, {useState, useEffect} from 'react';
import {motion} from 'framer-motion';
import {getApplications, AdminApplication} from '../services/adminService';
import ApplicationCard from './ApplicationCard';
import ApplicationDetailModal from './ApplicationDetailModal';
import Spinner from '../components/Spinner';
import ThemeToggle from '../components/ThemeToggle';

interface AdminDashboardProps {
    onLogout: () => void;
}

type FilterStatus = 'All' | 'Pending Review' | 'Approved' | 'Rejected';

const AdminDashboard: React.FC<AdminDashboardProps> = ({onLogout}) => {
    const [applications, setApplications] = useState<AdminApplication[]>([]);
    const [filteredApps, setFilteredApps] = useState<AdminApplication[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeFilter, setActiveFilter] = useState<FilterStatus>('All');
    const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

    const fetchApplications = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await getApplications();
            setApplications(data);
            filterApplications(data, activeFilter);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch applications');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
        const interval = setInterval(fetchApplications, 30000);
        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        filterApplications(applications, activeFilter);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeFilter]);

    const filterApplications = (apps: AdminApplication[], filter: FilterStatus) => {
        if (filter === 'All') {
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
            count: applications.filter(a => a.status === 'Pending Review').length,
            icon: '⏳',
            gradient: 'from-yellow-500 to-orange-600',
            bgGradient: 'from-yellow-100 to-orange-100'
        },
        {
            label: 'Approved',
            count: applications.filter(a => a.status === 'Approved').length,
            icon: '✅',
            gradient: 'from-green-500 to-emerald-600',
            bgGradient: 'from-green-100 to-emerald-100'
        },
        {
            label: 'Rejected',
            count: applications.filter(a => a.status === 'Rejected').length,
            icon: '❌',
            gradient: 'from-red-500 to-rose-600',
            bgGradient: 'from-red-100 to-rose-100'
        },
    ];

    const filters: FilterStatus[] = ['All', 'Pending Review', 'Approved', 'Rejected'];

    const handleApplicationClick = (app: AdminApplication) => {
        setSelectedAppId(app.id);
    };

    const handleCloseModal = () => {
        setSelectedAppId(null);
    };

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
            {/* Header */}
            <motion.header
                initial={{y: -20, opacity: 0}}
                animate={{y: 0, opacity: 1}}
                className="bg-white dark:bg-slate-800 shadow"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                KYC Admin Portal
                            </h1>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                Manage and review customer applications
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <ThemeToggle/>
                            <button
                                onClick={onLogout}
                                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
                            >
                                Logout
                            </button>
                        </div>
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
                            className="backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50 shadow-xl hover:shadow-2xl transition-all cursor-pointer"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div
                                    className={`w-12 h-12 bg-gradient-to-br ${stat.gradient} rounded-xl flex items-center justify-center text-2xl shadow-lg`}>
                                    {stat.icon}
                                </div>
                                <div className={`px-3 py-1 bg-gradient-to-r ${stat.bgGradient} rounded-full`}>
                                    <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Live</span>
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

                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.label} Applications</p>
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
                                : 'backdrop-blur-xl bg-white/60 dark:bg-gray-800/60 text-gray-700 dark:text-gray-300 hover:bg-white/80 dark:hover:bg-gray-800/80'}
                            `}
                        >
                            {filter}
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
                            <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">Loading applications...</p>
                        </div>
                    </div>
                ) : filteredApps.length === 0 ? (
                    <motion.div
                        initial={{opacity: 0, scale: 0.9}}
                        animate={{opacity: 1, scale: 1}}
                        className="backdrop-blur-xl bg-white/60 dark:bg-gray-900/60 rounded-2xl p-12 text-center border border-gray-200/50 dark:border-gray-700/50"
                    >
                        <div
                            className="w-24 h-24 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
                            📭
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No Applications Found</h3>
                        <p className="text-gray-600 dark:text-gray-400">
                            {activeFilter === 'All' ? 'No applications have been submitted yet.' : `No ${activeFilter.toLowerCase()} applications.`}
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
                    onUpdate={fetchApplications}
                />
            )}
        </div>
    );
};

export default AdminDashboard;
