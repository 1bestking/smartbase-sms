import React, { useEffect } from 'react';
import { useBranding } from '../../src/context/BrandingContext';

interface BrandingWrapperProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * BrandingWrapper - Automatically applies school branding to all children
 * 
 * This component wraps sections of the app to ensure branding is applied
 * through CSS variables and inline styles. It responds to real-time
 * branding changes from the BrandingContext.
 */
const BrandingWrapper: React.FC<BrandingWrapperProps> = ({ children, className = '' }) => {
  const { branding, isLoading } = useBranding();

  useEffect(() => {
    if (!branding.loaded || isLoading) return;

    const root = document.documentElement;
    const colors = branding.colorScheme;

    if (colors) {
      // Apply comprehensive color scheme
      root.style.setProperty('--primary-color', colors.primaryColor);
      root.style.setProperty('--secondary-color', colors.secondaryColor);
      root.style.setProperty('--accent-color', colors.accentColor);
      root.style.setProperty('--background-color', colors.backgroundColor);
      root.style.setProperty('--surface-color', colors.surfaceColor);
      root.style.setProperty('--text-primary', colors.textPrimaryColor);
      root.style.setProperty('--text-secondary', colors.textSecondaryColor);
      root.style.setProperty('--border-color', colors.borderColor);
      root.style.setProperty('--success-color', colors.successColor);
      root.style.setProperty('--warning-color', colors.warningColor);
      root.style.setProperty('--error-color', colors.errorColor);
      root.style.setProperty('--info-color', colors.infoColor);
      
      // Generate primary color shades for Tailwind
      root.style.setProperty('--color-primary-50', lightenColor(colors.primaryColor, 95));
      root.style.setProperty('--color-primary-100', lightenColor(colors.primaryColor, 90));
      root.style.setProperty('--color-primary-200', lightenColor(colors.primaryColor, 75));
      root.style.setProperty('--color-primary-300', lightenColor(colors.primaryColor, 60));
      root.style.setProperty('--color-primary-400', lightenColor(colors.primaryColor, 40));
      root.style.setProperty('--color-primary-500', colors.primaryColor);
      root.style.setProperty('--color-primary-600', darkenColor(colors.primaryColor, 15));
      root.style.setProperty('--color-primary-700', darkenColor(colors.primaryColor, 25));
      root.style.setProperty('--color-primary-800', darkenColor(colors.primaryColor, 35));
      root.style.setProperty('--color-primary-900', darkenColor(colors.primaryColor, 45));
      
      // Apply secondary color shades
      root.style.setProperty('--color-secondary-50', lightenColor(colors.secondaryColor, 95));
      root.style.setProperty('--color-secondary-100', lightenColor(colors.secondaryColor, 90));
      root.style.setProperty('--color-secondary-200', lightenColor(colors.secondaryColor, 75));
      root.style.setProperty('--color-secondary-300', lightenColor(colors.secondaryColor, 60));
      root.style.setProperty('--color-secondary-400', lightenColor(colors.secondaryColor, 40));
      root.style.setProperty('--color-secondary-500', colors.secondaryColor);
      root.style.setProperty('--color-secondary-600', darkenColor(colors.secondaryColor, 15));
      root.style.setProperty('--color-secondary-700', darkenColor(colors.secondaryColor, 25));
      root.style.setProperty('--color-secondary-800', darkenColor(colors.secondaryColor, 35));
      root.style.setProperty('--color-secondary-900', darkenColor(colors.secondaryColor, 45));
    } else {
      // Fallback to basic colors
      root.style.setProperty('--primary-color', branding.primaryColor || '#6366f1');
      root.style.setProperty('--secondary-color', branding.secondaryColor || '#818cf8');
    }

    // Apply to body background
    document.body.style.backgroundColor = colors?.backgroundColor || '#f5f5f5';
  }, [branding, isLoading]);

  // Color utility functions
  const lightenColor = (color: string, percent: number): string => {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255))
      .toString(16).slice(1);
  };

  const darkenColor = (color: string, percent: number): string => {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) - amt;
    const G = (num >> 8 & 0x00FF) - amt;
    const B = (num & 0x0000FF) - amt;
    return '#' + (0x1000000 + (R > 0 ? R : 0) * 0x10000 +
      (G > 0 ? G : 0) * 0x100 +
      (B > 0 ? B : 0))
      .toString(16).slice(1);
  };

  return (
    <div className={`branding-wrapper ${className}`}>
      {children}
    </div>
  );
};

export default BrandingWrapper;
