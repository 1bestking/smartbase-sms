import React, { useState, useRef } from 'react';
import { PaperSize, CanvasElement } from '../../../../types/academics';
import { PAPER_SIZES } from '../../../../constants/academics';
import { exportCanvasToPDF, exportCanvasToPNG } from '../../../../utils/pdfExport';
import { SCGFileManager } from './SCGFileManager';

interface DesignerHeaderProps {
  templateName: string;
  onSave: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  zoom: number;
  setZoom: (zoom: number) => void;
  paperSize: PaperSize;
  setPaperSize: (size: PaperSize) => void;
  elementCount: number;
  isSaving?: boolean;
  lastSaved?: Date | null;
  hasUnsavedChanges?: boolean;
  canvasRef?: React.RefObject<HTMLDivElement>;
  onImportExcel?: (data: any[][]) => void;
  onImportPDF?: (imageUrl: string, pageIndex: number) => void;
  onImportPDFElements?: (elements: any[], pageIndex: number) => void;
  onImportImage?: (imageUrl: string) => void;
  onAIElementsCreated?: (elements: CanvasElement[]) => void;
  elements?: CanvasElement[];
  onImportSCG?: (elements: CanvasElement[]) => void;
  // New modal triggers
  onShowShortcuts?: () => void;
  onShowPreview?: () => void;
  onShowExportModal?: () => void;
  onShowComponentLibrary?: () => void;
}

export const DesignerHeader: React.FC<DesignerHeaderProps> = ({
  templateName,
  onSave,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  zoom,
  setZoom,
  paperSize,
  setPaperSize,
  elementCount,
  isSaving = false,
  lastSaved = null,
  hasUnsavedChanges = false,
  canvasRef,
  onImportExcel,
  onImportPDF,
  onImportPDFElements,
  onImportImage,
  onAIElementsCreated,
  elements = [],
  onImportSCG,
  onShowShortcuts,
  onShowPreview,
  onShowExportModal,
  onShowComponentLibrary,
}) => {
  const [showZoomMenu, setShowZoomMenu] = useState(false);
  const [showPaperMenu, setShowPaperMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Zoom configuration: 10% to 200% with 10% increments
  const MIN_ZOOM = 0.1; // 10%
  const MAX_ZOOM = 2.0; // 200%
  const ZOOM_STEP = 0.1; // 10% per step
  
  const zoomLevels = [10, 25, 50, 75, 100, 125, 150, 175, 200];
  
  const handleZoomIn = () => {
    const newZoom = Math.min(zoom + ZOOM_STEP, MAX_ZOOM);
    setZoom(parseFloat(newZoom.toFixed(2)));
  };
  
  const handleZoomOut = () => {
    const newZoom = Math.max(zoom - ZOOM_STEP, MIN_ZOOM);
    setZoom(parseFloat(newZoom.toFixed(2)));
  };
  
  const handleResetZoom = () => {
    setZoom(1.0); // 100%
  };

  const formatLastSaved = () => {
    if (!lastSaved) return '';
    const now = new Date();
    const diff = Math.floor((now.getTime() - lastSaved.getTime()) / 1000);
    
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return lastSaved.toLocaleDateString();
  };

  const handleExportPDF = async () => {
    if (!canvasRef?.current || isExporting) return;
    
    setIsExporting(true);
    setShowExportMenu(false);
    
    try {
      await exportCanvasToPDF(canvasRef.current, {
        filename: `${templateName || 'template'}.pdf`,
        format: paperSize.name.toLowerCase().includes('a4') ? 'a4' : 'letter',
        orientation: paperSize.width > paperSize.height ? 'landscape' : 'portrait',
      });
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPNG = async () => {
    if (!canvasRef?.current || isExporting) return;
    
    setIsExporting(true);
    setShowExportMenu(false);
    
    try {
      await exportCanvasToPNG(canvasRef.current, `${templateName || 'template'}.png`);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);

    try {
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      
      // Handle Excel/CSV files
      if ((fileExtension === 'xlsx' || fileExtension === 'xls' || fileExtension === 'csv') && onImportExcel) {
        const XLSX = await import('xlsx');
        
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const data = new Uint8Array(event.target?.result as ArrayBuffer);
            const workbook = XLSX.read(data, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' }) as any[][];
            
            if (jsonData.length > 0) {
              onImportExcel(jsonData);
            }
            setIsImporting(false);
          } catch (error) {
            console.error('Failed to parse Excel file:', error);
            alert('Failed to import Excel file. Please make sure it is a valid Excel (.xlsx, .xls) file.');
            setIsImporting(false);
          }
        };
        
        reader.readAsArrayBuffer(file);
      }
      // Handle PDF files
      else if (fileExtension === 'pdf' && onImportPDF) {
        try {
          // Import PDF.js library dynamically
          const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist');
          
          // Set worker path to use local build
          GlobalWorkerOptions.workerSrc = new URL(
            'pdfjs-dist/build/pdf.worker.min.mjs',
            import.meta.url
          ).toString();
          
          const reader = new FileReader();
          reader.onload = async (event) => {
            try {
              const typedArray = new Uint8Array(event.target?.result as ArrayBuffer);
              const pdf = await getDocument({ data: typedArray }).promise;
              
              // Process each page
              for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                const page = await pdf.getPage(pageNum);
                const viewport = page.getViewport({ scale: 2.0 }); // Higher scale for better quality
                
                // Extract text content if onImportPDFElements is provided
                if (onImportPDFElements) {
                  try {
                    // Get text content with positions
                    const textContent = await page.getTextContent();
                    const elements: any[] = [];
                    
                    // Group text items into lines/blocks
                    const textItems = textContent.items as any[];
                    
                    textItems.forEach((item: any) => {
                      if (item.str && item.str.trim()) {
                        // Transform coordinates from PDF space to canvas space
                        const transform = item.transform;
                        const x = transform[4];
                        const y = viewport.height - transform[5]; // Flip Y coordinate
                        const fontSize = Math.abs(transform[0]); // Approximate font size
                        const width = item.width;
                        const height = item.height || fontSize * 1.2;
                        
                        elements.push({
                          type: 'text',
                          content: item.str,
                          x: x,
                          y: y - fontSize, // Adjust for baseline
                          width: width,
                          height: height,
                          fontSize: fontSize,
                          fontFamily: item.fontName || 'Arial',
                        });
                      }
                    });
                    
                    // Get images (if any)
                    const ops = await page.getOperatorList();
                    // Note: Image extraction is complex, we'll render the page as background
                    
                    // Also render page as background image
                    const canvas = document.createElement('canvas');
                    const context = canvas.getContext('2d');
                    canvas.width = viewport.width;
                    canvas.height = viewport.height;
                    
                    if (context) {
                      await page.render({ canvasContext: context, viewport }).promise;
                      const imageUrl = canvas.toDataURL('image/png');
                      
                      // Add background image as first element
                      elements.unshift({
                        type: 'background-image',
                        src: imageUrl,
                        x: 0,
                        y: 0,
                        width: viewport.width / 2, // Scale down to match text
                        height: viewport.height / 2,
                      });
                    }
                    
                    onImportPDFElements(elements, pageNum - 1);
                  } catch (extractError) {
                    console.error('Failed to extract PDF elements, falling back to image:', extractError);
                    
                    // Fallback: render as single image
                    if (onImportPDF) {
                      const canvas = document.createElement('canvas');
                      const context = canvas.getContext('2d');
                      canvas.width = viewport.width;
                      canvas.height = viewport.height;
                      
                      if (context) {
                        await page.render({ canvasContext: context, viewport }).promise;
                        const imageUrl = canvas.toDataURL('image/png');
                        onImportPDF(imageUrl, pageNum - 1);
                      }
                    }
                  }
                } else if (onImportPDF) {
                  // Original behavior: render as single image
                  const canvas = document.createElement('canvas');
                  const context = canvas.getContext('2d');
                  canvas.width = viewport.width;
                  canvas.height = viewport.height;
                  
                  if (context) {
                    await page.render({ canvasContext: context, viewport }).promise;
                    const imageUrl = canvas.toDataURL('image/png');
                    onImportPDF(imageUrl, pageNum - 1);
                  }
                }
              }
              
              setIsImporting(false);
            } catch (error) {
              console.error('Failed to parse PDF file:', error);
              alert('Failed to import PDF file. Please make sure it is a valid PDF.');
              setIsImporting(false);
            }
          };
          
          reader.readAsArrayBuffer(file);
        } catch (error) {
          console.error('Failed to load PDF.js:', error);
          alert('Failed to load PDF processor. Please try again.');
          setIsImporting(false);
        }
      }
      // Handle regular image files (PNG, JPG, etc.)
      else if ((fileExtension === 'png' || fileExtension === 'jpg' || fileExtension === 'jpeg' || fileExtension === 'gif' || fileExtension === 'webp') && onImportImage) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const imageUrl = event.target?.result as string;
          if (imageUrl) {
            onImportImage(imageUrl);
          }
          setIsImporting(false);
        };
        reader.readAsDataURL(file);
      } else {
        alert('Unsupported file type. Please upload Excel (.xlsx, .xls, .csv), PDF, or image files (.png, .jpg, .jpeg).');
        setIsImporting(false);
      }
    } catch (error) {
      console.error('Import failed:', error);
      alert('Failed to import file.');
      setIsImporting(false);
    }
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-neutral-900 border-b-2 border-slate-200/80 dark:border-neutral-700/80 shadow-md backdrop-blur-sm bg-white/95 dark:bg-neutral-900/95">
      <div className="h-16 px-2 sm:px-4 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left Section - Template Info */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-bold text-slate-900 dark:text-neutral-100 truncate max-w-[200px] sm:max-w-xs" title={templateName}>
                {templateName || 'Untitled Template'}
              </h1>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-neutral-400">
                <span>{elementCount} element{elementCount !== 1 ? 's' : ''}</span>
                {lastSaved && (
                  <>
                    <span>•</span>
                    <span className="hidden sm:inline">{formatLastSaved()}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          
          {/* Save Status Indicator */}
          <div className="hidden md:flex items-center gap-2 ml-2">
            {isSaving ? (
              <div className="flex items-center gap-1.5 text-xs text-blue-600">
                <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Saving...</span>
              </div>
            ) : hasUnsavedChanges ? (
              <div className="flex items-center gap-1.5 text-xs text-amber-600">
                <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                <span>Unsaved changes</span>
              </div>
            ) : lastSaved ? (
              <div className="flex items-center gap-1.5 text-xs text-green-600">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Saved</span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Center Section - Comprehensive Editing Features */}
        <div className="hidden md:flex items-center gap-1.5">
          {/* Undo/Redo */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-neutral-800 rounded-lg p-1">
            <button
              onClick={onUndo}
              disabled={!canUndo}
              className="p-2 rounded-md hover:bg-white dark:hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all group"
              title="Undo (Ctrl+Z)"
            >
              <svg className="w-4 h-4 text-slate-700 dark:text-neutral-300 group-hover:text-blue-600 dark:group-hover:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 15l-3-3m0 0l3-3m-3 3h8a5 5 0 000-10H9" />
              </svg>
            </button>
            <button
              onClick={onRedo}
              disabled={!canRedo}
              className="p-2 rounded-md hover:bg-white dark:hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all group"
              title="Redo (Ctrl+Y)"
            >
              <svg className="w-4 h-4 text-slate-700 dark:text-neutral-300 group-hover:text-blue-600 dark:group-hover:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 15l3-3m0 0l-3-3m3 3H8a5 5 0 000 10h3" />
              </svg>
            </button>
          </div>

          {/* Grid Toggle */}
          <button
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-2 bg-slate-100 dark:bg-neutral-800 hover:bg-slate-200 dark:hover:bg-neutral-700 rounded-lg transition-colors text-sm font-medium text-slate-700 dark:text-neutral-300"
            title="Toggle Grid"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
            </svg>
          </button>

          {/* Advanced Zoom Control with +/- Buttons */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-neutral-800 rounded-lg p-1">
            {/* Zoom Out Button */}
            <button
              onClick={handleZoomOut}
              disabled={zoom <= MIN_ZOOM}
              className="p-2 rounded-md hover:bg-white dark:hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all group"
              title={`Zoom Out (${Math.round((zoom - ZOOM_STEP) * 100)}%)`}
            >
              <svg className="w-4 h-4 text-slate-700 dark:text-neutral-300 group-hover:text-blue-600 dark:group-hover:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 10h4" />
              </svg>
            </button>
            
            {/* Zoom Percentage Display/Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowZoomMenu(!showZoomMenu)}
                className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-white dark:hover:bg-neutral-700 rounded-md transition-colors min-w-[70px] justify-center group"
                title="Click to select zoom level"
              >
                <span className="text-sm font-semibold text-slate-700 dark:text-neutral-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {Math.round(zoom * 100)}%
                </span>
                <svg className="w-3 h-3 text-slate-500 dark:text-neutral-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showZoomMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowZoomMenu(false)} />
                  <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-white rounded-lg shadow-xl border border-slate-200 py-2 min-w-[140px] z-50">
                    <div className="px-3 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Zoom Level
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {zoomLevels.map((level) => (
                        <button
                          key={level}
                          onClick={() => {
                            setZoom(level / 100);
                            setShowZoomMenu(false);
                          }}
                          className={`w-full px-4 py-2 text-left text-sm hover:bg-slate-100 transition-colors flex items-center justify-between ${
                            Math.round(zoom * 100) === level ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-slate-700'
                          }`}
                        >
                          <span>{level}%</span>
                          {Math.round(zoom * 100) === level && (
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-slate-200 mt-2 pt-2">
                      <button
                        onClick={() => {
                          handleResetZoom();
                          setShowZoomMenu(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm hover:bg-slate-100 transition-colors text-slate-700 flex items-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Reset (100%)
                      </button>
                      <button
                        onClick={() => {
                          setZoom(0.5);
                          setShowZoomMenu(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm hover:bg-slate-100 transition-colors text-slate-700 flex items-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                        </svg>
                        Fit to View
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
            
            {/* Zoom In Button */}
            <button
              onClick={handleZoomIn}
              disabled={zoom >= MAX_ZOOM}
              className="p-2 rounded-md hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-all group"
              title={`Zoom In (${Math.round((zoom + ZOOM_STEP) * 100)}%)`}
            >
              <svg className="w-4 h-4 text-slate-700 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
              </svg>
            </button>
          </div>

          {/* Paper Size */}
          <div className="relative hidden lg:block">
            <button
              onClick={() => setShowPaperMenu(!showPaperMenu)}
              className="flex items-center gap-1.5 px-2.5 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors text-sm font-medium text-slate-700"
              title="Paper Size"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="hidden xl:inline">{paperSize.name}</span>
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showPaperMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowPaperMenu(false)} />
                <div className="absolute top-full mt-2 left-0 bg-white rounded-lg shadow-xl border border-slate-200 py-1 min-w-[160px] z-50">
                  {PAPER_SIZES.map((size) => (
                    <button
                      key={size.name}
                      onClick={() => {
                        setPaperSize(size);
                        setShowPaperMenu(false);
                      }}
                      className={`w-full px-4 py-2 text-left text-sm hover:bg-slate-100 transition-colors ${
                        paperSize.name === size.name ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-slate-700'
                      }`}
                    >
                      <div>{size.name}</div>
                      <div className="text-xs text-slate-500">{size.width} × {size.height}px</div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Section - Primary Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {/* Mobile Undo/Redo */}
          <div className="flex md:hidden items-center gap-0.5">
            <button
              onClick={onUndo}
              disabled={!canUndo}
              className="p-1.5 sm:p-2 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              title="Undo"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 15l-3-3m0 0l3-3m-3 3h8a5 5 0 000-10H9" />
              </svg>
            </button>
            <button
              onClick={onRedo}
              disabled={!canRedo}
              className="p-1.5 sm:p-2 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              title="Redo"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 15l3-3m0 0l-3-3m3 3H8a5 5 0 000 10h3" />
              </svg>
            </button>
          </div>

          {/* SCG File Manager */}
          {onImportSCG && (
            <SCGFileManager
              elements={elements}
              onImport={onImportSCG}
            />
          )}
          
          {/* Import Button (Excel, PDF, Images) */}
          {(onImportExcel || onImportPDF || onImportImage) && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv,.pdf,.png,.jpg,.jpeg,.gif,.webp"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isImporting}
                className="hidden md:flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 rounded-lg transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                title="Import Excel/PDF/Images"
              >
                {isImporting ? (
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                )}
                <span className="hidden md:inline">{isImporting ? 'Importing...' : 'Import'}</span>
              </button>
            </>
          )}
          
          {/* Shortcuts Button */}
          {onShowShortcuts && (
            <button
              onClick={onShowShortcuts}
              className="hidden lg:flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors text-sm font-medium"
              title="Keyboard Shortcuts (?)"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              <span className="hidden md:inline">Shortcuts</span>
            </button>
          )}

          {/* Component Library Button */}
          {onShowComponentLibrary && (
            <button
              onClick={onShowComponentLibrary}
              className="hidden lg:flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors text-sm font-medium"
              title="Component Library"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <span className="hidden md:inline">Components</span>
            </button>
          )}
          
          {/* Preview Button */}
          {onShowPreview && (
            <button
              onClick={onShowPreview}
              className="hidden lg:flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors text-sm font-medium"
              title="Preview Template"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span className="hidden md:inline">Preview</span>
            </button>
          )}

          {/* Export Button - Opens Modal */}
          {onShowExportModal && (
            <button
              onClick={onShowExportModal}
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors text-sm font-medium"
              title="Export Template"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Export</span>
            </button>
          )}

          {/* Legacy Export Button with Dropdown (fallback if onShowExportModal not provided) */}
          {!onShowExportModal && (
          <div className="hidden sm:block relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              disabled={isExporting}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              title="Export"
            >
              {isExporting ? (
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              )}
              <span className="hidden md:inline">{isExporting ? 'Exporting...' : 'Export'}</span>
              <svg className="w-3 h-3 hidden md:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showExportMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowExportMenu(false)} />
                <div className="absolute top-full mt-2 right-0 bg-white rounded-lg shadow-xl border border-slate-200 py-1 min-w-[180px] z-50">
                  <button
                    onClick={handleExportPDF}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-100 transition-colors flex items-center gap-3"
                  >
                    <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    <div>
                      <div className="font-medium text-slate-900">Export as PDF</div>
                      <div className="text-xs text-slate-500">For printing</div>
                    </div>
                  </button>
                  <button
                    onClick={handleExportPNG}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-100 transition-colors flex items-center gap-3"
                  >
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <div>
                      <div className="font-medium text-slate-900">Export as PNG</div>
                      <div className="text-xs text-slate-500">As image</div>
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>
          )}

          {/* Save Button - Primary CTA */}
          <button
            onClick={onSave}
            disabled={isSaving}
            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold"
            title="Save Template (Ctrl+S)"
          >
            {isSaving ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="hidden sm:inline">Saving...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                <span>Save</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Status Bar */}
      <div className="md:hidden px-4 py-2 bg-slate-50 border-t border-slate-200">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-600">Zoom: {Math.round(zoom * 100)}%</span>
          <span className="text-slate-600">{paperSize.name}</span>
          {isSaving ? (
            <span className="text-blue-600">Saving...</span>
          ) : hasUnsavedChanges ? (
            <span className="text-amber-600">Unsaved</span>
          ) : lastSaved ? (
            <span className="text-green-600">Saved</span>
          ) : null}
        </div>
      </div>
    </header>
  );
};
