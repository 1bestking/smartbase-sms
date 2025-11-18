import React, { useState, useRef, useEffect } from 'react';
import { TextElementProps } from '../../../../types/academics';

interface InlineTextEditorProps {
  element: TextElementProps;
  onUpdate: (updates: Partial<TextElementProps>) => void;
  onClose: () => void;
  zoom: number;
  customFonts: { name: string; family: string }[];
}

export const InlineTextEditor: React.FC<InlineTextEditorProps> = ({
  element,
  onUpdate,
  onClose,
  zoom,
  customFonts,
}) => {
  // Early return before any hooks
  if (!element) {
    return null;
  }
  
  const [content, setContent] = useState(element.content);
  const [showToolbar, setShowToolbar] = useState(true);
  const [toolbarPosition, setToolbarPosition] = useState({ x: 0, y: 0 });
  const editorRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Calculate toolbar position based on canvas zoom and element position
  useEffect(() => {
    const updateToolbarPosition = () => {
      if (!editorRef.current) return;
      
      const canvasContainer = document.querySelector('[ref="canvasContainerRef"]') as HTMLElement;
      const editorRect = editorRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const viewportWidth = window.innerWidth;
      
      // Calculate position relative to viewport
      let x = editorRect.left;
      let y = editorRect.top - 70; // 70px above the text element
      
      // Adjust if toolbar would go off-screen
      if (y < 80) {
        // If too close to top, position below the element
        y = editorRect.bottom + 10;
      }
      
      // Ensure toolbar doesn't go off right edge
      const toolbarWidth = 600; // Approximate toolbar width
      if (x + toolbarWidth > viewportWidth) {
        x = viewportWidth - toolbarWidth - 20;
      }
      
      // Ensure toolbar doesn't go off left edge
      if (x < 10) {
        x = 10;
      }
      
      setToolbarPosition({ x, y });
    };
    
    updateToolbarPosition();
    
    // Update on scroll or resize
    window.addEventListener('scroll', updateToolbarPosition, true);
    window.addEventListener('resize', updateToolbarPosition);
    
    return () => {
      window.removeEventListener('scroll', updateToolbarPosition, true);
      window.removeEventListener('resize', updateToolbarPosition);
    };
  }, [element.x, element.y, zoom]);
  
  // Focus editor on mount
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.focus();
      // Select all text
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(editorRef.current);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }, []);

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        editorRef.current &&
        toolbarRef.current &&
        !editorRef.current.contains(e.target as Node) &&
        !toolbarRef.current.contains(e.target as Node)
      ) {
        handleSave();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [content]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSave();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [content]);

  const handleSave = () => {
    if (content.trim() !== element.content) {
      onUpdate({ content: content.trim() });
    }
    onClose();
  };

  const handleContentChange = (e: React.FormEvent<HTMLDivElement>) => {
    setContent(e.currentTarget.textContent || '');
  };

  const toggleBold = () => {
    const newWeight = element.fontWeight >= 600 ? 400 : 700;
    onUpdate({ fontWeight: newWeight });
  };

  const toggleItalic = () => {
    const newStyle = element.fontStyle === 'italic' ? 'normal' : 'italic';
    onUpdate({ fontStyle: newStyle });
  };

  const toggleUnderline = () => {
    const newDecoration = element.textDecoration === 'underline' ? 'none' : 'underline';
    onUpdate({ textDecoration: newDecoration });
  };

  const changeFontSize = (delta: number) => {
    const newSize = Math.max(8, Math.min(72, element.fontSize + delta));
    onUpdate({ fontSize: newSize });
  };

  const changeAlignment = (align: 'left' | 'center' | 'right') => {
    onUpdate({ textAlign: align });
  };

  const changeColor = (color: string) => {
    onUpdate({ color });
  };

  const allFonts = [
    'Arial, sans-serif',
    'Times New Roman, serif',
    'Courier New, monospace',
    'Georgia, serif',
    'Verdana, sans-serif',
    'Comic Sans MS, cursive',
    'Impact, fantasy',
    'Inter, sans-serif',
    ...customFonts.map(f => f.family),
  ];

  return (
    <div ref={containerRef}>
      {/* Floating Toolbar */}
      {showToolbar && (
        <div
          ref={toolbarRef}
          className="fixed z-[1000] bg-white rounded-xl shadow-2xl border border-slate-200 p-2.5 flex items-center gap-1.5 flex-wrap max-w-[95vw] animate-in fade-in slide-in-from-top-2 duration-200"
          style={{
            left: `${toolbarPosition.x}px`,
            top: `${toolbarPosition.y}px`,
            backdropFilter: 'blur(8px)',
            backgroundColor: 'rgba(255, 255, 255, 0.98)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Font Family */}
          <select
            value={element.fontFamily || 'Inter, sans-serif'}
            onChange={(e) => onUpdate({ fontFamily: e.target.value })}
            className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white hover:border-blue-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 min-w-[120px] transition-all"
            onClick={(e) => e.stopPropagation()}
          >
            {allFonts.map((font) => (
              <option key={font} value={font} style={{ fontFamily: font }}>
                {font.split(',')[0]}
              </option>
            ))}
          </select>

          <div className="w-px h-6 bg-slate-300" />

          {/* Font Size */}
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => changeFontSize(-2)}
              className="p-1.5 hover:bg-slate-100 rounded text-slate-700 transition-colors"
              title="Decrease font size"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>
            <span className="text-xs font-mono px-2 py-1 bg-slate-50 rounded min-w-[32px] text-center">
              {element.fontSize}
            </span>
            <button
              onClick={() => changeFontSize(2)}
              className="p-1.5 hover:bg-slate-100 rounded text-slate-700 transition-colors"
              title="Increase font size"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          <div className="w-px h-6 bg-slate-300" />

          {/* Bold */}
          <button
            onClick={toggleBold}
            className={`p-2 rounded-lg transition-all duration-150 ${
              element.fontWeight >= 600 ? 'bg-blue-500 text-white shadow-sm' : 'hover:bg-gray-100 text-gray-700 hover:scale-105 active:scale-95'
            }`}
            title="Bold (Ctrl+B)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z" />
            </svg>
          </button>

          {/* Italic */}
          <button
            onClick={toggleItalic}
            className={`p-2 rounded-lg transition-all duration-150 ${
              element.fontStyle === 'italic' ? 'bg-blue-500 text-white shadow-sm' : 'hover:bg-gray-100 text-gray-700 hover:scale-105 active:scale-95'
            }`}
            title="Italic (Ctrl+I)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m2 2h6m-8 12h6" />
            </svg>
          </button>

          {/* Underline */}
          <button
            onClick={toggleUnderline}
            className={`p-2 rounded-lg transition-all duration-150 ${
              element.textDecoration === 'underline' ? 'bg-blue-500 text-white shadow-sm' : 'hover:bg-gray-100 text-gray-700 hover:scale-105 active:scale-95'
            }`}
            title="Underline (Ctrl+U)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 20h16M6 4v8a6 6 0 0012 0V4" />
            </svg>
          </button>

          <div className="w-px h-6 bg-slate-300" />

          {/* Alignment */}
          <button
            onClick={() => changeAlignment('left')}
            className={`p-2 rounded-lg transition-all duration-150 ${
              element.textAlign === 'left' ? 'bg-blue-500 text-white shadow-sm' : 'hover:bg-gray-100 text-gray-700 hover:scale-105 active:scale-95'
            }`}
            title="Align left"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h10M4 18h14" />
            </svg>
          </button>
          <button
            onClick={() => changeAlignment('center')}
            className={`p-2 rounded-lg transition-all duration-150 ${
              element.textAlign === 'center' ? 'bg-blue-500 text-white shadow-sm' : 'hover:bg-gray-100 text-gray-700 hover:scale-105 active:scale-95'
            }`}
            title="Align center"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M7 12h10M5 18h14" />
            </svg>
          </button>
          <button
            onClick={() => changeAlignment('right')}
            className={`p-2 rounded-lg transition-all duration-150 ${
              element.textAlign === 'right' ? 'bg-blue-500 text-white shadow-sm' : 'hover:bg-gray-100 text-gray-700 hover:scale-105 active:scale-95'
            }`}
            title="Align right"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M10 12h10M6 18h14" />
            </svg>
          </button>

          <div className="w-px h-6 bg-slate-300" />

          {/* Color Picker */}
          <div className="relative group">
            <input
              type="color"
              value={element.color}
              onChange={(e) => changeColor(e.target.value)}
              className="w-9 h-9 rounded-lg cursor-pointer border-2 border-slate-300 hover:border-blue-400 transition-all hover:scale-105 active:scale-95"
              title="Text color"
              style={{ backgroundColor: element.color }}
            />
          </div>

          <div className="w-px h-6 bg-slate-300" />

          {/* Done Button */}
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-sm font-semibold rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-150 flex items-center gap-1.5 shadow-sm hover:shadow-md hover:scale-105 active:scale-95"
            title="Done (Esc)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
            Done
          </button>
        </div>
      )}

      {/* Inline Editor */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleContentChange}
        className="outline-none border-2 border-blue-500 bg-blue-50/30 rounded px-2 py-1 focus:border-blue-600 focus:bg-blue-50/50 transition-colors cursor-text"
        style={{
          position: 'absolute',
          left: element.x,
          top: element.y,
          width: element.width,
          minHeight: element.height,
          fontSize: element.fontSize,
          fontWeight: element.fontWeight,
          fontStyle: element.fontStyle,
          textDecoration: element.textDecoration,
          textAlign: element.textAlign,
          color: element.color,
          fontFamily: element.fontFamily || 'Inter, sans-serif',
          lineHeight: element.lineHeight || 1.5,
          letterSpacing: element.letterSpacing ? `${element.letterSpacing}px` : 'normal',
          textTransform: element.textTransform || 'none',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          zIndex: 999,
        }}
      >
        {element.content}
      </div>
    </div>
  );
};
