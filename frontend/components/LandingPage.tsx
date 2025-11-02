import React, {useState} from 'react';
import {motion, useScroll, useTransform} from 'framer-motion';
import ThemeToggle from './ThemeToggle';

const LandingPage: React.FC = () => {
    const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);
    const {scrollY} = useScroll();
    const opacity = useTransform(scrollY, [0, 300], [1, 0]);
    const scale = useTransform(scrollY, [0, 300], [1, 0.8]);

    const navigateToCustomer = () => {
        window.location.href = '/customer';
    };

    const navigateToAdmin = () => {
        window.location.href = '/admin';
    };

    const features = [
        {
            icon: '⚡',
            title: 'Lightning Fast',
            description: 'Complete verification in under 5 minutes with AI-powered automation',
            color: 'from-yellow-400 to-orange-500',
            bgColor: 'bg-yellow-50 dark:bg-yellow-900/20'
        },
        {
            icon: '🛡️',
            title: 'Bank-Grade Security',
            description: 'Military-grade encryption with multi-layer security protocols',
            color: 'from-emerald-400 to-teal-500',
            bgColor: 'bg-emerald-50 dark:bg-emerald-900/20'
        },
        {
            icon: '🤖',
            title: 'AI-Powered',
            description: 'Gemini 2.5 Flash for intelligent document verification',
            color: 'from-purple-400 to-pink-500',
            bgColor: 'bg-purple-50 dark:bg-purple-900/20'
        },
        {
            icon: '✅',
            title: 'Fully Compliant',
            description: 'Meets all KYC/AML/GDPR regulatory requirements',
            color: 'from-blue-400 to-indigo-500',
            bgColor: 'bg-blue-50 dark:bg-blue-900/20'
        },
    ];

    const stats = [
        {value: '99.9%', label: 'Accuracy Rate', icon: '🎯'},
        {value: '<5min', label: 'Avg. Verification', icon: '⏱️'},
        {value: '24/7', label: 'Availability', icon: '🌐'},
        {value: '100K+', label: 'Verifications', icon: '📊'},
    ];

    const testimonials = [
        {
            name: 'Sarah Johnson',
            role: 'Chief Compliance Officer',
            company: 'TechBank',
            avatar: 'SJ',
            quote: 'SecureBank KYC reduced our onboarding time by 80% while maintaining 100% compliance.',
            rating: 5
        },
        {
            name: 'Michael Chen',
            role: 'Head of Operations',
            company: 'FinanceFlow',
            avatar: 'MC',
            quote: 'The AI verification is incredibly accurate. Best KYC solution we\'ve implemented.',
            rating: 5
        },
        {
            name: 'Emily Rodriguez',
            role: 'VP of Engineering',
            company: 'NeoBank',
            avatar: 'ER',
            quote: 'Seamless integration and outstanding customer experience. Highly recommended.',
            rating: 5
        },
    ];

    return (
        <div className="min-h-screen bg-white dark:bg-gray-950 overflow-hidden">
            {/* Animated Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute inset-0" style={{
                    backgroundImage: `radial-gradient(circle at 1px 1px, rgba(99, 102, 241, 0.05) 1px, transparent 0)`,
                    backgroundSize: '40px 40px'
                }}/>
                <motion.div
                    className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-indigo-400 to-purple-600 rounded-full opacity-20 blur-3xl"
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0],
                    }}
                    transition={{duration: 20, repeat: Infinity, ease: "easeInOut"}}
                />
                <motion.div
                    className="absolute top-1/3 -left-40 w-96 h-96 bg-gradient-to-tr from-pink-400 to-rose-600 rounded-full opacity-20 blur-3xl"
                    animate={{
                        scale: [1.2, 1, 1.2],
                        rotate: [90, 0, 90],
                    }}
                    transition={{duration: 25, repeat: Infinity, ease: "easeInOut"}}
                />
            </div>

            {/* Navigation */}
            <motion.nav
                initial={{y: -100}}
                animate={{y: 0}}
                className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 dark:bg-gray-950/80 border-b border-gray-200/50 dark:border-gray-800/50"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <motion.div
                            className="flex items-center gap-3"
                            whileHover={{scale: 1.05}}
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
                                <p className="text-xs text-gray-500 dark:text-gray-400">AI-Powered KYC</p>
                            </div>
                        </motion.div>

                        {/* Navigation Links */}
                        <div className="hidden md:flex items-center gap-8">
                            {['Features', 'Security', 'Pricing', 'Docs'].map((item) => (
                                <a
                                    key={item}
                                    href={`#${item.toLowerCase()}`}
                                    className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                                >
                                    {item}
                                </a>
                            ))}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-3">
                            <ThemeToggle/>
                            <motion.button
                                onClick={navigateToAdmin}
                                whileHover={{scale: 1.05}}
                                whileTap={{scale: 0.95}}
                                className="hidden sm:block px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                            >
                                Admin Login
                            </motion.button>
                            <motion.button
                                onClick={navigateToCustomer}
                                whileHover={{scale: 1.05}}
                                whileTap={{scale: 0.95}}
                                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg shadow-indigo-500/50"
                            >
                                Get Started
                            </motion.button>
                        </div>
                    </div>
                </div>
            </motion.nav>

            {/* Hero Section */}
            <section className="relative pt-20 pb-32 px-4">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        style={{opacity, scale}}
                        className="text-center mb-16"
                    >
                        {/* Badge */}
                        <motion.div
                            initial={{opacity: 0, y: 20}}
                            animate={{opacity: 1, y: 0}}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-full mb-8"
                        >
                            <span className="relative flex h-2 w-2">
                                <span
                                    className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"/>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"/>
                            </span>
                            <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-400">AI-Powered Identity Verification</span>
                        </motion.div>

                        {/* Main Headline */}
                        <motion.h1
                            initial={{opacity: 0, y: 20}}
                            animate={{opacity: 1, y: 0}}
                            transition={{delay: 0.1}}
                            className="text-5xl md:text-7xl font-bold text-gray-900 dark:text-white mb-6 leading-tight"
                        >
                            Verify Identities in
                            <br/>
                            <span
                                className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                                Minutes, Not Days
                            </span>
                        </motion.h1>

                        {/* Subtitle */}
                        <motion.p
                            initial={{opacity: 0, y: 20}}
                            animate={{opacity: 1, y: 0}}
                            transition={{delay: 0.2}}
                            className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 mb-12 max-w-3xl mx-auto leading-relaxed"
                        >
                            Enterprise-grade KYC verification powered by AI. Secure, compliant, and lightning-fast
                            onboarding for your customers.
                        </motion.p>

                        {/* CTA Buttons */}
                        <motion.div
                            initial={{opacity: 0, y: 20}}
                            animate={{opacity: 1, y: 0}}
                            transition={{delay: 0.3}}
                            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
                        >
                            <motion.button
                                onClick={navigateToCustomer}
                                whileHover={{scale: 1.05, y: -2}}
                                whileTap={{scale: 0.95}}
                                className="group px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-2xl shadow-indigo-500/50 flex items-center gap-2"
                            >
                                Start Verification
                                <svg
                                    className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                                </svg>
                            </motion.button>
                            <motion.button
                                whileHover={{scale: 1.05, y: -2}}
                                whileTap={{scale: 0.95}}
                                className="px-8 py-4 bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-bold rounded-xl border-2 border-gray-300 dark:border-gray-700 hover:border-indigo-600 dark:hover:border-indigo-400 transition-all flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                </svg>
                                Watch Demo
                            </motion.button>
                        </motion.div>

                        {/* Social Proof */}
                        <motion.div
                            initial={{opacity: 0}}
                            animate={{opacity: 1}}
                            transition={{delay: 0.4}}
                            className="mt-12 flex items-center justify-center gap-8 text-sm text-gray-600 dark:text-gray-400"
                        >
                            <div className="flex items-center gap-2">
                                <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor"
                                     viewBox="0 0 20 20">
                                    <path fillRule="evenodd"
                                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                          clipRule="evenodd"/>
                                </svg>
                                <span className="font-medium">No credit card required</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor"
                                     viewBox="0 0 20 20">
                                    <path fillRule="evenodd"
                                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                          clipRule="evenodd"/>
                                </svg>
                                <span className="font-medium">5-minute setup</span>
                            </div>
                        </motion.div>
                    </motion.div>

                    {/* Stats */}
                    <motion.div
                        initial={{opacity: 0, y: 40}}
                        animate={{opacity: 1, y: 0}}
                        transition={{delay: 0.5}}
                        className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto"
                    >
                        {stats.map((stat, index) => (
                            <motion.div
                                key={index}
                                initial={{opacity: 0, y: 20}}
                                animate={{opacity: 1, y: 0}}
                                transition={{delay: 0.6 + index * 0.1}}
                                whileHover={{y: -5, scale: 1.05}}
                                className="backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 rounded-2xl p-6 border border-gray-200/50 dark:border-gray-800/50 text-center shadow-xl hover:shadow-2xl transition-all"
                            >
                                <div className="text-4xl mb-2">{stat.icon}</div>
                                <div
                                    className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-1">
                                    {stat.value}
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">{stat.label}</div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-20 px-4 bg-gray-50 dark:bg-gray-900/50 relative">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{opacity: 0, y: 20}}
                        whileInView={{opacity: 1, y: 0}}
                        viewport={{once: true}}
                        className="text-center mb-16"
                    >
                        <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                            Why Choose SecureBank?
                        </h2>
                        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                            Industry-leading technology meets regulatory compliance
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{opacity: 0, y: 20}}
                                whileInView={{opacity: 1, y: 0}}
                                viewport={{once: true}}
                                transition={{delay: index * 0.1}}
                                onHoverStart={() => setHoveredFeature(index)}
                                onHoverEnd={() => setHoveredFeature(null)}
                                whileHover={{y: -8, scale: 1.02}}
                                className="group bg-white dark:bg-gray-900 rounded-2xl p-8 border border-gray-200 dark:border-gray-800 hover:border-indigo-500 dark:hover:border-indigo-400 transition-all shadow-lg hover:shadow-2xl cursor-pointer"
                            >
                                <motion.div
                                    animate={{
                                        scale: hoveredFeature === index ? 1.1 : 1,
                                        rotate: hoveredFeature === index ? 5 : 0
                                    }}
                                    className={`w-16 h-16 ${feature.bgColor} rounded-2xl flex items-center justify-center mb-6 text-4xl group-hover:shadow-lg transition-shadow`}
                                >
                                    {feature.icon}
                                </motion.div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                    {feature.title}
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                                    {feature.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Portal Selection Cards */}
            <section className="py-20 px-4">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{opacity: 0, y: 20}}
                        whileInView={{opacity: 1, y: 0}}
                        viewport={{once: true}}
                        className="text-center mb-16"
                    >
                        <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                            Choose Your Portal
                        </h2>
                        <p className="text-xl text-gray-600 dark:text-gray-400">
                            Select the appropriate access for your needs
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-2 gap-8">
                        {/* Customer Portal */}
                        <motion.div
                            initial={{opacity: 0, x: -40}}
                            whileInView={{opacity: 1, x: 0}}
                            viewport={{once: true}}
                            whileHover={{y: -8, scale: 1.02}}
                            className="group bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-800 hover:border-indigo-500 dark:hover:border-indigo-400 transition-all"
                        >
                            <div
                                className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8 text-white">
                                <div className="absolute inset-0 bg-black/10"/>
                                <div className="relative">
                                    <motion.div
                                        whileHover={{rotate: 360, scale: 1.1}}
                                        transition={{duration: 0.6}}
                                        className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6 shadow-xl"
                                    >
                                        <svg className="w-10 h-10" fill="none" stroke="currentColor"
                                             viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                                        </svg>
                                    </motion.div>
                                    <h3 className="text-3xl font-bold mb-2">Customer Portal</h3>
                                    <p className="text-indigo-100 text-lg">Start your identity verification journey</p>
                                </div>
                            </div>

                            <div className="p-8">
                                <ul className="space-y-4 mb-8">
                                    {[
                                        'Upload documents in minutes',
                                        'AI-powered instant verification',
                                        'Real-time status tracking',
                                        'Secure & encrypted process'
                                    ].map((item, i) => (
                                        <motion.li
                                            key={i}
                                            initial={{opacity: 0, x: -20}}
                                            whileInView={{opacity: 1, x: 0}}
                                            viewport={{once: true}}
                                            transition={{delay: i * 0.1}}
                                            className="flex items-center gap-3"
                                        >
                                            <div
                                                className="flex-shrink-0 w-6 h-6 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center">
                                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor"
                                                     viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3}
                                                          d="M5 13l4 4L19 7"/>
                                                </svg>
                                            </div>
                                            <span className="text-gray-700 dark:text-gray-300 font-medium">{item}</span>
                                        </motion.li>
                                    ))}
                                </ul>

                                <motion.button
                                    onClick={navigateToCustomer}
                                    whileHover={{scale: 1.05, y: -2}}
                                    whileTap={{scale: 0.95}}
                                    className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg shadow-indigo-500/50 flex items-center justify-center gap-2 group"
                                >
                                    <span>Start Verification</span>
                                    <svg
                                        className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                                    </svg>
                                </motion.button>
                            </div>
                        </motion.div>

                        {/* Admin Portal */}
                        <motion.div
                            initial={{opacity: 0, x: 40}}
                            whileInView={{opacity: 1, x: 0}}
                            viewport={{once: true}}
                            whileHover={{y: -8, scale: 1.02}}
                            className="group bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-800 hover:border-slate-500 dark:hover:border-slate-400 transition-all"
                        >
                            <div
                                className="relative bg-gradient-to-br from-slate-800 via-slate-900 to-black p-8 text-white">
                                <div className="absolute inset-0 bg-gradient-to-r from-slate-900/50 to-transparent"/>
                                <div className="relative">
                                    <motion.div
                                        whileHover={{rotate: -360, scale: 1.1}}
                                        transition={{duration: 0.6}}
                                        className="w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6 shadow-xl"
                                    >
                                        <svg className="w-10 h-10" fill="none" stroke="currentColor"
                                             viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                                        </svg>
                                    </motion.div>
                                    <h3 className="text-3xl font-bold mb-2">Admin Portal</h3>
                                    <p className="text-slate-300 text-lg">Staff access for application review</p>
                                </div>
                            </div>

                            <div className="p-8">
                                <ul className="space-y-4 mb-8">
                                    {[
                                        'Review all KYC applications',
                                        'AI-assisted decision making',
                                        'Complete audit trail',
                                        'Advanced analytics dashboard'
                                    ].map((item, i) => (
                                        <motion.li
                                            key={i}
                                            initial={{opacity: 0, x: -20}}
                                            whileInView={{opacity: 1, x: 0}}
                                            viewport={{once: true}}
                                            transition={{delay: i * 0.1}}
                                            className="flex items-center gap-3"
                                        >
                                            <div
                                                className="flex-shrink-0 w-6 h-6 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center">
                                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor"
                                                     viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3}
                                                          d="M5 13l4 4L19 7"/>
                                                </svg>
                                            </div>
                                            <span className="text-gray-700 dark:text-gray-300 font-medium">{item}</span>
                                        </motion.li>
                                    ))}
                                </ul>

                                <motion.button
                                    onClick={navigateToAdmin}
                                    whileHover={{scale: 1.05, y: -2}}
                                    whileTap={{scale: 0.95}}
                                    className="w-full py-4 bg-gradient-to-r from-slate-800 to-black text-white font-bold rounded-xl hover:from-slate-700 hover:to-slate-900 transition-all shadow-lg flex items-center justify-center gap-2 group"
                                >
                                    <span>Admin Login</span>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                                    </svg>
                                </motion.button>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="py-20 px-4 bg-gray-50 dark:bg-gray-900/50">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{opacity: 0, y: 20}}
                        whileInView={{opacity: 1, y: 0}}
                        viewport={{once: true}}
                        className="text-center mb-16"
                    >
                        <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                            Trusted by Industry Leaders
                        </h2>
                        <p className="text-xl text-gray-600 dark:text-gray-400">
                            See what our customers say about us
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {testimonials.map((testimonial, index) => (
                            <motion.div
                                key={index}
                                initial={{opacity: 0, y: 20}}
                                whileInView={{opacity: 1, y: 0}}
                                viewport={{once: true}}
                                transition={{delay: index * 0.1}}
                                whileHover={{y: -8, scale: 1.02}}
                                className="bg-white dark:bg-gray-900 rounded-2xl p-8 border border-gray-200 dark:border-gray-800 shadow-lg hover:shadow-2xl transition-all"
                            >
                                {/* Stars */}
                                <div className="flex gap-1 mb-4">
                                    {[...Array(testimonial.rating)].map((_, i) => (
                                        <svg key={i} className="w-5 h-5 text-yellow-400" fill="currentColor"
                                             viewBox="0 0 20 20">
                                            <path
                                                d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                                        </svg>
                                    ))}
                                </div>

                                {/* Quote */}
                                <p className="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed italic">
                                    "{testimonial.quote}"
                                </p>

                                {/* Author */}
                                <div className="flex items-center gap-4">
                                    <div
                                        className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
                                        {testimonial.avatar}
                                    </div>
                                    <div>
                                        <div
                                            className="font-bold text-gray-900 dark:text-white">{testimonial.name}</div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">
                                            {testimonial.role}, {testimonial.company}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600"/>
                <div className="absolute inset-0 bg-black/10"/>

                <div className="relative max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{opacity: 0, y: 20}}
                        whileInView={{opacity: 1, y: 0}}
                        viewport={{once: true}}
                    >
                        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                            Ready to Get Started?
                        </h2>
                        <p className="text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
                            Join thousands of companies using SecureBank KYC for secure, compliant identity
                            verification.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <motion.button
                                onClick={navigateToCustomer}
                                whileHover={{scale: 1.05, y: -2}}
                                whileTap={{scale: 0.95}}
                                className="px-8 py-4 bg-white text-indigo-600 font-bold rounded-xl hover:bg-gray-100 transition-all shadow-2xl"
                            >
                                Start Free Trial
                            </motion.button>
                            <motion.button
                                whileHover={{scale: 1.05, y: -2}}
                                whileTap={{scale: 0.95}}
                                className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white font-bold rounded-xl border-2 border-white/30 hover:bg-white/20 transition-all"
                            >
                                Schedule Demo
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 dark:bg-black text-white py-16 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="grid md:grid-cols-4 gap-12 mb-12">
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <div
                                    className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor"
                                         viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                                    </svg>
                                </div>
                                <span className="text-xl font-bold">SecureBank</span>
                            </div>
                            <p className="text-gray-400 text-sm leading-relaxed">
                                AI-powered KYC verification for the modern banking era.
                            </p>
                        </div>

                        {[
                            {
                                title: 'Product',
                                links: ['Features', 'Pricing', 'API Docs', 'Integrations']
                            },
                            {
                                title: 'Company',
                                links: ['About Us', 'Careers', 'Blog', 'Contact']
                            },
                            {
                                title: 'Legal',
                                links: ['Privacy Policy', 'Terms of Service', 'Compliance', 'Security']
                            }
                        ].map((column, index) => (
                            <div key={index}>
                                <h4 className="font-bold mb-4 text-white">{column.title}</h4>
                                <ul className="space-y-3">
                                    {column.links.map((link, i) => (
                                        <li key={i}>
                                            <a href="#"
                                               className="text-gray-400 hover:text-white transition-colors text-sm">
                                                {link}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div
                        className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-gray-400 text-sm">
                            © {new Date().getFullYear()} SecureBank Inc. All rights reserved.
                        </p>
                        <div className="flex items-center gap-2 text-sm">
                            <span className="text-green-400">●</span>
                            <span className="text-gray-400">All systems operational</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;