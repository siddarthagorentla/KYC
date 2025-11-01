// Router.tsx

import React from 'react';
import App from './App';
import Admin from './admin/Admin';
import LandingPage from './components/LandingPage';

const Router: React.FC = () => {
    // Simple routing based on URL path
    const path = window.location.pathname;

    if (path.startsWith('/admin')) {
        return <Admin/>;
    }

    if (path.startsWith('/customer')) {
        return <App/>;
    }

    return <LandingPage/>;
};

export default Router;
