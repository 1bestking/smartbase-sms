import React, { useState, useEffect } from 'react';
import { Canvas } from '../Canvas';
import { CanvasElement, PaperSize } from '../../../../types/academics';

interface PreviewModeProps {
  isOpen: boolean;
  onClose: () => void;
  elements: CanvasElement[];
  paperSize: PaperSize;
  backgroundColor: string;
  watermarkText?: string;
  templateName?: string;
}

export const PreviewMode: React.FC<PreviewModeProps> = ({
  isOpen,
  onClose,
  elements,
  paperSize,
  backgroundColor,
  watermarkText = '',
  templateName = 'Template Preview',
}) => {
  const [zoom, setZoom] = useState(1);
  const [showGrid, setShowGrid] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleEscape);
      return () => window.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const zoomIn = () => setZoom(prev => Math.min(prev + 0.1, 2));
  const zoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.5));
  const resetZoom = () => setZoom(1);
  const fitToScreen = () => {
    // Calculate zoom to fit paper in viewport
    const viewportWidth = window.innerWidth - 100;
    const viewportHeight = window.innerHeight - 200;
    const zoomX = viewportWidth / paperSize.width;
    const zoomY = viewportHeight / paperSize.height;
    setZoom(Math.min(zoomX, zoomY, 1.5));
  };

  return (
    <div className="fixed inset-0 z-[100] bg-gray-900/98 backdrop-blur-sm animate-in fade-in duration-300">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 bg-gray-800/95 backdrop-blur-md border-b border-gray-700 z-10">
        <div className="px-4 py-3 flex items-center justify-between">
          {/* Left: Title */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">{templateName}</h2>
              <p className="text-xs text-gray-400">Preview Mode</p>
            </div>
          </div>

          {/* Center: Zoom Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={zoomOut}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-white"
              title="Zoom Out"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
              </svg>
            </button>

            <div className="px-3 py-1.5 bg-gray-700 rounded-lg min-w-[80px] text-center">
              <span className="text-sm font-semibold text-white">{Math.round(zoom * 100)}%</span>
            </div>

            <button
              onClick={zoomIn}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-white"
              title="Zoom In"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
              </svg>
            </button>

            <div className="w-px h-6 bg-gray-700 mx-1"></div>

            <button
              onClick={resetZoom}
              className="px-3 py-2 hover:bg-gray-700 rounded-lg transition-colors text-sm font-medium text-white"
              title="Reset Zoom (100%)"
            >
              100%
            </button>

            <button
              onClick={fitToScreen}
              className="px-3 py-2 hover:bg-gray-700 rounded-lg transition-colors text-sm font-medium text-white"
              title="Fit to Screen"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            </button>

            <div className="w-px h-6 bg-gray-700 mx-1"></div>

            <button
              onClick={() => setShowGrid(!showGrid)}
              className={`p-2 rounded-lg transition-colors ${showGrid ? 'bg-blue-600 text-white' : 'hover:bg-gray-700 text-white'}`}
              title="Toggle Grid"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
              </svg>
            </button>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-white font-medium"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              <span className="hidden sm:inline">Close</span>
            </button>
          </div>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="absolute inset-0 pt-16 flex items-center justify-center overflow-auto">
        <div 
          className="transition-transform duration-200"
          style={{ transform: `scale(${zoom})` }}
        >
          <div className="shadow-2xl rounded-lg overflow-hidden">
            <Canvas
              elements={elements}
              paperSize={paperSize}
              selectedIds={[]}
              onElementMouseDown={() => {}}
              onResizeStart={() => {}}
              onUpdateElement={() => {}}
              zoom={1}
              showGrid={showGrid}
              gridSize={20}
              backgroundColor={backgroundColor}
              watermarkText={watermarkText}
              tableCellSelections={{}}
              tableCellSelectionAnchor={{}}
              onTableCellSelectionChange={() => {}}
              readOnly={true}
              selectionBox={null}
              showAlignmentGuides={false}
              draggingElementIds={[]}
              dragOffset={null}
              interactionRef={{ current: null }}
              onElementDoubleClick={() => {}}
            />
          </div>
        </div>
      </div>

      {/* Bottom Info Bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-gray-800/95 backdrop-blur-md border-t border-gray-700 z-10">
        <div className="px-4 py-2 flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-4">
            <span>{elements.length} element{elements.length !== 1 ? 's' : ''}</span>
            <span>•</span>
            <span>{paperSize.name} ({paperSize.width} × {paperSize.height}px)</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-2 py-1 bg-gray-700/50 rounded">
              <kbd className="px-1.5 py-0.5 text-[10px] font-semibold bg-gray-600 rounded">Esc</kbd>
              <span>to close</span>
            </div>
            <div className="flex items-center gap-2 px-2 py-1 bg-gray-700/50 rounded">
              <kbd className="px-1.5 py-0.5 text-[10px] font-semibold bg-gray-600 rounded">Scroll</kbd>
              <span>to pan</span>
            </div>
          </div>
        </div>
      </div>

      {/* Backdrop click to close */}
      <div 
        className="absolute inset-0 -z-10" 
        onClick={onClose}
      />
    </div>
  );
};
