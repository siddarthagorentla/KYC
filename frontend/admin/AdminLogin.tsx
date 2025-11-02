// admin/AdminLogin.tsx

import React, {useState} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import LockClosedIcon from '../components/icons/LockClosedIcon';
import {adminLogin} from '../services/adminService';
import ThemeToggle from '../components/ThemeToggle';

interface AdminLoginProps {
    onLoginSuccess: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({onLoginSuccess}) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [focusedField, setFocusedField] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await adminLogin(username, password);
            localStorage.setItem('kyc_admin_token', response.token);
            onLoginSuccess();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Login failed');
        } finally {
            setIsLoading(false);
        }
    };

    const goHome = () => {
        window.location.href = '/';
    };

    return (
        <div
            className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950 relative overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden">
                {/* Grid Pattern */}
                <div className="absolute inset-0" style={{
                    backgroundImage: `linear-gradient(to right, rgba(99, 102, 241, 0.05) 1px, transparent 1px),
                                     linear-gradient(to bottom, rgba(99, 102, 241, 0.05) 1px, transparent 1px)`,
                    backgroundSize: '4rem 4rem'
                }}/>

                {/* Gradient Orbs */}
                <motion.div
                    className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-indigo-400 to-purple-600 rounded-full opacity-20 blur-3xl"
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                />
                <motion.div
                    className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-pink-400 to-indigo-600 rounded-full opacity-20 blur-3xl"
                    animate={{
                        scale: [1.2, 1, 1.2],
                        rotate: [90, 0, 90],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                />
                <motion.div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-purple-400 to-pink-600 rounded-full opacity-10 blur-3xl"
                    animate={{
                        scale: [1, 1.3, 1],
                    }}
                    transition={{
                        duration: 15,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                />
            </div>

            {/* Top Navigation Bar */}
            <motion.nav
                initial={{y: -100, opacity: 0}}
                animate={{y: 0, opacity: 1}}
                className="relative z-50 backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 border-b border-gray-200/50 dark:border-gray-800/50"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <motion.div
                            className="flex items-center gap-3 cursor-pointer"
                            onClick={goHome}
                            whileHover={{scale: 1.05}}
                            whileTap={{scale: 0.95}}
                        >
                            <div className="relative">
                                <div
                                    className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl blur-md opacity-50"/>
                                <div
                                    className="relative w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor"
                                         viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                                              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                                    </svg>
                                </div>
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-gray-900 dark:text-white">SecureBank</h1>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Admin Portal</p>
                            </div>
                        </motion.div>

                        {/* Right Actions */}
                        <div className="flex items-center gap-3">
                            <ThemeToggle/>
                            <motion.button
                                onClick={goHome}
                                whileHover={{scale: 1.05}}
                                whileTap={{scale: 0.95}}
                                className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-all duration-300"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
                                </svg>
                                <span className="hidden sm:inline">Back to Home</span>
                            </motion.button>
                        </div>
                    </div>
                </div>
            </motion.nav>

            {/* Main Content */}
            <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-4rem)] px-4 py-12">
                <motion.div
                    initial={{opacity: 0, y: 40, scale: 0.9}}
                    animate={{opacity: 1, y: 0, scale: 1}}
                    transition={{duration: 0.6, ease: "easeOut"}}
                    className="w-full max-w-6xl"
                >
                    <div className="grid lg:grid-cols-2 gap-8 items-center">
                        {/* Left Side - Marketing Content */}
                        <motion.div
                            initial={{opacity: 0, x: -40}}
                            animate={{opacity: 1, x: 0}}
                            transition={{delay: 0.2, duration: 0.6}}
                            className="hidden lg:block space-y-8"
                        >
                            <div>
                                <motion.div
                                    initial={{opacity: 0, y: 20}}
                                    animate={{opacity: 1, y: 0}}
                                    transition={{delay: 0.3}}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-full mb-6"
                                >
                                    <div
                                        className="w-2 h-2 bg-indigo-600 dark:bg-indigo-400 rounded-full animate-pulse"/>
                                    <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-400">Admin Access Portal</span>
                                </motion.div>
                                <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
                                    Secure KYC<br/>
                                    <span
                                        className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                                        Management
                                    </span>
                                </h1>
                                <p className="text-xl text-gray-600 dark:text-gray-400 leading-relaxed">
                                    Access your admin dashboard to review, manage, and approve KYC applications with
                                    enterprise-grade security.
                                </p>
                            </div>

                            {/* Feature List */}
                            <div className="space-y-4">
                                {[
                                    {icon: '🛡️', title: 'Bank-Grade Security', desc: 'Multi-layer encryption & 2FA'},
                                    {icon: '⚡', title: 'Real-Time Updates', desc: 'Live application monitoring'},
                                    {icon: '📊', title: 'Advanced Analytics', desc: 'Comprehensive reporting tools'},
                                ].map((feature, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{opacity: 0, x: -20}}
                                        animate={{opacity: 1, x: 0}}
                                        transition={{delay: 0.4 + i * 0.1}}
                                        className="flex items-start gap-4 p-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50"
                                    >
                                        <div
                                            className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-2xl shadow-lg">
                                            {feature.icon}
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{feature.title}</h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">{feature.desc}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Trust Badges */}
                            <div className="flex items-center gap-6 pt-6 border-t border-gray-200 dark:border-gray-800">
                                <div className="flex items-center gap-2">
                                    <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor"
                                         viewBox="0 0 20 20">
                                        <path fillRule="evenodd"
                                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                              clipRule="evenodd"/>
                                    </svg>
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">ISO 27001 Certified</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor"
                                         viewBox="0 0 20 20">
                                        <path fillRule="evenodd"
                                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                              clipRule="evenodd"/>
                                    </svg>
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">GDPR Compliant</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Right Side - Login Form */}
                        <motion.div
                            initial={{opacity: 0, x: 40}}
                            animate={{opacity: 1, x: 0}}
                            transition={{delay: 0.3, duration: 0.6}}
                        >
                            <div
                                className="backdrop-blur-2xl bg-white/90 dark:bg-gray-900/90 rounded-3xl shadow-2xl border border-gray-200/50 dark:border-gray-800/50 overflow-hidden">
                                {/* Card Header */}
                                <div
                                    className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8">
                                    <div className="absolute inset-0 bg-black/10"/>
                                    <div className="relative text-center">
                                        <motion.div
                                            initial={{scale: 0, rotate: -180}}
                                            animate={{scale: 1, rotate: 0}}
                                            transition={{type: "spring", stiffness: 200, delay: 0.4}}
                                            className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-4 shadow-xl"
                                        >
                                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor"
                                                 viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                                            </svg>
                                        </motion.div>
                                        <h2 className="text-2xl font-bold text-white mb-2">Welcome Back</h2>
                                        <p className="text-white/80 text-sm">Sign in to your admin account</p>
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className="p-8">
                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        {/* Username Field */}
                                        <div>
                                            <label htmlFor="username"
                                                   className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                                Username
                                            </label>
                                            <div className="relative">
                                                <div
                                                    className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${
                                                        focusedField === 'username' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'
                                                    }`}>
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor"
                                                         viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round"
                                                              strokeWidth={2}
                                                              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                                                    </svg>
                                                </div>
                                                <input
                                                    id="username"
                                                    type="text"
                                                    value={username}
                                                    onChange={(e) => setUsername(e.target.value)}
                                                    onFocus={() => setFocusedField('username')}
                                                    onBlur={() => setFocusedField(null)}
                                                    required
                                                    placeholder="Enter your username"
                                                    className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 focus:bg-white dark:focus:bg-gray-900 transition-all duration-300 text-gray-900 dark:text-white placeholder-gray-400"
                                                />
                                            </div>
                                        </div>

                                        {/* Password Field */}
                                        <div>
                                            <label htmlFor="password"
                                                   className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                                Password
                                            </label>
                                            <div className="relative">
                                                <div
                                                    className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${
                                                        focusedField === 'password' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'
                                                    }`}>
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor"
                                                         viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round"
                                                              strokeWidth={2}
                                                              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                                                    </svg>
                                                </div>
                                                <input
                                                    id="password"
                                                    type={showPassword ? "text" : "password"}
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    onFocus={() => setFocusedField('password')}
                                                    onBlur={() => setFocusedField(null)}
                                                    required
                                                    placeholder="Enter your password"
                                                    className="w-full pl-11 pr-12 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 focus:bg-white dark:focus:bg-gray-900 transition-all duration-300 text-gray-900 dark:text-white placeholder-gray-400"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none transition-colors"
                                                >
                                                    {showPassword ? (
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor"
                                                             viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round"
                                                                  strokeWidth={2}
                                                                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                                                        </svg>
                                                    ) : (
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor"
                                                             viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round"
                                                                  strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                                                            <path strokeLinecap="round" strokeLinejoin="round"
                                                                  strokeWidth={2}
                                                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                                                        </svg>
                                                    )}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Error Message */}
                                        <AnimatePresence>
                                            {error && (
                                                <motion.div
                                                    initial={{opacity: 0, height: 0}}
                                                    animate={{opacity: 1, height: 'auto'}}
                                                    exit={{opacity: 0, height: 0}}
                                                    className="overflow-hidden"
                                                >
                                                    <div
                                                        className="p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3">
                                                        <svg
                                                            className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5"
                                                            fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd"
                                                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                                                                  clipRule="evenodd"/>
                                                        </svg>
                                                        <div className="flex-1">
                                                            <h4 className="text-sm font-semibold text-red-800 dark:text-red-300 mb-1">Authentication
                                                                Failed</h4>
                                                            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>

                                        {/* Submit Button */}
                                        <motion.button
                                            type="submit"
                                            disabled={isLoading}
                                            whileHover={{scale: isLoading ? 1 : 1.02}}
                                            whileTap={{scale: isLoading ? 1 : 0.98}}
                                            className="w-full py-3.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/50 dark:shadow-indigo-900/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            {isLoading ? (
                                                <>
                                                    <svg className="animate-spin h-5 w-5" fill="none"
                                                         viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10"
                                                                stroke="currentColor" strokeWidth="4"/>
                                                        <path className="opacity-75" fill="currentColor"
                                                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                                                    </svg>
                                                    <span>Signing in...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span>Sign In to Dashboard</span>
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor"
                                                         viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round"
                                                              strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                                                    </svg>
                                                </>
                                            )}
                                        </motion.button>

                                        {/* Demo Credentials */}
                                        <div className="pt-6 border-t-2 border-gray-200 dark:border-gray-800">
                                            <div className="flex items-center justify-center gap-2 mb-3">
                                                <div
                                                    className="h-px flex-1 bg-gradient-to-r from-transparent to-gray-300 dark:to-gray-700"/>
                                                <span
                                                    className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Demo Access</span>
                                                <div
                                                    className="h-px flex-1 bg-gradient-to-l from-transparent to-gray-300 dark:to-gray-700"/>
                                            </div>
                                            <div
                                                className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl p-4 border border-indigo-200/50 dark:border-indigo-800/50">
                                                <p className="text-center text-sm text-gray-700 dark:text-gray-300">
                                                    <span className="font-semibold">Username:</span> <code
                                                    className="px-2 py-1 bg-white/50 dark:bg-gray-800/50 rounded font-mono text-indigo-600 dark:text-indigo-400">admin</code>
                                                    <span className="mx-2">•</span>
                                                    <span className="font-semibold">Password:</span> <code
                                                    className="px-2 py-1 bg-white/50 dark:bg-gray-800/50 rounded font-mono text-indigo-600 dark:text-indigo-400">admin123</code>
                                                </p>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </div>

                            {/* Bottom Links */}
                            <motion.div
                                initial={{opacity: 0}}
                                animate={{opacity: 1}}
                                transition={{delay: 0.7}}
                                className="mt-6 text-center"
                            >
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Not an admin? {' '}
                                    <button
                                        onClick={goHome}
                                        className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors underline"
                                    >
                                        Go to Customer Portal
                                    </button>
                                </p>
                            </motion.div>
                        </motion.div>
                    </div>
                </motion.div>
            </div>

            {/* Footer */}
            <motion.footer
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                transition={{delay: 0.8}}
                className="relative z-10 py-6 text-center text-sm text-gray-600 dark:text-gray-400"
            >
                <p> 2025 SecureBank. All rights reserved. • <span
                    className="text-green-600 dark:text-green-400">●</span> System Status: Operational</p>
            </motion.footer>
        </div>
    );
};

export default AdminLogin;
