import React, { forwardRef, HTMLAttributes, ReactNode } from 'react';
import { useDynamicBranding } from '../../hooks/useDynamicBranding';

interface BrandedProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'surface' | 'accent' | 'gradient';
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
  shadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  border?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

// Branded Container - Main page container with branded background
export const BrandedContainer = forwardRef<HTMLDivElement, BrandedProps>(
  ({ children, className = '', variant = 'surface', rounded = 'none', shadow = 'none', border = false, padding = 'none', ...props }, ref) => {
    const { styles, colors } = useDynamicBranding();
    
    const paddingClasses = {
      none: '',
      sm: 'p-2',
      md: 'p-4',
      lg: 'p-6',
      xl: 'p-8',
    };
    
    const roundedClasses = {
      none: '',
      sm: 'rounded-sm',
      md: 'rounded-md',
      lg: 'rounded-lg',
      xl: 'rounded-xl',
      full: 'rounded-full',
    };
    
    const shadowClasses = {
      none: '',
      sm: 'shadow-sm',
      md: 'shadow-md',
      lg: 'shadow-lg',
      xl: 'shadow-xl',
    };
    
    const variantStyles = {
      primary: styles.primaryBg,
      secondary: styles.secondaryBg,
      surface: styles.surfaceBg,
      accent: styles.accentBg,
      gradient: styles.gradient,
    };
    
    const baseStyle = variant !== 'gradient' ? variantStyles[variant] : {};
    
    return (
      <div
        ref={ref}
        className={`${paddingClasses[padding]} ${roundedClasses[rounded]} ${shadowClasses[shadow]} ${border ? 'border' : ''} ${className}`}
        style={variant === 'gradient' ? variantStyles.gradient : baseStyle}
        {...props}
      >
        {children}
      </div>
    );
  }
);

BrandedContainer.displayName = 'BrandedContainer';

// Branded Card - Card component with branding
export const BrandedCard = forwardRef<HTMLDivElement, BrandedProps>(
  ({ children, className = '', variant = 'surface', rounded = 'lg', shadow = 'md', border = true, padding = 'lg', ...props }, ref) => {
    const { styles } = useDynamicBranding();
    
    const paddingClasses = {
      none: '',
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
      xl: 'p-8',
    };
    
    const roundedClasses = {
      none: '',
      sm: 'rounded-sm',
      md: 'rounded-md',
      lg: 'rounded-lg',
      xl: 'rounded-xl',
      full: 'rounded-full',
    };
    
    const shadowClasses = {
      none: '',
      sm: 'shadow-sm',
      md: 'shadow-md',
      lg: 'shadow-lg',
      xl: 'shadow-xl',
    };
    
    const variantStyles = {
      primary: styles.primaryBg,
      secondary: styles.secondaryBg,
      surface: styles.surfaceBg,
      accent: styles.accentBg,
      gradient: styles.gradient,
    };
    
    return (
      <div
        ref={ref}
        className={`${paddingClasses[padding]} ${roundedClasses[rounded]} ${shadowClasses[shadow]} ${border ? 'border border-gray-200 dark:border-gray-700' : ''} transition-all duration-200 hover:shadow-lg ${className}`}
        style={variant === 'gradient' ? variantStyles.gradient : variantStyles[variant]}
        {...props}
      >
        {children}
      </div>
    );
  }
);

BrandedCard.displayName = 'BrandedCard';

// Branded Header - Section headers with branding
interface BrandedHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  gradient?: boolean;
}

export const BrandedHeader = forwardRef<HTMLDivElement, BrandedHeaderProps>(
  ({ children, className = '', level = 2, gradient = false, ...props }, ref) => {
    const { styles } = useDynamicBranding();
    
    const Tag = `h${level}` as keyof JSX.IntrinsicElements;
    
    const levelClasses = {
      1: 'text-4xl font-bold',
      2: 'text-3xl font-bold',
      3: 'text-2xl font-semibold',
      4: 'text-xl font-semibold',
      5: 'text-lg font-medium',
      6: 'text-base font-medium',
    };
    
    return (
      <Tag
        ref={ref as any}
        className={`${levelClasses[level]} ${className}`}
        style={gradient ? { backgroundImage: styles.gradient.background, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' } : styles.primaryText}
        {...props}
      >
        {children}
      </Tag>
    );
  }
);

BrandedHeader.displayName = 'BrandedHeader';

// Branded Badge - Badges with branding
interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md' | 'lg';
}

export const BrandedBadge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ children, className = '', variant = 'primary', size = 'md', ...props }, ref) => {
    const { styles, colors } = useDynamicBranding();
    
    const sizeClasses = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-3 py-1 text-sm',
      lg: 'px-4 py-1.5 text-base',
    };
    
    const variantStyles = {
      primary: { backgroundColor: colors.primaryColor + '20', color: colors.primaryColor, borderColor: colors.primaryColor + '40' },
      secondary: { backgroundColor: colors.secondaryColor + '20', color: colors.secondaryColor, borderColor: colors.secondaryColor + '40' },
      success: styles.successBg,
      warning: styles.warningBg,
      error: styles.errorBg,
      info: styles.infoBg,
    };
    
    return (
      <span
        ref={ref}
        className={`inline-flex items-center justify-center rounded-full border font-medium ${sizeClasses[size]} ${className}`}
        style={variantStyles[variant]}
        {...props}
      >
        {children}
      </span>
    );
  }
);

BrandedBadge.displayName = 'BrandedBadge';

// Branded Button
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'gradient';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const BrandedButton = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, className = '', variant = 'primary', size = 'md', fullWidth = false, disabled = false, ...props }, ref) => {
    const { styles, colors } = useDynamicBranding();
    
    const sizeClasses = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg',
    };
    
    const baseClasses = 'font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';
    
    const variantClasses = {
      primary: `text-white ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90 active:scale-95'}`,
      secondary: `text-white ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90 active:scale-95'}`,
      outline: `bg-transparent border-2 ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-opacity-10 active:scale-95'}`,
      ghost: `bg-transparent ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-opacity-10 active:scale-95'}`,
      gradient: `text-white ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90 active:scale-95'}`,
    };
    
    const variantStyles = {
      primary: styles.primaryBg,
      secondary: styles.secondaryBg,
      outline: { ...styles.primaryText, ...styles.primaryBorder },
      ghost: styles.primaryText,
      gradient: styles.gradient,
    };
    
    return (
      <button
        ref={ref}
        className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
        style={variantStyles[variant]}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    );
  }
);

BrandedButton.displayName = 'BrandedButton';

// Branded Divider
interface DividerProps extends HTMLAttributes<HTMLHRElement> {
  variant?: 'solid' | 'dashed' | 'gradient';
  spacing?: 'sm' | 'md' | 'lg';
}

export const BrandedDivider = forwardRef<HTMLHRElement, DividerProps>(
  ({ className = '', variant = 'solid', spacing = 'md', ...props }, ref) => {
    const { styles, colors } = useDynamicBranding();
    
    const spacingClasses = {
      sm: 'my-2',
      md: 'my-4',
      lg: 'my-6',
    };
    
    const variantClasses = {
      solid: 'border-t',
      dashed: 'border-t border-dashed',
      gradient: 'border-0 h-0.5',
    };
    
    return (
      <hr
        ref={ref}
        className={`${spacingClasses[spacing]} ${variantClasses[variant]} ${className}`}
        style={variant === 'gradient' ? styles.gradient : { borderColor: colors.primaryColor + '30' }}
        {...props}
      />
    );
  }
);

BrandedDivider.displayName = 'BrandedDivider';

// Branded Panel - Side panels, info boxes
interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  title?: string;
  headerAction?: ReactNode;
  variant?: 'primary' | 'secondary' | 'surface' | 'gradient';
}

export const BrandedPanel = forwardRef<HTMLDivElement, PanelProps>(
  ({ children, className = '', title, headerAction, variant = 'surface', ...props }, ref) => {
    const { styles, colors } = useDynamicBranding();
    
    const variantStyles = {
      primary: styles.primaryBg,
      secondary: styles.secondaryBg,
      surface: styles.surfaceBg,
      gradient: styles.gradient,
    };
    
    return (
      <div
        ref={ref}
        className={`rounded-lg shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden ${className}`}
        {...props}
      >
        {title && (
          <div
            className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between"
            style={variant === 'gradient' ? variantStyles.gradient : variantStyles[variant]}
          >
            <h3 className="text-lg font-semibold" style={variant === 'gradient' || variant === 'primary' || variant === 'secondary' ? { color: 'white' } : styles.primaryText}>
              {title}
            </h3>
            {headerAction && <div>{headerAction}</div>}
          </div>
        )}
        <div className="p-6" style={styles.surfaceBg}>
          {children}
        </div>
      </div>
    );
  }
);

BrandedPanel.displayName = 'BrandedPanel';
