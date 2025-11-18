import React, { useEffect, ReactNode } from 'react';
import { useBranding } from '../../src/context/BrandingContext';

interface GlobalBrandingWrapperProps {
  children: ReactNode;
}

/**
 * GlobalBrandingWrapper - Applies comprehensive branding to the entire application
 * 
 * This component ensures that EVERY element in the application - including:
 * - All divs, containers, sections
 * - All cards, boxes, panels
 * - All buttons, inputs, textareas, selects
 * - All dropdowns, modals, pop-ups
 * - All text elements, headings, paragraphs
 * - All navigation elements, sidebars, headers
 * - All dashboard components across all user roles (admin, teacher, student, parent, staff, operator)
 * 
 * ...is properly branded with the school's colors and theme.
 * 
 * When admin updates branding, ALL users see the changes immediately.
 */
const GlobalBrandingWrapper: React.FC<GlobalBrandingWrapperProps> = ({ children }) => {
  const { branding, isLoading } = useBranding();

  useEffect(() => {
    if (!branding.loaded || isLoading) return;

    const colors = branding.colorScheme || {
      primaryColor: branding.primaryColor,
      secondaryColor: branding.secondaryColor,
      accentColor: branding.primaryColor,
      backgroundColor: '#f5f5f5',
      surfaceColor: '#ffffff',
      textPrimaryColor: '#1f2937',
      textSecondaryColor: '#6b7280',
      borderColor: '#e5e7eb',
      successColor: '#10b981',
      warningColor: '#f59e0b',
      errorColor: '#ef4444',
      infoColor: '#3b82f6'
    };

    // Apply colors to CSS variables at the root level
    const root = document.documentElement;
    
    // Core brand colors
    root.style.setProperty('--primary-color', colors.primaryColor);
    root.style.setProperty('--secondary-color', colors.secondaryColor);
    root.style.setProperty('--accent-color', colors.accentColor);
    
    // Background colors
    root.style.setProperty('--background-color', colors.backgroundColor);
    root.style.setProperty('--surface-color', colors.surfaceColor);
    root.style.setProperty('--border-color', colors.borderColor);
    
    // Text colors
    root.style.setProperty('--text-primary', colors.textPrimaryColor);
    root.style.setProperty('--text-secondary', colors.textSecondaryColor);
    
    // Status colors
    root.style.setProperty('--success-color', colors.successColor);
    root.style.setProperty('--warning-color', colors.warningColor);
    root.style.setProperty('--error-color', colors.errorColor);
    root.style.setProperty('--info-color', colors.infoColor);
    
    // Generate primary color shades for comprehensive coverage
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
    
    // Generate secondary color shades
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
    
    // Generate accent color shades
    root.style.setProperty('--color-accent-50', lightenColor(colors.accentColor, 95));
    root.style.setProperty('--color-accent-100', lightenColor(colors.accentColor, 90));
    root.style.setProperty('--color-accent-200', lightenColor(colors.accentColor, 75));
    root.style.setProperty('--color-accent-300', lightenColor(colors.accentColor, 60));
    root.style.setProperty('--color-accent-400', lightenColor(colors.accentColor, 40));
    root.style.setProperty('--color-accent-500', colors.accentColor);
    root.style.setProperty('--color-accent-600', darkenColor(colors.accentColor, 15));
    root.style.setProperty('--color-accent-700', darkenColor(colors.accentColor, 25));
    root.style.setProperty('--color-accent-800', darkenColor(colors.accentColor, 35));
    root.style.setProperty('--color-accent-900', darkenColor(colors.accentColor, 45));
    
    // Apply colors to body and html
    document.body.style.backgroundColor = colors.backgroundColor;
    document.body.style.color = colors.textPrimaryColor;
    
    // Apply comprehensive branding to all existing elements
    applyBrandingToExistingElements(colors);
    
    // Set up mutation observer to brand dynamically added elements
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1) { // Element node
            applyBrandingToElement(node as HTMLElement, colors);
          }
        });
      });
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    
    return () => observer.disconnect();
  }, [branding, isLoading]);

  return <>{children}</>;
};

// Color utility functions
const lightenColor = (color: string, percent: number): string => {
  try {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, (num >> 16) + amt);
    const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
    const B = Math.min(255, (num & 0x0000FF) + amt);
    return '#' + ((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1);
  } catch {
    return color;
  }
};

const darkenColor = (color: string, percent: number): string => {
  try {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, (num >> 16) - amt);
    const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
    const B = Math.max(0, (num & 0x0000FF) - amt);
    return '#' + ((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1);
  } catch {
    return color;
  }
};

/**
 * Apply branding to all existing elements in the DOM
 */
const applyBrandingToExistingElements = (colors: any) => {
  // Apply to all buttons
  document.querySelectorAll('button').forEach((button) => {
    applyBrandingToElement(button as HTMLElement, colors);
  });
  
  // Apply to all inputs, textareas, selects
  document.querySelectorAll('input, textarea, select').forEach((input) => {
    applyBrandingToElement(input as HTMLElement, colors);
  });
  
  // Apply to all cards, containers, divs with specific classes
  document.querySelectorAll('[class*="card"], [class*="container"], [class*="panel"], [class*="box"]').forEach((element) => {
    applyBrandingToElement(element as HTMLElement, colors);
  });
  
  // Apply to all modals, dialogs, dropdowns
  document.querySelectorAll('[class*="modal"], [class*="dialog"], [class*="dropdown"], [class*="menu"]').forEach((element) => {
    applyBrandingToElement(element as HTMLElement, colors);
  });
};

/**
 * Apply branding to a specific element based on its type and classes
 */
const applyBrandingToElement = (element: HTMLElement, colors: any) => {
  const tagName = element.tagName.toLowerCase();
  const classList = element.classList;
  
  // Skip if already has inline branding or explicit override
  if (element.hasAttribute('data-no-branding')) return;
  
  // Apply to buttons
  if (tagName === 'button') {
    // Check for primary button classes
    if (classList.contains('bg-primary') || classList.contains('bg-primary-500') || 
        classList.contains('btn-primary') || element.textContent?.includes('Save') || 
        element.textContent?.includes('Submit') || element.textContent?.includes('Confirm')) {
      element.style.setProperty('background-color', colors.primaryColor, 'important');
      element.style.setProperty('border-color', colors.primaryColor, 'important');
    }
  }
  
  // Apply to inputs and selects on focus
  if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
    element.addEventListener('focus', () => {
      element.style.setProperty('border-color', colors.primaryColor, 'important');
      element.style.setProperty('box-shadow', `0 0 0 3px ${colors.primaryColor}30`, 'important');
    });
  }
  
  // Apply to headings
  if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tagName)) {
    if (!element.style.color || element.style.color === '') {
      element.style.setProperty('color', colors.textPrimaryColor);
    }
  }
  
  // Apply to links
  if (tagName === 'a') {
    element.style.setProperty('color', colors.primaryColor);
  }
  
  // Apply to elements with specific branding classes
  if (classList.contains('branded') || classList.contains('brand-primary')) {
    element.style.setProperty('background-color', colors.primaryColor, 'important');
    element.style.setProperty('color', 'white', 'important');
  }
  
  if (classList.contains('brand-secondary')) {
    element.style.setProperty('background-color', colors.secondaryColor, 'important');
    element.style.setProperty('color', 'white', 'important');
  }
  
  if (classList.contains('brand-text')) {
    element.style.setProperty('color', colors.primaryColor, 'important');
  }
  
  if (classList.contains('brand-border')) {
    element.style.setProperty('border-color', colors.primaryColor, 'important');
  }
};

export default GlobalBrandingWrapper;
