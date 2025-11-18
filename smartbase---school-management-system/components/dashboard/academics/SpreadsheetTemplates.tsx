import React, { useState, useEffect } from 'react';
import { Instructor, SchoolClass } from '../../../types/academics';
import { SpreadsheetTemplate } from '../../../hooks/useSpreadsheetTemplates';
import { TemplateDesigner } from './TemplateDesigner';
import EnhancedAssignTemplateForm from '../EnhancedAssignTemplateForm';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../../src/config/firebase';
import toast from 'react-hot-toast';



interface SpreadsheetTemplatesProps {
    templates: SpreadsheetTemplate[];
    instructors: Instructor[];
    classes: SchoolClass[];
    onAssign: (templateId: string, instructorId: string, classId: string, academicYear: string, subject?: string) => void;
    schoolId: string;
    adminId: string;
    adminName: string;
    onTemplatesUpdate?: () => void;
    templateSelectionMode?: boolean;
    onTemplateSelected?: (template: { id: string; name: string; elements: any[] }) => void;
    onCancelTemplateSelection?: () => void;
    onEditTemplate?: (template: SpreadsheetTemplate) => void;
    onDeleteTemplate?: (templateId: string, templateName: string) => void;
}

export const SpreadsheetTemplates: React.FC<SpreadsheetTemplatesProps> = ({ 
    templates, 
    instructors, 
    classes, 
    onAssign, 
    schoolId, 
    adminId, 
    adminName, 
    onTemplatesUpdate,
    templateSelectionMode = false,
    onTemplateSelected,
    onCancelTemplateSelection,
    onEditTemplate,
    onDeleteTemplate
}) => {
    const [selectedTemplate, setSelectedTemplate] = useState<SpreadsheetTemplate | null>(null);
    const [isPreviewing, setPreviewing] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [localTemplates, setLocalTemplates] = useState(templates);

    useEffect(() => {
        setLocalTemplates(templates);
    }, [templates]);

    const openAssignModal = (template: SpreadsheetTemplate) => {
        setSelectedTemplate(template);
        setShowAssignModal(true);
    };
    
    const openPreview = (template: SpreadsheetTemplate) => {
        setSelectedTemplate(template);
        setPreviewing(true);
    };
    
    const closeModals = () => {
        setSelectedTemplate(null);
        setPreviewing(false);
        setShowAssignModal(false);
    };

    const handleToggleVisibility = async (templateId: string, currentVisibility: 'visible' | 'blocked' | undefined) => {
        try {
            const newVisibility = currentVisibility === 'visible' ? 'blocked' : 'visible';
            const templateRef = doc(db, 'spreadsheetTemplates', templateId);
            await updateDoc(templateRef, {
                visibility: newVisibility,
                updatedAt: new Date(),
            });

            // Update local state
            setLocalTemplates(localTemplates.map(t => 
                t.id === templateId ? { ...t, visibility: newVisibility } : t
            ));

            toast.success(`Template ${newVisibility === 'visible' ? 'made visible' : 'blocked'} for teachers`);
            onTemplatesUpdate?.();
        } catch (error) {
            console.error('Error toggling visibility:', error);
            toast.error('Failed to update template visibility');
        }
    };

    if (isPreviewing && selectedTemplate) {
        return (
            <div className="fixed inset-0 bg-slate-800 z-40">
                <div className="h-full w-full relative">
                    <button onClick={closeModals} className="absolute top-2 right-2 md:top-4 md:right-4 z-50 bg-white rounded-full p-1.5 md:p-2 text-slate-700 hover:bg-slate-200 shadow-lg">
                        <i data-feather="x" className="w-5 h-5 md:w-6 md:h-6"></i>
                    </button>
                    <div className="bg-slate-100 h-full w-full overflow-auto">
                        <TemplateDesigner key={selectedTemplate.id} initialElements={selectedTemplate.elements} onSave={() => {}} />
                    </div>
                </div>
            </div>
        )
    }

    // Handler for selecting a template in selection mode
    const handleSelectTemplate = (template: SpreadsheetTemplate) => {
        if (templateSelectionMode && onTemplateSelected) {
            onTemplateSelected({
                id: template.id,
                name: template.name,
                elements: template.elements || []
            });
        }
    };

    return (
        <div className="animate-fadeIn">
            {/* Template Selection Mode Banner */}
            {templateSelectionMode && (
                <div className="mb-6 p-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg shadow-lg">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            <div>
                                <h3 className="font-bold text-lg">Select Template for Teacher Assignment</h3>
                                <p className="text-sm text-blue-100">Click "Select" on any template to assign it to the subject</p>
                            </div>
                        </div>
                        <button
                            onClick={onCancelTemplateSelection}
                            className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg font-semibold transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
            {showAssignModal && selectedTemplate && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="max-w-2xl w-full">
                        <EnhancedAssignTemplateForm
                            schoolId={schoolId}
                            adminId={adminId}
                            adminName={adminName}
                            onSuccess={() => {
                                closeModals();
                            }}
                            onCancel={closeModals}
                        />
                    </div>
                </div>
            )}

            {templates.length === 0 ? (
                <div className="text-center py-12 md:py-20 px-4">
                    <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full mb-4 md:mb-6">
                        <i data-feather="inbox" className="w-8 h-8 md:w-10 md:h-10 text-blue-600"></i>
                    </div>
                    <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-2 md:mb-3">No Templates Yet</h3>
                    <p className="text-sm md:text-base text-slate-600 max-w-md mx-auto mb-4 md:mb-6">Create your first spreadsheet template to get started with grade management.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                    {localTemplates.map(template => (
                        <div key={template.id} className="bg-white rounded-xl md:rounded-2xl shadow-lg overflow-hidden group transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 md:hover:-translate-y-2 border border-slate-100">
                            <div className="relative bg-gradient-to-br from-slate-100 to-slate-200 aspect-[1/1.414] flex items-center justify-center overflow-hidden">
                               {template.previewImage ? (
                                 <img src={template.previewImage} alt={template.name} className="object-contain w-full h-full transition-transform duration-300 group-hover:scale-110"/>
                               ) : (
                                 <div className="flex flex-col items-center justify-center text-slate-400">
                                   <i data-feather="file-text" className="w-16 h-16 mb-2"></i>
                                   <span className="text-sm">No Preview</span>
                                 </div>
                               )}
                               <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            </div>
                            <div className="p-3 md:p-5">
                                <h3 className="font-bold text-base md:text-lg text-slate-800 truncate mb-2">{template.name}</h3>
                                <div className="flex items-center justify-between mb-2 flex-wrap gap-1">
                                    <span className="inline-flex items-center px-2 md:px-3 py-0.5 md:py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 capitalize">
                                        <i data-feather="file-text" className="w-3 h-3 mr-1"></i>
                                        {template.type} Sheet
                                    </span>
                                    {template.isDraft ? (
                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                                            📝 Draft
                                        </span>
                                    ) : (
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                            template.visibility === 'visible'
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-red-100 text-red-700'
                                        }`}>
                                            {template.visibility === 'visible' ? '👁️ Visible' : '🚫 Blocked'}
                                        </span>
                                    )}
                                </div>
                            </div>
                             <div className="px-3 pb-3 md:px-5 md:pb-5 pt-2 space-y-2">
                                 {templateSelectionMode ? (
                                     /* Template Selection Mode Buttons */
                                     <div className="flex gap-2">
                                         <button onClick={() => openPreview(template)} className="flex-1 text-xs md:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 md:px-4 py-2 rounded-xl transition-all transform hover:scale-105">
                                             <i data-feather="eye" className="w-3 h-3 md:w-4 md:h-4 inline mr-1"></i>
                                             <span className="hidden sm:inline">Preview</span>
                                             <span className="sm:hidden">View</span>
                                         </button>
                                         <button 
                                             onClick={() => handleSelectTemplate(template)} 
                                             className="flex-1 text-xs md:text-sm font-semibold text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 px-3 md:px-4 py-2 rounded-xl transition-all transform hover:scale-105 shadow-md"
                                         >
                                             <svg className="w-3 h-3 md:w-4 md:h-4 inline mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                 <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                             </svg>
                                             Select
                                         </button>
                                     </div>
                                 ) : (
                                     /* Normal Mode Buttons */
                                     <>
                                         <div className="flex gap-2">
                                             {/* Edit button - Available for ALL templates */}
                                             {onEditTemplate && (
                                                 <button 
                                                     onClick={() => onEditTemplate(template)} 
                                                     className="flex-1 text-xs md:text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 px-3 md:px-4 py-2 rounded-xl transition-all transform hover:scale-105 shadow-md"
                                                     title="Edit template - Changes will update all assignments"
                                                 >
                                                     <i data-feather="edit" className="w-3 h-3 md:w-4 md:h-4 inline mr-1"></i>
                                                     Edit
                                                 </button>
                                             )}
                                             <button onClick={() => openPreview(template)} className="flex-1 text-xs md:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 md:px-4 py-2 rounded-xl transition-all transform hover:scale-105">
                                                 <i data-feather="eye" className="w-3 h-3 md:w-4 md:h-4 inline mr-1"></i>
                                                 <span className="hidden sm:inline">Preview</span>
                                                 <span className="sm:hidden">View</span>
                                             </button>
                                            {!template.isDraft && (
                                                <button onClick={() => openAssignModal(template)} className="flex-1 text-xs md:text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 px-3 md:px-4 py-2 rounded-xl transition-all transform hover:scale-105 shadow-md">
                                                    <i data-feather="link" className="w-3 h-3 md:w-4 md:h-4 inline mr-1"></i>
                                                    Assign
                                                </button>
                                            )}
                                        </div>
                                        <div className="flex gap-2">
                                            {!template.isDraft && (
                                                <button 
                                                    onClick={() => handleToggleVisibility(template.id, template.visibility)}
                                                    className={`flex-1 text-xs md:text-sm font-semibold px-3 md:px-4 py-2 rounded-xl transition-all ${
                                                        template.visibility === 'visible'
                                                            ? 'bg-orange-100 hover:bg-orange-200 text-orange-700'
                                                            : 'bg-green-100 hover:bg-green-200 text-green-700'
                                                    }`}
                                                >
                                                    {template.visibility === 'visible' ? '🚫 Block' : '👁️ Visible'}
                                                </button>
                                            )}
                                            {/* Delete button - Available for ALL templates */}
                                            {onDeleteTemplate && (
                                                <button 
                                                    onClick={() => onDeleteTemplate(template.id, template.name)}
                                                    className="flex-1 text-xs md:text-sm font-semibold text-white bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 px-3 md:px-4 py-2 rounded-xl transition-all transform hover:scale-105 shadow-md"
                                                    title="Delete template permanently"
                                                >
                                                    <i data-feather="trash-2" className="w-3 h-3 md:w-4 md:h-4 inline mr-1"></i>
                                                    Delete
                                                </button>
                                            )}
                                        </div>
                                     </>
                                 )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

