import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSpreadsheetTemplates } from '../../hooks/useSpreadsheetTemplates';
import { TemplateDesigner } from '../../components/dashboard/academics/TemplateDesigner';

/**
 * Admin Template Selection Page
 * 
 * This page is shown when admin selects a subject during teacher assignment.
 * Admin can browse and select templates from the Academics library.
 * After selection, admin is redirected back to the teacher assignment page.
 */

export const AdminTemplateSelection: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const { subjectName, className, returnPath } = location.state || {};
  
  // Fetch templates
  const { templates, loading } = useSpreadsheetTemplates({
    schoolId: user?.schoolId,
    isActive: true,
    realtime: true,
  });

  const [isPreviewing, setIsPreviewing] = React.useState(false);
  const [previewTemplate, setPreviewTemplate] = React.useState<any>(null);

  const handleSelectTemplate = (template: any) => {
    // Navigate back to teacher assignment with selected template
    const returnUrl = returnPath || '/admin/teacher-assignment';
    navigate(`${returnUrl}?templateId=${template.id}&from=template-selection`);
  };

  const handleBack = () => {
    const returnUrl = returnPath || '/admin/teacher-assignment';
    navigate(returnUrl);
  };

  const handlePreview = (template: any) => {
    setPreviewTemplate(template);
    setIsPreviewing(true);
  };

  const closePreview = () => {
    setPreviewTemplate(null);
    setIsPreviewing(false);
  };

  // Show preview full screen
  if (isPreviewing && previewTemplate) {
    return (
      <div className="fixed inset-0 bg-slate-800 z-50">
        <div className="h-full w-full relative">
          <button
            onClick={closePreview}
            className="absolute top-2 right-2 md:top-4 md:right-4 z-50 bg-white rounded-full p-1.5 md:p-2 text-slate-700 hover:bg-slate-200 shadow-lg"
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="bg-slate-100 h-full w-full overflow-auto">
            <TemplateDesigner
              key={previewTemplate.id}
              initialElements={previewTemplate.elements}
              onSave={() => {}}
              readOnly={true}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={handleBack}
            className="flex items-center text-neutral-600 dark:text-neutral-400 hover:text-primary-600 dark:hover:text-primary-400 mb-4"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Teacher Assignment
          </button>
          
          <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-xl p-6 border border-neutral-200 dark:border-neutral-700">
            <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2">
              Select Template from Academics
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400">
              Choose a grading template for <span className="font-semibold text-primary-600">{subjectName}</span> in{' '}
              <span className="font-semibold text-primary-600">{className}</span>
            </p>
          </div>
        </div>

        {/* Info Banner */}
        <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <div className="flex items-start space-x-3">
            <svg
              className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div className="text-sm text-blue-800 dark:text-blue-300">
              <span className="font-semibold">These are your Academics templates.</span> Click "Select"
              on any template to assign it to the teacher for this subject.
            </div>
          </div>
        </div>

        {/* Templates Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center space-y-3">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
              <p className="text-neutral-600 dark:text-neutral-400 text-sm">
                Loading templates from Academics...
              </p>
            </div>
          </div>
        ) : templates.length === 0 ? (
          <div className="text-center py-12 md:py-20 px-4">
            <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full mb-4 md:mb-6">
              <svg className="w-8 h-8 md:w-10 md:h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-2 md:mb-3">
              No Templates Yet
            </h3>
            <p className="text-sm md:text-base text-slate-600 max-w-md mx-auto mb-4 md:mb-6">
              Create your first spreadsheet template in Academics → Templates to get started.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {templates.map((template) => (
              <div
                key={template.id}
                className="bg-white dark:bg-neutral-800 rounded-xl md:rounded-2xl shadow-lg overflow-hidden group transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 md:hover:-translate-y-2 border border-slate-100 dark:border-neutral-700"
              >
                {/* Template Preview */}
                <div className="relative bg-gradient-to-br from-slate-100 to-slate-200 dark:from-neutral-700 dark:to-neutral-800 aspect-[1/1.414] flex items-center justify-center overflow-hidden">
                  {template.previewImage ? (
                    <img
                      src={template.previewImage}
                      alt={template.name}
                      className="object-contain w-full h-full transition-transform duration-300 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-400 dark:text-neutral-500">
                      <svg className="w-16 h-16 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span className="text-sm">No Preview</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>

                {/* Template Info */}
                <div className="p-3 md:p-5">
                  <h3 className="font-bold text-base md:text-lg text-slate-800 dark:text-white truncate mb-2">
                    {template.name}
                  </h3>
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center px-2 md:px-3 py-0.5 md:py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 capitalize">
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      {template.type} Sheet
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="px-3 pb-3 md:px-5 md:pb-5 pt-2 space-y-2">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handlePreview(template)}
                      className="flex-1 text-xs md:text-sm font-semibold text-slate-700 dark:text-neutral-300 bg-slate-100 dark:bg-neutral-700 hover:bg-slate-200 dark:hover:bg-neutral-600 px-3 md:px-4 py-2 rounded-xl transition-all transform hover:scale-105"
                    >
                      <svg className="w-3 h-3 md:w-4 md:h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      <span className="hidden sm:inline">Preview</span>
                      <span className="sm:hidden">View</span>
                    </button>
                    <button
                      onClick={() => handleSelectTemplate(template)}
                      className="flex-1 text-xs md:text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 px-3 md:px-4 py-2 rounded-xl transition-all transform hover:scale-105 shadow-md"
                    >
                      <svg className="w-3 h-3 md:w-4 md:h-4 inline mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Select
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminTemplateSelection;
