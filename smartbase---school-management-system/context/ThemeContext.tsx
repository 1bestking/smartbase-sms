import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { generateCustomThemeStyles } from '../utils/colors';

type Theme = 'light' | 'dark' | 'custom';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    // Try to load saved theme from localStorage
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('app-theme') as Theme;
      return savedTheme || 'light';
    }
    return 'light';
  });

  const isDark = theme === 'dark';

  useEffect(() => {
    // Apply theme to document
    document.documentElement.classList.remove('light', 'dark', 'custom-theme');
    document.documentElement.classList.add(theme);

    // Save to localStorage
    localStorage.setItem('app-theme', theme);

    // Handle custom theme styles
    if (theme === 'custom') {
      const styleTag = document.getElementById('custom-theme-styles') || document.createElement('style');
      styleTag.id = 'custom-theme-styles';
      styleTag.innerHTML = generateCustomThemeStyles('#0ea5e9', '#f1f5f9');
      document.head.appendChild(styleTag);
    } else {
      // Remove custom theme styles if switching away from custom theme
      const styleTag = document.getElementById('custom-theme-styles');
      if (styleTag) {
        styleTag.remove();
      }
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
};
