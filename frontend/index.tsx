// index.tsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { KYCProvider } from './context/KYCContext'; // Import the provider

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <KYCProvider> {/* Wrap the App component here */}
      <App />
    </KYCProvider>
  </React.StrictMode>
);