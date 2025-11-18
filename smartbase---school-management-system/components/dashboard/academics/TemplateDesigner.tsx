import React, { useState, useCallback, useRef, useEffect } from 'react';
import { CanvasElement, PaperSize, CustomFont, TableElementProps, GradeSettings } from '../../../types/academics';
import { PAPER_SIZES } from '../../../constants/academics';
import { DesignerHeader } from './designer/DesignerHeader';
import { Toolbar } from './Toolbar';
import { PropertiesPanel } from './PropertiesPanel';
import { Canvas } from './Canvas';
import { LayersPanel } from './designer/LayersPanel';
import { ContextMenu } from './designer/ContextMenu';
import { AlignmentGuides, calculateAlignmentGuides } from './designer/AlignmentGuides';
import { InlineTextEditor } from './designer/InlineTextEditor';
import { ShortcutsModal } from './designer/ShortcutsModal';
import { PreviewMode } from './designer/PreviewMode';
import { ExportOptionsModal, ExportFormat, ExportOptions } from './designer/ExportOptionsModal';
import { ComponentLibrary } from './designer/ComponentLibrary';
import { useVirtualCanvas } from './designer/hooks/useVirtualCanvas';
import { useOptimizedHistory } from './designer/hooks/useOptimizedHistory';
import { useSnapping, SnapGuides } from './designer/SnapSystem';
import { useAccessibility, ScreenReaderInstructions } from './designer/hooks/useAccessibility.tsx';
import { useTouchGestures } from './designer/hooks/useTouchGestures';
import { PerformanceSettings } from './designer/PerformanceSettings';
import toast from 'react-hot-toast';
import { db } from '../../../src/config/firebase';
import { doc, getDoc } from 'firebase/firestore';

type Interaction = {
  mode: 'drag' | 'resize';
  initialElements: Map<string, CanvasElement>;
  startPoint: { x: number; y: number };
  handle?: string; // e.g., 'bottom-right' for resizing
} | null;

interface TemplateDesignerProps {
    initialElements: CanvasElement[];
    onSave: (elements: CanvasElement[], canvasState?: any) => void;
    onElementsChange?: (elements: CanvasElement[], canvasState?: any) => void; // Silent auto-save callback
    readOnly?: boolean;
    templateName?: string;
    schoolId?: string;
    initialCanvasSettings?: any; // Canvas settings to restore when loading a template
}

export const TemplateDesigner: React.FC<TemplateDesignerProps> = ({ initialElements = [], onSave, onElementsChange, readOnly = false, templateName = '', schoolId, initialCanvasSettings }) => {
  // ====== OPTIMIZED HISTORY SYSTEM ======
  const {
    elements,
    setElements: setElementsOptimized,
    undo,
    redo,
    canUndo,
    canRedo,
    historyIndex,
    historyLength,
  } = useOptimizedHistory(initialElements);
  
  const setElements = readOnly ? () => {} : setElementsOptimized;

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [paperSize, setPaperSize] = useState<PaperSize>(initialCanvasSettings?.paperSize || PAPER_SIZES[0]);
  const [zoom, setZoom] = useState(initialCanvasSettings?.zoom || 1.0);
  const previousPaperSizeRef = useRef<PaperSize>(initialCanvasSettings?.paperSize || PAPER_SIZES[0]);
  const [showGrid, setShowGrid] = useState(initialCanvasSettings?.showGrid !== undefined ? initialCanvasSettings.showGrid : true);
  const [gridSize, setGridSize] = useState(initialCanvasSettings?.gridSize || 20);
  const [backgroundColor, setBackgroundColor] = useState(initialCanvasSettings?.backgroundColor || '#FFFFFF');
  const [watermarkText, setWatermarkText] = useState(initialCanvasSettings?.watermarkText || '');
  const [customFonts, setCustomFonts] = useState<CustomFont[]>([]);
  const [tableCellSelections, setTableCellSelections] = useState<Record<string, { row: number; col: number }[]>>({});
  const [tableCellSelectionAnchor, setTableCellSelectionAnchor] = useState<Record<string, { row: number; col: number } | null>>({});
  const [showAlignmentGuides, setShowAlignmentGuides] = useState(true);
  const [draggingElementIds, setDraggingElementIds] = useState<string[]>([]);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [selectionBox, setSelectionBox] = useState<{ startX: number; startY: number; endX: number; endY: number } | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [showPropertiesPanel, setShowPropertiesPanel] = useState(false);
  const [showLayersPanel, setShowLayersPanel] = useState(typeof window !== 'undefined' && window.innerWidth >= 1024); // Desktop: open by default, Mobile: closed
  const [showMobileLayersPanel, setShowMobileLayersPanel] = useState(false); // Mobile layers panel state
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [dragOffset, setDragOffset] = useState<{dx: number; dy: number} | null>(null);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Canvas panning state (for zoomed out canvas)
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number } | null>(null);
  const [canvasPosition, setCanvasPosition] = useState({ x: 0, y: 0 });
  const [spacePressed, setSpacePressed] = useState(false);
  
  // New modal states
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showComponentLibrary, setShowComponentLibrary] = useState(false);
  const [showPerformanceSettings, setShowPerformanceSettings] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showTextInputModal, setShowTextInputModal] = useState(false);
  const [pendingTextElement, setPendingTextElement] = useState<CanvasElement | null>(null);
  const [gradeSettings, setGradeSettings] = useState<GradeSettings | null>(null);
  
  // ====== OPTIMIZATION STATES ======
  const [enableVirtualCanvas, setEnableVirtualCanvas] = useState(true);
  const [enableSnapping, setEnableSnapping] = useState(true);
  const [snapThreshold, setSnapThreshold] = useState(5);
  const [snapLines, setSnapLines] = useState<any[]>([]);

  const interactionRef = useRef<Interaction>(null);
  const dragOffsetRef = useRef<{dx: number; dy: number} | null>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const selectedElements = elements.filter(el => selectedIds.includes(el.id));
  
  // ====== VIRTUAL CANVAS (Performance Optimization) ======
  const viewportWidth = canvasContainerRef.current?.offsetWidth || 1200;
  const viewportHeight = canvasContainerRef.current?.offsetHeight || 800;
  
  const { visibleElements, stats: virtualCanvasStats } = useVirtualCanvas(
    elements,
    zoom,
    viewportWidth,
    viewportHeight,
    1.5 // buffer factor
  );
  
  // Use virtual canvas elements if enabled, otherwise use all elements
  const displayElements = enableVirtualCanvas ? visibleElements : elements;
  
  // ====== SNAPPING SYSTEM ======
  const { snapElement } = useSnapping(
    elements, 
    enableSnapping, 
    snapThreshold,
    paperSize.width,
    paperSize.height
  );
  
  // ====== ACCESSIBILITY SYSTEM ======
  const accessibility = useAccessibility(
    elements,
    selectedIds,
    (id) => setSelectedIds([id])
  );
  
  // ====== TOUCH GESTURES (Mobile Support) ======
  const { isTouchDevice } = useTouchGestures(
    canvasContainerRef,
    {
      onPinchZoom: (scale) => {
        setZoom(prevZoom => Math.max(0.2, Math.min(2.0, prevZoom * scale)));
      },
      onDoubleTap: (x, y) => {
        // Double tap to reset zoom
        setZoom(1.0);
      },
    }
  );
  
  // Load grade settings from Firebase
  useEffect(() => {
    if (schoolId) {
      const loadGradeSettings = async () => {
        try {
          const settingsRef = doc(db, 'schools', schoolId, 'gradeSettings', 'default');
          const settingsSnap = await getDoc(settingsRef);
          
          if (settingsSnap.exists()) {
            const settings = settingsSnap.data() as GradeSettings;
            setGradeSettings(settings);
            console.log('[TemplateDesigner] Grade settings loaded for Toolbar');
          }
        } catch (error) {
          console.error('Error loading grade settings:', error);
        }
      };
      
      loadGradeSettings();
    }
  }, [schoolId]);
  
  // Custom Font Injection
  useEffect(() => {
    const styleId = 'custom-fonts-style-sheet';
    let styleElement = document.getElementById(styleId) as HTMLStyleElement;
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = styleId;
      document.head.appendChild(styleElement);
    }
    const fontFaces = customFonts.map(font => `
      @font-face { font-family: '${font.family}'; src: url(${font.url}); }`).join('n');
    styleElement.innerHTML = fontFaces;
  }, [customFonts]);
  
  // Clipboard state
  const [clipboard, setClipboard] = useState<CanvasElement[]>([]);
  
  // Auto-save functionality - uses onElementsChange for silent saves
  const autoSave = useCallback(() => {
    if (readOnly || elements.length === 0) return;
    
    console.log('[Auto-save] Saving template automatically...');
    setIsSaving(true);
    
    try {
      // Prepare complete canvas state
      const canvasState = {
        elements,
        paperSize,
        backgroundColor,
        watermarkText,
        showGrid,
        gridSize,
        zoom,
      };
      
      // Use onElementsChange for silent background saves if available
      // Otherwise fall back to onSave (which may trigger modal)
      if (onElementsChange) {
        onElementsChange(elements, canvasState);
      } else {
        onSave(elements, canvasState);
      }
      setLastSaved(new Date());
      setHasUnsavedChanges(false);
      // Only show toast if using onElementsChange (silent mode)
      if (onElementsChange) {
        console.log('[Auto-save] Silently saved to draft with complete canvas state');
      } else {
        toast.success('Template auto-saved', { duration: 2000 });
      }
    } catch (error) {
      console.error('[Auto-save] Error:', error);
      toast.error('Auto-save failed');
    } finally {
      setIsSaving(false);
    }
  }, [elements, paperSize, backgroundColor, watermarkText, showGrid, gridSize, zoom, onSave, onElementsChange, readOnly]);
  
  // Track changes and trigger auto-save
  useEffect(() => {
    if (readOnly) return;
    
    // Clear existing timer
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    
    // Mark as having unsaved changes
    setHasUnsavedChanges(true);
    
    // Set new auto-save timer (5 seconds after last change)
    autoSaveTimerRef.current = setTimeout(() => {
      autoSave();
    }, 5000);
    
    // Cleanup on unmount
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [elements, readOnly, autoSave]);

  // Copy selected elements to clipboard
  const copyElements = useCallback(() => {
    if (selectedIds.length === 0) return;
    const elementsToCopy = elements.filter(el => selectedIds.includes(el.id));
    setClipboard(elementsToCopy);
    accessibility.announce(`${elementsToCopy.length} element${elementsToCopy.length > 1 ? 's' : ''} copied`);
    toast.success(`Copied ${elementsToCopy.length} element${elementsToCopy.length > 1 ? 's' : ''}`);
  }, [selectedIds, elements, accessibility]);

  // Paste elements from clipboard
  const pasteElements = useCallback(() => {
    if (clipboard.length === 0) return;
    const newElements = clipboard.map(el => ({
      ...el,
      id: `${el.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      x: el.x + 20, // Offset pasted elements
      y: el.y + 20,
    }));
    setElements(prev => [...prev, ...newElements]);
    setSelectedIds(newElements.map(el => el.id));
    accessibility.announce(`${newElements.length} element${newElements.length > 1 ? 's' : ''} pasted`);
    toast.success(`Pasted ${newElements.length} element${newElements.length > 1 ? 's' : ''}`);
  }, [clipboard, setElements, accessibility]);

  // Duplicate selected elements
  const duplicateElements = useCallback(() => {
    if (selectedIds.length === 0) return;
    const elementsToDuplicate = elements.filter(el => selectedIds.includes(el.id));
    const newElements = elementsToDuplicate.map(el => ({
      ...el,
      id: `${el.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      x: el.x + 20,
      y: el.y + 20,
    }));
    setElements(prev => [...prev, ...newElements]);
    setSelectedIds(newElements.map(el => el.id));
  }, [selectedIds, elements, setElements]);

  // Select all elements
  const selectAll = useCallback(() => {
    setSelectedIds(elements.map(el => el.id));
  }, [elements]);

  // Nudge elements with arrow keys
  const nudgeElements = useCallback((direction: 'left' | 'right' | 'up' | 'down', distance: number) => {
    if (selectedIds.length === 0) return;
    setElements(prev => prev.map(el => {
      if (!selectedIds.includes(el.id) || el.locked) return el; // Respect locked elements
      switch (direction) {
        case 'left': return { ...el, x: el.x - distance };
        case 'right': return { ...el, x: el.x + distance };
        case 'up': return { ...el, y: el.y - distance };
        case 'down': return { ...el, y: el.y + distance };
        default: return el;
      }
    }));
  }, [selectedIds, setElements]);

  // Group selected elements
  const groupElements = useCallback(() => {
    if (selectedIds.length < 2) return;
    
    const groupId = `group-${Date.now()}`;
    const selectedEls = elements.filter(el => selectedIds.includes(el.id));
    
    // Calculate bounding box for group
    const bounds = selectedEls.reduce(
      (acc, el) => ({
        minX: Math.min(acc.minX, el.x),
        maxX: Math.max(acc.maxX, el.x + el.width),
        minY: Math.min(acc.minY, el.y),
        maxY: Math.max(acc.maxY, el.y + el.height),
      }),
      { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity }
    );
    
    const groupElement: any = {
      id: groupId,
      type: 'group',
      x: bounds.minX,
      y: bounds.minY,
      width: bounds.maxX - bounds.minX,
      height: bounds.maxY - bounds.minY,
      children: selectedIds,
      name: `Group (${selectedIds.length} items)`,
    };
    
    // Update elements: add group and mark children
    setElements(prev => [
      ...prev.map(el => 
        selectedIds.includes(el.id) ? { ...el, groupId } : el
      ),
      groupElement,
    ]);
    
    setSelectedIds([groupId]);
  }, [selectedIds, elements, setElements]);

  // Ungroup selected group
  const ungroupElements = useCallback(() => {
    if (selectedIds.length !== 1) return;
    
    const groupId = selectedIds[0];
    const groupEl = elements.find(el => el.id === groupId && el.type === 'group');
    if (!groupEl || groupEl.type !== 'group') return;
    
    // Remove group and unmark children
    setElements(prev => 
      prev
        .filter(el => el.id !== groupId)
        .map(el => el.groupId === groupId ? { ...el, groupId: undefined } : el)
    );
    
    setSelectedIds((groupEl as any).children || []);
  }, [selectedIds, elements, setElements]);

  // Delete selected elements
  const deleteSelectedElements = useCallback(() => {
    if (readOnly || selectedIds.length === 0) return;
    const count = selectedIds.length;
    setElements(prev => prev.filter(el => !selectedIds.includes(el.id)));
    setSelectedIds([]);
    accessibility.announce(`${count} element${count > 1 ? 's' : ''} deleted`);
    toast.success(`Deleted ${count} element${count > 1 ? 's' : ''}`);
  }, [selectedIds, setElements, readOnly, accessibility]);

  // Cut elements (copy + delete)
  const cutElements = useCallback(() => {
    if (readOnly || selectedIds.length === 0) return;
    
    // First copy to clipboard
    const selectedElements = elements.filter(el => selectedIds.includes(el.id));
    setClipboard(selectedElements.map(el => ({
      ...el,
      id: `${el.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    })));
    
    // Then delete
    deleteSelectedElements();
    
    toast.success(`Cut ${selectedElements.length} element${selectedElements.length > 1 ? 's' : ''}`);
  }, [selectedIds, elements, setClipboard, deleteSelectedElements, readOnly]);
  
  // Reset zoom to 100%
  const resetZoom = useCallback(() => {
    setZoom(1.0);
    toast.success('Zoom reset to 100%');
  }, [setZoom]);

  // Layer management functions (must be defined before keyboard shortcuts)
  const handleLayerChange = useCallback((direction: 'front' | 'back' | 'forward' | 'backward') => {
    if (readOnly || selectedIds.length !== 1) return;
    const id = selectedIds[0];
    setElements(prev => {
      const arr = [...prev];
      const index = arr.findIndex(el => el.id === id);
      if (index === -1) return arr;
      const [item] = arr.splice(index, 1);
      if (direction === 'front') arr.push(item);
      else if (direction === 'back') arr.unshift(item);
      else if (direction === 'forward' && index < arr.length) arr.splice(index + 1, 0, item);
      else if (direction === 'backward' && index > 0) arr.splice(index - 1, 0, item);
      else arr.splice(index, 0, item); // Fallback
      return arr;
    });
  }, [selectedIds, setElements, readOnly]);

  const handleLockElements = useCallback(() => {
    if (selectedIds.length === 0) return;
    setElements(prev => prev.map(el => 
      selectedIds.includes(el.id) ? { ...el, locked: true } : el
    ));
  }, [selectedIds, setElements]);

  const handleUnlockElements = useCallback(() => {
    if (selectedIds.length === 0) return;
    setElements(prev => prev.map(el => 
      selectedIds.includes(el.id) ? { ...el, locked: false } : el
    ));
  }, [selectedIds, setElements]);

  // Save handler (must be defined before keyboard shortcuts)
  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      // Save complete canvas state, not just elements
      const canvasState = {
        elements,
        paperSize,
        backgroundColor,
        watermarkText,
        showGrid,
        gridSize,
        zoom,
      };
      console.log('[Save] Saving complete canvas state:', canvasState);
      await onSave(elements, canvasState);
      setLastSaved(new Date());
      setHasUnsavedChanges(false);
      toast.success('Template saved successfully!');
    } catch (error) {
      console.error('Save failed:', error);
      toast.error('Failed to save template');
    } finally {
      setIsSaving(false);
    }
  }, [elements, paperSize, backgroundColor, watermarkText, showGrid, gridSize, zoom, onSave]);

  // Keyboard Shortcuts (Undo/Redo, Delete, Copy/Paste/Cut, Select All, Arrow Keys, Zoom)
  useEffect(() => {
    if (readOnly) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in input/textarea or contenteditable
      const target = e.target as HTMLElement;
      const isTyping = target?.tagName === 'INPUT' || 
                      target?.tagName === 'TEXTAREA' || 
                      target?.isContentEditable;
      
      // Undo/Redo (works even when typing)
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) { 
        e.preventDefault(); 
        undo(); 
        return;
      }
      else if ((e.metaKey || e.ctrlKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { 
        e.preventDefault(); 
        redo(); 
        return;
      }
      
      // Show shortcuts modal on '?'
      else if (e.key === '?' && !isTyping) { 
        e.preventDefault(); 
        setShowShortcuts(true); 
        return;
      }
      
      // Save shortcut (works even when typing)
      else if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
        return;
      }
      
      // Copy/Paste/Cut/Duplicate/Select All/Group (only when not typing)
      else if (!isTyping) {
        // Copy
        if ((e.metaKey || e.ctrlKey) && e.key === 'c') { 
          e.preventDefault(); 
          copyElements(); 
          return;
        }
        // Cut
        else if ((e.metaKey || e.ctrlKey) && e.key === 'x') { 
          e.preventDefault(); 
          cutElements(); 
          return;
        }
        // Paste
        else if ((e.metaKey || e.ctrlKey) && e.key === 'v') { 
          e.preventDefault(); 
          pasteElements(); 
          return;
        }
        // Duplicate
        else if ((e.metaKey || e.ctrlKey) && e.key === 'd') { 
          e.preventDefault(); 
          duplicateElements(); 
          return;
        }
        // Select All
        else if ((e.metaKey || e.ctrlKey) && e.key === 'a') { 
          e.preventDefault(); 
          selectAll(); 
          return;
        }
        // Group
        else if ((e.metaKey || e.ctrlKey) && e.key === 'g' && !e.shiftKey) { 
          e.preventDefault(); 
          groupElements(); 
          return;
        }
        // Ungroup
        else if ((e.metaKey || e.ctrlKey) && e.key === 'g' && e.shiftKey) { 
          e.preventDefault(); 
          ungroupElements(); 
          return;
        }
        // Bring Forward
        else if ((e.metaKey || e.ctrlKey) && e.key === ']' && !e.shiftKey) { 
          e.preventDefault(); 
          handleLayerChange('forward'); 
          toast.success('Brought forward');
          return;
        }
        // Send Backward
        else if ((e.metaKey || e.ctrlKey) && e.key === '[' && !e.shiftKey) { 
          e.preventDefault(); 
          handleLayerChange('backward'); 
          toast.success('Sent backward');
          return;
        }
        // Bring to Front
        else if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === ']') { 
          e.preventDefault(); 
          handleLayerChange('front'); 
          toast.success('Brought to front');
          return;
        }
        // Send to Back
        else if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === '[') { 
          e.preventDefault(); 
          handleLayerChange('back'); 
          toast.success('Sent to back');
          return;
        }
        // Lock/Unlock Elements
        else if ((e.metaKey || e.ctrlKey) && e.key === 'l') { 
          e.preventDefault(); 
          if (selectedIds.length === 0) return;
          const selected = elements.filter(el => selectedIds.includes(el.id));
          const isLocked = selected.some(el => el.locked);
          if (isLocked) {
            handleUnlockElements();
            toast.success('Elements unlocked');
          } else {
            handleLockElements();
            toast.success('Elements locked');
          }
          return;
        }
        
        // Reset zoom to 100% (Ctrl+0)
        else if ((e.metaKey || e.ctrlKey) && e.key === '0') { 
          e.preventDefault(); 
          resetZoom(); 
          return;
        }
        
        // Arrow key nudging
        else if (e.key === 'ArrowLeft') { 
          e.preventDefault(); 
          nudgeElements('left', e.shiftKey ? 10 : 1); 
          return;
        }
        else if (e.key === 'ArrowRight') { 
          e.preventDefault(); 
          nudgeElements('right', e.shiftKey ? 10 : 1); 
          return;
        }
        else if (e.key === 'ArrowUp') { 
          e.preventDefault(); 
          nudgeElements('up', e.shiftKey ? 10 : 1); 
          return;
        }
        else if (e.key === 'ArrowDown') { 
          e.preventDefault(); 
          nudgeElements('down', e.shiftKey ? 10 : 1); 
          return;
        }
        
        // Delete
        else if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          if (selectedIds.length > 0) {
            deleteSelectedElements();
          }
          return;
        }
        
        // Escape to deselect
        else if (e.key === 'Escape') { 
          e.preventDefault();
          setSelectedIds([]); 
          toast.info('Selection cleared');
          return;
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    selectedIds, 
    elements,
    readOnly, 
    copyElements, 
    cutElements, 
    pasteElements, 
    duplicateElements, 
    selectAll, 
    nudgeElements, 
    groupElements, 
    ungroupElements, 
    undo, 
    redo, 
    deleteSelectedElements, 
    resetZoom,
    handleLayerChange,
    handleLockElements,
    handleUnlockElements,
    handleSave
  ]);


  const handleFontUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (readOnly) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        const dataUrl = reader.result as string;
        const fontFamily = file.name.replace(/.[^/.]+$/, "").replace(/[s_-]/g, '');
        if (customFonts.some(f => f.family === fontFamily)) return;
        setCustomFonts(prev => [...prev, { name: file.name.split('.')[0], family: fontFamily, url: dataUrl }]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }, [customFonts, readOnly]);

  const updateElement = useCallback((id: string, updates: Partial<CanvasElement>) => {
    if (readOnly) return;
    setElements(prev => prev.map(el => (el.id === id ? { ...el, ...updates } as CanvasElement : el)));
  }, [setElements, readOnly]);
  
  const handleTableCellSelection = useCallback((elementId: string, selection: { row: number; col: number }[], anchor: { row: number; col: number } | null) => {
    if (readOnly) return;
    setTableCellSelections(prev => ({
      ...prev,
      [elementId]: selection,
    }));
    setTableCellSelectionAnchor(prev => ({
        ...prev,
        [elementId]: anchor,
    }));
  }, [readOnly]);

  const handleImportExcel = useCallback((data: any[][]) => {
    if (readOnly || !data || data.length === 0) return;
    
    const newId = `table-imported-${Date.now()}`;
    
    // Convert Excel data to table format
    const tableData = data.map(row => 
      row.map(cell => ({ content: String(cell || '') }))
    );
    
    // Calculate column widths based on content (simple heuristic)
    const colCount = Math.max(...data.map(row => row.length));
    const colWidths = Array(colCount).fill(150); // Default 150px per column
    
    // Calculate row heights
    const rowHeights = data.map(() => 35); // Default 35px per row
    
    const newElement: CanvasElement = {
      id: newId,
      type: 'table',
      x: 100,
      y: 100,
      width: colWidths.reduce((sum, w) => sum + w, 0),
      height: rowHeights.reduce((sum, h) => sum + h, 0),
      headerColor: '#3B82F6',
      headerTextColor: '#FFFFFF',
      borderColor: '#E2E8F0',
      fontSize: 12,
      data: tableData,
      colWidths,
      rowHeights,
    };
    
    setElements(prev => [...prev, newElement]);
    setSelectedIds([newId]);
  }, [readOnly, setElements]);

  const handleImportPDF = useCallback((imageUrl: string, pageIndex: number) => {
    if (readOnly) return;
    
    const newId = `pdf-page-${pageIndex}-${Date.now()}`;
    
    // Create an image element from PDF page
    const img = new Image();
    img.onload = () => {
      const aspectRatio = img.width / img.height;
      const maxWidth = paperSize.width * 0.8; // 80% of paper width
      const width = Math.min(img.width / 2, maxWidth); // Scale down by half or fit to page
      const height = width / aspectRatio;
      
      const newElement: CanvasElement = {
        id: newId,
        type: 'image',
        x: 50 + (pageIndex * 20), // Offset each page slightly
        y: 50 + (pageIndex * 20),
        width,
        height,
        src: imageUrl,
      };
      
      setElements(prev => [...prev, newElement]);
      setSelectedIds([newId]);
    };
    img.src = imageUrl;
  }, [readOnly, setElements, paperSize]);

  const handleImportPDFElements = useCallback((pdfElements: any[], pageIndex: number) => {
    if (readOnly) return;
    
    const timestamp = Date.now();
    const scale = 0.5; // Scale down PDF coordinates to fit canvas better
    const offsetX = 50 + (pageIndex * 20);
    const offsetY = 50 + (pageIndex * 20);
    
    // Find the background image element
    const bgElement = pdfElements.find(el => el.type === 'background-image');
    if (!bgElement) return;
    
    // Extract text zones as metadata
    const textZones = pdfElements
      .filter(el => el.type === 'text')
      .map((element, index) => ({
        id: `zone-${index}`,
        content: element.content,
        x: element.x * scale,
        y: element.y * scale,
        width: Math.max(element.width * scale, 50),
        height: Math.max(element.height * scale, 20),
        fontSize: Math.max(element.fontSize * scale, 8),
        fontFamily: element.fontFamily || 'Inter, sans-serif',
      }));
    
    // Create ONE single editable PDF element
    const newId = `pdf-editable-${pageIndex}-${timestamp}`;
    const newElement: any = {
      id: newId,
      type: 'editable-pdf',
      x: offsetX,
      y: offsetY,
      width: bgElement.width * scale,
      height: bgElement.height * scale,
      src: bgElement.src,
      textZones: textZones,
    };
    
    setElements(prev => [...prev, newElement]);
    setSelectedIds([newId]);
  }, [readOnly, setElements]);

  const handleImportImage = useCallback((imageUrl: string) => {
    if (readOnly) return;
    
    const newId = `image-imported-${Date.now()}`;
    
    // Create an image element
    const img = new Image();
    img.onload = () => {
      const aspectRatio = img.width / img.height;
      const maxWidth = paperSize.width * 0.6; // 60% of paper width
      const width = Math.min(img.width, maxWidth);
      const height = width / aspectRatio;
      
      const newElement: CanvasElement = {
        id: newId,
        type: 'image',
        x: 100,
        y: 100,
        width,
        height,
        src: imageUrl,
      };
      
      setElements(prev => [...prev, newElement]);
      setSelectedIds([newId]);
    };
    img.src = imageUrl;
  }, [readOnly, setElements, paperSize]);

  const addElement = useCallback((type: CanvasElement['type'], data?: any) => {
    if (readOnly) return;
    const newId = `${type}-${Date.now()}`;
    
    // Calculate center position of the visible canvas area
    // Account for zoom and place element in the center of viewport
    const viewportCenterX = canvasContainerRef.current 
      ? (canvasContainerRef.current.scrollLeft + canvasContainerRef.current.clientWidth / 2) / zoom
      : paperSize.width / 2;
    const viewportCenterY = canvasContainerRef.current
      ? (canvasContainerRef.current.scrollTop + canvasContainerRef.current.clientHeight / 2) / zoom
      : paperSize.height / 2;
    
    // Helper function to center element
    const centerElement = (width: number, height: number) => ({
      x: Math.max(20, Math.min(paperSize.width - width - 20, viewportCenterX - width / 2)),
      y: Math.max(20, Math.min(paperSize.height - height - 20, viewportCenterY - height / 2))
    });
    
    let newElement: CanvasElement;
    switch(type) {
      case 'text': {
        const { x, y } = centerElement(200, 25);
        newElement = { id: newId, type, x, y, width: 200, height: 25, content: 'New Text', fontSize: 16, fontWeight: 400, color: '#000000', textAlign: 'left', fontFamily: 'Inter, sans-serif' };
        // Show text input modal for immediate editing
        setPendingTextElement(newElement);
        setShowTextInputModal(true);
        return; // Don't add to canvas yet, wait for user input
      }
      case 'image': {
        // If image src is provided (from upload), calculate proper dimensions
        if (data?.src) {
          const img = new Image();
          img.onload = () => {
            const aspectRatio = img.width / img.height;
            const maxWidth = paperSize.width * 0.5; // 50% of paper width
            const width = Math.min(img.width, maxWidth);
            const height = width / aspectRatio;
            const { x, y } = centerElement(width, height);
            const imageElement: CanvasElement = {
              id: newId,
              type: 'image',
              x,
              y,
              width,
              height,
              src: data.src,
            };
            setElements(prev => [...prev, imageElement]);
            setSelectedIds([newId]);
          };
          img.src = data.src;
          return; // Exit early, the onload will handle adding the element
        } else {
          // Default placeholder image
          const { x, y } = centerElement(100, 100);
          newElement = { id: newId, type, x, y, width: 100, height: 100, src: 'https://picsum.photos/100' };
        }
        break;
      }
      case 'line': {
        const { x, y } = centerElement(200, 2);
        newElement = { id: newId, type, x, y, width: 200, height: 2, color: '#000000' };
        break;
      }
      case 'table': {
        const { x, y } = centerElement(600, 220);
        // Create a professional table with 4 columns and 4 rows (1 header + 3 data rows)
        newElement = {
          id: newId, 
          type: 'table', 
          x, 
          y, 
          width: 600, 
          height: 220, 
          headerColor: '#3B82F6', 
          headerTextColor: '#FFFFFF', 
          borderColor: '#E2E8F0', 
          fontSize: 12, 
          data: [
            // Header row
            [
              {content: 'Column 1'}, 
              {content: 'Column 2'}, 
              {content: 'Column 3'}, 
              {content: 'Column 4'}
            ],
            // Data rows
            [{content: ''}, {content: ''}, {content: ''}, {content: ''}],
            [{content: ''}, {content: ''}, {content: ''}, {content: ''}],
            [{content: ''}, {content: ''}, {content: ''}, {content: ''}]
          ], 
          colWidths: [150, 150, 150, 150], 
          rowHeights: [40, 60, 60, 60]
        };
        break;
      }
      case 'student-list': {
        const { x, y } = centerElement(750, 250);
        newElement = {
          id: newId, 
          type: 'table', 
          x, 
          y, 
          width: 750, 
          height: 250, 
          stroke: '#10b981', 
          strokeWidth: 2,
          headerBackground: '#10b981',
          fill: '#ffffff',
          color: '#000000',
          fontSize: 12,
          data: [], // Will be populated dynamically with student data
          isStudentList: true // Special flag to identify this as a student list table
        } as any; 
        break;
      }
      case 'qr': {
        const { x, y } = centerElement(100, 100);
        newElement = { id: newId, type: 'qr', x, y, width: 100, height: 100, data: 'https://example.com' };
        break;
      }
      case 'shape': {
        const { x, y } = centerElement(150, 100);
        newElement = { id: newId, type, x, y, width: 150, height: 100, shapeType: 'rectangle', backgroundColor: '#3B82F6', borderColor: '#1E3A8A', borderWidth: 2 };
        break;
      }
      case 'chart': {
        const { x, y } = centerElement(400, 250);
        newElement = { id: newId, type: 'chart', x, y, width: 400, height: 250, chartType: 'bar', data: [{label: 'A', value: 10}, {label: 'B', value: 20}, {label: 'C', value: 15}] };
        break;
      }
      default: return;
    }
    setElements(prev => [...prev, newElement]);
    setSelectedIds([newId]);
    
    // Scroll to the new element if it's outside the visible area
    setTimeout(() => {
      if (canvasContainerRef.current) {
        const elementCenterX = (newElement.x + newElement.width / 2) * zoom;
        const elementCenterY = (newElement.y + newElement.height / 2) * zoom;
        const container = canvasContainerRef.current;
        
        const scrollToX = elementCenterX - container.clientWidth / 2;
        const scrollToY = elementCenterY - container.clientHeight / 2;
        
        container.scrollTo({
          left: Math.max(0, scrollToX),
          top: Math.max(0, scrollToY),
          behavior: 'smooth'
        });
      }
    }, 100);
  }, [setElements, readOnly, zoom, paperSize, canvasContainerRef]);

  // handleLayerChange is defined earlier before keyboard shortcuts

  const handleAlign = useCallback((edge: 'left'|'h-center'|'right'|'top'|'v-center'|'bottom') => {
    if (readOnly || selectedElements.length < 2) return;
    setElements(prev => {
      const sel = prev.filter(el => selectedIds.includes(el.id));
      const bounds = sel.reduce((acc, el) => ({
        minX: Math.min(acc.minX, el.x),
        maxX: Math.max(acc.maxX, el.x + el.width),
        minY: Math.min(acc.minY, el.y),
        maxY: Math.max(acc.maxY, el.y + el.height),
      }), {minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity});
      
      return prev.map(el => {
        if (!selectedIds.includes(el.id)) return el;
        switch(edge) {
          case 'left': return { ...el, x: bounds.minX };
          case 'h-center': return { ...el, x: bounds.minX + (bounds.maxX - bounds.minX) / 2 - el.width / 2 };
          case 'right': return { ...el, x: bounds.maxX - el.width };
          case 'top': return { ...el, y: bounds.minY };
          case 'v-center': return { ...el, y: bounds.minY + (bounds.maxY - bounds.minY) / 2 - el.height / 2 };
          case 'bottom': return { ...el, y: bounds.maxY - el.height };
          default: return el;
        }
      });
    });
  }, [selectedElements, setElements, selectedIds, readOnly]);

  const handleGlobalMouseMove = useCallback((e: MouseEvent) => {
    if (!interactionRef.current) return;
    const { mode, startPoint, handle, initialElements } = interactionRef.current;
    
    let dx = (e.pageX - startPoint.x) / zoom;
    let dy = (e.pageY - startPoint.y) / zoom;
    
    // Store drag offset for real-time visual feedback
    const offset = { dx, dy };
    dragOffsetRef.current = offset;
    setDragOffset(offset);
    
    // Update snap lines during drag if snapping is enabled
    if (mode === 'drag' && enableSnapping && draggingElementIds.length > 0) {
      const draggedElement = elements.find(el => el.id === draggingElementIds[0]);
      if (draggedElement) {
        const snapped = snapElement({
          ...draggedElement,
          x: draggedElement.x + dx,
          y: draggedElement.y + dy,
        });
        setSnapLines(snapped.snapLines);
      }
    }

  }, [zoom, enableSnapping, snapElement, draggingElementIds, elements]);

  const handleGlobalMouseUp = useCallback(() => {
    if (interactionRef.current) {
      const { mode, initialElements, handle } = interactionRef.current;
      
      // Use the latest dragOffset from ref (most up-to-date)
      const dx = dragOffsetRef.current?.dx || 0;
      const dy = dragOffsetRef.current?.dy || 0;
      
      // Only apply changes if there was actual movement or resize
      if (dx !== 0 || dy !== 0) {
        // Apply the final transformation
        setElements(prev => prev.map(el => {
          const initialEl = initialElements.get(el.id);
          if (!initialEl) return el;

          if (mode === 'drag') {
            let newX = initialEl.x + dx;
            let newY = initialEl.y + dy;
            
            // Apply element snapping if enabled
            if (enableSnapping) {
              const snapped = snapElement({ ...el, x: newX, y: newY });
              newX = snapped.x;
              newY = snapped.y;
              // Clear snap lines after drop
              setSnapLines([]);
            } else if (showGrid) {
              // Fallback to grid snapping
              newX = Math.round(newX / gridSize) * gridSize;
              newY = Math.round(newY / gridSize) * gridSize;
            }
            
            // Announce to screen readers
            accessibility.announce(`Element moved to ${Math.round(newX)}, ${Math.round(newY)}`);
            
            return { ...el, x: newX, y: newY };
          }
          
          if (mode === 'resize' && handle) {
            let { x, y, width, height } = initialEl;
            if (handle.includes('right')) width += dx;
            if (handle.includes('left')) { width -= dx; x += dx; }
            if (handle.includes('bottom')) height += dy;
            if (handle.includes('top')) { height -= dy; y += dy; }
            
            width = Math.max(20, width);
            height = Math.max(20, height);
            
            // Announce to screen readers
            accessibility.announce(`Element resized to ${Math.round(width)} by ${Math.round(height)}`);

            return { ...el, x, y, width, height };
          }
          return el;
        }));
      }
    }

    interactionRef.current = null;
    dragOffsetRef.current = null;
    setDragOffset(null);
    setDraggingElementIds([]);
    setSnapLines([]);
    window.removeEventListener('mousemove', handleGlobalMouseMove);
    window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, [handleGlobalMouseMove, showGrid, gridSize, setElements, enableSnapping, snapElement, accessibility]);

  const startInteraction = useCallback((mode: 'drag' | 'resize', e: React.MouseEvent, id: string, handle?: string) => {
    if (readOnly) return;
    
    // Check if element is locked
    const element = elements.find(el => el.id === id);
    if (element?.locked) {
      e.stopPropagation();
      return; // Don't allow interaction with locked elements
    }
    
    e.stopPropagation();
    let currentSelectedIds = selectedIds;
    if (mode === 'drag') {
      currentSelectedIds = e.shiftKey
        ? selectedIds.includes(id) ? selectedIds.filter(i => i !== id) : [...selectedIds, id]
        : selectedIds.includes(id) ? selectedIds : [id];
      setSelectedIds(currentSelectedIds);
      setDraggingElementIds(currentSelectedIds); // Track dragging for alignment guides
    }
    
    // Create a snapshot of the elements being interacted with
    const initialElementsMap = new Map<string, CanvasElement>();
    elements.forEach(el => {
      if ((mode === 'drag' && currentSelectedIds.includes(el.id)) || (mode === 'resize' && el.id === id)) {
        initialElementsMap.set(el.id, el);
      }
    });

    interactionRef.current = {
      mode,
      initialElements: initialElementsMap,
      startPoint: { x: e.pageX, y: e.pageY },
      handle,
    };
    
    dragOffsetRef.current = null;
    setDragOffset(null);

    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('mouseup', handleGlobalMouseUp);
  }, [elements, selectedIds, handleGlobalMouseMove, handleGlobalMouseUp, historyIndex, readOnly]);

  // Wheel event handler for zoom (Ctrl+Scroll)
  // Note: This is added via useEffect with { passive: false } to allow preventDefault
  const handleWheelZoom = useCallback((e: WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const newZoom = zoom - e.deltaY * 0.0025;
      setZoom(Math.max(0.2, Math.min(2.0, newZoom)));
    }
  }, [zoom, setZoom]);
  
  // Add wheel event listener with { passive: false } to allow preventDefault
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;
    
    container.addEventListener('wheel', handleWheelZoom, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheelZoom);
    };
  }, [handleWheelZoom]);
  
  const handleCanvasClick = (e: React.MouseEvent) => {
    if (readOnly) return;
    // Only clear selection if clicking directly on the canvas background, not on elements
    // Check if the click target is the canvas container or canvas background
    const target = e.target as HTMLElement;
    const isCanvasBackground = target === e.currentTarget || 
                               target.classList.contains('canvas-background');
    
    if (!selectionBox && isCanvasBackground) {
      setSelectedIds([]);
      setTableCellSelections({});
      setTableCellSelectionAnchor({});
    }
  };

  // Selection box handlers
  const handleCanvasMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (readOnly) return;
    
    // Check if we should enable panning (space key or zoom < 100%)
    const shouldPan = spacePressed || zoom < 1.0;
    
    // Only start selection box if clicking on canvas background (not on an element)
    if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('canvas-background')) {
      
      if (shouldPan && zoom < 1.0) {
        // Start panning mode
        setIsPanning(true);
        setPanStart({ x: e.clientX, y: e.clientY });
        e.preventDefault();
      } else {
        // Start selection box
        const rect = canvasContainerRef.current?.getBoundingClientRect();
        if (!rect) return;
        
        const startX = (e.clientX - rect.left) / zoom;
        const startY = (e.clientY - rect.top) / zoom;
        
        setSelectionBox({ startX, startY, endX: startX, endY: startY });
      }
    }
  }, [readOnly, zoom, spacePressed]);

  const handleCanvasMouseMove = useCallback((e: MouseEvent) => {
    if (readOnly) return;
    
    // Handle canvas panning
    if (isPanning && panStart) {
      const deltaX = e.clientX - panStart.x;
      const deltaY = e.clientY - panStart.y;
      
      setCanvasPosition(prev => ({
        x: prev.x + deltaX,
        y: prev.y + deltaY
      }));
      
      setPanStart({ x: e.clientX, y: e.clientY });
      return;
    }
    
    // Handle selection box
    if (!selectionBox) return;
    
    const rect = canvasContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const endX = (e.clientX - rect.left) / zoom;
    const endY = (e.clientY - rect.top) / zoom;
    
    setSelectionBox(prev => prev ? { ...prev, endX, endY } : null);
    
    // Calculate which elements are within the selection box
    const minX = Math.min(selectionBox.startX, endX);
    const maxX = Math.max(selectionBox.startX, endX);
    const minY = Math.min(selectionBox.startY, endY);
    const maxY = Math.max(selectionBox.startY, endY);
    
    const selectedElementIds = elements
      .filter(el => {
        // Check if element intersects with selection box
        const elRight = el.x + el.width;
        const elBottom = el.y + el.height;
        
        return (
          el.x < maxX && elRight > minX &&
          el.y < maxY && elBottom > minY
        );
      })
      .map(el => el.id);
    
    setSelectedIds(selectedElementIds);
  }, [selectionBox, readOnly, zoom, elements, isPanning, panStart]);

  const handleCanvasMouseUp = useCallback(() => {
    setSelectionBox(null);
    setIsPanning(false);
    setPanStart(null);
  }, []);

  // Add/remove event listeners for selection box and panning
  useEffect(() => {
    if (selectionBox || isPanning) {
      window.addEventListener('mousemove', handleCanvasMouseMove);
      window.addEventListener('mouseup', handleCanvasMouseUp);
      
      return () => {
        window.removeEventListener('mousemove', handleCanvasMouseMove);
        window.removeEventListener('mouseup', handleCanvasMouseUp);
      };
    }
  }, [selectionBox, isPanning, handleCanvasMouseMove, handleCanvasMouseUp]);
  
  // Space key listener for pan mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat && zoom < 1.0) {
        setSpacePressed(true);
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpacePressed(false);
        setIsPanning(false);
        setPanStart(null);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [zoom]);
  
  // Reset canvas position when zoom returns to 100% or above
  useEffect(() => {
    if (zoom >= 1.0) {
      setCanvasPosition({ x: 0, y: 0 });
    }
  }, [zoom]);
  
  // Function to reset canvas position
  const resetCanvasPosition = useCallback(() => {
    setCanvasPosition({ x: 0, y: 0 });
  }, []);

  // Layer panel handlers
  const handleSelectElement = useCallback((id: string, addToSelection: boolean) => {
    if (readOnly) return;
    if (addToSelection) {
      setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    } else {
      setSelectedIds([id]);
    }
  }, [readOnly]);

  const handleReorderElements = useCallback((newOrder: CanvasElement[]) => {
    if (readOnly) return;
    setElements(newOrder);
  }, [setElements, readOnly]);

  // Context menu handlers
  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    if (readOnly) return;
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  }, [readOnly]);

  // handleLockElements and handleUnlockElements are defined earlier before keyboard shortcuts

  // Track unsaved changes
  useEffect(() => {
    if (historyIndex > 0) {
      setHasUnsavedChanges(true);
    }
  }, [historyIndex]);

  // Auto-resize elements when paper size changes
  useEffect(() => {
    const prevSize = previousPaperSizeRef.current;
    const newSize = paperSize;
    
    // Check if paper size actually changed
    if (prevSize.width === newSize.width && prevSize.height === newSize.height) {
      return;
    }
    
    // Calculate scale factors
    const scaleX = newSize.width / prevSize.width;
    const scaleY = newSize.height / prevSize.height;
    
    // Proportionally scale all elements
    setElements(prev => prev.map(el => ({
      ...el,
      x: el.x * scaleX,
      y: el.y * scaleY,
      width: el.width * scaleX,
      height: el.height * scaleY,
      // Scale font size for text elements
      ...(el.type === 'text' && {
        fontSize: Math.round((el as any).fontSize * Math.min(scaleX, scaleY))
      }),
      // Scale font size for table elements
      ...(el.type === 'table' && {
        fontSize: Math.round((el as any).fontSize * Math.min(scaleX, scaleY)),
        colWidths: (el as any).colWidths?.map((w: number) => w * scaleX),
        rowHeights: (el as any).rowHeights?.map((h: number) => h * scaleY)
      })
    })));
    
    // Update the previous size reference
    previousPaperSizeRef.current = newSize;
    
    toast.success(`Canvas resized to ${newSize.name}. All elements scaled proportionally.`);
  }, [paperSize, setElements]);

  // handleSave is defined earlier before keyboard shortcuts
  // Note: Keyboard shortcut for save (Ctrl+S) is handled in the main keyboard shortcuts handler

  const handleAIElementsCreated = useCallback((aiElements: CanvasElement[]) => {
    if (readOnly) return;
    setElements(prev => [...prev, ...aiElements]);
    // Select all the newly created elements
    const newElementIds = aiElements.map(el => el.id);
    setSelectedIds(newElementIds);
  }, [readOnly, setElements]);
  
  // Handle adding components from library
  const handleAddComponents = useCallback((newElements: CanvasElement[]) => {
    if (readOnly) return;
    // Generate unique IDs for each element
    const elementsWithNewIds = newElements.map(el => ({
      ...el,
      id: `${el.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    }));
    setElements(prev => [...prev, ...elementsWithNewIds]);
    setSelectedIds(elementsWithNewIds.map(el => el.id));
    toast.success(`Added ${elementsWithNewIds.length} component${elementsWithNewIds.length > 1 ? 's' : ''} to canvas`);
  }, [readOnly, setElements]);
  
  // Handle export with options
  const handleExportWithOptions = useCallback(async (format: ExportFormat, options: ExportOptions) => {
    setIsExporting(true);
    try {
      // Your existing export logic here
      // For now, just show a success message
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate export
      toast.success(`Exported as ${format.toUpperCase()} successfully!`);
      setShowExportModal(false);
    } catch (error) {
      toast.error('Export failed. Please try again.');
      console.error('Export error:', error);
    } finally {
      setIsExporting(false);
    }
  }, []);

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 dark:from-neutral-900 dark:via-neutral-900 dark:to-neutral-800 antialiased">
      {/* Professional Top Header */}
      {!readOnly && (
        <DesignerHeader
          templateName={templateName}
          onSave={handleSave}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={undo}
          onRedo={redo}
          zoom={zoom}
          setZoom={setZoom}
          paperSize={paperSize}
          setPaperSize={setPaperSize}
          elementCount={elements.length}
          isSaving={isSaving}
          lastSaved={lastSaved}
          hasUnsavedChanges={hasUnsavedChanges}
          canvasRef={canvasContainerRef}
          onImportExcel={handleImportExcel}
          onImportPDF={handleImportPDF}
          onImportPDFElements={handleImportPDFElements}
          onImportImage={handleImportImage}
          onAIElementsCreated={handleAIElementsCreated}
          onShowShortcuts={() => setShowShortcuts(true)}
          onShowPreview={() => setShowPreview(true)}
          onShowExportModal={() => setShowExportModal(true)}
          onShowComponentLibrary={() => setShowComponentLibrary(true)}
        />
      )}
      
      {/* Main Content: 3-column layout (Toolbar | Canvas | Panels) */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Sidebar - Toolbar (Responsive - manages its own visibility) */}
        {!readOnly && (
          <Toolbar
            onAddElement={addElement} 
            customFonts={customFonts} onFontUpload={handleFontUpload}
            showGrid={showGrid} setShowGrid={setShowGrid}
            gridSize={gridSize} setGridSize={setGridSize}
            backgroundColor={backgroundColor} setBackgroundColor={setBackgroundColor}
            watermarkText={watermarkText} setWatermarkText={setWatermarkText}
            gradeSettings={gradeSettings}
          />
        )}

        {/* Center - Canvas Area (Scrollable & Centered) */}
        <div 
          ref={canvasContainerRef}
          className="flex-1 overflow-auto relative bg-gradient-to-br from-slate-100 via-blue-50/20 to-slate-50 dark:from-neutral-900 dark:via-neutral-900 dark:to-neutral-800"
          onClick={handleCanvasClick}
          onContextMenu={handleContextMenu}
          onMouseDown={handleCanvasMouseDown}
          {...accessibility.getCanvasAriaProps()}
          style={{
            scrollBehavior: 'smooth',
          }}
        >
          {/* Screen Reader Instructions */}
          <ScreenReaderInstructions />
          
          {/* Canvas Wrapper with proper spacing and centering */}
          <div className="min-h-full flex items-start justify-center pt-8 pb-8 lg:pb-8 pb-24 px-6">
            <div 
              className="relative transition-transform duration-100"
              style={{
                transform: zoom < 1.0 ? `translate(${canvasPosition.x}px, ${canvasPosition.y}px)` : 'none',
                cursor: isPanning ? 'grabbing' : (zoom < 1.0 && spacePressed ? 'grab' : 'default')
              }}
            >
              {/* Pan mode indicator & reset button */}
              {zoom < 1.0 && (canvasPosition.x !== 0 || canvasPosition.y !== 0) && (
                <div className="absolute -top-12 left-0 right-0 flex items-center justify-center gap-2 z-50">
                  <div className="bg-blue-600 dark:bg-blue-500 text-white text-xs px-3 py-1.5 rounded-full shadow-lg flex items-center gap-2">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
                    </svg>
                    <span>Canvas Panned</span>
                  </div>
                  <button
                    onClick={resetCanvasPosition}
                    className="bg-white dark:bg-neutral-800 text-slate-700 dark:text-neutral-200 text-xs px-3 py-1.5 rounded-full shadow-lg hover:bg-slate-100 dark:hover:bg-neutral-700 transition-colors flex items-center gap-1.5"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Reset Position
                  </button>
                </div>
              )}
            <Canvas
                elements={displayElements}
                paperSize={paperSize}
                selectedIds={selectedIds}
                onElementMouseDown={(id, e) => startInteraction('drag', e, id)}
                onResizeStart={(id, handle, e) => startInteraction('resize', e, id, handle)}
                onUpdateElement={updateElement}
                zoom={zoom}
                showGrid={showGrid}
                gridSize={gridSize}
                backgroundColor={backgroundColor}
                watermarkText={watermarkText}
                tableCellSelections={tableCellSelections}
                tableCellSelectionAnchor={tableCellSelectionAnchor}
                onTableCellSelectionChange={handleTableCellSelection}
                readOnly={readOnly}
                selectionBox={selectionBox}
                showAlignmentGuides={showAlignmentGuides}
                draggingElementIds={draggingElementIds}
                dragOffset={dragOffset}
                interactionRef={interactionRef}
                schoolId={schoolId}
                onElementDoubleClick={(id) => {
                  const element = elements.find(el => el.id === id);
                  if (element && element.type === 'text') {
                    setEditingTextId(id);
                  }
                }}
              />
              
              {/* Snap Guides Overlay */}
              {enableSnapping && snapLines.length > 0 && (
                <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 9999 }}>
                  <SnapGuides
                    snapLines={snapLines}
                    zoom={zoom}
                    paperWidth={paperSize.width}
                    paperHeight={paperSize.height}
                  />
                </div>
              )}
              
              {/* Virtual Canvas Performance Badge (Dev Mode) */}
              {enableVirtualCanvas && process.env.NODE_ENV === 'development' && (
                <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded z-50 pointer-events-none">
                  <div>Rendering: {virtualCanvasStats.visible}/{virtualCanvasStats.total}</div>
                  <div>Culled: {virtualCanvasStats.cullPercentage}%</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar - Combined Layers & Properties Panel (Same width as left toolbar) */}
        {!readOnly && (
          <div className={`hidden lg:flex lg:flex-col bg-white dark:bg-neutral-900 border-l border-slate-200 dark:border-neutral-700 flex-shrink-0 overflow-hidden transition-all duration-300 ${showLayersPanel ? 'w-72 lg:w-80' : 'w-0'}`}>
            {/* Layers Panel - Collapsible on desktop */}
            {showLayersPanel && (
              <div className="flex-1 border-b border-slate-200 dark:border-neutral-700 overflow-y-auto">
                <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-800 dark:to-pink-800 px-4 py-3.5 border-b border-purple-700/20 dark:border-purple-800/20 flex items-center justify-between z-10">
                  <div className="flex items-center gap-2.5">
                    <div className="bg-white/15 backdrop-blur-sm p-1.5 rounded-lg">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-white">Layers</h3>
                      <p className="text-xs text-purple-100/90">{elements.length} element{elements.length !== 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowLayersPanel(false)}
                    className="p-2 rounded-lg hover:bg-white/20 transition-colors text-white"
                    aria-label="Collapse layers panel"
                    title="Collapse"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
                <LayersPanel
                  elements={elements}
                  selectedIds={selectedIds}
                  onSelectElement={handleSelectElement}
                  onUpdateElement={updateElement}
                  onReorderElements={handleReorderElements}
                  onDeleteElement={(id) => {
                    setElements(prev => prev.filter(el => el.id !== id));
                    setSelectedIds(prev => prev.filter(i => i !== id));
                  }}
                />
              </div>
            )}

            {/* Properties Panel - Only shown when elements are selected */}
            {showLayersPanel && selectedIds.length > 0 && (
              <div className="flex-1 overflow-y-auto border-t border-slate-200 dark:border-slate-700">
                <div className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between z-10">
                  <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Properties</h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400 bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded-full">
                    {selectedIds.length} selected
                  </span>
                </div>
                <PropertiesPanel
                  selectedElements={selectedElements}
                  onUpdateElement={updateElement}
                  onDeleteElement={deleteSelectedElements}
                  onDuplicateElement={duplicateElements}
                  customFonts={customFonts}
                  onLayerChange={handleLayerChange}
                  onAlign={handleAlign}
                  tableCellSelections={tableCellSelections}
                  onTableCellSelectionChange={handleTableCellSelection}
                  isOpen={showPropertiesPanel}
                  setIsOpen={setShowPropertiesPanel}
                />
              </div>
            )}
          </div>
        )}
        
        {/* Layers Panel Toggle Button (Desktop - when collapsed) */}
        {!readOnly && !showLayersPanel && (
          <button
            onClick={() => setShowLayersPanel(true)}
            className="
              group hidden lg:flex fixed z-50
              top-20 right-4
              items-center justify-center
              bg-gradient-to-br from-purple-600 to-pink-600
              hover:from-purple-700 hover:to-pink-700
              dark:from-purple-500 dark:to-pink-500
              dark:hover:from-purple-600 dark:hover:to-pink-600
              text-white
              w-12 h-12
              rounded-xl
              shadow-lg hover:shadow-xl
              ring-2 ring-white/20 hover:ring-white/30
              transition-all duration-200
              hover:scale-110 active:scale-95
              backdrop-blur-sm
              animate-pulse hover:animate-none
            "
            aria-label="Open layers panel"
            title="Open Layers Panel"
          >
            <svg className="w-5 h-5 transition-transform group-hover:-rotate-180 duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
            </svg>
            {/* Tooltip on desktop */}
            <span className="absolute right-full mr-3 px-3 py-1.5 bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium rounded-lg shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              Open Layers Panel
              <svg className="absolute left-full top-1/2 -translate-y-1/2 w-2 h-2 text-slate-900 dark:text-slate-800" viewBox="0 0 8 8">
                <polygon points="8,0 0,4 8,8" fill="currentColor" />
              </svg>
            </span>
          </button>
        )}
      </div>

      {/* Mobile/Tablet Floating Action Buttons - Reorganized */}
      {!readOnly && (
        <>
          {/* Bottom Navigation Bar - Mobile Only */}
          <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 shadow-2xl">
            <div className="flex items-center justify-around px-2 py-3 safe-area-inset-bottom">
              {/* Layers Button */}
              <button
                onClick={() => setShowMobileLayersPanel(!showMobileLayersPanel)}
                className="flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors touch-manipulation active:scale-95"
                aria-label="Layers"
              >
                <div className="relative">
                  <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                  </svg>
                  {elements.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-purple-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                      {elements.length}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Layers</span>
              </button>

              {/* Properties Button - Only shown when elements are selected */}
              {selectedIds.length > 0 && (
                <button
                  onClick={() => setShowPropertiesPanel(!showPropertiesPanel)}
                  className="flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors touch-manipulation active:scale-95"
                  aria-label="Properties"
                >
                  <div className="relative">
                    <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                    </svg>
                    <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                      {selectedIds.length}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Edit</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile Properties Panel Backdrop */}
          {showPropertiesPanel && (
            <div
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-in fade-in duration-200"
              onClick={() => setShowPropertiesPanel(false)}
            />
          )}

          {/* Mobile Properties Panel */}
          {selectedIds.length > 0 && (
            <div className={`
              lg:hidden fixed bottom-0 left-0 right-0 z-50
              bg-white dark:bg-gray-800
              rounded-t-3xl shadow-2xl
              max-h-[75vh] overflow-y-auto
              transition-transform duration-300 ease-out
              ${showPropertiesPanel ? 'translate-y-0' : 'translate-y-full'}
            `}>
              <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between z-10">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Properties</h3>
                  <span className="text-xs text-gray-500 dark:text-gray-400 bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded-full">
                    {selectedIds.length} selected
                  </span>
                </div>
                <button
                  onClick={() => setShowPropertiesPanel(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="pb-20">
                <PropertiesPanel
                  selectedElements={selectedElements}
                  onUpdateElement={updateElement}
                  onDeleteElement={deleteSelectedElements}
                  onDuplicateElement={duplicateElements}
                  customFonts={customFonts}
                  onLayerChange={handleLayerChange}
                  onAlign={handleAlign}
                  tableCellSelections={tableCellSelections}
                  onTableCellSelectionChange={handleTableCellSelection}
                  isOpen={showPropertiesPanel}
                  setIsOpen={setShowPropertiesPanel}
                />
              </div>
            </div>
          )}

          {/* Mobile Layers Panel Backdrop */}
          {showMobileLayersPanel && (
            <div
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-in fade-in duration-200"
              onClick={() => setShowMobileLayersPanel(false)}
            />
          )}

          {/* Mobile Layers Panel */}
          <div className={`
            lg:hidden fixed bottom-0 left-0 right-0 z-50
            bg-white dark:bg-gray-800
            rounded-t-3xl shadow-2xl
            max-h-[75vh] overflow-y-auto
            transition-transform duration-300 ease-out
            ${showMobileLayersPanel ? 'translate-y-0' : 'translate-y-full'}
          `}>
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Layers</h3>
                <span className="text-xs text-gray-500 dark:text-gray-400 bg-purple-100 dark:bg-purple-900/30 px-2 py-1 rounded-full font-medium">
                  {elements.length} {elements.length === 1 ? 'item' : 'items'}
                </span>
              </div>
              <button
                onClick={() => setShowMobileLayersPanel(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                aria-label="Close layers panel"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="pb-20">
              <LayersPanel
                elements={elements}
                selectedIds={selectedIds}
                onSelectElement={handleSelectElement}
                onUpdateElement={updateElement}
                onReorderElements={handleReorderElements}
                onDeleteElement={(id) => {
                  setElements(prev => prev.filter(el => el.id !== id));
                  setSelectedIds(prev => prev.filter(i => i !== id));
                }}
              />
            </div>
          </div>
        </>
      )}

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          onCopy={copyElements}
          onPaste={pasteElements}
          onDuplicate={duplicateElements}
          onDelete={deleteSelectedElements}
          onBringToFront={() => handleLayerChange('front')}
          onSendToBack={() => handleLayerChange('back')}
          onLock={handleLockElements}
          onUnlock={handleUnlockElements}
          onGroup={groupElements}
          onUngroup={ungroupElements}
          isLocked={selectedElements.some(el => el.locked)}
          hasSelection={selectedIds.length > 0}
          hasClipboard={clipboard.length > 0}
          canGroup={selectedIds.length >= 2 && !selectedElements.some(el => el.type === 'group')}
          canUngroup={selectedIds.length === 1 && selectedElements[0]?.type === 'group'}
        />
      )}

      {/* Inline Text Editor */}
      {editingTextId && (
        <InlineTextEditor
          element={elements.find(el => el.id === editingTextId && el.type === 'text') as any}
          onUpdate={(updates) => {
            updateElement(editingTextId, updates);
          }}
          onClose={() => setEditingTextId(null)}
          zoom={zoom}
          customFonts={customFonts}
        />
      )}
      
      {/* NEW FEATURES: Shortcuts Modal */}
      <ShortcutsModal 
        isOpen={showShortcuts} 
        onClose={() => setShowShortcuts(false)} 
      />
      
      {/* NEW FEATURES: Preview Mode */}
      <PreviewMode
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        elements={elements}
        paperSize={paperSize}
        backgroundColor={backgroundColor}
        watermarkText={watermarkText}
        templateName={templateName}
      />
      
      {/* NEW FEATURES: Export Options Modal */}
      <ExportOptionsModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        onExport={handleExportWithOptions}
        isExporting={isExporting}
      />
      
      {/* NEW FEATURES: Component Library */}
      {showComponentLibrary && (
        <>
          <div 
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setShowComponentLibrary(false)}
          />
          <div className="fixed right-0 top-0 bottom-0 w-full sm:w-96 bg-white dark:bg-gray-800 shadow-2xl z-50 animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Component Library</h3>
              <button
                onClick={() => setShowComponentLibrary(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <ComponentLibrary onAddComponents={handleAddComponents} />
          </div>
        </>
      )}
      
      {/* Text Input Modal */}
      {showTextInputModal && pendingTextElement && (
        <>
          <div 
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => {
              setShowTextInputModal(false);
              setPendingTextElement(null);
            }}
          />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[70] w-full max-w-md mx-4 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Add Text
                </h3>
                <button
                  onClick={() => {
                    setShowTextInputModal(false);
                    setPendingTextElement(null);
                  }}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  aria-label="Close"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <textarea
                autoFocus
                value={(pendingTextElement as any).content}
                onChange={(e) => {
                  setPendingTextElement(prev => prev ? {...prev, content: e.target.value} : null);
                }}
                placeholder="Enter your text here..."
                className="w-full h-32 px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent resize-none transition-all"
              />
              
              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowTextInputModal(false);
                    setPendingTextElement(null);
                  }}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (pendingTextElement && (pendingTextElement as any).content.trim()) {
                      setElements(prev => [...prev, pendingTextElement]);
                      setSelectedIds([pendingTextElement.id]);
                      
                      // Scroll to new element
                      setTimeout(() => {
                        if (canvasContainerRef.current) {
                          const elementCenterX = (pendingTextElement.x + pendingTextElement.width / 2) * zoom;
                          const elementCenterY = (pendingTextElement.y + pendingTextElement.height / 2) * zoom;
                          const container = canvasContainerRef.current;
                          
                          container.scrollTo({
                            left: Math.max(0, elementCenterX - container.clientWidth / 2),
                            top: Math.max(0, elementCenterY - container.clientHeight / 2),
                            behavior: 'smooth'
                          });
                        }
                      }, 100);
                    }
                    setShowTextInputModal(false);
                    setPendingTextElement(null);
                  }}
                  disabled={!(pendingTextElement as any)?.content?.trim()}
                  className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-400 text-white rounded-lg transition-all font-semibold shadow-lg hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add to Canvas
                </button>
              </div>
            </div>
          </div>
        </>
      )}
      
      {/* NEW FEATURES: Performance Settings */}
      <PerformanceSettings
        isOpen={showPerformanceSettings}
        onClose={() => setShowPerformanceSettings(false)}
        enableVirtualCanvas={enableVirtualCanvas}
        setEnableVirtualCanvas={setEnableVirtualCanvas}
        enableSnapping={enableSnapping}
        setEnableSnapping={setEnableSnapping}
        snapThreshold={snapThreshold}
        setSnapThreshold={setSnapThreshold}
        virtualCanvasStats={virtualCanvasStats}
      />
      
      {/* Performance Settings Floating Button */}
      {!readOnly && (
        <button
          onClick={() => setShowPerformanceSettings(true)}
          className="fixed bottom-4 right-4 z-50 bg-gradient-to-br from-purple-600 to-pink-600 text-white p-4 rounded-full shadow-2xl hover:shadow-purple-500/50 hover:scale-110 transition-all duration-200"
          title="Performance Settings"
          aria-label="Open performance settings"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </button>
      )}
    </div>
  );
};
