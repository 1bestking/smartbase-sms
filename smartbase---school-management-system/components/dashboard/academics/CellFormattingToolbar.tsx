import React, { useState, useEffect, useRef } from 'react';
import { TableCell } from '../../../types/academics';

interface CellFormattingToolbarProps {
  selectedCells: { row: number; col: number }[];
  tableData: TableCell[][];
  position: { x: number; y: number };
  onApplyFormatting: (formatting: Partial<TableCell>) => void;
  onClose?: () => void; // Callback to close toolbar
}

export const CellFormattingToolbar: React.FC<CellFormattingToolbarProps> = ({
  selectedCells,
  tableData,
  position,
  onApplyFormatting,
  onClose
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showBgColorPicker, setShowBgColorPicker] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [adjustedPosition, setAdjustedPosition] = useState(position);
  const toolbarRef = useRef<HTMLDivElement>(null);

  // Smooth fade-in animation
  useEffect(() => {
    if (selectedCells.length > 0) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [selectedCells.length]);

  // Smart positioning: avoid screen edges, respond to scroll and zoom
  useEffect(() => {
    const updatePosition = () => {
      if (!toolbarRef.current) return;
      
      const toolbar = toolbarRef.current;
      const toolbarRect = toolbar.getBoundingClientRect();
      const padding = 16; // Distance from screen edges
      const canvasContainer = document.querySelector('[class*="overflow-auto"]') as HTMLElement;
      
      let newX = position.x;
      let newY = position.y - 70; // Position above selection by default
      
      // Account for canvas scroll if container found
      if (canvasContainer) {
        const containerRect = canvasContainer.getBoundingClientRect();
        const scrollLeft = canvasContainer.scrollLeft;
        const scrollTop = canvasContainer.scrollTop;
        
        // Adjust position relative to visible viewport
        newX = Math.max(containerRect.left + padding, Math.min(newX, containerRect.right - toolbarRect.width - padding));
        newY = Math.max(containerRect.top + padding + 80, Math.min(newY, containerRect.bottom - toolbarRect.height - padding));
      } else {
        // Fallback: use window boundaries
        if (newX + toolbarRect.width > window.innerWidth - padding) {
          newX = window.innerWidth - toolbarRect.width - padding;
        }
        if (newX < padding) {
          newX = padding;
        }
      }
      
      // Adjust vertical position (show below if not enough space above)
      if (newY < 100) { // Account for header
        newY = position.y + 50; // Position below selection
      }
      
      setAdjustedPosition({ x: newX, y: newY });
    };
    
    updatePosition();
    
    // Update on scroll and resize
    const canvasContainer = document.querySelector('[class*="overflow-auto"]') as HTMLElement;
    if (canvasContainer) {
      canvasContainer.addEventListener('scroll', updatePosition);
    }
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    
    return () => {
      if (canvasContainer) {
        canvasContainer.removeEventListener('scroll', updatePosition);
      }
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [position]);

  // Close toolbar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(event.target as Node)) {
        // Close color pickers first
        if (showColorPicker || showBgColorPicker) {
          setShowColorPicker(false);
          setShowBgColorPicker(false);
        } else if (onClose) {
          // If no color pickers are open, close the entire toolbar
          onClose();
        }
      }
    };

    // Always listen for clicks when toolbar is visible
    if (selectedCells.length > 0) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showColorPicker, showBgColorPicker, selectedCells.length, onClose]);

  // Get current formatting from first selected cell
  const firstCell = selectedCells[0];
  const cellData = firstCell ? tableData[firstCell.row]?.[firstCell.col] : null;
  const currentBold = cellData?.fontWeight === 700;
  const currentItalic = cellData?.fontStyle === 'italic';
  const currentUnderline = cellData?.textDecoration === 'underline';
  const currentAlign = cellData?.textAlign || 'left';

  // Keyboard shortcuts
  useEffect(() => {
    if (!isVisible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      
      if (e.ctrlKey || e.metaKey) {
        const firstCell = selectedCells[0];
        if (!firstCell) return;
        
        const cellData = tableData[firstCell.row]?.[firstCell.col];
        
        switch (e.key.toLowerCase()) {
          case 'b':
            e.preventDefault();
            onApplyFormatting({ fontWeight: cellData?.fontWeight === 700 ? 400 : 700 });
            break;
          case 'i':
            e.preventDefault();
            onApplyFormatting({ fontStyle: cellData?.fontStyle === 'italic' ? 'normal' : 'italic' });
            break;
          case 'u':
            e.preventDefault();
            onApplyFormatting({ textDecoration: cellData?.textDecoration === 'underline' ? 'none' : 'underline' });
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible, selectedCells, tableData, onApplyFormatting]);

  if (selectedCells.length === 0) return null;

  const ToolbarButton: React.FC<{
    active?: boolean;
    onClick: () => void;
    title: string;
    children: React.ReactNode;
  }> = ({ active, onClick, title, children }) => (
    <button
      onClick={onClick}
      title={title}
      className={`p-2 rounded-lg transition-all duration-150 ${
        active 
          ? 'bg-blue-100 text-blue-700 shadow-sm' 
          : 'hover:bg-gray-100 text-gray-700 hover:scale-105 active:scale-95'
      }`}
    >
      {children}
    </button>
  );

  return (
    <div
      ref={toolbarRef}
      className="fixed bg-white/95 backdrop-blur-sm rounded-xl shadow-2xl border border-gray-200/80 px-2.5 py-2 z-50 flex items-center gap-0.5 transition-all duration-200 ease-out"
      style={{
        left: adjustedPosition.x,
        top: adjustedPosition.y,
        pointerEvents: 'auto',
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0) scale(1)' : 'translateY(-8px) scale(0.95)',
        visibility: isVisible ? 'visible' : 'hidden'
      }}
    >
      {/* Bold */}
      <ToolbarButton
        active={currentBold}
        onClick={() => onApplyFormatting({ fontWeight: currentBold ? 400 : 700 })}
        title="Bold (Ctrl+B)"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6zm0 8h9a4 4 0 014 4 4 4 0 01-4 4H6z" />
        </svg>
      </ToolbarButton>

      {/* Italic */}
      <ToolbarButton
        active={currentItalic}
        onClick={() => onApplyFormatting({ fontStyle: currentItalic ? 'normal' : 'italic' })}
        title="Italic (Ctrl+I)"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l-8 8" />
        </svg>
      </ToolbarButton>

      {/* Underline */}
      <ToolbarButton
        active={currentUnderline}
        onClick={() => onApplyFormatting({ textDecoration: currentUnderline ? 'none' : 'underline' })}
        title="Underline (Ctrl+U)"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 20h14M7 4v8a5 5 0 0010 0V4" />
        </svg>
      </ToolbarButton>

      <div className="w-px h-6 bg-gray-200 mx-1.5" />

      {/* Align Left */}
      <ToolbarButton
        active={currentAlign === 'left'}
        onClick={() => onApplyFormatting({ textAlign: 'left' })}
        title="Align Left"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h10M4 18h14" />
        </svg>
      </ToolbarButton>

      {/* Align Center */}
      <ToolbarButton
        active={currentAlign === 'center'}
        onClick={() => onApplyFormatting({ textAlign: 'center' })}
        title="Align Center"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M7 12h10M5 18h14" />
        </svg>
      </ToolbarButton>

      {/* Align Right */}
      <ToolbarButton
        active={currentAlign === 'right'}
        onClick={() => onApplyFormatting({ textAlign: 'right' })}
        title="Align Right"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M10 12h10M6 18h14" />
        </svg>
      </ToolbarButton>

      <div className="w-px h-6 bg-gray-200 mx-1.5" />

      {/* Text Color */}
      <div className="relative">
        <button
          onClick={() => {
            setShowColorPicker(!showColorPicker);
            setShowBgColorPicker(false);
          }}
          className="p-2 rounded-lg hover:bg-gray-100 transition-all duration-150 hover:scale-105 active:scale-95"
          title="Text Color"
        >
          <div className="relative">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10M12 3v18M9 6l3-3 3 3" />
            </svg>
            <div 
              className="absolute bottom-0 left-0 right-0 h-1 rounded" 
              style={{ backgroundColor: cellData?.color || '#000000' }}
            />
          </div>
        </button>
        {showColorPicker && (
          <div className="absolute top-full mt-2 left-0 bg-white p-3 rounded-xl shadow-2xl border border-gray-200 animate-in fade-in slide-in-from-top-2 duration-150 z-10">
            <div className="mb-2 text-xs font-semibold text-gray-600">Text Color</div>
            <input
              type="color"
              value={cellData?.color || '#000000'}
              onChange={(e) => {
                onApplyFormatting({ color: e.target.value });
                setShowColorPicker(false);
              }}
              className="w-32 h-32 cursor-pointer border-0 rounded"
            />
          </div>
        )}
      </div>

      {/* Background Color */}
      <div className="relative">
        <button
          onClick={() => {
            setShowBgColorPicker(!showBgColorPicker);
            setShowColorPicker(false);
          }}
          className="p-2 rounded-lg hover:bg-gray-100 transition-all duration-150 hover:scale-105 active:scale-95"
          title="Background Color"
        >
          <div className="relative">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
            </svg>
            <div 
              className="absolute bottom-0 left-0 right-0 h-1 rounded" 
              style={{ backgroundColor: cellData?.backgroundColor || 'transparent' }}
            />
          </div>
        </button>
        {showBgColorPicker && (
          <div className="absolute top-full mt-2 left-0 bg-white p-3 rounded-xl shadow-2xl border border-gray-200 animate-in fade-in slide-in-from-top-2 duration-150 z-10">
            <div className="mb-2 text-xs font-semibold text-gray-600">Background Color</div>
            <input
              type="color"
              value={cellData?.backgroundColor || '#FFFFFF'}
              onChange={(e) => {
                onApplyFormatting({ backgroundColor: e.target.value });
                setShowBgColorPicker(false);
              }}
              className="w-32 h-32 cursor-pointer border-0 rounded"
            />
            <button
              onClick={() => {
                onApplyFormatting({ backgroundColor: 'transparent' });
                setShowBgColorPicker(false);
              }}
              className="mt-2 w-full py-1.5 px-3 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Clear Background
            </button>
          </div>
        )}
      </div>

      {/* Cell count indicator */}
      <div className="ml-2 pl-3 border-l border-gray-200">
        <span className="text-xs font-semibold text-gray-500 select-none">
          {selectedCells.length} cell{selectedCells.length !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
};
