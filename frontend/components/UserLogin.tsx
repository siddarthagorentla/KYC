import React, {useState} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import {useNavigate} from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

interface UserLoginProps {
    onLoginSuccess?: () => void;
}

const UserLogin: React.FC<UserLoginProps> = ({onLoginSuccess}) => {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true); // true = login, false = register
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [focusedField, setFocusedField] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Validation
        if (!email || !password) {
            setError('Please fill in all required fields');
            setIsLoading(false);
            return;
        }

        if (!isLogin && password !== confirmPassword) {
            setError('Passwords do not match');
            setIsLoading(false);
            return;
        }

        // Simulate API call
        setTimeout(() => {
            setIsLoading(false);
            // For demo: any email/password works
            if (onLoginSuccess) {
                onLoginSuccess();
            } else {
                navigate('/kyc');
            }
        }, 1500);
    };

    const handleSocialLogin = (provider: string) => {
        setError('');
        setIsLoading(true);
        // Simulate social login
        setTimeout(() => {
            setIsLoading(false);
            navigate('/kyc');
        }, 1000);
    };

    const goHome = () => {
        navigate('/');
    };

    return (
        <div
            className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950 relative overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Grid Pattern */}
                <div className="absolute inset-0" style={{
                    backgroundImage: `linear-gradient(to right, rgba(99, 102, 241, 0.05) 1px, transparent 1px),
                                     linear-gradient(to bottom, rgba(99, 102, 241, 0.05) 1px, transparent 1px)`,
                    backgroundSize: '4rem 4rem'
                }}/>

                {/* Gradient Orbs */}
                <motion.div
                    className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-indigo-400 to-purple-600 rounded-full opacity-20 blur-3xl"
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
                    className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-pink-400 to-indigo-600 rounded-full opacity-20 blur-3xl"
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
                                <p className="text-xs text-gray-500 dark:text-gray-400">Customer Portal</p>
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
                                    <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-400">
                                        {isLogin ? 'Customer Access Portal' : 'Join SecureBank Today'}
                                    </span>
                                </motion.div>
                                <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
                                    {isLogin ? (
                                        <>
                                            Fast & Secure<br/>
                                            <span
                                                className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                                                KYC Verification
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            Start Your<br/>
                                            <span
                                                className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                                                Verification Journey
                                            </span>
                                        </>
                                    )}
                                </h1>
                                <p className="text-xl text-gray-600 dark:text-gray-400 leading-relaxed">
                                    {isLogin
                                        ? 'Complete your identity verification in minutes with our AI-powered platform.'
                                        : 'Create your account and get verified instantly with cutting-edge AI technology.'}
                                </p>
                            </div>

                            {/* Feature List */}
                            <div className="space-y-4">
                                {[
                                    {icon: '⚡', title: 'Instant Verification', desc: 'AI-powered document analysis'},
                                    {icon: '🔒', title: 'Bank-Level Security', desc: 'End-to-end encryption'},
                                    {icon: '📱', title: 'Mobile Friendly', desc: 'Complete KYC on any device'},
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

                        {/* Right Side - Login/Register Form */}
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
                                                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                                            </svg>
                                        </motion.div>
                                        <h2 className="text-2xl font-bold text-white mb-2">
                                            {isLogin ? 'Welcome Back!' : 'Create Account'}
                                        </h2>
                                        <p className="text-white/80 text-sm">
                                            {isLogin ? 'Sign in to continue your KYC verification' : 'Sign up to start your verification journey'}
                                        </p>
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className="p-8">
                                    <form onSubmit={handleSubmit} className="space-y-5">
                                        {/* Full Name (Register only) */}
                                        <AnimatePresence>
                                            {!isLogin && (
                                                <motion.div
                                                    initial={{opacity: 0, height: 0}}
                                                    animate={{opacity: 1, height: 'auto'}}
                                                    exit={{opacity: 0, height: 0}}
                                                >
                                                    <label htmlFor="fullName"
                                                           className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                                        Full Name
                                                    </label>
                                                    <div className="relative">
                                                        <div
                                                            className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${focusedField === 'fullName' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'}`}>
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor"
                                                                 viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round"
                                                                      strokeWidth={2}
                                                                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                                                            </svg>
                                                        </div>
                                                        <input
                                                            id="fullName"
                                                            type="text"
                                                            value={fullName}
                                                            onChange={(e) => setFullName(e.target.value)}
                                                            onFocus={() => setFocusedField('fullName')}
                                                            onBlur={() => setFocusedField(null)}
                                                            placeholder="Enter your full name"
                                                            className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 focus:bg-white dark:focus:bg-gray-900 transition-all duration-300 text-gray-900 dark:text-white placeholder-gray-400"
                                                        />
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>

                                        {/* Email Field */}
                                        <div>
                                            <label htmlFor="email"
                                                   className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                                Email Address
                                            </label>
                                            <div className="relative">
                                                <div
                                                    className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${focusedField === 'email' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'}`}>
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor"
                                                         viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round"
                                                              strokeWidth={2}
                                                              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                                                    </svg>
                                                </div>
                                                <input
                                                    id="email"
                                                    type="email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    onFocus={() => setFocusedField('email')}
                                                    onBlur={() => setFocusedField(null)}
                                                    required
                                                    placeholder="Enter your email"
                                                    className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 focus:bg-white dark:focus:bg-gray-900 transition-all duration-300 text-gray-900 dark:text-white placeholder-gray-400"
                                                />
                                            </div>
                                        </div>

                                        {/* Phone (Register only) */}
                                        <AnimatePresence>
                                            {!isLogin && (
                                                <motion.div
                                                    initial={{opacity: 0, height: 0}}
                                                    animate={{opacity: 1, height: 'auto'}}
                                                    exit={{opacity: 0, height: 0}}
                                                >
                                                    <label htmlFor="phone"
                                                           className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                                        Phone Number (Optional)
                                                    </label>
                                                    <div className="relative">
                                                        <div
                                                            className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${focusedField === 'phone' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'}`}>
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor"
                                                                 viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round"
                                                                      strokeWidth={2}
                                                                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                                                            </svg>
                                                        </div>
                                                        <input
                                                            id="phone"
                                                            type="tel"
                                                            value={phone}
                                                            onChange={(e) => setPhone(e.target.value)}
                                                            onFocus={() => setFocusedField('phone')}
                                                            onBlur={() => setFocusedField(null)}
                                                            placeholder="Enter your phone number"
                                                            className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 focus:bg-white dark:focus:bg-gray-900 transition-all duration-300 text-gray-900 dark:text-white placeholder-gray-400"
                                                        />
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>

                                        {/* Password Field */}
                                        <div>
                                            <label htmlFor="password"
                                                   className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                                Password
                                            </label>
                                            <div className="relative">
                                                <div
                                                    className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${focusedField === 'password' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'}`}>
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

                                        {/* Confirm Password (Register only) */}
                                        <AnimatePresence>
                                            {!isLogin && (
                                                <motion.div
                                                    initial={{opacity: 0, height: 0}}
                                                    animate={{opacity: 1, height: 'auto'}}
                                                    exit={{opacity: 0, height: 0}}
                                                >
                                                    <label htmlFor="confirmPassword"
                                                           className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                                        Confirm Password
                                                    </label>
                                                    <div className="relative">
                                                        <div
                                                            className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${focusedField === 'confirmPassword' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'}`}>
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor"
                                                                 viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round"
                                                                      strokeWidth={2}
                                                                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                                                            </svg>
                                                        </div>
                                                        <input
                                                            id="confirmPassword"
                                                            type="password"
                                                            value={confirmPassword}
                                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                                            onFocus={() => setFocusedField('confirmPassword')}
                                                            onBlur={() => setFocusedField(null)}
                                                            placeholder="Confirm your password"
                                                            className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 focus:bg-white dark:focus:bg-gray-900 transition-all duration-300 text-gray-900 dark:text-white placeholder-gray-400"
                                                        />
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>

                                        {/* Remember Me & Forgot Password (Login only) */}
                                        {isLogin && (
                                            <div className="flex items-center justify-between">
                                                <label className="flex items-center cursor-pointer group">
                                                    <input
                                                        type="checkbox"
                                                        checked={rememberMe}
                                                        onChange={(e) => setRememberMe(e.target.checked)}
                                                        className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 focus:ring-2 cursor-pointer"
                                                    />
                                                    <span
                                                        className="ml-2 text-sm text-gray-700 dark:text-gray-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                                        Remember me
                                                    </span>
                                                </label>
                                                <button
                                                    type="button"
                                                    className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                                                >
                                                    Forgot Password?
                                                </button>
                                            </div>
                                        )}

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
                                                    <span>{isLogin ? 'Signing in...' : 'Creating account...'}</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor"
                                                         viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round"
                                                              strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                                                    </svg>
                                                </>
                                            )}
                                        </motion.button>

                                        {/* Divider */}
                                        <div className="relative">
                                            <div className="absolute inset-0 flex items-center">
                                                <div className="w-full border-t border-gray-300 dark:border-gray-700"/>
                                            </div>
                                            <div className="relative flex justify-center text-sm">
                                                <span
                                                    className="px-4 bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400 font-medium">
                                                    Or continue with
                                                </span>
                                            </div>
                                        </div>

                                        {/* Social Login */}
                                        <div className="grid grid-cols-2 gap-3">
                                            <motion.button
                                                type="button"
                                                onClick={() => handleSocialLogin('google')}
                                                disabled={isLoading}
                                                whileHover={{scale: 1.02}}
                                                whileTap={{scale: 0.98}}
                                                className="flex items-center justify-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-700 rounded-xl font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 hover:border-gray-400 dark:hover:border-gray-600 transition-all disabled:opacity-50"
                                            >
                                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                                    <path fill="#4285F4"
                                                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                                    <path fill="#34A853"
                                                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                                    <path fill="#FBBC05"
                                                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                                                    <path fill="#EA4335"
                                                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                                                </svg>
                                                Google
                                            </motion.button>

                                            <motion.button
                                                type="button"
                                                onClick={() => handleSocialLogin('apple')}
                                                disabled={isLoading}
                                                whileHover={{scale: 1.02}}
                                                whileTap={{scale: 0.98}}
                                                className="flex items-center justify-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-700 rounded-xl font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 hover:border-gray-400 dark:hover:border-gray-600 transition-all disabled:opacity-50"
                                            >
                                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                    <path
                                                        d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                                                </svg>
                                                Apple
                                            </motion.button>
                                        </div>
                                    </form>

                                    {/* Toggle Login/Register */}
                                    <div className="mt-6 text-center">
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            {isLogin ? "Don't have an account? " : "Already have an account? "}
                                            <button
                                                onClick={() => {
                                                    setIsLogin(!isLogin);
                                                    setError('');
                                                }}
                                                className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                                            >
                                                {isLogin ? 'Sign Up' : 'Sign In'}
                                            </button>
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Bottom Link */}
                            <motion.div
                                initial={{opacity: 0}}
                                animate={{opacity: 1}}
                                transition={{delay: 0.7}}
                                className="mt-6 text-center"
                            >
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Looking for admin access? {' '}
                                    <button
                                        onClick={() => navigate('/admin')}
                                        className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors underline"
                                    >
                                        Go to Admin Portal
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
                <p>© 2025 SecureBank. All rights reserved. • <span
                    className="text-green-600 dark:text-green-400">●</span> System Status: Operational</p>
            </motion.footer>
        </div>
    );
};

export default UserLogin;
