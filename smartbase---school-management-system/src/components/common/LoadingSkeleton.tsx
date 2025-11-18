import React from 'react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export const TableLoadingSkeleton: React.FC<{ rows?: number; cols?: number }> = ({ 
  rows = 5, 
  cols = 4 
}) => {
  return (
    <div className="space-y-2">
      {/* Header Row */}
      <div className="flex gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={`header-${i}`} className="flex-1">
            <Skeleton height={40} />
          </div>
        ))}
      </div>
      
      {/* Body Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={`row-${rowIndex}`} className="flex gap-4">
          {Array.from({ length: cols }).map((_, colIndex) => (
            <div key={`cell-${rowIndex}-${colIndex}`} className="flex-1">
              <Skeleton height={32} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export const CardLoadingSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-lg shadow p-6">
          <Skeleton height={24} width="60%" className="mb-4" />
          <Skeleton height={40} className="mb-2" />
          <Skeleton height={20} count={2} />
        </div>
      ))}
    </div>
  );
};

export const ListLoadingSkeleton: React.FC<{ count?: number }> = ({ count = 5 }) => {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-lg shadow p-4">
          <div className="flex items-start gap-4">
            <Skeleton circle width={48} height={48} />
            <div className="flex-1">
              <Skeleton height={20} width="40%" className="mb-2" />
              <Skeleton height={16} count={2} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export const FormLoadingSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 bg-white rounded-lg shadow p-6">
      <Skeleton height={32} width="50%" className="mb-6" />
      
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i}>
          <Skeleton height={20} width="30%" className="mb-2" />
          <Skeleton height={40} />
        </div>
      ))}
      
      <div className="flex gap-4 mt-6">
        <Skeleton height={40} width={120} />
        <Skeleton height={40} width={120} />
      </div>
    </div>
  );
};

export const StatsLoadingSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-white rounded-lg shadow p-6">
          <Skeleton height={20} width="60%" className="mb-2" />
          <Skeleton height={36} width="80%" className="mb-2" />
          <Skeleton height={16} width="40%" />
        </div>
      ))}
    </div>
  );
};
