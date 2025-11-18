import './index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
// FIX: Corrected import path for App component.
import App from './App';
import { AuthProvider } from './src/context/AuthContext';
import { BrandingProvider } from './src/context/BrandingContext';
import { ToastProvider } from './src/components/ui/ToastProvider';
import ErrorBoundary from './components/ui/ErrorBoundary';
import GlobalBrandingWrapper from './components/branding/GlobalBrandingWrapper';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <BrandingProvider>
          <GlobalBrandingWrapper>
            <ToastProvider>
              <App />
            </ToastProvider>
          </GlobalBrandingWrapper>
        </BrandingProvider>
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
