import React, {useState, useEffect} from 'react';
import {motion, AnimatePresence} from 'framer-motion';

interface SettingsPageProps {
}

interface SystemSettings {
    siteName: string;
    supportEmail: string;
    supportPhone: string;
    autoApprovalEnabled: boolean;
    maintenanceMode: boolean;
    maxDocumentSize: number; // in MB
    sessionTimeout: number; // in minutes
}

interface RiskSettings {
    lowRiskThreshold: number;
    mediumRiskThreshold: number;
    highRiskThreshold: number;
    autoApproveOnLowRisk: boolean;
    autoRejectOnHighRisk: boolean;
    requireManualReviewOnMediumRisk: boolean;
}

interface NotificationSettings {
    emailNotificationsEnabled: boolean;
    smsNotificationsEnabled: boolean;
    sendApprovalEmails: boolean;
    sendRejectionEmails: boolean;
    sendPendingEmails: boolean;
    notifyAdminsOnHighRisk: boolean;
}

interface SecuritySettings {
    twoFactorRequired: boolean;
    passwordExpiryDays: number;
    maxLoginAttempts: number;
    sessionDurationHours: number;
    ipWhitelistEnabled: boolean;
}

const SettingsPage: React.FC<SettingsPageProps> = () => {
    const [activeTab, setActiveTab] = useState<'system' | 'risk' | 'notifications' | 'security'>('system');
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);

    // System Settings State
    const [systemSettings, setSystemSettings] = useState<SystemSettings>({
        siteName: 'SecureBank KYC',
        supportEmail: 'support@securebank.com',
        supportPhone: '+1-800-SECURE',
        autoApprovalEnabled: true,
        maintenanceMode: false,
        maxDocumentSize: 10,
        sessionTimeout: 30,
    });

    // Risk Settings State
    const [riskSettings, setRiskSettings] = useState<RiskSettings>({
        lowRiskThreshold: 30,
        mediumRiskThreshold: 60,
        highRiskThreshold: 80,
        autoApproveOnLowRisk: true,
        autoRejectOnHighRisk: false,
        requireManualReviewOnMediumRisk: true,
    });

    // Notification Settings State
    const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
        emailNotificationsEnabled: true,
        smsNotificationsEnabled: true,
        sendApprovalEmails: true,
        sendRejectionEmails: true,
        sendPendingEmails: true,
        notifyAdminsOnHighRisk: true,
    });

    // Security Settings State
    const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
        twoFactorRequired: true,
        passwordExpiryDays: 90,
        maxLoginAttempts: 5,
        sessionDurationHours: 8,
        ipWhitelistEnabled: false,
    });

    const handleSaveSettings = async () => {
        setIsSaving(true);
        setSaveSuccess(false);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Here you would make actual API calls to save settings
        console.log('Saving settings...', {
            system: systemSettings,
            risk: riskSettings,
            notifications: notificationSettings,
            security: securitySettings,
        });

        setIsSaving(false);
        setSaveSuccess(true);

        // Hide success message after 3 seconds
        setTimeout(() => setSaveSuccess(false), 3000);
    };

    const tabs = [
        {id: 'system', name: 'System', icon: '⚙️'},
        {id: 'risk', name: 'Risk Management', icon: '⚠️'},
        {id: 'notifications', name: 'Notifications', icon: '📧'},
        {id: 'security', name: 'Security', icon: '🔒'},
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{opacity: 0, y: -20}}
                    animate={{opacity: 1, y: 0}}
                    className="mb-8"
                >
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
                        <div
                            className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                            </svg>
                        </div>
                        Settings
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        Manage your application settings, preferences, and configurations
                    </p>
                </motion.div>

                {/* Success Message */}
                <AnimatePresence>
                    {saveSuccess && (
                        <motion.div
                            initial={{opacity: 0, y: -20, scale: 0.95}}
                            animate={{opacity: 1, y: 0, scale: 1}}
                            exit={{opacity: 0, y: -20, scale: 0.95}}
                            className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3"
                        >
                            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor"
                                     viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M5 13l4 4L19 7"/>
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-green-900 dark:text-green-200">Settings Saved
                                    Successfully!</h4>
                                <p className="text-xs text-green-700 dark:text-green-300">Your changes have been
                                    applied.</p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Tabs */}
                <div className="mb-6 overflow-x-auto">
                    <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`px-6 py-3 font-semibold text-sm whitespace-nowrap transition-all duration-200 border-b-2 ${
                                    activeTab === tab.id
                                        ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                        : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                }`}
                            >
                                <span className="flex items-center gap-2">
                                    <span>{tab.icon}</span>
                                    {tab.name}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tab Content */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{opacity: 0, x: 20}}
                        animate={{opacity: 1, x: 0}}
                        exit={{opacity: 0, x: -20}}
                        transition={{duration: 0.2}}
                        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8"
                    >
                        {/* System Settings */}
                        {activeTab === 'system' && (
                            <div className="space-y-6">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">System
                                    Configuration</h2>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label
                                            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Site Name
                                        </label>
                                        <input
                                            type="text"
                                            value={systemSettings.siteName}
                                            onChange={(e) => setSystemSettings({
                                                ...systemSettings,
                                                siteName: e.target.value
                                            })}
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Support Email
                                        </label>
                                        <input
                                            type="email"
                                            value={systemSettings.supportEmail}
                                            onChange={(e) => setSystemSettings({
                                                ...systemSettings,
                                                supportEmail: e.target.value
                                            })}
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Support Phone
                                        </label>
                                        <input
                                            type="tel"
                                            value={systemSettings.supportPhone}
                                            onChange={(e) => setSystemSettings({
                                                ...systemSettings,
                                                supportPhone: e.target.value
                                            })}
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Max Document Size (MB)
                                        </label>
                                        <input
                                            type="number"
                                            value={systemSettings.maxDocumentSize}
                                            onChange={(e) => setSystemSettings({
                                                ...systemSettings,
                                                maxDocumentSize: parseInt(e.target.value)
                                            })}
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Session Timeout (minutes)
                                        </label>
                                        <input
                                            type="number"
                                            value={systemSettings.sessionTimeout}
                                            onChange={(e) => setSystemSettings({
                                                ...systemSettings,
                                                sessionTimeout: parseInt(e.target.value)
                                            })}
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={systemSettings.autoApprovalEnabled}
                                            onChange={(e) => setSystemSettings({
                                                ...systemSettings,
                                                autoApprovalEnabled: e.target.checked
                                            })}
                                            className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <div>
                                            <span className="text-sm font-semibold text-gray-900 dark:text-white">Enable Auto-Approval</span>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">Automatically
                                                approve low-risk applications</p>
                                        </div>
                                    </label>

                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={systemSettings.maintenanceMode}
                                            onChange={(e) => setSystemSettings({
                                                ...systemSettings,
                                                maintenanceMode: e.target.checked
                                            })}
                                            className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <div>
                                            <span className="text-sm font-semibold text-gray-900 dark:text-white">Maintenance Mode</span>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">Temporarily disable
                                                new application submissions</p>
                                        </div>
                                    </label>
                                </div>
                            </div>
                        )}

                        {/* Risk Settings */}
                        {activeTab === 'risk' && (
                            <div className="space-y-6">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Risk Management
                                    Configuration</h2>

                                <div className="space-y-6">
                                    <div>
                                        <label
                                            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Low Risk Threshold (0-100)
                                        </label>
                                        <div className="flex items-center gap-4">
                                            <input
                                                type="range"
                                                min="0"
                                                max="100"
                                                value={riskSettings.lowRiskThreshold}
                                                onChange={(e) => setRiskSettings({
                                                    ...riskSettings,
                                                    lowRiskThreshold: parseInt(e.target.value)
                                                })}
                                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                                            />
                                            <span
                                                className="w-16 text-center px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg font-bold">
                                                {riskSettings.lowRiskThreshold}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Applications below
                                            this score are considered low risk</p>
                                    </div>

                                    <div>
                                        <label
                                            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Medium Risk Threshold (0-100)
                                        </label>
                                        <div className="flex items-center gap-4">
                                            <input
                                                type="range"
                                                min="0"
                                                max="100"
                                                value={riskSettings.mediumRiskThreshold}
                                                onChange={(e) => setRiskSettings({
                                                    ...riskSettings,
                                                    mediumRiskThreshold: parseInt(e.target.value)
                                                })}
                                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                                            />
                                            <span
                                                className="w-16 text-center px-3 py-1.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 rounded-lg font-bold">
                                                {riskSettings.mediumRiskThreshold}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Applications
                                            between low and this score are medium risk</p>
                                    </div>

                                    <div>
                                        <label
                                            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            High Risk Threshold (0-100)
                                        </label>
                                        <div className="flex items-center gap-4">
                                            <input
                                                type="range"
                                                min="0"
                                                max="100"
                                                value={riskSettings.highRiskThreshold}
                                                onChange={(e) => setRiskSettings({
                                                    ...riskSettings,
                                                    highRiskThreshold: parseInt(e.target.value)
                                                })}
                                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                                            />
                                            <span
                                                className="w-16 text-center px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg font-bold">
                                                {riskSettings.highRiskThreshold}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Applications above
                                            this score are considered high risk</p>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={riskSettings.autoApproveOnLowRisk}
                                            onChange={(e) => setRiskSettings({
                                                ...riskSettings,
                                                autoApproveOnLowRisk: e.target.checked
                                            })}
                                            className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <div>
                                            <span className="text-sm font-semibold text-gray-900 dark:text-white">Auto-Approve Low Risk</span>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">Automatically
                                                approve applications classified as low risk</p>
                                        </div>
                                    </label>

                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={riskSettings.requireManualReviewOnMediumRisk}
                                            onChange={(e) => setRiskSettings({
                                                ...riskSettings,
                                                requireManualReviewOnMediumRisk: e.target.checked
                                            })}
                                            className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <div>
                                            <span className="text-sm font-semibold text-gray-900 dark:text-white">Manual Review for Medium Risk</span>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">Require manual
                                                review for medium risk applications</p>
                                        </div>
                                    </label>

                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={riskSettings.autoRejectOnHighRisk}
                                            onChange={(e) => setRiskSettings({
                                                ...riskSettings,
                                                autoRejectOnHighRisk: e.target.checked
                                            })}
                                            className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <div>
                                            <span className="text-sm font-semibold text-gray-900 dark:text-white">Auto-Reject High Risk</span>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">Automatically reject
                                                applications classified as high risk</p>
                                        </div>
                                    </label>
                                </div>
                            </div>
                        )}

                        {/* Notification Settings */}
                        {activeTab === 'notifications' && (
                            <div className="space-y-6">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Notification
                                    Preferences</h2>

                                <div className="space-y-4">
                                    <div
                                        className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-200 dark:border-indigo-800">
                                        <h3 className="font-semibold text-indigo-900 dark:text-indigo-300 mb-3">General
                                            Notifications</h3>
                                        <div className="space-y-3">
                                            <label className="flex items-center gap-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={notificationSettings.emailNotificationsEnabled}
                                                    onChange={(e) => setNotificationSettings({
                                                        ...notificationSettings,
                                                        emailNotificationsEnabled: e.target.checked
                                                    })}
                                                    className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                />
                                                <div>
                                                    <span
                                                        className="text-sm font-semibold text-gray-900 dark:text-white">Email Notifications</span>
                                                    <p className="text-xs text-gray-600 dark:text-gray-400">Send email
                                                        notifications to applicants</p>
                                                </div>
                                            </label>

                                            <label className="flex items-center gap-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={notificationSettings.smsNotificationsEnabled}
                                                    onChange={(e) => setNotificationSettings({
                                                        ...notificationSettings,
                                                        smsNotificationsEnabled: e.target.checked
                                                    })}
                                                    className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                />
                                                <div>
                                                    <span
                                                        className="text-sm font-semibold text-gray-900 dark:text-white">SMS Notifications</span>
                                                    <p className="text-xs text-gray-600 dark:text-gray-400">Send SMS
                                                        notifications to applicants (requires phone)</p>
                                                </div>
                                            </label>
                                        </div>
                                    </div>

                                    <div
                                        className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                                        <h3 className="font-semibold text-green-900 dark:text-green-300 mb-3">Application
                                            Status Notifications</h3>
                                        <div className="space-y-3">
                                            <label className="flex items-center gap-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={notificationSettings.sendApprovalEmails}
                                                    onChange={(e) => setNotificationSettings({
                                                        ...notificationSettings,
                                                        sendApprovalEmails: e.target.checked
                                                    })}
                                                    className="w-5 h-5 rounded border-gray-300 text-green-600 focus:ring-green-500"
                                                />
                                                <span className="text-sm font-semibold text-gray-900 dark:text-white">Send Approval Notifications</span>
                                            </label>

                                            <label className="flex items-center gap-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={notificationSettings.sendRejectionEmails}
                                                    onChange={(e) => setNotificationSettings({
                                                        ...notificationSettings,
                                                        sendRejectionEmails: e.target.checked
                                                    })}
                                                    className="w-5 h-5 rounded border-gray-300 text-green-600 focus:ring-green-500"
                                                />
                                                <span className="text-sm font-semibold text-gray-900 dark:text-white">Send Rejection Notifications</span>
                                            </label>

                                            <label className="flex items-center gap-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={notificationSettings.sendPendingEmails}
                                                    onChange={(e) => setNotificationSettings({
                                                        ...notificationSettings,
                                                        sendPendingEmails: e.target.checked
                                                    })}
                                                    className="w-5 h-5 rounded border-gray-300 text-green-600 focus:ring-green-500"
                                                />
                                                <span className="text-sm font-semibold text-gray-900 dark:text-white">Send Pending Review Notifications</span>
                                            </label>
                                        </div>
                                    </div>

                                    <div
                                        className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                                        <h3 className="font-semibold text-amber-900 dark:text-amber-300 mb-3">Admin
                                            Notifications</h3>
                                        <label className="flex items-center gap-3 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={notificationSettings.notifyAdminsOnHighRisk}
                                                onChange={(e) => setNotificationSettings({
                                                    ...notificationSettings,
                                                    notifyAdminsOnHighRisk: e.target.checked
                                                })}
                                                className="w-5 h-5 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                                            />
                                            <div>
                                                <span className="text-sm font-semibold text-gray-900 dark:text-white">Notify on High Risk Applications</span>
                                                <p className="text-xs text-gray-600 dark:text-gray-400">Alert admins
                                                    when high-risk applications are submitted</p>
                                            </div>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Security Settings */}
                        {activeTab === 'security' && (
                            <div className="space-y-6">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Security
                                    Configuration</h2>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label
                                            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Password Expiry (days)
                                        </label>
                                        <input
                                            type="number"
                                            value={securitySettings.passwordExpiryDays}
                                            onChange={(e) => setSecuritySettings({
                                                ...securitySettings,
                                                passwordExpiryDays: parseInt(e.target.value)
                                            })}
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Max Login Attempts
                                        </label>
                                        <input
                                            type="number"
                                            value={securitySettings.maxLoginAttempts}
                                            onChange={(e) => setSecuritySettings({
                                                ...securitySettings,
                                                maxLoginAttempts: parseInt(e.target.value)
                                            })}
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Session Duration (hours)
                                        </label>
                                        <input
                                            type="number"
                                            value={securitySettings.sessionDurationHours}
                                            onChange={(e) => setSecuritySettings({
                                                ...securitySettings,
                                                sessionDurationHours: parseInt(e.target.value)
                                            })}
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={securitySettings.twoFactorRequired}
                                            onChange={(e) => setSecuritySettings({
                                                ...securitySettings,
                                                twoFactorRequired: e.target.checked
                                            })}
                                            className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <div>
                                            <span className="text-sm font-semibold text-gray-900 dark:text-white">Require Two-Factor Authentication</span>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">Force all admin
                                                users to enable 2FA</p>
                                        </div>
                                    </label>

                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={securitySettings.ipWhitelistEnabled}
                                            onChange={(e) => setSecuritySettings({
                                                ...securitySettings,
                                                ipWhitelistEnabled: e.target.checked
                                            })}
                                            className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <div>
                                            <span className="text-sm font-semibold text-gray-900 dark:text-white">Enable IP Whitelisting</span>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">Restrict admin
                                                access to specific IP addresses</p>
                                        </div>
                                    </label>
                                </div>

                                <div
                                    className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
                                    <div className="flex items-start gap-3">
                                        <svg className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0"
                                             fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                                        </svg>
                                        <div>
                                            <h4 className="text-sm font-bold text-red-900 dark:text-red-200 mb-1">Security
                                                Warning</h4>
                                            <p className="text-xs text-red-700 dark:text-red-300">
                                                Changing security settings may affect all users. Make sure you
                                                understand the implications before saving.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>

                {/* Save Button */}
                <motion.div
                    initial={{opacity: 0, y: 20}}
                    animate={{opacity: 1, y: 0}}
                    transition={{delay: 0.2}}
                    className="mt-6 flex justify-end"
                >
                    <button
                        onClick={handleSaveSettings}
                        disabled={isSaving}
                        className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {isSaving ? (
                            <>
                                <motion.div
                                    animate={{rotate: 360}}
                                    transition={{duration: 1, repeat: Infinity, ease: "linear"}}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                                    </svg>
                                </motion.div>
                                Saving...
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M5 13l4 4L19 7"/>
                                </svg>
                                Save All Settings
                            </>
                        )}
                    </button>
                </motion.div>
            </div>
        </div>
    );
};

export default SettingsPage;