
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  // FIX: Add 'size' prop to support different button sizes.
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  // FIX: Add 'size' prop to component props with a default value.
  size = 'md',
  className = '',
  ...props
}) => {
  // FIX: Extracted size-specific styles (padding, font size) from baseStyles.
  const baseStyles =
    'inline-flex items-center justify-center border border-transparent font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';
  
  // FIX: Added a map of styles for different button sizes.
  const sizeStyles = {
    sm: 'px-2.5 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  const variantStyles = {
    primary:
      'text-white hover:opacity-90 focus:ring-primary-500 shadow-md hover:shadow-lg transition-all',
    secondary:
      'bg-primary-100 text-primary-700 hover:bg-primary-200 focus:ring-primary-500 transition-all',
    ghost:
      'bg-transparent hover:opacity-80 focus:ring-primary-500 transition-all',
  };
  
  // Apply dynamic primary color for primary variant
  const dynamicStyle = variant === 'primary' ? {
    backgroundColor: 'var(--primary-color)',
  } : {};
  
  const dynamicTextColor = variant === 'ghost' ? {
    color: 'var(--text-primary)',
  } : {};

  return (
    <button
      type="button"
      // FIX: Dynamically apply size styles along with base and variant styles.
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      style={{ ...dynamicStyle, ...dynamicTextColor, ...props.style }}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
