import React, { useRef, useMemo } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

/**
 * VirtualizedTable Component
 * 
 * Renders only visible rows, enabling smooth scrolling with thousands of rows
 * This solves performance issues with large student/grade tables
 * 
 * Install dependency: npm install @tanstack/react-virtual
 */

interface Column<T> {
  key: string;
  header: string;
  width?: number | string;
  render?: (item: T, index: number) => React.ReactNode;
  accessor?: keyof T;
}

interface VirtualizedTableProps<T> {
  data: T[];
  columns: Column<T>[];
  rowHeight?: number;
  maxHeight?: number | string;
  onRowClick?: (item: T, index: number) => void;
  className?: string;
  headerClassName?: string;
  rowClassName?: string | ((item: T, index: number) => string);
  loading?: boolean;
  emptyMessage?: string;
}

export function VirtualizedTable<T extends Record<string, any>>({
  data,
  columns,
  rowHeight = 48,
  maxHeight = 600,
  onRowClick,
  className = '',
  headerClassName = '',
  rowClassName = '',
  loading = false,
  emptyMessage = 'No data available'
}: VirtualizedTableProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null);

  // Initialize virtualizer
  const rowVirtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan: 5, // Render 5 extra rows above/below viewport
  });

  // Calculate total width if columns have fixed widths
  const totalWidth = useMemo(() => {
    return columns.reduce((sum, col) => {
      if (typeof col.width === 'number') return sum + col.width;
      return sum;
    }, 0);
  }, [columns]);

  const virtualItems = rowVirtualizer.getVirtualItems();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        <span className="ml-3 text-gray-600 dark:text-gray-400">Loading data...</span>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center p-12 text-gray-500 dark:text-gray-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className={`border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden ${className}`}>
      {/* Header */}
      <div className={`bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 ${headerClassName}`}>
        <div className="flex" style={{ minWidth: totalWidth || '100%' }}>
          {columns.map((column) => (
            <div
              key={column.key}
              className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider"
              style={{ width: column.width || 'auto', flex: column.width ? 'none' : 1 }}
            >
              {column.header}
            </div>
          ))}
        </div>
      </div>

      {/* Virtualized Body */}
      <div
        ref={parentRef}
        className="overflow-auto bg-white dark:bg-gray-900"
        style={{ maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight }}
      >
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: '100%',
            position: 'relative',
          }}
        >
          {virtualItems.map((virtualRow) => {
            const item = data[virtualRow.index];
            const rowClass = typeof rowClassName === 'function' 
              ? rowClassName(item, virtualRow.index)
              : rowClassName;

            return (
              <div
                key={virtualRow.key}
                className={`flex items-center border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${rowClass} ${
                  onRowClick ? 'cursor-pointer' : ''
                }`}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                  minWidth: totalWidth || '100%',
                }}
                onClick={() => onRowClick?.(item, virtualRow.index)}
              >
                {columns.map((column) => (
                  <div
                    key={column.key}
                    className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100"
                    style={{ width: column.width || 'auto', flex: column.width ? 'none' : 1 }}
                  >
                    {column.render 
                      ? column.render(item, virtualRow.index)
                      : column.accessor 
                      ? item[column.accessor]
                      : null
                    }
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Example Usage:
 * 
 * const columns = [
 *   { key: 'name', header: 'Name', accessor: 'name', width: 200 },
 *   { key: 'id', header: 'Student ID', accessor: 'studentId', width: 150 },
 *   { key: 'grade', header: 'Grade', render: (student) => <span>{student.grade || 'N/A'}</span> },
 * ];
 * 
 * <VirtualizedTable
 *   data={students}
 *   columns={columns}
 *   rowHeight={56}
 *   maxHeight={500}
 *   onRowClick={(student) => console.log('Clicked:', student)}
 * />
 */
