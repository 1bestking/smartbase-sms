import React, { useState } from 'react';
import { SavedTemplate } from '../../../types/academics';

interface TemplateStartPageProps {
  templates: SavedTemplate[];
  onCreateNew: () => void;
  onEditTemplate: (template: SavedTemplate) => void;
  onCreateFromTemplate: (template: SavedTemplate) => void;
}

export const TemplateStartPage: React.FC<TemplateStartPageProps> = ({
  templates,
  onCreateNew,
  onEditTemplate,
  onCreateFromTemplate,
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState<SavedTemplate | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Sort templates by updated date (most recent first)
  const recentTemplates = [...templates]
    .sort((a, b) => {
      const dateA = a.updatedAt || a.createdAt;
      const dateB = b.updatedAt || b.createdAt;
      return dateB - dateA;
    })
    .slice(0, 5);

  // Filter templates by search query
  const filteredTemplates = templates.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Grade Sheet Designer</h1>
                <p className="text-sm text-slate-600">Create and manage your grade sheet templates</p>
              </div>
            </div>
            
            {/* Search Bar */}
            <div className="hidden md:flex items-center gap-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search templates..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64 pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <svg className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Actions */}
        <section className="mb-12">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Start New</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Blank Template Card */}
            <button
              onClick={onCreateNew}
              className="group relative overflow-hidden bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 p-6 border-2 border-dashed border-slate-300 hover:border-blue-500"
            >
              <div className="flex flex-col items-center justify-center text-center h-48">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Blank Template</h3>
                <p className="text-sm text-slate-600">Start from scratch with a blank canvas</p>
              </div>
            </button>

            {/* Student Grade Sheet Starter */}
            <button
              onClick={onCreateNew}
              className="group relative overflow-hidden bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 p-6 border border-green-200"
            >
              <div className="flex flex-col items-center justify-center text-center h-48">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Student Grade Sheet</h3>
                <p className="text-sm text-slate-600">Individual student report template</p>
              </div>
            </button>

            {/* Master Grade Sheet Starter */}
            <button
              onClick={onCreateNew}
              className="group relative overflow-hidden bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 p-6 border border-purple-200"
            >
              <div className="flex flex-col items-center justify-center text-center h-48">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Master Grade Sheet</h3>
                <p className="text-sm text-slate-600">Class-wide grade tracking template</p>
              </div>
            </button>
          </div>
        </section>

        {/* Recent Templates */}
        {recentTemplates.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Recent Templates</h2>
              <span className="text-sm text-slate-600">{recentTemplates.length} templates</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {recentTemplates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onEdit={() => onEditTemplate(template)}
                  onPreview={() => setSelectedTemplate(template)}
                />
              ))}
            </div>
          </section>
        )}

        {/* All Templates */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
              {searchQuery ? 'Search Results' : 'All Templates'}
            </h2>
            <span className="text-sm text-slate-600">{filteredTemplates.length} templates</span>
          </div>
          
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                {searchQuery ? 'No templates found' : 'No templates yet'}
              </h3>
              <p className="text-slate-600 mb-6">
                {searchQuery 
                  ? 'Try adjusting your search terms' 
                  : 'Create your first template to get started'}
              </p>
              <button
                onClick={onCreateNew}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg"
              >
                Create New Template
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredTemplates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onEdit={() => onEditTemplate(template)}
                  onPreview={() => setSelectedTemplate(template)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Template Preview Modal */}
      {selectedTemplate && (
        <TemplatePreviewModal
          template={selectedTemplate}
          onClose={() => setSelectedTemplate(null)}
          onEdit={() => {
            setSelectedTemplate(null);
            onEditTemplate(selectedTemplate);
          }}
          onUseTemplate={() => {
            setSelectedTemplate(null);
            onCreateFromTemplate(selectedTemplate);
          }}
        />
      )}
    </div>
  );
};

// Template Card Component
interface TemplateCardProps {
  template: SavedTemplate;
  onEdit: () => void;
  onPreview: () => void;
}

const TemplateCard: React.FC<TemplateCardProps> = ({ template, onEdit, onPreview }) => {
  const getTypeColor = (type: string) => {
    return type === 'master' ? 'from-purple-500 to-indigo-600' : 'from-green-500 to-emerald-600';
  };

  const getTypeIcon = (type: string) => {
    return type === 'master' ? (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    );
  };

  return (
    <div className="group relative bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden border border-slate-200">
      {/* Preview Image */}
      <div className="relative h-48 bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
        {template.previewImage ? (
          <img 
            src={template.previewImage} 
            alt={template.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className={`w-16 h-16 bg-gradient-to-br ${getTypeColor(template.type)} rounded-xl flex items-center justify-center`}>
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {getTypeIcon(template.type)}
              </svg>
            </div>
          </div>
        )}
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button
            onClick={onPreview}
            className="px-4 py-2 bg-white text-slate-900 rounded-lg hover:bg-slate-100 transition-colors font-medium"
          >
            Preview
          </button>
          <button
            onClick={onEdit}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Edit
          </button>
        </div>
      </div>

      {/* Template Info */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-sm font-semibold text-slate-900 line-clamp-2 flex-1">{template.name}</h3>
          <span className={`px-2 py-1 text-xs font-medium rounded-full bg-gradient-to-r ${getTypeColor(template.type)} text-white ml-2`}>
            {template.type === 'master' ? 'Master' : 'Student'}
          </span>
        </div>
        
        <div className="flex items-center text-xs text-slate-600 gap-2">
          <span>{template.createdByName || 'Unknown'}</span>
          <span>•</span>
          <span>{new Date(template.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};

// Template Preview Modal Component
interface TemplatePreviewModalProps {
  template: SavedTemplate;
  onClose: () => void;
  onEdit: () => void;
  onUseTemplate: () => void;
}

const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  template,
  onClose,
  onEdit,
  onUseTemplate,
}) => {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{template.name}</h2>
            <p className="text-sm text-slate-600 mt-1">
              {template.type === 'master' ? 'Master Grade Sheet' : 'Student Grade Sheet'} Template
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-slate-100 transition-colors flex items-center justify-center"
          >
            <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Preview Content */}
        <div className="flex-1 overflow-auto p-6 bg-slate-50">
          <div className="bg-white rounded-xl shadow-lg p-8 mx-auto" style={{ maxWidth: '8.5in' }}>
            {template.previewImage ? (
              <img 
                src={template.previewImage} 
                alt={template.name}
                className="w-full rounded-lg"
              />
            ) : (
              <div className="text-center py-16">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="text-slate-600">Preview not available</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between p-6 border-t border-slate-200 bg-slate-50">
          <div className="text-sm text-slate-600">
            <p>Created by <span className="font-medium">{template.createdByName}</span></p>
            <p className="text-xs">{new Date(template.createdAt).toLocaleDateString()}</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 transition-colors font-medium"
            >
              Close
            </button>
            <button
              onClick={onUseTemplate}
              className="px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              Use Template
            </button>
            <button
              onClick={onEdit}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all font-medium shadow-lg"
            >
              Edit Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
