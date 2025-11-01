import React from 'react';
import {createRoot} from 'react-dom/client';
import './index.css';
import Router from './Router';
import { KYCProvider } from './context/KYCContext'; // Import the provider

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = createRoot(rootElement);
root.render(
  <React.StrictMode>
      <KYCProvider> {/* Wrap the Router component here */}
          <Router/>
    </KYCProvider>
  </React.StrictMode>
);