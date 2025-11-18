/**
 * Color palette for the modern teacher dashboard
 */
export const colorPalette = {
  primary: {
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    solid: '#667eea',
    light: '#a8b4f5',
    dark: '#4c5fd5'
  },
  secondary: {
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    solid: '#f093fb',
    light: '#ffc1f3',
    dark: '#d871e3'
  },
  success: {
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    solid: '#4facfe',
    light: '#a1e3ff',
    dark: '#0891d9'
  },
  warning: {
    gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    solid: '#fa709a',
    light: '#ffc4d4',
    dark: '#e75480'
  },
  danger: {
    gradient: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
    solid: '#ff6b6b',
    light: '#ffa5a5',
    dark: '#e63946'
  },
  info: {
    gradient: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    solid: '#30cfd0',
    light: '#87e8e9',
    dark: '#1ba5a6'
  },
  glass: {
    light: 'rgba(255, 255, 255, 0.1)',
    medium: 'rgba(255, 255, 255, 0.15)',
    heavy: 'rgba(255, 255, 255, 0.25)',
    border: 'rgba(255, 255, 255, 0.2)',
  }
};

/**
 * Animation utilities
 */
export const animations = {
  fadeInUp: 'animate-[fadeInUp_0.5s_ease-out]',
  slideInRight: 'animate-[slideInRight_0.4s_ease-out]',
  slideInLeft: 'animate-[slideInLeft_0.4s_ease-out]',
  scaleIn: 'animate-[scaleIn_0.3s_ease-out]',
  float: 'animate-[float_3s_ease-in-out_infinite]',
  pulseGlow: 'animate-[pulse-glow_2s_ease-in-out_infinite]',
  bounce: 'animate-bounce',
  spin: 'animate-spin',
  ping: 'animate-ping',
  pulse: 'animate-pulse',
};

/**
 * Shadow utilities for 3D effects
 */
export const shadows = {
  glass: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
  glassHeavy: '0 12px 48px 0 rgba(31, 38, 135, 0.5)',
  neumorphic: '20px 20px 60px #d1d9e6, -20px -20px 60px #ffffff',
  elevated: '0 10px 40px rgba(0, 0, 0, 0.1)',
  floating: '0 20px 60px rgba(0, 0, 0, 0.15)',
  inner: 'inset 0 2px 4px rgba(0, 0, 0, 0.06)',
};

/**
 * Backdrop blur utilities
 */
export const blurs = {
  light: 'backdrop-blur-sm',
  medium: 'backdrop-blur-md',
  heavy: 'backdrop-blur-lg',
  extraHeavy: 'backdrop-blur-xl',
};

/**
 * Spacing utilities
 */
export const spacing = {
  xs: '0.5rem',    // 8px
  sm: '0.75rem',   // 12px
  md: '1rem',      // 16px
  lg: '1.5rem',    // 24px
  xl: '2rem',      // 32px
  '2xl': '3rem',   // 48px
  '3xl': '4rem',   // 64px
};

/**
 * Border radius utilities
 */
export const borderRadius = {
  sm: '0.25rem',   // 4px
  md: '0.5rem',    // 8px
  lg: '0.75rem',   // 12px
  xl: '1rem',      // 16px
  '2xl': '1.5rem', // 24px
  '3xl': '2rem',   // 32px
  full: '9999px',
};

/**
 * Typography utilities
 */
export const typography = {
  fontSize: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    base: '1rem',     // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '1.875rem',// 30px
    '4xl': '2.25rem', // 36px
    '5xl': '3rem',    // 48px
  },
  fontWeight: {
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  }
};

/**
 * Transition utilities
 */
export const transitions = {
  fast: 'transition-all duration-150 ease-in-out',
  normal: 'transition-all duration-300 ease-in-out',
  slow: 'transition-all duration-500 ease-in-out',
};

/**
 * Status colors
 */
export const statusColors = {
  draft: {
    bg: 'bg-gray-100',
    text: 'text-gray-800',
    border: 'border-gray-300'
  },
  submitted: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-300'
  },
  approved: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-300'
  },
  rejected: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-300'
  },
  published: {
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    border: 'border-purple-300'
  }
};
