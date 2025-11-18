import { useContext } from 'react';
import toast from 'react-hot-toast';

/**
 * Safe Toast Hook
 * 
 * This hook provides toast notifications that never throw errors,
 * even when ToastProvider context is unavailable.
 * 
 * It uses react-hot-toast as a fallback, which works globally
 * without requiring a provider context.
 */

interface SafeToastReturn {
  success: (message: string, duration?: number) => void;
  error: (message: string, duration?: number) => void;
  warning: (message: string, duration?: number) => void;
  info: (message: string, duration?: number) => void;
  showToast: (message: string, type: 'success' | 'error' | 'warning' | 'info', duration?: number) => void;
}

export const useSafeToast = (): SafeToastReturn => {
  // Always use react-hot-toast which doesn't require a provider
  // and works globally throughout the app
  
  const success = (message: string, duration?: number) => {
    toast.success(message, { duration: duration || 3000 });
  };

  const error = (message: string, duration?: number) => {
    toast.error(message, { duration: duration || 4000 });
  };

  const warning = (message: string, duration?: number) => {
    toast(message, { 
      icon: '⚠️',
      duration: duration || 3500,
      style: {
        background: '#f59e0b',
        color: '#fff',
      }
    });
  };

  const info = (message: string, duration?: number) => {
    toast(message, { 
      icon: 'ℹ️',
      duration: duration || 3000,
      style: {
        background: '#3b82f6',
        color: '#fff',
      }
    });
  };

  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info', duration?: number) => {
    switch (type) {
      case 'success':
        success(message, duration);
        break;
      case 'error':
        error(message, duration);
        break;
      case 'warning':
        warning(message, duration);
        break;
      case 'info':
        info(message, duration);
        break;
    }
  };

  return {
    success,
    error,
    warning,
    info,
    showToast,
  };
};
