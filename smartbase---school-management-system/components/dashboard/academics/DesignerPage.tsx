import React, { useState, useEffect, useCallback } from 'react';
import { TemplateDesigner } from './TemplateDesigner';
import { INITIAL_GRADE_SHEET_TEMPLATE, INITIAL_MASTER_SHEET_TEMPLATE } from '../../../constants/academics';
import { CanvasElement } from '../../../types/academics';

type ActiveDesigner = 'student' | 'master';

interface CanvasState {
  elements: CanvasElement[];
  paperSize?: any;
  backgroundColor?: string;
  watermarkText?: string;
  showGrid?: boolean;
  gridSize?: number;
  zoom?: number;
}

interface DesignerPageProps {
  onSave: (name: string, type: ActiveDesigner, elements: CanvasElement[], canvasState?: CanvasState) => void;
  onAutoSave?: (type: ActiveDesigner, elements: CanvasElement[], canvasState?: CanvasState) => void; // Silent auto-save
  schoolId?: string;
}

interface SaveModalProps {
  onClose: () => void;
  onSave: (name: string) => void;
}

const SaveTemplateModal: React.FC<SaveModalProps> = ({ onClose, onSave }) => {
  const [name, setName] = useState('');
  
  const handleSave = () => {
    if (name.trim()) {
      onSave(name.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-black dark:bg-opacity-70 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl p-4 md:p-6 w-full max-w-md">
        <h2 className="text-lg md:text-xl font-bold text-slate-800 dark:text-neutral-100 mb-3 md:mb-4">Save Template</h2>
        <p className="text-sm md:text-base text-slate-600 dark:text-neutral-300 mb-3 md:mb-4">Please provide a name for your new template.</p>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Grade 7 Final Term Sheet"
          className="w-full p-2.5 md:p-3 border border-slate-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-slate-900 dark:text-neutral-100 rounded-md shadow-sm text-sm md:text-base focus:ring-blue-500 focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-neutral-400"
          autoFocus
        />
        <div className="mt-4 md:mt-6 flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
          <button onClick={onClose} className="w-full sm:w-auto px-4 py-2 bg-slate-200 dark:bg-neutral-700 text-slate-800 dark:text-neutral-200 rounded-md hover:bg-slate-300 dark:hover:bg-neutral-600 text-sm md:text-base transition-colors">
            Cancel
          </button>
          <button onClick={handleSave} disabled={!name.trim()} className="w-full sm:w-auto px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-md hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-50 text-sm md:text-base transition-colors">
            Save
          </button>
        </div>
      </div>
    </div>
  );
};


export const DesignerPage: React.FC<DesignerPageProps> = ({ onSave, onAutoSave, schoolId }) => {
  const [activeDesigner, setActiveDesigner] = useState<ActiveDesigner>('student');
  const [isSaveModalOpen, setSaveModalOpen] = useState(false);
  const [elementsToSave, setElementsToSave] = useState<CanvasElement[] | null>(null);
  const [canvasStateToSave, setCanvasStateToSave] = useState<CanvasState | null>(null);
  const [templateName, setTemplateName] = useState<string>(''); // Track current template name

  const handleSaveClick = (elements: CanvasElement[], canvasState?: CanvasState) => {
    setElementsToSave(elements);
    setCanvasStateToSave(canvasState || null);
    
    // If template name is already set, save directly without modal
    if (templateName) {
      onSave(templateName, activeDesigner, elements, canvasState);
      return;
    }
    
    // Otherwise, open modal to get template name
    setSaveModalOpen(true);
  };

  const handleConfirmSave = (name: string) => {
    if (elementsToSave) {
      setTemplateName(name); // Save the template name for future auto-saves
      onSave(name, activeDesigner, elementsToSave, canvasStateToSave || undefined);
      setSaveModalOpen(false);
      setElementsToSave(null);
      setCanvasStateToSave(null);
    }
  };
  
  // Handle silent auto-save (background saves without modal)
  const handleAutoSaveElements = useCallback((elements: CanvasElement[], canvasState?: CanvasState) => {
    if (onAutoSave) {
      onAutoSave(activeDesigner, elements, canvasState);
    }
  }, [onAutoSave, activeDesigner]);
  
  // Reset template name when switching between designer types
  useEffect(() => {
    setTemplateName('');
  }, [activeDesigner]);
  
  return (
    <div className="flex flex-col h-full bg-slate-100 dark:bg-neutral-900 -m-8">
        {isSaveModalOpen && <SaveTemplateModal onClose={() => setSaveModalOpen(false)} onSave={handleConfirmSave} />}
        <header className="bg-white dark:bg-neutral-800 shadow-sm z-20 flex-shrink-0 border-b border-slate-200 dark:border-neutral-700">
            <div className="container mx-auto px-3 sm:px-4 lg:px-6">
                <div className="flex items-center justify-between h-12 md:h-14">
                    <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto" aria-label="Tabs">
                        <TabButton
                        label="Student Grade Sheet"
                        isActive={activeDesigner === 'student'}
                        onClick={() => setActiveDesigner('student')}
                        />
                        <TabButton
                        label="Master Grade Sheet"
                        isActive={activeDesigner === 'master'}
                        onClick={() => setActiveDesigner('master')}
                        />
                    </nav>
                </div>
            </div>
        </header>

        <main className="flex-grow overflow-hidden">
            {activeDesigner === 'student' && <TemplateDesigner key="student" initialElements={INITIAL_GRADE_SHEET_TEMPLATE} onSave={handleSaveClick} onElementsChange={handleAutoSaveElements} schoolId={schoolId} templateName={templateName} />}
            {activeDesigner === 'master' && <TemplateDesigner key="master" initialElements={INITIAL_MASTER_SHEET_TEMPLATE} onSave={handleSaveClick} onElementsChange={handleAutoSaveElements} schoolId={schoolId} templateName={templateName} />}
        </main>
    </div>
  );
};

interface TabButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ label, isActive, onClick }) => {
  const activeClasses = 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200';
  const inactiveClasses = 'text-gray-500 dark:text-neutral-400 hover:text-gray-700 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-neutral-700';
  
  return (
    <button
      onClick={onClick}
      className={`whitespace-nowrap py-1.5 px-2.5 md:py-2 md:px-3 rounded-md font-medium text-xs md:text-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-blue-400 dark:focus:ring-offset-neutral-800 ${isActive ? activeClasses : inactiveClasses}`}
      aria-current={isActive ? 'page' : undefined}
    >
      {label}
    </button>
  );
};

