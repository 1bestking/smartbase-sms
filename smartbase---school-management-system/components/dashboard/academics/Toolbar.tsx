const ChartIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>;

import React from 'react';
import { ElementType, PaperSize, CustomFont, GradeSettings } from '../../../types/academics';
import { PAPER_SIZES } from '../../../constants/academics';

const TextIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10m16-10v10M6 7h12M6 17h12" /></svg>;
const ImageIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const TableIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>;
const StudentListIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
const LineIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>;
const QRIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h18v18H3zM9 9h6v6H9z" /></svg>;
const ShapeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M18 3H2a1 1 0 00-1 1v12a1 1 0 001 1h16a1 1 0 001-1V4a1 1 0 00-1-1zM2 15V5h16v10H2z" /></svg>;
const UndoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 15l-3-3m0 0l3-3m-3 3h8a5 5 0 000-10H9" /></svg>;
const RedoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 15l3-3m0 0l-3-3m3 3H8a5 5 0 000 10h3" /></svg>;

interface ToolbarProps {
  onAddElement: (type: ElementType, data?: any) => void;
  customFonts: CustomFont[];
  onFontUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  showGrid: boolean;
  setShowGrid: (show: boolean) => void;
  gridSize: number;
  setGridSize: (size: number) => void;
  backgroundColor: string;
  setBackgroundColor: (color: string) => void;
  watermarkText: string;
  setWatermarkText: (text: string) => void;
  gradeSettings?: GradeSettings | null;
}

const ToolButton: React.FC<{ onClick?: () => void, children: React.ReactNode, disabled?: boolean }> = ({ onClick, children, disabled }) => (
  <button 
    onClick={onClick} 
    disabled={disabled} 
    className="group relative flex items-center w-full px-3 py-2.5 text-sm font-medium text-left text-slate-700 dark:text-neutral-300 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-700 dark:hover:text-blue-400 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed border border-slate-200 dark:border-neutral-700 hover:border-blue-300 dark:hover:border-blue-700 bg-white dark:bg-neutral-800"
  >
    <span className="flex items-center gap-2.5 flex-1">
      {children}
    </span>
    <svg className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
  </button>
);

const ColorInput: React.FC<{ value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }> = ({ value, onChange }) => (
    <div className="relative">
      <input type="text" value={value} onChange={onChange} className="w-full px-3 py-2 pr-10 border border-slate-300 dark:border-neutral-600 rounded-lg text-sm bg-white dark:bg-neutral-700 text-slate-900 dark:text-neutral-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"/>
      <input type="color" value={value} onChange={onChange} className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded border border-slate-300 dark:border-neutral-600 cursor-pointer" style={{backgroundColor: 'transparent'}}/>
    </div>
);


export const Toolbar: React.FC<ToolbarProps> = ({ 
  onAddElement,
  customFonts, onFontUpload,
  showGrid, setShowGrid, gridSize, setGridSize,
  backgroundColor, setBackgroundColor, watermarkText, setWatermarkText,
  gradeSettings
}) => {
  // Check if desktop on mount
  const [isOpen, setIsOpen] = React.useState(typeof window !== 'undefined' && window.innerWidth >= 1024);
  const [isMinimized, setIsMinimized] = React.useState(false);
  const [showFormulas, setShowFormulas] = React.useState(true);
  const imageInputRef = React.useRef<HTMLInputElement>(null);
  
  // Handle image file selection
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Check if it's an image file
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, JPEG, GIF, SVG, etc.)');
      return;
    }
    
    // Read the file and convert to data URL
    const reader = new FileReader();
    reader.onload = (event) => {
      const imageUrl = event.target?.result as string;
      if (imageUrl) {
        // Add image element with the uploaded image URL
        onAddElement('image', { src: imageUrl });
      }
    };
    reader.readAsDataURL(file);
    
    // Reset input
    if (imageInputRef.current) {
      imageInputRef.current.value = '';
    }
  };
  
  // Update isOpen state on window resize
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsOpen(true); // Always open on desktop
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <>
      {/* Toggle button - Responsive positioning for Mobile, Tablet, and Desktop */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="
            group fixed z-50
            bottom-5 left-5
            md:top-20 md:left-4
            lg:top-20 lg:left-4
            flex items-center justify-center
            bg-gradient-to-br from-blue-600 to-indigo-600 
            hover:from-blue-700 hover:to-indigo-700
            active:from-blue-800 active:to-indigo-800
            dark:from-blue-500 dark:to-indigo-500
            dark:hover:from-blue-600 dark:hover:to-indigo-600
            text-white
            w-14 h-14 md:w-12 md:h-12 lg:w-12 lg:h-12
            rounded-full md:rounded-xl lg:rounded-xl
            shadow-lg hover:shadow-xl active:shadow-md
            ring-2 ring-white/20 hover:ring-white/30
            transition-all duration-200
            hover:scale-110 active:scale-95
            backdrop-blur-sm
            animate-pulse hover:animate-none
            touch-manipulation
          "
          aria-label="Open toolbar"
          title="Open Toolbar"
        >
          <svg className="w-6 h-6 md:w-5 md:h-5 lg:w-5 lg:h-5 transition-transform group-hover:rotate-180 duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          {/* Tooltip on tablet and desktop */}
          <span className="hidden md:block absolute left-full ml-3 px-3 py-1.5 bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium rounded-lg shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Open Design Tools
            <svg className="absolute right-full top-1/2 -translate-y-1/2 w-2 h-2 text-slate-900 dark:text-slate-800" viewBox="0 0 8 8">
              <polygon points="0,0 8,4 0,8" fill="currentColor" />
            </svg>
          </span>
        </button>
      )}

      {/* Backdrop - Mobile only (below lg breakpoint) */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40 animate-in fade-in duration-200"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Toolbar */}
      <div className={`
        fixed lg:relative z-50 lg:z-10
        top-0 lg:top-auto left-0 bottom-0 lg:bottom-auto
        bg-white dark:bg-neutral-900
        border-r border-slate-200 dark:border-neutral-700
        shadow-xl lg:shadow-none
        flex-shrink-0
        h-screen lg:h-full
        transition-all duration-300 ease-in-out
        flex flex-col
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${isMinimized ? 'w-16 lg:w-18' : 'w-72 lg:w-80'}
        overflow-hidden
      `}>
      {/* Header - Fixed */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-700 dark:to-indigo-700 px-4 py-3.5 border-b border-blue-700/20 flex-shrink-0">
        <div className="flex items-center justify-between">
          {!isMinimized && (
            <div className="flex items-center gap-2.5">
              <div className="bg-white/15 backdrop-blur-sm p-1.5 rounded-lg">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">Design Tools</h2>
                <p className="text-xs text-blue-100/90">Elements & Settings</p>
              </div>
            </div>
          )}
          <div className="flex items-center gap-1">
            {/* Minimize/Maximize button - Desktop */}
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="hidden lg:block p-2 rounded-lg hover:bg-white/20 transition-colors text-white"
              aria-label={isMinimized ? "Expand toolbar" : "Minimize toolbar"}
              title={isMinimized ? "Expand" : "Minimize"}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMinimized ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                )}
              </svg>
            </button>
            {/* Close button - All devices */}
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-lg hover:bg-white/20 transition-colors text-white"
              aria-label="Close toolbar"
              title="Close"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-slate-400 scrollbar-track-slate-100 dark:scrollbar-thumb-slate-600 dark:scrollbar-track-slate-800">
      {!isMinimized && (<>
      {/* Elements Section */}
      <div className="p-4 space-y-2">
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-0.5">
            Elements
          </h3>
          <div className="h-px bg-slate-200 dark:bg-slate-700"></div>
        </div>
        <ToolButton onClick={() => onAddElement('text')}><TextIcon /><span>Text Box</span></ToolButton>
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
        <ToolButton onClick={() => imageInputRef.current?.click()}><ImageIcon /><span>Image / Logo</span></ToolButton>
        <ToolButton onClick={() => onAddElement('table')}><TableIcon /><span>Data Table</span></ToolButton>
        <ToolButton onClick={() => onAddElement('student-list' as any)}>
          <StudentListIcon /><span>Student List</span>
        </ToolButton>
        <ToolButton onClick={() => onAddElement('shape')}><ShapeIcon /><span>Shape</span></ToolButton>
        <ToolButton onClick={() => onAddElement('line')}><LineIcon /><span>Divider Line</span></ToolButton>
        <ToolButton onClick={() => onAddElement('qr')}><QRIcon /><span>QR Code</span></ToolButton>
        <ToolButton onClick={() => onAddElement('chart' as any)}><ChartIcon /><span>Chart</span></ToolButton>
      </div>

      {/* Note: Page & View controls moved to header */}

      {/* Canvas Settings Section */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-700">
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-0.5">
            Canvas Settings
          </h3>
          <div className="h-px bg-slate-200 dark:bg-slate-700"></div>
        </div>
        <div className="space-y-3">
          <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <label htmlFor="show-grid" className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <span>Grid & Snap</span>
              </label>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" id="show-grid" checked={showGrid} onChange={e => setShowGrid(e.target.checked)} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
               <label htmlFor="grid-size" className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                 <span>Grid Size</span>
               </label>
               <input type="number" id="grid-size" value={gridSize} onChange={e => setGridSize(Math.max(1, parseInt(e.target.value) || 1))} className="w-20 px-2.5 py-1.5 text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" step="5"/>
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 border border-slate-200 dark:border-slate-700">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Background Color
            </label>
            <ColorInput value={backgroundColor} onChange={e => setBackgroundColor(e.target.value)} />
          </div>
          <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 border border-slate-200 dark:border-slate-700">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Watermark Text
            </label>
            <input value={watermarkText} onChange={e => setWatermarkText(e.target.value)} placeholder="Enter watermark text..." className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors placeholder:text-slate-400 dark:placeholder:text-slate-500"/>
          </div>
        </div>
      </div>
      
      {/* Grade Formulas & Keywords Section */}
      {gradeSettings && (gradeSettings.formulas?.filter(f => f.isActive).length > 0 || gradeSettings.keywords?.filter(k => k.isActive).length > 0) && (
        <div className="p-4 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setShowFormulas(!showFormulas)}
            className="w-full mb-3 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <span>Grade Formulas & Keywords</span>
            <svg
              className={`w-4 h-4 transition-transform ${showFormulas ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <div className="h-px bg-slate-200 dark:bg-slate-700 mb-3"></div>
          
          {showFormulas && (
            <div className="space-y-3">
              {/* Formulas */}
              {gradeSettings.formulas && gradeSettings.formulas.filter(f => f.isActive).length > 0 && (
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-3 border border-green-200 dark:border-green-800">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 rounded bg-green-600 flex items-center justify-center">
                      <span className="text-white text-xs">🧮</span>
                    </div>
                    <p className="text-xs font-bold text-green-900 dark:text-green-200">Formulas</p>
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto scrollbar-thin scrollbar-thumb-green-300 scrollbar-track-green-100 dark:scrollbar-thumb-green-700 dark:scrollbar-track-green-900">
                    {gradeSettings.formulas.filter(f => f.isActive).map(formula => (
                      <div key={formula.id} className="bg-white dark:bg-gray-800 rounded p-2 border border-green-200 dark:border-green-700 shadow-sm">
                        <div className="font-bold text-xs text-green-800 dark:text-green-300">{formula.name}</div>
                        <code className="text-[10px] text-gray-700 dark:text-gray-300 block mt-1 font-mono break-all">
                          {formula.formula}
                        </code>
                        {formula.description && (
                          <p className="text-[9px] text-gray-500 dark:text-gray-400 mt-1 italic">
                            {formula.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-[9px] text-green-700 dark:text-green-400 mt-2 italic flex items-center gap-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    Type formula name in column header to auto-calculate
                  </p>
                </div>
              )}
              
              {/* Keywords */}
              {gradeSettings.keywords && gradeSettings.keywords.filter(k => k.isActive).length > 0 && (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 rounded bg-blue-600 flex items-center justify-center">
                      <span className="text-white text-xs">🏷️</span>
                    </div>
                    <p className="text-xs font-bold text-blue-900 dark:text-blue-200">Grade Keywords</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-100 dark:scrollbar-thumb-blue-700 dark:scrollbar-track-blue-900">
                    {gradeSettings.keywords.filter(k => k.isActive).map(keyword => (
                      <span
                        key={keyword.id}
                        className="inline-flex items-center gap-1 text-[10px] bg-white dark:bg-gray-800 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full border border-blue-300 dark:border-blue-700 font-medium shadow-sm"
                        title={keyword.description}
                      >
                        <span className="font-bold">{keyword.keyword}</span>
                        <span className="text-blue-600 dark:text-blue-400">({keyword.maxPoints}pts)</span>
                      </span>
                    ))}
                  </div>
                  <p className="text-[9px] text-blue-700 dark:text-blue-400 mt-2 italic flex items-center gap-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    Include keyword in header for max points validation
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
      
      {/* Custom Fonts Section */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-700">
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-0.5">
            Custom Fonts
          </h3>
          <div className="h-px bg-slate-200 dark:bg-slate-700"></div>
        </div>
        <div className="space-y-3">
          <label htmlFor="font-upload" className="w-full flex items-center justify-center gap-2 cursor-pointer bg-indigo-600 dark:bg-indigo-500 text-white font-medium py-2.5 px-4 rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors duration-150">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Upload Custom Font
          </label>
          <input id="font-upload" type="file" className="hidden" accept=".ttf,.otf,.woff,.woff2" onChange={onFontUpload} />
          {customFonts.length > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-lg p-3 border border-slate-200 dark:border-slate-700 max-h-32 overflow-y-auto">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">Loaded Fonts</div>
              <ul className="text-sm text-slate-700 dark:text-slate-300 space-y-1.5">
                {customFonts.map(font => (
                  <li key={font.family} className="truncate px-2.5 py-1.5 bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md transition-colors flex items-center gap-2" title={font.name}>
                    <svg className="w-4 h-4 text-green-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium">{font.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      
      {/* Footer Hint */}
      <div className="p-4 mt-auto border-t border-slate-200 dark:border-slate-700">
        <div className="text-xs text-slate-500 dark:text-slate-400 text-center">
          Save, Undo/Redo, and Zoom controls are in the header
        </div>
      </div>
      </>)}
      
      {/* Minimized state - Icon-only toolbar */}
      {isMinimized && (
        <div className="flex flex-col items-center gap-3 py-4">
          <button onClick={() => onAddElement('text')} className="p-2.5 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 transform hover:scale-110" title="Add Text">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10m16-10v10M6 7h12M6 17h12" /></svg>
          </button>
          <button onClick={() => imageInputRef.current?.click()} className="p-2.5 rounded-lg hover:bg-purple-50 hover:text-purple-600 transition-all duration-200 transform hover:scale-110" title="Add Image / Logo">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </button>
          <button onClick={() => onAddElement('table')} className="p-2.5 rounded-lg hover:bg-green-50 hover:text-green-600 transition-all duration-200 transform hover:scale-110" title="Add Table">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
          </button>
          <button onClick={() => onAddElement('shape')} className="p-2.5 rounded-lg hover:bg-orange-50 hover:text-orange-600 transition-all duration-200 transform hover:scale-110" title="Add Shape">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M18 3H2a1 1 0 00-1 1v12a1 1 0 001 1h16a1 1 0 001-1V4a1 1 0 00-1-1zM2 15V5h16v10H2z" /></svg>
          </button>
          <button onClick={() => onAddElement('line')} className="p-2.5 rounded-lg hover:bg-red-50 hover:text-red-600 transition-all duration-200 transform hover:scale-110" title="Add Line">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
          </button>
          <button onClick={() => onAddElement('qr')} className="p-2.5 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 transition-all duration-200 transform hover:scale-110" title="Add QR Code">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h18v18H3zM9 9h6v6H9z" /></svg>
          </button>
        </div>
      )}
      {/* End Scrollable Content */}
      </div>
      </div>
    </>
  );
};
