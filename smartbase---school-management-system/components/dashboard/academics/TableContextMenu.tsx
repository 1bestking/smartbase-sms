import React, { useEffect, useRef } from 'react';

interface TableContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  selectedCells: { row: number; col: number }[];
  onMergeCells: () => void;
  onSplitCells: () => void;
  onInsertRowAbove: () => void;
  onInsertRowBelow: () => void;
  onInsertColumnLeft: () => void;
  onInsertColumnRight: () => void;
  onDeleteRow: () => void;
  onDeleteColumn: () => void;
  onClearContents: () => void;
  canMerge: boolean;
  canSplit: boolean;
}

export const TableContextMenu: React.FC<TableContextMenuProps> = ({
  x, y, onClose, selectedCells, onMergeCells, onSplitCells,
  onInsertRowAbove, onInsertRowBelow, onInsertColumnLeft, onInsertColumnRight,
  onDeleteRow, onDeleteColumn, onClearContents, canMerge, canSplit
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  const MenuItem: React.FC<{ onClick: () => void; disabled?: boolean; children: React.ReactNode; icon?: React.ReactNode }> = 
    ({ onClick, disabled, children, icon }) => (
      <button
        onClick={() => { onClick(); onClose(); }}
        disabled={disabled}
        className={`w-full text-left px-4 py-2 text-sm flex items-center gap-3 transition-colors ${
          disabled 
            ? 'text-gray-400 cursor-not-allowed' 
            : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'
        }`}
      >
        {icon && <span className="w-4 h-4">{icon}</span>}
        {children}
      </button>
    );

  const Divider = () => <div className="border-t border-gray-200 my-1" />;

  return (
    <div
      ref={menuRef}
      className="fixed bg-white rounded-lg shadow-2xl border border-gray-200 py-2 z-50 min-w-[200px]"
      style={{ left: x, top: y }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
        {selectedCells.length} cell{selectedCells.length !== 1 ? 's' : ''} selected
      </div>
      
      <Divider />
      
      <MenuItem 
        onClick={onMergeCells} 
        disabled={!canMerge}
        icon={<MergeIcon />}
      >
        Merge Cells
      </MenuItem>
      <MenuItem 
        onClick={onSplitCells} 
        disabled={!canSplit}
        icon={<SplitIcon />}
      >
        Split Cells
      </MenuItem>
      
      <Divider />
      
      <MenuItem onClick={onInsertRowAbove} icon={<ArrowUpIcon />}>
        Insert Row Above
      </MenuItem>
      <MenuItem onClick={onInsertRowBelow} icon={<ArrowDownIcon />}>
        Insert Row Below
      </MenuItem>
      
      <Divider />
      
      <MenuItem onClick={onInsertColumnLeft} icon={<ArrowLeftIcon />}>
        Insert Column Left
      </MenuItem>
      <MenuItem onClick={onInsertColumnRight} icon={<ArrowRightIcon />}>
        Insert Column Right
      </MenuItem>
      
      <Divider />
      
      <MenuItem onClick={onDeleteRow} icon={<TrashIcon />}>
        Delete Row
      </MenuItem>
      <MenuItem onClick={onDeleteColumn} icon={<TrashIcon />}>
        Delete Column
      </MenuItem>
      
      <Divider />
      
      <MenuItem onClick={onClearContents} icon={<ClearIcon />}>
        Clear Contents
      </MenuItem>
    </div>
  );
};

// Icons
const MergeIcon = () => (
  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 4H6a2 2 0 00-2 2v3m4 8H6a2 2 0 01-2-2v-3m8-8h3a2 2 0 012 2v3m-4 8h3a2 2 0 002-2v-3M9 12h6" />
  </svg>
);

const SplitIcon = () => (
  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
  </svg>
);

const ArrowUpIcon = () => (
  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
  </svg>
);

const ArrowDownIcon = () => (
  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
  </svg>
);

const TrashIcon = () => (
  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const ClearIcon = () => (
  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);
