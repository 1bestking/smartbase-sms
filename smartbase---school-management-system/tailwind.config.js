/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./App.tsx",
    "./index.tsx",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./context/**/*.{js,ts,jsx,tsx}",
    "./utils/**/*.{js,ts,jsx,tsx}",
  ],
  // Dark mode removed - using admin branding only
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      colors: {
        // Dynamic primary colors from CSS variables
        primary: {
          50: 'var(--color-primary-50, #eef2ff)',
          100: 'var(--color-primary-100, #e0e7ff)',
          200: 'var(--color-primary-200, #c7d2fe)',
          300: 'var(--color-primary-300, #a5b4fc)',
          400: 'var(--color-primary-400, #818cf8)',
          500: 'var(--primary-color, #6366f1)',
          600: 'var(--color-primary-600, #4f46e5)',
          700: 'var(--color-primary-700, #4338ca)',
          800: 'var(--color-primary-800, #3730a3)',
          900: 'var(--color-primary-900, #312e81)',
        },
        secondary: {
          50: 'var(--color-secondary-50, #eef2ff)',
          100: 'var(--color-secondary-100, #e0e7ff)',
          200: 'var(--color-secondary-200, #c7d2fe)',
          300: 'var(--color-secondary-300, #a5b4fc)',
          400: 'var(--color-secondary-400, #818cf8)',
          500: 'var(--secondary-color, #818cf8)',
          600: 'var(--color-secondary-600, #6366f1)',
          700: 'var(--color-secondary-700, #4f46e5)',
          800: 'var(--color-secondary-800, #4338ca)',
          900: 'var(--color-secondary-900, #3730a3)',
        },
        accent: {
          50: 'var(--color-accent-50, #f5f3ff)',
          100: 'var(--color-accent-100, #ede9fe)',
          200: 'var(--color-accent-200, #ddd6fe)',
          300: 'var(--color-accent-300, #c4b5fd)',
          400: 'var(--color-accent-400, #a78bfa)',
          500: 'var(--accent-color, #a5b4fc)',
          600: 'var(--color-accent-600, #8b5cf6)',
          700: 'var(--color-accent-700, #7c3aed)',
          800: 'var(--color-accent-800, #6d28d9)',
          900: 'var(--color-accent-900, #5b21b6)',
        },
        neutral: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        },
        // Status colors from CSS variables
        success: 'var(--success-color, #10b981)',
        warning: 'var(--warning-color, #f59e0b)',
        error: 'var(--error-color, #ef4444)',
        info: 'var(--info-color, #3b82f6)',
        // Additional branded colors
        branded: {
          primary: 'var(--primary-color, #6366f1)',
          secondary: 'var(--secondary-color, #818cf8)',
          accent: 'var(--accent-color, #a5b4fc)',
          surface: 'var(--surface-color, #ffffff)',
          background: 'var(--background-color, #f5f5f5)',
        },
      },
      backgroundColor: {
        'page': 'var(--background-color, #f5f5f5)',
        'surface': 'var(--surface-color, #ffffff)',
        'branded-primary': 'var(--primary-color, #6366f1)',
        'branded-secondary': 'var(--secondary-color, #818cf8)',
        'branded-accent': 'var(--accent-color, #a5b4fc)',
      },
      textColor: {
        'primary': 'var(--text-primary, #1f2937)',
        'secondary': 'var(--text-secondary, #6b7280)',
        'branded': 'var(--primary-color, #6366f1)',
        'branded-secondary': 'var(--secondary-color, #818cf8)',
      },
      borderColor: {
        'custom': 'var(--border-color, #e5e7eb)',
        'branded': 'var(--primary-color, #6366f1)',
        'branded-secondary': 'var(--secondary-color, #818cf8)',
      },
      ringColor: {
        'branded': 'var(--primary-color, #6366f1)',
      },
      gradientColorStops: {
        'branded-start': 'var(--primary-color, #6366f1)',
        'branded-end': 'var(--secondary-color, #818cf8)',
      }
    }
  },
  plugins: [],
}
