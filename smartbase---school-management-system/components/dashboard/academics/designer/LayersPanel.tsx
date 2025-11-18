import React, { useState } from 'react';
import { CanvasElement } from '../../../../types/academics';

interface LayersPanelProps {
  elements: CanvasElement[];
  selectedIds: string[];
  onSelectElement: (id: string, addToSelection: boolean) => void;
  onUpdateElement: (id: string, updates: Partial<CanvasElement>) => void;
  onReorderElements: (newOrder: CanvasElement[]) => void;
  onDeleteElement: (id: string) => void;
}

const getElementIcon = (type: CanvasElement['type']) => {
  switch (type) {
    case 'text':
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
        </svg>
      );
    case 'image':
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    case 'table':
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      );
    case 'line':
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
        </svg>
      );
    case 'shape':
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
      );
    case 'qr':
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
        </svg>
      );
    default:
      return null;
  }
};

const getElementLabel = (element: CanvasElement): string => {
  switch (element.type) {
    case 'text':
      const textContent = element.content.substring(0, 20);
      return textContent.length < element.content.length ? `${textContent}...` : textContent;
    case 'image':
      return 'Image';
    case 'table':
      return `Table (${element.data.length}×${element.data[0]?.length || 0})`;
    case 'line':
      return 'Line';
    case 'shape':
      return element.shapeType ? element.shapeType.charAt(0).toUpperCase() + element.shapeType.slice(1) : 'Shape';
    case 'qr':
      return 'QR Code';
    default:
      return 'Element';
  }
};

export const LayersPanel: React.FC<LayersPanelProps> = ({
  elements,
  selectedIds,
  onSelectElement,
  onUpdateElement,
  onReorderElements,
  onDeleteElement,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const handleNameClick = (element: CanvasElement, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(element.id);
    setEditingName((element as any).name || getElementLabel(element));
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditingName(e.target.value);
  };

  const handleNameBlur = (id: string) => {
    if (editingName.trim()) {
      onUpdateElement(id, { name: editingName.trim() } as any);
    }
    setEditingId(null);
  };

  const handleNameKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === 'Enter') {
      handleNameBlur(id);
    } else if (e.key === 'Escape') {
      setEditingId(null);
    }
  };

  const handleVisibilityToggle = (element: CanvasElement, e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateElement(element.id, { opacity: element.opacity === 0 ? 1 : 0 } as any);
  };

  const handleLockToggle = (element: CanvasElement, e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateElement(element.id, { locked: !element.locked });
  };

  const handleDragStart = (e: React.DragEvent, elementId: string) => {
    setDraggedId(elementId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) return;

    const draggedIndex = elements.findIndex(el => el.id === draggedId);
    const targetIndex = elements.findIndex(el => el.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    const newElements = [...elements];
    const [removed] = newElements.splice(draggedIndex, 1);
    newElements.splice(targetIndex, 0, removed);

    onReorderElements(newElements);
    setDraggedId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
  };

  // Reverse elements to show top layer first (CSS z-index logic)
  const reversedElements = [...elements].reverse();

  return (
    <div className="w-48 md:w-56 lg:w-64 bg-white dark:bg-neutral-900 border-l border-slate-200 dark:border-neutral-700 flex flex-col h-full shadow-lg">
      {/* Header */}
      <div className="px-2 sm:px-3 md:px-4 py-2 sm:py-3 border-b border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800">
        <div className="flex items-center justify-between">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-neutral-100 flex items-center gap-1.5 sm:gap-2">
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600 dark:text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            <span className="hidden sm:inline">Layers</span>
          </h3>
          <span className="text-xs text-slate-500 dark:text-neutral-400">{elements.length}</span>
        </div>
      </div>

      {/* Layers List */}
      <div className="flex-1 overflow-y-auto">
        {reversedElements.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-4 text-center">
            <svg className="w-12 h-12 text-slate-300 dark:text-neutral-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            <p className="text-sm text-slate-500 dark:text-neutral-400">No elements yet</p>
            <p className="text-xs text-slate-400 dark:text-neutral-500 mt-1">Add elements from the toolbar</p>
          </div>
        ) : (
          <div className="py-1">
            {reversedElements.map((element, index) => {
              const isSelected = selectedIds.includes(element.id);
              const isHidden = element.opacity === 0;
              const isLocked = element.locked;
              const isEditing = editingId === element.id;

              return (
                <div
                  key={element.id}
                  draggable={!isLocked}
                  onDragStart={(e) => handleDragStart(e, element.id)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, element.id)}
                  onDragEnd={handleDragEnd}
                  onClick={() => onSelectElement(element.id, false)}
                  className={`
                    group relative px-2 sm:px-3 py-1.5 sm:py-2 cursor-pointer transition-colors
                    ${isSelected ? 'bg-blue-50 dark:bg-blue-900/30 border-l-2 border-blue-500 dark:border-blue-400' : 'hover:bg-slate-50 dark:hover:bg-neutral-800 border-l-2 border-transparent'}
                    ${draggedId === element.id ? 'opacity-50' : ''}
                    ${isHidden ? 'opacity-50' : ''}
                  `}
                >
                  <div className="flex items-center gap-1 sm:gap-2">
                    {/* Drag Handle */}
                    <div className="hidden sm:block flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing">
                      <svg className="w-3 h-3 text-slate-400" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M9 3h2v2H9V3zm0 4h2v2H9V7zm0 4h2v2H9v-2zm0 4h2v2H9v-2zm0 4h2v2H9v-2zm4-16h2v2h-2V3zm0 4h2v2h-2V7zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2z" />
                      </svg>
                    </div>

                    {/* Element Icon */}
                    <div className={`flex-shrink-0 ${isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-neutral-400'}`}>
                      <div className="w-3.5 h-3.5 sm:w-4 sm:h-4">{getElementIcon(element.type)}</div>
                    </div>

                    {/* Element Name */}
                    <div className="flex-1 min-w-0">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editingName}
                          onChange={handleNameChange}
                          onBlur={() => handleNameBlur(element.id)}
                          onKeyDown={(e) => handleNameKeyDown(e, element.id)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full px-1 py-0.5 text-xs font-medium bg-white dark:bg-neutral-700 text-slate-900 dark:text-neutral-100 border border-blue-300 dark:border-blue-500 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                          autoFocus
                        />
                      ) : (
                        <p
                          onClick={(e) => handleNameClick(element, e)}
                          className={`text-[10px] sm:text-xs font-medium truncate ${isSelected ? 'text-blue-900 dark:text-blue-200' : 'text-slate-700 dark:text-neutral-300'}`}
                          title={(element as any).name || getElementLabel(element)}
                        >
                          {(element as any).name || getElementLabel(element)}
                        </p>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
                      {/* Visibility Toggle */}
                      <button
                        onClick={(e) => handleVisibilityToggle(element, e)}
                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-neutral-700 transition-colors"
                        title={isHidden ? 'Show' : 'Hide'}
                      >
                        {isHidden ? (
                          <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          </svg>
                        ) : (
                          <svg className="w-3.5 h-3.5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>

                      {/* Lock Toggle */}
                      <button
                        onClick={(e) => handleLockToggle(element, e)}
                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-neutral-700 transition-colors"
                        title={isLocked ? 'Unlock' : 'Lock'}
                      >
                        {isLocked ? (
                          <svg className="w-3.5 h-3.5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        ) : (
                          <svg className="w-3.5 h-3.5 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Position Indicator */}
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-full bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 border-t border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800">
        <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-500 dark:text-neutral-400">
          <span>{selectedIds.length} selected</span>
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Drag to reorder
          </span>
        </div>
      </div>
    </div>
  );
};
