import React from 'react';
import {BrowserRouter, Routes, Route, useParams, useNavigate} from 'react-router-dom';
import LandingPage from './components/LandingPage';
import App from './App';
import Admin from './admin/Admin';
import ApplicationStatusTracker from './components/ApplicationStatusTracker';
import UserLogin from './components/UserLogin';

const StatusPage: React.FC = () => {
    const {applicationId} = useParams<{ applicationId: string }>();
    return (
        <div
            className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950 py-12">
            <ApplicationStatusTracker applicationId={applicationId || ''}/>
        </div>
    );
};

const DashboardPage: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div
            className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-green-950 dark:to-teal-950 py-12 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Success Header */}
                <div className="text-center mb-8">
                    <div
                        className="inline-flex items-center justify-center w-20 h-20 bg-green-500 rounded-full mb-4 animate-bounce">
                        <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                        </svg>
                    </div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">
                        Welcome to SecureBank!
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-400">
                        Your KYC verification is complete. You can now access all our services.
                    </p>
                </div>

                {/* Main Dashboard Card */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 mb-6">
                    <div
                        className="flex items-center justify-between mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Account Dashboard</h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Manage your banking services</p>
                        </div>
                        <div className="px-4 py-2 bg-green-100 dark:bg-green-900/30 rounded-full">
                            <span className="text-sm font-bold text-green-700 dark:text-green-400">✅ VERIFIED</span>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="grid md:grid-cols-3 gap-4 mb-6">
                        <button
                            className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border-2 border-blue-200 dark:border-blue-800 hover:border-blue-400 transition-all text-left">
                            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-3">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor"
                                     viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                </svg>
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-white mb-1">Open Account</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Start your banking journey</p>
                        </button>

                        <button
                            className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl border-2 border-purple-200 dark:border-purple-800 hover:border-purple-400 transition-all text-left">
                            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center mb-3">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor"
                                     viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                                </svg>
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-white mb-1">Apply for Card</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Get your credit/debit card</p>
                        </button>

                        <button
                            className="p-6 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl border-2 border-orange-200 dark:border-orange-800 hover:border-orange-400 transition-all text-left">
                            <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center mb-3">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor"
                                     viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
                                </svg>
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-white mb-1">Loan Services</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Explore loan options</p>
                        </button>
                    </div>

                    {/* Info Message */}
                    <div
                        className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none"
                                 stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                            </svg>
                            <div>
                                <h4 className="font-bold text-blue-900 dark:text-blue-300 mb-1">Next Steps</h4>
                                <p className="text-sm text-blue-800 dark:text-blue-400">
                                    Your identity verification is complete! You can now access all SecureBank services.
                                    Choose an option above to get started, or contact our support team if you need
                                    assistance.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 justify-center">
                    <button
                        onClick={() => navigate('/')}
                        className="px-6 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold rounded-xl border-2 border-gray-300 dark:border-gray-600 hover:border-gray-400 transition-all"
                    >
                        ← Back to Home
                    </button>
                    <button
                        onClick={() => window.open('mailto:support@securebank.com')}
                        className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
                    >
                        Contact Support
                    </button>
                </div>
            </div>
        </div>
    );
};

const Router: React.FC = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<LandingPage/>}/>
                <Route path="/login" element={<UserLogin/>}/>
                <Route path="/kyc" element={<App/>}/>
                <Route path="/reapply" element={<App/>}/>
                <Route path="/customer" element={<UserLogin/>}/>
                <Route path="/dashboard" element={<DashboardPage/>}/>
                <Route path="/admin/*" element={<Admin/>}/>
                <Route path="/status/:applicationId" element={<StatusPage/>}/>
            </Routes>
        </BrowserRouter>
    );
};

export default Router;
