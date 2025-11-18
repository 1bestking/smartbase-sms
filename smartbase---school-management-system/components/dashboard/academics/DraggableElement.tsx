import React, { useState, useEffect, useRef } from 'react';
import { CanvasElement, TextElementProps, TableElementProps, ImageElementProps, LineElementProps, QRElementProps, ShapeElementProps } from '../../../types/academics';
import QRCode from 'react-qr-code';
import { TableRenderer } from './TableRenderer';

const RESIZE_HANDLES = ['top-left', 'top-center', 'top-right', 'middle-left', 'middle-right', 'bottom-left', 'bottom-center', 'bottom-right'];
const PlusCircleIcon: React.FC<{className?: string}> = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" /></svg>;
const TrashIcon: React.FC<{className?: string}> = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;

const EditableTableCell: React.FC<{ value: string; onSave: (newValue: string) => void; textStyle: React.CSSProperties, readOnly?: boolean }> = ({ value, onSave, textStyle, readOnly }) => {
    const [editing, setEditing] = useState(false);
    const [text, setText] = useState(value);
    const ref = useRef<HTMLTextAreaElement>(null);

    // Keep text in sync with external value prop unless editing
    useEffect(() => {
        if (!editing) {
            setText(value);
        }
    }, [value, editing]);

    // Focus and select text when entering edit mode
    useEffect(() => {
        if (editing && ref.current) {
            ref.current.focus();
            ref.current.select();
        }
    }, [editing]);
    
    const handleSave = () => {
        if (text !== value) {
            onSave(text);
        }
        setEditing(false);
    };
    
    const handleCancel = () => {
        setText(value); // Revert to original value
        setEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSave();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            handleCancel();
        }
    };

    if (editing) {
        return (
            <textarea
                ref={ref}
                value={text}
                onChange={e => setText(e.target.value)}
                onBlur={handleSave} // Save on blur
                onKeyDown={handleKeyDown}
                className="absolute inset-0 w-full h-full p-2 box-border resize-none z-20 focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={textStyle}
            />
        );
    }

    return (
        <div 
            onDoubleClick={() => !readOnly && setEditing(true)} 
            className={`p-2 w-full h-full overflow-hidden ${readOnly ? 'cursor-default' : 'cursor-text'}`}
            style={{ whiteSpace: 'pre-wrap' }}
        >
            {value || 'u00A0'} {/* Render non-breaking space for empty cells to ensure they are clickable */}
        </div>
    );
};

const renderElement = (
    element: CanvasElement, 
    onUpdate: (id: string, updates: Partial<CanvasElement>) => void, 
    cellSelection: { row: number; col: number }[], 
    anchorCell: { row: number; col: number } | null,
    onCellSelectionChange: (selection: { row: number; col: number }[], anchor: { row: number; col: number } | null) => void,
    readOnly?: boolean,
    designerMode?: boolean,
    protectedColumns?: number[],
    schoolId?: string
) => {
  switch (element.type) {
    case 'text':
      const textEl = element as TextElementProps;
      return (
        <div 
          style={{ 
            fontSize: textEl.fontSize, 
            fontWeight: textEl.fontWeight, 
            color: textEl.color, 
            textAlign: textEl.textAlign, 
            whiteSpace: 'pre-wrap', 
            lineHeight: textEl.lineHeight || 1.2, 
            fontFamily: textEl.fontFamily,
            fontStyle: textEl.fontStyle || 'normal',
            textDecoration: textEl.textDecoration || 'none',
            letterSpacing: textEl.letterSpacing ? `${textEl.letterSpacing}px` : 'normal',
            textTransform: textEl.textTransform || 'none',
          }} 
          className="w-full h-full p-1 box-border"
        >
          {textEl.content}
        </div>
      );
    case 'image':
        return <img src={(element as ImageElementProps).src} alt="element" className="w-full h-full object-cover" />;
    case 'line':
        return <div style={{ backgroundColor: (element as LineElementProps).color }} className="w-full h-full"></div>;
    case 'rectangle':
      const rectEl = element as any;
      return (
        <div 
          style={{
            width: '100%',
            height: '100%',
            backgroundColor: rectEl.backgroundColor,
            borderRadius: rectEl.borderRadius ? `${rectEl.borderRadius}px` : '0',
            border: rectEl.borderWidth ? `${rectEl.borderWidth}px solid ${rectEl.borderColor || '#000'}` : 'none',
          }}
        ></div>
      );
    case 'qr':
        const qrEl = element as QRElementProps;
        return <div className="p-2 bg-white"><QRCode value={qrEl.data} size={qrEl.width-16} style={{ width: '100%', height: '100%' }} /></div>
    case 'shape': {
        const shapeEl = element as ShapeElementProps;
        
        // Build gradient or solid background
        let background = shapeEl.backgroundColor;
        if (shapeEl.gradientType === 'linear' && shapeEl.gradientStartColor && shapeEl.gradientEndColor) {
          const angle = shapeEl.gradientAngle || 0;
          background = `linear-gradient(${angle}deg, ${shapeEl.gradientStartColor}, ${shapeEl.gradientEndColor})`;
        } else if (shapeEl.gradientType === 'radial' && shapeEl.gradientStartColor && shapeEl.gradientEndColor) {
          background = `radial-gradient(circle, ${shapeEl.gradientStartColor}, ${shapeEl.gradientEndColor})`;
        }
        
        // Build shadow
        let boxShadow = 'none';
        if (shapeEl.shadowX !== undefined || shapeEl.shadowY !== undefined) {
          const x = shapeEl.shadowX || 0;
          const y = shapeEl.shadowY || 0;
          const blur = shapeEl.shadowBlur || 0;
          const color = shapeEl.shadowColor || '#000000';
          const opacity = shapeEl.shadowOpacity !== undefined ? shapeEl.shadowOpacity : 0.3;
          boxShadow = `${x}px ${y}px ${blur}px rgba(${parseInt(color.slice(1,3), 16)}, ${parseInt(color.slice(3,5), 16)}, ${parseInt(color.slice(5,7), 16)}, ${opacity})`;
        }
        
        // Common style
        const commonStyle: React.CSSProperties = {
          width: '100%',
          height: '100%',
          border: `${shapeEl.borderWidth}px solid ${shapeEl.borderColor}`,
          boxShadow,
        };
        
        // Shape-specific rendering
        switch (shapeEl.shapeType) {
          case 'rectangle':
            return <div style={{ ...commonStyle, background, borderRadius: shapeEl.borderRadius ? `${shapeEl.borderRadius}px` : '0' }}></div>;
          
          case 'circle':
          case 'ellipse':
            return <div style={{ ...commonStyle, background, borderRadius: '50%' }}></div>;
          
          case 'triangle':
            return (
              <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <polygon points="50,10 90,90 10,90" fill={background} stroke={shapeEl.borderColor} strokeWidth={shapeEl.borderWidth} />
                </svg>
              </div>
            );
          
          case 'star':
            return (
              <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                <svg width="100%" height="100%" viewBox="0 0 100 100">
                  <polygon 
                    points="50,10 61,40 92,40 67,59 78,90 50,70 22,90 33,59 8,40 39,40" 
                    fill={background} 
                    stroke={shapeEl.borderColor} 
                    strokeWidth={shapeEl.borderWidth}
                    filter={boxShadow !== 'none' ? 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))' : ''}
                  />
                </svg>
              </div>
            );
          
          case 'arrow':
            return (
              <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <polygon 
                    points="10,35 60,35 60,10 90,50 60,90 60,65 10,65" 
                    fill={background} 
                    stroke={shapeEl.borderColor} 
                    strokeWidth={shapeEl.borderWidth}
                  />
                </svg>
              </div>
            );
          
          case 'polygon':
            const sides = shapeEl.sides || 6;
            const points = Array.from({ length: sides }, (_, i) => {
              const angle = (i * 2 * Math.PI) / sides - Math.PI / 2;
              const x = 50 + 40 * Math.cos(angle);
              const y = 50 + 40 * Math.sin(angle);
              return `${x},${y}`;
            }).join(' ');
            return (
              <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                <svg width="100%" height="100%" viewBox="0 0 100 100">
                  <polygon 
                    points={points} 
                    fill={background} 
                    stroke={shapeEl.borderColor} 
                    strokeWidth={shapeEl.borderWidth}
                  />
                </svg>
              </div>
            );
          
          default:
            return <div style={{ ...commonStyle, background }}></div>;
        }
    }
    case 'table':
        return (
          <TableRenderer
            element={element as TableElementProps}
            onUpdate={onUpdate}
            cellSelection={cellSelection}
            anchorCell={anchorCell}
            onCellSelectionChange={onCellSelectionChange}
            readOnly={readOnly}
            designerMode={designerMode}
            protectedColumns={protectedColumns}
            schoolId={schoolId}
          />
        );
    default:
      return null;
  }
};


export const DraggableElement: React.FC<{
  element: CanvasElement;
  isSelected: boolean;
  onMouseDown: (id: string, e: React.MouseEvent) => void;
  onResizeStart: (id: string, handle: string, e: React.MouseEvent) => void;
  onUpdate: (id: string, updates: Partial<CanvasElement>) => void;
  cellSelection: { row: number; col: number }[];
  anchorCell: { row: number; col: number } | null;
  onCellSelectionChange: (selection: { row: number; col: number }[], anchor: { row: number; col: number } | null) => void;
  readOnly?: boolean;
  designerMode?: boolean;
  protectedColumns?: number[];
  schoolId?: string;
  onDoubleClick?: () => void;
}> = ({ element, isSelected, onMouseDown, onResizeStart, onUpdate, cellSelection, anchorCell, onCellSelectionChange, readOnly, designerMode, protectedColumns, schoolId, onDoubleClick }) => {
  const [isRotating, setIsRotating] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [currentRotation, setCurrentRotation] = useState(element.rotation || 0);
  const rotationStartRef = useRef<{ angle: number; clientX: number; clientY: number } | null>(null);

  // Handle rotation start
  const handleRotationStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (readOnly || element.locked) return;
    
    setIsRotating(true);
    
    const rect = e.currentTarget.parentElement?.getBoundingClientRect();
    if (!rect) return;
    
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
    
    rotationStartRef.current = {
      angle: (element.rotation || 0) - startAngle,
      clientX: centerX,
      clientY: centerY,
    };
    
    // Add global mouse handlers
    window.addEventListener('mousemove', handleRotationMove);
    window.addEventListener('mouseup', handleRotationEnd);
  };

  const handleRotationMove = (e: MouseEvent) => {
    if (!rotationStartRef.current) return;
    
    const { angle, clientX, clientY } = rotationStartRef.current;
    const currentAngle = Math.atan2(e.clientY - clientY, e.clientX - clientX) * (180 / Math.PI);
    let newRotation = angle + currentAngle;
    
    // Snap to 15-degree increments if Shift is held
    if (e.shiftKey) {
      newRotation = Math.round(newRotation / 15) * 15;
    }
    
    // Keep between 0-360
    newRotation = ((newRotation % 360) + 360) % 360;
    
    setCurrentRotation(newRotation);
  };

  const handleRotationEnd = () => {
    if (rotationStartRef.current && currentRotation !== (element.rotation || 0)) {
      onUpdate(element.id, { rotation: currentRotation });
    }
    
    setIsRotating(false);
    rotationStartRef.current = null;
    
    window.removeEventListener('mousemove', handleRotationMove);
    window.removeEventListener('mouseup', handleRotationEnd);
  };

  // Update current rotation when element rotation changes externally
  useEffect(() => {
    if (!isRotating) {
      setCurrentRotation(element.rotation || 0);
    }
  }, [element.rotation, isRotating]);
  return (
    <div
      style={{
        position: 'absolute',
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        outline: isSelected && !readOnly ? '2px solid #3B82F6' : (isHovered && !readOnly ? '2px dashed #93C5FD' : (readOnly ? 'none' : '1px dashed #cbd5e1')),
        outlineOffset: '2px',
        cursor: element.locked ? 'not-allowed' : (readOnly ? 'default' : 'move'),
        transition: isDragging ? 'none' : 'outline 0.15s ease-in-out, box-shadow 0.15s ease-in-out',
        zIndex: isSelected ? 10 : (isHovered ? 5 : 1),
        transform: element.rotation ? `rotate(${element.rotation}deg)` : 'none',
        transformOrigin: 'center center',
        opacity: element.locked ? 0.7 : (element.opacity !== undefined ? element.opacity : 1),
        userSelect: 'none',
        boxShadow: isSelected && !readOnly ? '0 4px 20px rgba(59, 130, 246, 0.4)' : (isHovered && !readOnly ? '0 2px 10px rgba(59, 130, 246, 0.2)' : 'none'),
      }}
      onMouseEnter={() => !readOnly && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseDown={(e) => {
        if (!readOnly && !element.locked) {
          e.stopPropagation();
          setIsDragging(true);
          onMouseDown(element.id, e);
        }
      }}
      onMouseUp={() => {
        setIsDragging(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
      }}
      onDoubleClick={(e) => {
        if (!readOnly && onDoubleClick) {
          e.stopPropagation();
          onDoubleClick();
        }
      }}
    >
      {/* Content Wrapper: Allows interaction with element content */}
      <div 
        style={{ 
          pointerEvents: element.type === 'table' ? 'auto' : 'none', // Tables need click events
          width: '100%', 
          height: '100%',
        }}
      >
        {renderElement(element, onUpdate, cellSelection, anchorCell, onCellSelectionChange, readOnly, designerMode, protectedColumns, schoolId)}
      </div>
      
      {/* Resize Handles */}
      {isSelected && !readOnly && !element.locked && RESIZE_HANDLES.map(handle => {
        const getCursor = (h: string) => {
          if (h === 'top-left' || h === 'bottom-right') return 'nwse-resize';
          if (h === 'top-right' || h === 'bottom-left') return 'nesw-resize';
          if (h === 'top-center' || h === 'bottom-center') return 'ns-resize';
          if (h === 'middle-left' || h === 'middle-right') return 'ew-resize';
          return 'move';
        };
        
        return (
          <div
            key={handle}
            className="absolute bg-white border-2 border-blue-600 rounded-sm hover:bg-blue-500 hover:scale-150 active:bg-blue-700 transition-all duration-150 shadow-lg"
            style={{
              width: '12px',
              height: '12px',
              top: handle.includes('top') ? '-6px' : handle.includes('middle') ? '50%' : `calc(100% - 6px)`,
              left: handle.includes('left') ? '-6px' : handle.includes('center') ? '50%' : `calc(100% - 6px)`,
              transform: `translate(${handle.includes('center') || handle.includes('right') ? '-50%' : '0'}, ${handle.includes('middle') || handle.includes('bottom') ? '-50%' : '0'})`,
              cursor: getCursor(handle),
              zIndex: 20,
              pointerEvents: 'auto',
              touchAction: 'none',
            }}
            onMouseDown={(e) => { 
              e.stopPropagation(); 
              onResizeStart(element.id, handle, e); 
            }}
            title={`Resize: ${handle.replace('-', ' ')}`}
          />
        );
      })}
      
      {/* Rotation Handle */}
      {isSelected && !readOnly && !element.locked && (
        <>
          <div
            className="absolute w-0.5 bg-blue-400"
            style={{
              top: '-30px',
              left: '50%',
              height: '25px',
              transform: 'translateX(-50%)',
              pointerEvents: 'none',
            }}
          />
          <div
            className="absolute w-5 h-5 bg-blue-600 border-2 border-white rounded-full cursor-grab active:cursor-grabbing hover:scale-110 transition-transform shadow-lg flex items-center justify-center"
            style={{
              top: '-35px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 20,
            }}
            onMouseDown={handleRotationStart}
            title="Drag to rotate (Hold Shift for 15° snapping)"
          >
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          {isRotating && (
            <div
              className="absolute bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded shadow-lg pointer-events-none"
              style={{
                top: '-55px',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 30,
                whiteSpace: 'nowrap',
              }}
            >
              {Math.round(currentRotation)}°
            </div>
          )}
        </>
      )}
    </div>
  );
};
