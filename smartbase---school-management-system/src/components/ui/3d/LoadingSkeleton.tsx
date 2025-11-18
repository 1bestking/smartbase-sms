import React from 'react';

interface LoadingSkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string | number;
  height?: string | number;
  count?: number;
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  variant = 'rectangular',
  width = '100%',
  height = variant === 'text' ? '1rem' : '100px',
  count = 1,
  className = ''
}) => {
  const baseClasses = 'animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%]';
  
  const variantClasses = {
    text: 'rounded-md',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
    card: 'rounded-2xl',
  };

  const elements = Array.from({ length: count }, (_, i) => (
    <div
      key={i}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
        marginBottom: count > 1 ? '0.5rem' : '0'
      }}
    />
  ));

  return <>{elements}</>;
};

export const CardSkeleton: React.FC = () => {
  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
      <LoadingSkeleton variant="rectangular" height={150} className="mb-4" />
      <LoadingSkeleton variant="text" width="60%" height={24} className="mb-2" />
      <LoadingSkeleton variant="text" width="40%" height={16} />
    </div>
  );
};

export const ClassCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
      <div className="flex items-center justify-between mb-4">
        <LoadingSkeleton variant="text" width="60%" height={28} />
        <LoadingSkeleton variant="rectangular" width={80} height={28} />
      </div>
      <div className="space-y-3">
        <LoadingSkeleton variant="text" width="50%" height={20} />
        <LoadingSkeleton variant="text" width="50%" height={20} />
      </div>
      <div className="mt-4 pt-4 border-t border-white/20">
        <LoadingSkeleton variant="text" width="40%" height={16} />
      </div>
    </div>
  );
};
