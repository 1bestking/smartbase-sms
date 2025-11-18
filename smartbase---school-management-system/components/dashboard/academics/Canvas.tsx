import React from 'react';
import { CanvasElement, PaperSize } from '../../../types/academics';
import { DraggableElement } from './DraggableElement';
import { AlignmentGuides } from './designer/AlignmentGuides';
import { Rulers } from './designer/Rulers';

interface CanvasProps {
  elements: CanvasElement[];
  paperSize: PaperSize;
  selectedIds: string[];
  onElementMouseDown: (id: string, e: React.MouseEvent) => void;
  onResizeStart: (id: string, handle: string, e: React.MouseEvent) => void;
  onUpdateElement: (id: string, updates: Partial<CanvasElement>) => void;
  zoom: number;
  showGrid: boolean;
  gridSize: number;
  backgroundColor: string;
  watermarkText: string;
  tableCellSelections: Record<string, { row: number; col: number }[]>;
  tableCellSelectionAnchor: Record<string, { row: number; col: number } | null>;
  onTableCellSelectionChange: (elementId: string, selection: { row: number; col: number }[], anchor: { row: number; col: number } | null) => void;
  readOnly?: boolean;
  schoolId?: string;
}

interface CanvasWithSelectionProps extends CanvasProps {
  selectionBox?: { startX: number; startY: number; endX: number; endY: number } | null;
  showAlignmentGuides?: boolean;
  draggingElementIds?: string[];
  onElementDoubleClick?: (id: string) => void;
  dragOffset?: {dx: number; dy: number} | null;
  interactionRef?: React.MutableRefObject<any>;
}

export const Canvas: React.FC<CanvasWithSelectionProps> = ({ 
  elements, paperSize, selectedIds, onElementMouseDown, zoom, 
  showGrid, gridSize, backgroundColor, watermarkText, onResizeStart, onUpdateElement,
  tableCellSelections, tableCellSelectionAnchor, onTableCellSelectionChange, readOnly,
  selectionBox, showAlignmentGuides = true, draggingElementIds = [],
  onElementDoubleClick, dragOffset, interactionRef, schoolId
}) => {
  
  const gridStyle: React.CSSProperties = showGrid ? {
      backgroundImage: `radial-gradient(#d1d5db 1px, transparent 1px)`,
      backgroundSize: `${gridSize}px ${gridSize}px`,
  } : {};
  
  // Compute real-time element positions during drag
  const elementsWithDragOffset = React.useMemo(() => {
    if (!dragOffset || !interactionRef?.current) return elements;
    
    const { mode, initialElements, handle } = interactionRef.current;
    const { dx, dy } = dragOffset;
    
    return elements.map(el => {
      const initialEl = initialElements?.get(el.id);
      if (!initialEl) return el;
      
      if (mode === 'drag') {
        return { ...el, x: initialEl.x + dx, y: initialEl.y + dy };
      }
      
      if (mode === 'resize' && handle) {
        let { x, y, width, height } = initialEl;
        if (handle.includes('right')) width += dx;
        if (handle.includes('left')) { width -= dx; x += dx; }
        if (handle.includes('bottom')) height += dy;
        if (handle.includes('top')) { height -= dy; y += dy; }
        
        width = Math.max(20, width);
        height = Math.max(20, height);
        
        return { ...el, x, y, width, height };
      }
      
      return el;
    });
  }, [elements, dragOffset, interactionRef]);
  
  // Check for margin violations
  const margin = 20; // 20px safe margin
  const elementsViolatingMargin = React.useMemo(() => {
    return elementsWithDragOffset.filter(el => {
      const left = el.x < margin;
      const right = el.x + el.width > paperSize.width - margin;
      const top = el.y < margin;
      const bottom = el.y + el.height > paperSize.height - margin;
      return left || right || top || bottom;
    });
  }, [elementsWithDragOffset, paperSize, margin]);
  
  return (
    <div
      className="relative mx-auto overflow-visible"
      style={{
        width: paperSize.width,
        height: paperSize.height,
      }}
    >
      {/* Rulers - positioned absolutely, scales with zoom */}
      <Rulers
        paperWidth={paperSize.width}
        paperHeight={paperSize.height}
        zoom={1} // Rulers don't zoom, they're measured in actual pixels
        showGuides={true}
      />
      
      {/* Paper with zoom transformation */}
      <div
        className="absolute shadow-2xl rounded-lg ring-1 ring-slate-200/50 dark:ring-neutral-700/50 overflow-hidden"
        style={{
          width: paperSize.width,
          height: paperSize.height,
          left: 30, // Offset for ruler width
          top: 30, // Offset for ruler height
          transform: `scale(${zoom})`,
          transformOrigin: 'center center',
          backgroundColor: backgroundColor,
          ...gridStyle,
        }}
      >
      {watermarkText && (
        <div 
          className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none"
          style={{ zIndex: 0 }}
        >
          <span
            className="font-bold text-gray-200 dark:text-neutral-600"
            style={{
              fontSize: '12rem',
              transform: 'rotate(-45deg)',
              opacity: 0.5,
              whiteSpace: 'nowrap',
              userSelect: 'none',
            }}
          >
            {watermarkText}
          </span>
        </div>
      )}
      <div className="relative w-full h-full -mt-8">
        {elementsWithDragOffset.map(el => (
          <DraggableElement
            key={el.id}
            element={el}
            isSelected={selectedIds.includes(el.id)}
            onMouseDown={onElementMouseDown}
            onResizeStart={onResizeStart}
            onUpdate={onUpdateElement}
            cellSelection={tableCellSelections[el.id] || []}
            anchorCell={tableCellSelectionAnchor[el.id] || null}
            onCellSelectionChange={(selection, anchor) => onTableCellSelectionChange(el.id, selection, anchor)}
            readOnly={readOnly}
            designerMode={!readOnly}
            schoolId={schoolId}
            onDoubleClick={onElementDoubleClick ? () => onElementDoubleClick(el.id) : undefined}
          />
        ))}
        
        {/* Selection Box */}
        {selectionBox && (
          <div
            className="absolute border-2 border-blue-500 bg-blue-100 bg-opacity-20 pointer-events-none"
            style={{
              left: Math.min(selectionBox.startX, selectionBox.endX),
              top: Math.min(selectionBox.startY, selectionBox.endY),
              width: Math.abs(selectionBox.endX - selectionBox.startX),
              height: Math.abs(selectionBox.endY - selectionBox.startY),
            }}
          />
        )}
        
        {/* Alignment Guides */}
        {showAlignmentGuides && draggingElementIds.length > 0 && (
          <AlignmentGuides
            elements={elementsWithDragOffset}
            draggingElements={elementsWithDragOffset.filter(el => draggingElementIds.includes(el.id))}
            zoom={zoom}
          />
        )}
        
        {/* Margin Violation Warnings - Red Lines */}
        {!readOnly && elementsViolatingMargin.map(el => {
          const violations = [];
          const left = el.x < margin;
          const right = el.x + el.width > paperSize.width - margin;
          const top = el.y < margin;
          const bottom = el.y + el.height > paperSize.height - margin;
          
          // Left margin violation
          if (left) {
            violations.push(
              <div
                key={`${el.id}-left`}
                className="absolute top-0 bottom-0 pointer-events-none animate-pulse"
                style={{
                  left: margin,
                  width: 2,
                  backgroundColor: '#EF4444',
                  zIndex: 1000,
                  boxShadow: '0 0 8px rgba(239, 68, 68, 0.6)'
                }}
              />
            );
          }
          
          // Right margin violation
          if (right) {
            violations.push(
              <div
                key={`${el.id}-right`}
                className="absolute top-0 bottom-0 pointer-events-none animate-pulse"
                style={{
                  left: paperSize.width - margin,
                  width: 2,
                  backgroundColor: '#EF4444',
                  zIndex: 1000,
                  boxShadow: '0 0 8px rgba(239, 68, 68, 0.6)'
                }}
              />
            );
          }
          
          // Top margin violation
          if (top) {
            violations.push(
              <div
                key={`${el.id}-top`}
                className="absolute left-0 right-0 pointer-events-none animate-pulse"
                style={{
                  top: margin,
                  height: 2,
                  backgroundColor: '#EF4444',
                  zIndex: 1000,
                  boxShadow: '0 0 8px rgba(239, 68, 68, 0.6)'
                }}
              />
            );
          }
          
          // Bottom margin violation
          if (bottom) {
            violations.push(
              <div
                key={`${el.id}-bottom`}
                className="absolute left-0 right-0 pointer-events-none animate-pulse"
                style={{
                  top: paperSize.height - margin,
                  height: 2,
                  backgroundColor: '#EF4444',
                  zIndex: 1000,
                  boxShadow: '0 0 8px rgba(239, 68, 68, 0.6)'
                }}
              />
            );
          }
          
          return violations;
        })}
      </div>
      </div>
    </div>
  );
};
