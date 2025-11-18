import { useBranding } from '../src/context/BrandingContext';
import { useMemo } from 'react';

/**
 * Hook to generate dynamic style objects based on school branding
 * Use this when you need inline styles with branding colors
 */
export const useDynamicBranding = () => {
  const { branding } = useBranding();

  const brandedStyles = useMemo(() => {
    const colors = branding.colorScheme;
    
    if (!colors) {
      return {
        primaryBg: { backgroundColor: branding.primaryColor },
        secondaryBg: { backgroundColor: branding.secondaryColor },
        primaryText: { color: branding.primaryColor },
        secondaryText: { color: branding.secondaryColor },
        gradient: { 
          background: `linear-gradient(135deg, ${branding.primaryColor}, ${branding.secondaryColor})` 
        },
        gradientReverse: { 
          background: `linear-gradient(135deg, ${branding.secondaryColor}, ${branding.primaryColor})` 
        },
      };
    }

    return {
      // Background styles
      primaryBg: { backgroundColor: colors.primaryColor },
      secondaryBg: { backgroundColor: colors.secondaryColor },
      accentBg: { backgroundColor: colors.accentColor },
      surfaceBg: { backgroundColor: colors.surfaceColor },
      pageBg: { backgroundColor: colors.backgroundColor },
      
      // Text styles
      primaryText: { color: colors.primaryColor },
      secondaryText: { color: colors.secondaryColor },
      accentText: { color: colors.accentColor },
      textPrimary: { color: colors.textPrimaryColor },
      textSecondary: { color: colors.textSecondaryColor },
      
      // Border styles
      primaryBorder: { borderColor: colors.primaryColor },
      secondaryBorder: { borderColor: colors.secondaryColor },
      customBorder: { borderColor: colors.borderColor },
      
      // Status styles
      successBg: { backgroundColor: colors.successColor },
      warningBg: { backgroundColor: colors.warningColor },
      errorBg: { backgroundColor: colors.errorColor },
      infoBg: { backgroundColor: colors.infoColor },
      
      // Gradient styles
      gradient: { 
        background: `linear-gradient(135deg, ${colors.primaryColor}, ${colors.secondaryColor})` 
      },
      gradientReverse: { 
        background: `linear-gradient(135deg, ${colors.secondaryColor}, ${colors.primaryColor})` 
      },
      gradientVertical: { 
        background: `linear-gradient(to bottom, ${colors.primaryColor}, ${colors.secondaryColor})` 
      },
      gradientAccent: { 
        background: `linear-gradient(135deg, ${colors.accentColor}, ${colors.primaryColor})` 
      },
      
      // Shadow styles with primary color
      primaryShadow: { 
        boxShadow: `0 10px 25px -5px ${colors.primaryColor}40, 0 8px 10px -6px ${colors.primaryColor}30` 
      },
      
      // Hover effects (for inline styles)
      hoverPrimary: {
        transition: 'all 0.2s ease',
        cursor: 'pointer',
      }
    };
  }, [branding]);

  return {
    branding,
    styles: brandedStyles,
    colors: branding.colorScheme || {
      primaryColor: branding.primaryColor,
      secondaryColor: branding.secondaryColor,
    }
  };
};

/**
 * Hook to generate branded class names
 * Use this to apply branding-aware Tailwind classes
 */
export const useBrandedClasses = () => {
  const { branding } = useBranding();

  const classes = useMemo(() => ({
    // Button classes
    primaryBtn: 'bg-primary-500 hover:bg-primary-600 active:bg-primary-700 text-white',
    secondaryBtn: 'bg-secondary-500 hover:bg-secondary-600 text-white',
    accentBtn: 'bg-accent-500 hover:bg-accent-600 text-white',
    
    // Badge classes
    primaryBadge: 'bg-primary-100 text-primary-700 border border-primary-200',
    successBadge: 'bg-green-100 text-green-700 border border-green-200',
    warningBadge: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
    errorBadge: 'bg-red-100 text-red-700 border border-red-200',
    infoBadge: 'bg-blue-100 text-blue-700 border border-blue-200',
    
    // Card classes
    card: 'bg-surface border-custom rounded-lg shadow-sm',
    cardHover: 'bg-surface border-custom rounded-lg shadow-sm hover:shadow-md transition-shadow',
    
    // Text classes
    heading: 'text-primary font-bold',
    subheading: 'text-secondary',
    bodyText: 'text-neutral-700 dark:text-neutral-300',
    
    // Link classes
    link: 'text-primary-500 hover:text-primary-600 underline',
    
    // Input classes
    input: 'border-custom bg-surface text-primary focus:ring-primary-500 focus:border-primary-500',
    
    // Status classes
    statusSuccess: 'text-success bg-green-50 border-success',
    statusWarning: 'text-warning bg-yellow-50 border-warning',
    statusError: 'text-error bg-red-50 border-error',
    statusInfo: 'text-info bg-blue-50 border-info',
  }), [branding]);

  return classes;
};
