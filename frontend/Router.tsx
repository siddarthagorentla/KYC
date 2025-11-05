import React from 'react';
import {BrowserRouter, Routes, Route, useParams} from 'react-router-dom';
import LandingPage from './components/LandingPage';
import App from './App';
import Admin from './admin/Admin';
import ApplicationStatusTracker from './components/ApplicationStatusTracker';

const StatusPage: React.FC = () => {
    const {applicationId} = useParams<{ applicationId: string }>();
    return (
        <div
            className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950 py-12">
            <ApplicationStatusTracker applicationId={applicationId || ''}/>
        </div>
    );
};

const Router: React.FC = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<LandingPage/>}/>
                <Route path="/kyc" element={<App/>}/>
                <Route path="/customer" element={<App/>}/>
                <Route path="/admin/*" element={<Admin/>}/>
                <Route path="/status/:applicationId" element={<StatusPage/>}/>
            </Routes>
        </BrowserRouter>
    );
};

export default Router;
