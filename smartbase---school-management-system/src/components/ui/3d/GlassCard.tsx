import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
  gradient?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '', 
  hover = true,
  onClick,
  gradient
}) => {
  return (
    <div
      className={`
        relative overflow-hidden rounded-2xl
        bg-white/10 backdrop-blur-md
        border border-white/20
        shadow-[0_8px_32px_0_rgba(31,38,135,0.37)]
        transition-all duration-300
        ${hover ? 'hover:shadow-[0_12px_48px_0_rgba(31,38,135,0.5)] hover:-translate-y-1 hover:scale-[1.02]' : ''}
        ${onClick ? 'cursor-pointer active:scale-95' : ''}
        ${className}
      `}
      onClick={onClick}
      style={{
        transform: 'perspective(1000px) rotateX(0deg)',
      }}
    >
      {gradient && (
        <div 
          className="absolute inset-0 opacity-10"
          style={{ background: gradient }}
        />
      )}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};
