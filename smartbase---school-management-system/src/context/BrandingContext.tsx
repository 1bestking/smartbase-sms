import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from './AuthContext';

interface LoginCustomization {
  layout: 'split' | 'centered' | 'overlay' | 'minimalist';
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  backgroundImages: string[];
  slideshowInterval: number;
  welcomeText: string;
  showLogo: boolean;
  logoPosition: 'top' | 'center' | 'left';
  showMotto: boolean;
  customCSS: string;
}

interface ColorScheme {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
  borderColor: string;
  successColor: string;
  warningColor: string;
  errorColor: string;
  infoColor: string;
}

interface SchoolBranding {
  schoolId: string;
  schoolName: string;
  logo: string;
  motto: string;
  primaryColor: string;
  secondaryColor: string;
  colorScheme?: ColorScheme;
  loginCustomization: LoginCustomization;
  loaded: boolean;
}

interface BrandingContextType {
  branding: SchoolBranding;
  loadBranding: (schoolId: string) => Promise<void>;
  updateBranding: (updates: Partial<SchoolBranding>) => void;
  isLoading: boolean;
}

const defaultBranding: SchoolBranding = {
  schoolId: '',
  schoolName: 'SmartBase',
  logo: '',
  motto: 'Excellence in Education',
  primaryColor: '#6366f1',
  secondaryColor: '#818cf8',
  loginCustomization: {
    layout: 'split',
    primaryColor: '#6366f1',
    secondaryColor: '#818cf8',
    backgroundColor: '#ffffff',
    backgroundImages: [],
    slideshowInterval: 5000,
    welcomeText: 'Welcome to SmartBase',
    showLogo: true,
    logoPosition: 'top',
    showMotto: true,
    customCSS: ''
  },
  loaded: false
};

const BrandingContext = createContext<BrandingContextType | undefined>(undefined);

export const BrandingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [branding, setBranding] = useState<SchoolBranding>(defaultBranding);
  const [isLoading, setIsLoading] = useState(false);

  const applyColorScheme = (schoolData: any) => {
    const colors = schoolData.colorScheme;
    if (colors) {
      // Apply comprehensive color scheme
      document.documentElement.style.setProperty('--primary-color', colors.primaryColor);
      document.documentElement.style.setProperty('--secondary-color', colors.secondaryColor);
      document.documentElement.style.setProperty('--accent-color', colors.accentColor);
      document.documentElement.style.setProperty('--background-color', colors.backgroundColor);
      document.documentElement.style.setProperty('--surface-color', colors.surfaceColor);
      document.documentElement.style.setProperty('--text-primary', colors.textPrimaryColor);
      document.documentElement.style.setProperty('--text-secondary', colors.textSecondaryColor);
      document.documentElement.style.setProperty('--border-color', colors.borderColor);
      document.documentElement.style.setProperty('--success-color', colors.successColor);
      document.documentElement.style.setProperty('--warning-color', colors.warningColor);
      document.documentElement.style.setProperty('--error-color', colors.errorColor);
      document.documentElement.style.setProperty('--info-color', colors.infoColor);
      
      // Apply to Tailwind classes via CSS variables
      document.documentElement.style.setProperty('--color-primary-50', lightenColor(colors.primaryColor, 95));
      document.documentElement.style.setProperty('--color-primary-100', lightenColor(colors.primaryColor, 90));
      document.documentElement.style.setProperty('--color-primary-200', lightenColor(colors.primaryColor, 75));
      document.documentElement.style.setProperty('--color-primary-300', lightenColor(colors.primaryColor, 60));
      document.documentElement.style.setProperty('--color-primary-400', lightenColor(colors.primaryColor, 40));
      document.documentElement.style.setProperty('--color-primary-500', colors.primaryColor);
      document.documentElement.style.setProperty('--color-primary-600', darkenColor(colors.primaryColor, 15));
      document.documentElement.style.setProperty('--color-primary-700', darkenColor(colors.primaryColor, 25));
      document.documentElement.style.setProperty('--color-primary-800', darkenColor(colors.primaryColor, 35));
      document.documentElement.style.setProperty('--color-primary-900', darkenColor(colors.primaryColor, 45));
    } else {
      // Fallback to basic colors
      document.documentElement.style.setProperty('--primary-color', schoolData.primaryColor || '#6366f1');
      document.documentElement.style.setProperty('--secondary-color', schoolData.secondaryColor || '#818cf8');
    }
  };

  const loadBranding = async (schoolId: string) => {
    if (!schoolId) return;

    try {
      setIsLoading(true);
      
      // Set up real-time listener for branding changes
      const schoolRef = doc(db, 'schools', schoolId);
      const unsubscribe = onSnapshot(schoolRef, (schoolDoc) => {
        if (schoolDoc.exists()) {
          const schoolData = schoolDoc.data();
          
          const newBranding = {
            schoolId,
            schoolName: schoolData.name || 'SmartBase',
            logo: schoolData.logo || '',
            motto: schoolData.motto || 'Excellence in Education',
            primaryColor: schoolData.primaryColor || '#6366f1',
            secondaryColor: schoolData.secondaryColor || '#818cf8',
            colorScheme: schoolData.colorScheme,
            loginCustomization: schoolData.loginCustomization || defaultBranding.loginCustomization,
            loaded: true
          };
          
          setBranding(newBranding);
          
          // Apply color scheme immediately
          applyColorScheme(schoolData);
          
          // Update page title and favicon
          document.title = `${schoolData.name || 'SmartBase'} - School Management`;
          
          if (schoolData.logo) {
            updateFavicon(schoolData.logo);
          }
          
          setIsLoading(false);
        }
      }, (error) => {
        console.warn('Branding data not accessible (expected if not logged in):', error.code);
        // Gracefully fall back to defaults - don't block UI
        setBranding({ ...defaultBranding, schoolId, loaded: true });
        setIsLoading(false);
      });
      
      // Return cleanup function
      return () => unsubscribe();
    } catch (error) {
      console.error('Error loading branding:', error);
      setIsLoading(false);
    }
  };

  const updateFavicon = (logoUrl: string) => {
    const link: HTMLLinkElement = document.querySelector("link[rel*='icon']") || document.createElement('link');
    link.type = 'image/x-icon';
    link.rel = 'shortcut icon';
    link.href = logoUrl;
    document.getElementsByTagName('head')[0].appendChild(link);
  };
  
  // Color utility functions for generating shades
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

  const updateBranding = (updates: Partial<SchoolBranding>) => {
    setBranding(prev => ({ ...prev, ...updates }));
  };

  // Auto-load branding when user logs in
  useEffect(() => {
    if (user?.schoolId && !branding.loaded) {
      loadBranding(user.schoolId);
    }
  }, [user?.schoolId]);

  return (
    <BrandingContext.Provider value={{ branding, loadBranding, updateBranding, isLoading }}>
      {children}
    </BrandingContext.Provider>
  );
};

export const useBranding = () => {
  const context = useContext(BrandingContext);
  if (context === undefined) {
    throw new Error('useBranding must be used within a BrandingProvider');
  }
  return context;
};
