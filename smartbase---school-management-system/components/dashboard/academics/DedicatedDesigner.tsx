import React, { useState, useEffect, useCallback, useRef } from 'react';
import { TemplateDesigner } from './TemplateDesigner';
import { CanvasElement } from '../../../types/academics';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../src/config/firebase';
import toast from 'react-hot-toast';
import { serializeElementsForFirestore, deserializeElementsFromFirestore } from '../../../utils/firestoreElementSerializer';
import { syncTemplateUpdatesToAssignments } from '../../../services/teacherTemplateService';
import { syncTemplateToStudentReportCards } from '../../../services/studentGradeSheetService';

type DesignerType = 'student' | 'master';

interface DedicatedDesignerProps {
  onSave: (name: string, type: DesignerType, elements: CanvasElement[], canvasState?: any) => void;
  onBack: () => void;
  initialTemplate?: {
    id?: string;
    name: string;
    type: DesignerType;
    elements: CanvasElement[];
    canvasSettings?: any;
  } | null;
  schoolId: string;
  userId?: string;
  userName?: string;
}

interface SaveModalProps {
  onClose: () => void;
  onSave: (name: string) => void;
  defaultName?: string;
}

const SaveTemplateModal: React.FC<SaveModalProps> = ({ onClose, onSave, defaultName = '' }) => {
  const [name, setName] = useState(defaultName);
  
  const handleSave = () => {
    if (name.trim()) {
      onSave(name.trim());
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && name.trim()) {
      handleSave();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 w-full max-w-md animate-in fade-in zoom-in duration-200">
        <div className="flex items-center mb-4">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mr-4">
            <svg className="w-6 h-6 text-blue-600 dark:text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Save Template</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">Give your template a name</p>
          </div>
        </div>
        
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="e.g., Grade 7 Mathematics Final Term"
          className="w-full p-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg shadow-sm text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all"
          autoFocus
        />
        
        <div className="mt-6 flex gap-3">
          <button 
            onClick={onClose} 
            className="flex-1 px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 font-medium transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave} 
            disabled={!name.trim()} 
            className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg transition-all transform hover:scale-[1.02]"
          >
            Save Template
          </button>
        </div>
      </div>
    </div>
  );
};

export const DedicatedDesigner: React.FC<DedicatedDesignerProps> = ({ 
  onSave, 
  onBack, 
  initialTemplate = null,
  schoolId,
  userId,
  userName 
}) => {
  // Log what we received
  console.log('=== DEDICATED DESIGNER INITIALIZED ===');
  console.log('Initial template received:', initialTemplate);
  console.log('Initial elements:', initialTemplate?.elements?.length || 0);
  console.log('Initial elements data:', JSON.stringify(initialTemplate?.elements, null, 2));
  console.log('====================================');
  
  // Deserialize elements from Firestore (converts serialized table data back to arrays)
  const deserializedElements = initialTemplate?.elements 
    ? deserializeElementsFromFirestore(initialTemplate.elements as any[])
    : [];
  
  const [activeType, setActiveType] = useState<DesignerType>(initialTemplate?.type || 'master');
  const [isSaveModalOpen, setSaveModalOpen] = useState(false);
  const [elementsToSave, setElementsToSave] = useState<CanvasElement[] | null>(null);
  const [canvasStateToSave, setCanvasStateToSave] = useState<any>(null);
  const [elements, setElements] = useState<CanvasElement[]>(deserializedElements);
  const [templateName, setTemplateName] = useState(initialTemplate?.name || '');
  const [templateId, setTemplateId] = useState<string | null>(initialTemplate?.id || null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaveTime, setLastSaveTime] = useState<Date | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isTemplateSaved, setIsTemplateSaved] = useState(!!initialTemplate?.id); // Track if template has been saved at least once
  const [hasUnsyncedChanges, setHasUnsyncedChanges] = useState(false); // Track if changes need to be pushed to assignments
  const [isUpdatingAssignments, setIsUpdatingAssignments] = useState(false); // Track update in progress

  // Save template to Firebase (Ctrl+S or manual save)
  const saveTemplate = useCallback(async (currentElements: CanvasElement[], currentName: string, currentCanvasState?: any) => {
    if (!userId || !userName) {
      console.log('⚠️ Cannot save: userId or userName not provided');
      toast.error('User information missing');
      return;
    }

    if (!currentName.trim()) {
      console.log('⚠️ Cannot save: Template name is required');
      toast.error('Please enter a template name first');
      return;
    }
    
    try {
      setIsSaving(true);
      console.log('💾 Saving template to Firebase...');
      console.log('📋 Elements to save:', currentElements.length, 'elements');
      console.log('🎨 Canvas state to save:', currentCanvasState);
      
      // Serialize elements for Firestore (converts nested arrays to strings)
      const serializedElements = serializeElementsForFirestore(currentElements);
      
      const templateData: any = {
        schoolId,
        name: currentName.trim(),
        type: activeType,
        elements: serializedElements,
        elementsCount: currentElements.length,
        isDraft: false, // Permanent save
        createdBy: userId,
        createdByName: userName,
        isActive: true,
        lastModified: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      
      // Include canvas settings if provided
      if (currentCanvasState) {
        templateData.canvasSettings = {
          paperSize: currentCanvasState.paperSize,
          backgroundColor: currentCanvasState.backgroundColor,
          watermarkText: currentCanvasState.watermarkText,
          showGrid: currentCanvasState.showGrid,
          gridSize: currentCanvasState.gridSize,
          zoom: currentCanvasState.zoom,
        };
        console.log('📐 Including canvas settings in save:', templateData.canvasSettings);
      }
      
      if (templateId) {
        // Update existing template
        const templateRef = doc(db, 'spreadsheetTemplates', templateId);
        await updateDoc(templateRef, templateData);
        console.log('✅ Template updated:', templateId);
        
        // Mark that there are unsynced changes (admin must click Update Assignment button)
        setHasUnsyncedChanges(true);
        toast.success('Template saved! Click "Update Assignment" to push changes to students.');
      } else {
        // Create new template
        const templatesRef = collection(db, 'spreadsheetTemplates');
        const docRef = await addDoc(templatesRef, {
          ...templateData,
          createdAt: serverTimestamp(),
        });
        setTemplateId(docRef.id);
        setIsTemplateSaved(true);
        console.log('✅ New template created:', docRef.id);
        toast.success('Template created successfully!');
      }
      
      setLastSaveTime(new Date());
      setHasUnsavedChanges(false);
    } catch (error) {
      console.error('❌ Save failed:', error);
      toast.error('Failed to save template');
    } finally {
      setIsSaving(false);
    }
  }, [templateId, schoolId, userId, userName, activeType]);
  
  // Handle element changes (NO AUTO-SAVE)
  const handleElementsChange = useCallback((newElements: CanvasElement[], newCanvasState?: any) => {
    console.log('🔄 Elements changed:', newElements.length, 'elements');
    setElements(newElements);
    if (newCanvasState) {
      setCanvasStateToSave(newCanvasState);
    }
    setHasUnsavedChanges(true);
  }, []);
  
  // Keyboard shortcut for Ctrl+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+S or Cmd+S
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault(); // Prevent browser save dialog
        
        // If template hasn't been saved yet (no name), open modal
        if (!isTemplateSaved || !templateName.trim()) {
          console.log('💾 Opening save modal (template not yet saved)');
          setElementsToSave(elements);
          setSaveModalOpen(true);
        } else {
          // Save directly to existing template with canvas state
          console.log('💾 Ctrl+S: Saving to existing template with canvas state');
          saveTemplate(elements, templateName, canvasStateToSave);
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [elements, templateName, isTemplateSaved, canvasStateToSave, saveTemplate]);
  
  // Manual save - opens modal first time, then saves directly
  const handleSaveClick = (savedElements: CanvasElement[], savedCanvasState?: any) => {
    setElements(savedElements);
    if (savedCanvasState) {
      setCanvasStateToSave(savedCanvasState);
    }
    
    // If template has been saved before, save directly
    if (isTemplateSaved && templateName.trim()) {
      console.log('💾 Saving to existing template:', templateName);
      saveTemplate(savedElements, templateName, savedCanvasState);
    } else {
      // First time save - open modal to get name
      console.log('💾 Opening save modal for new template');
      setElementsToSave(savedElements);
      setSaveModalOpen(true);
    }
  };

  const handleConfirmSave = async (name: string) => {
    const elementsToSaveNow = elementsToSave || elements;
    console.log('✅ Confirming save as template:', name);
    console.log('📦 Saving elements:', elementsToSaveNow.length, 'items');
    console.log('🎨 Saving canvas state:', canvasStateToSave);
    
    // Update template name
    setTemplateName(name);
    
    // Save using the main save function with canvas state
    await saveTemplate(elementsToSaveNow, name, canvasStateToSave);
    
    // Close modal and mark as saved
    setSaveModalOpen(false);
    setElementsToSave(null);
    setCanvasStateToSave(null);
    setIsTemplateSaved(true);
  };
  
  // Handle update assignments button click
  const handleUpdateAssignments = async () => {
    if (!templateId) {
      toast.error('Please save the template first');
      return;
    }
    
    setIsUpdatingAssignments(true);
    
    try {
      console.log('🔄 ========================================');
      console.log('🔄 STARTING TEMPLATE UPDATE PROCESS');
      console.log('🔄 ========================================');
      console.log('🎯 Template ID:', templateId);
      console.log('🎯 Template Name:', templateName);
      console.log('🎯 School ID:', schoolId);
      console.log('📦 Elements to sync:', elements.length);
      
      // Serialize elements for Firestore before syncing
      console.log('\n🔄 Step 1: Serializing elements...');
      const serializedElements = serializeElementsForFirestore(elements);
      console.log('✅ Serialized elements:', serializedElements.length);
      
      const firstTable = serializedElements.find(e => e.type === 'table');
      if (firstTable) {
        console.log('📊 Table element check:');
        console.log('   - Has _rowCount:', !!(firstTable as any)._rowCount);
        console.log('   - Data type:', typeof (firstTable as any).data);
        console.log('   - Data is array:', Array.isArray((firstTable as any).data));
      }
      
      // Sync to teacher assignments
      console.log('\n🔄 Step 2: Syncing to teacher assignments...');
      const teacherSyncResult = await syncTemplateUpdatesToAssignments(
        templateId,
        serializedElements,
        schoolId
      );
      console.log('✅ Teacher sync complete:', teacherSyncResult);
      
      // Sync to student report cards
      console.log('\n🔄 Step 3: Syncing to student report cards...');
      const studentSyncResult = await syncTemplateToStudentReportCards(
        schoolId,
        templateId,
        templateName,
        serializedElements,
        canvasStateToSave
      );
      console.log('✅ Student sync complete:', studentSyncResult);
      
      // Show combined results
      const totalUpdated = teacherSyncResult.updated + studentSyncResult.updated;
      const totalFailed = teacherSyncResult.failed + studentSyncResult.failed;
      
      console.log('\n📊 SYNC RESULTS:');
      console.log('   - Teacher assignments updated:', teacherSyncResult.updated);
      console.log('   - Student reports updated:', studentSyncResult.updated);
      console.log('   - Total updated:', totalUpdated);
      console.log('   - Total failed:', totalFailed);
      console.log('🔄 ========================================\n');
      
      if (totalUpdated > 0) {
        const messages = [];
        if (teacherSyncResult.updated > 0) {
          messages.push(`👩‍🏫 ${teacherSyncResult.updated} teacher assignment(s)`);
        }
        if (studentSyncResult.updated > 0) {
          messages.push(`👥 ${studentSyncResult.updated} student report card(s)`);
        }
        
        toast.success(
          `✅ Template updated and pushed to ${messages.join(' and ')}! Changes are now live.`,
          { duration: 6000 }
        );
        setHasUnsyncedChanges(false);
      } else {
        toast('\u2139\ufe0f This template hasn\'t been assigned to any classes yet. Assign it to a class first.', {
          duration: 4000,
          icon: '\u2139\ufe0f'
        });
        setHasUnsyncedChanges(false);
      }
      
      if (totalFailed > 0) {
        toast.error(`\u26a0\ufe0f Warning: ${totalFailed} update(s) failed. Check console for details.`);
      }
    } catch (error) {
      console.error('❌ ========================================');
      console.error('❌ TEMPLATE UPDATE FAILED');
      console.error('❌ ========================================');
      console.error('❌ Error:', error);
      console.error('❌ ========================================\n');
      toast.error('Failed to push template changes. Please check the console and try again.');
    } finally {
      setIsUpdatingAssignments(false);
    }
  };
  
  // Handle back button
  const handleBackClick = () => {
    // Check for unsaved template changes first
    if (hasUnsavedChanges) {
      const confirmExit = window.confirm('⚠️ Your template has unsaved changes!\n\nClick "OK" to lose changes, or "Cancel" to go back and save.');
      if (!confirmExit) return;
    }
    
    // Check for unsynced assignment updates
    if (hasUnsyncedChanges) {
      const confirmExit = window.confirm('⚠️ Template is saved, but changes haven\'t been pushed to students yet!\n\nClick "Update Assignments" button to push the new design to all assigned student report cards.\n\nLeave without updating?');
      if (!confirmExit) return;
    }
    
    onBack();
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 z-50 flex flex-col">
      {/* Modern Compact Header */}
      <header className="bg-white/98 dark:bg-gray-800/98 backdrop-blur-lg shadow-sm border-b border-gray-200/50 dark:border-gray-700/50 flex-shrink-0">
        <div className="px-3 sm:px-4 lg:px-6 h-14 flex items-center gap-3 sm:gap-4">
          {/* Left: Back Button */}
          <button
            onClick={handleBackClick}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/70 rounded-lg transition-all duration-150 hover:scale-[1.02] active:scale-95 group"
            title="Return to dashboard"
          >
            <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span className="hidden sm:inline text-sm font-medium">Back</span>
          </button>

          {/* Separator */}
          <div className="hidden sm:block h-6 w-px bg-gray-200 dark:bg-gray-700"></div>

          {/* Center: Template Info */}
          <div className="flex-1 flex items-center gap-2 sm:gap-3 min-w-0">
            {/* Template Icon */}
            <div className="hidden sm:flex items-center justify-center w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg shadow-sm flex-shrink-0">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>

            {/* Template Name Input */}
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="Untitled Template"
              className="flex-1 min-w-0 px-2 sm:px-3 py-1 text-sm sm:text-base font-semibold bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 rounded text-gray-900 dark:text-white placeholder:text-gray-400 transition-all max-w-md"
              title={templateName || 'Untitled Template'}
            />

            {/* Save Status Badge */}
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-gray-50 dark:bg-gray-700/40 border border-gray-200/50 dark:border-gray-600/50 flex-shrink-0">
              {isSaving ? (
                <>
                  <svg className="animate-spin w-3 h-3 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span className="hidden sm:inline text-xs font-medium text-blue-700 dark:text-blue-300">Saving</span>
                </>
              ) : hasUnsavedChanges ? (
                <>
                  <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"></div>
                  <span className="hidden sm:inline text-xs font-medium text-amber-700 dark:text-amber-300">Unsaved</span>
                </>
              ) : lastSaveTime ? (
                <>
                  <svg className="w-3 h-3 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="hidden sm:inline text-xs font-medium text-green-700 dark:text-green-300">Saved</span>
                </>
              ) : null}
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Update Assignments Button - Always show when template is saved */}
            {templateId && (
              <button
                onClick={handleUpdateAssignments}
                disabled={isUpdatingAssignments || !isTemplateSaved}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-white text-sm font-medium rounded-lg transition-all duration-150 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                  hasUnsyncedChanges 
                    ? 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 animate-pulse' 
                    : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700'
                }`}
                title="Push template changes to all assigned student report cards and teacher assignments"
              >
                {isUpdatingAssignments ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="hidden sm:inline">Updating...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span className="hidden sm:inline">Update Assignments</span>
                    <span className="sm:hidden">Update</span>
                  </>
                )}
              </button>
            )}
            
            {/* Hidden template type selector - keep state for backend */}
            <select
              value={activeType}
              onChange={(e) => setActiveType(e.target.value as 'student' | 'master')}
              className="hidden"
            >
              <option value="student">Student</option>
              <option value="master">Master</option>
            </select>
            
            {/* Keyboard Shortcut Hint */}
            <div className="hidden lg:flex items-center gap-1.5 px-2 py-1 rounded bg-gray-50 dark:bg-gray-700/40 border border-gray-200/50 dark:border-gray-600/50">
              <kbd className="px-1.5 py-0.5 text-[10px] font-semibold text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 rounded shadow-sm border border-gray-200 dark:border-gray-600">Ctrl</kbd>
              <span className="text-gray-400 dark:text-gray-500 text-xs">+</span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-semibold text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 rounded shadow-sm border border-gray-200 dark:border-gray-600">S</kbd>
              <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">Save</span>
            </div>
          </div>
        </div>
      </header>

      {/* Designer Canvas - Full Screen */}
      <div className="flex-1 overflow-hidden">
        <TemplateDesigner 
          key={activeType} 
          initialElements={elements}
          onSave={handleSaveClick}
          onElementsChange={handleElementsChange}
          templateName={templateName || 'New Template'}
          schoolId={schoolId}
          initialCanvasSettings={initialTemplate?.canvasSettings}
        />
      </div>

      {/* Save Modal */}
      {isSaveModalOpen && (
        <SaveTemplateModal 
          onClose={() => setSaveModalOpen(false)} 
          onSave={handleConfirmSave}
          defaultName={templateName}
        />
      )}
    </div>
  );
};
