import React from 'react';

interface FABProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  gradient?: string;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  size?: 'sm' | 'md' | 'lg';
}

export const FloatingActionButton: React.FC<FABProps> = ({
  icon,
  label,
  onClick,
  gradient = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  position = 'bottom-right',
  size = 'md'
}) => {
  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'top-right': 'top-6 right-6',
    'top-left': 'top-6 left-6',
  };

  const sizeClasses = {
    'sm': 'w-12 h-12 text-lg',
    'md': 'w-16 h-16 text-2xl',
    'lg': 'w-20 h-20 text-3xl',
  };

  return (
    <button
      onClick={onClick}
      className={`
        fixed ${positionClasses[position]} z-50
        ${sizeClasses[size]}
        rounded-full
        shadow-[0_10px_40px_rgba(0,0,0,0.3)]
        hover:shadow-[0_15px_50px_rgba(0,0,0,0.4)]
        hover:scale-110
        active:scale-95
        transition-all duration-300
        flex items-center justify-center
        text-white
        group
      `}
      style={{ background: gradient }}
      aria-label={label}
    >
      {icon}
      <span className="
        absolute right-full mr-4 px-4 py-2
        bg-gray-900 text-white text-sm rounded-lg
        opacity-0 group-hover:opacity-100
        transition-opacity duration-300
        whitespace-nowrap pointer-events-none
        shadow-lg
      ">
        {label}
      </span>
    </button>
  );
};
