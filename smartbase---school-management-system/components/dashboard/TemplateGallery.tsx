import React, { useState } from 'react';
import { GradeSheetCanvasTemplate } from '../../types/gradeSheetCanvasTypes';
import { allGradeSheetTemplates } from '../../data/gradeSheetTemplates';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';

interface TemplateGalleryProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: GradeSheetCanvasTemplate) => void;
}

const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [previewTemplate, setPreviewTemplate] = useState<GradeSheetCanvasTemplate | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'all', label: 'All Templates', icon: '🎨' },
    { id: 'modern', label: 'Modern', icon: '✨' },
    { id: 'classic', label: 'Classic', icon: '🏛️' },
    { id: 'formal', label: 'Formal', icon: '🎓' },
    { id: 'creative', label: 'Creative', icon: '🌈' },
    { id: 'minimal', label: 'Minimal', icon: '⚪' },
  ];

  const filteredTemplates = allGradeSheetTemplates.filter(template => {
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleSelectTemplate = (template: GradeSheetCanvasTemplate) => {
    onSelectTemplate(template);
    onClose();
  };

  const handlePreview = (template: GradeSheetCanvasTemplate) => {
    setPreviewTemplate(template);
  };

  const closePreview = () => {
    setPreviewTemplate(null);
  };

  if (!isOpen) return null;

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} size="full">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="border-b border-neutral-200 dark:border-neutral-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-3xl font-bold text-neutral-900 dark:text-neutral-100">
                  📚 Grade Sheet Template Gallery
                </h2>
                <p className="text-neutral-600 dark:text-neutral-400 mt-1">
                  Choose a professional template to start your design
                </p>
              </div>
              <Button onClick={onClose} variant="secondary">
                Close
              </Button>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 pl-12 border border-neutral-300 dark:border-neutral-600 rounded-lg 
                         focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-neutral-800 dark:text-white"
              />
              <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-xl">🔍</span>
            </div>
          </div>

          {/* Category Filter */}
          <div className="border-b border-neutral-200 dark:border-neutral-700 px-6 py-4">
            <div className="flex gap-2 overflow-x-auto">
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                    selectedCategory === category.id
                      ? 'bg-primary-500 text-white shadow-lg'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                  }`}
                >
                  <span className="mr-2">{category.icon}</span>
                  {category.label}
                </button>
              ))}
            </div>
          </div>

          {/* Templates Grid */}
          <div className="flex-1 overflow-y-auto p-6">
            {filteredTemplates.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <span className="text-6xl mb-4">🔍</span>
                <h3 className="text-xl font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
                  No templates found
                </h3>
                <p className="text-neutral-500 dark:text-neutral-400">
                  Try adjusting your search or category filter
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredTemplates.map(template => (
                  <Card
                    key={template.id}
                    className="group cursor-pointer transition-all hover:shadow-2xl hover:-translate-y-1"
                  >
                    {/* Template Preview */}
                    <div 
                      className="relative aspect-[1/1.4] bg-neutral-100 dark:bg-neutral-800 rounded-t-lg overflow-hidden"
                      style={{ backgroundColor: template.backgroundColor }}
                    >
                      {/* Miniature Canvas Preview */}
                      <div className="relative w-full h-full p-4 transform scale-75 origin-top-left">
                        <div 
                          className="relative w-full h-full"
                          style={{ 
                            width: `${template.canvasSettings.width}px`,
                            height: `${template.canvasSettings.height}px`,
                            transform: 'scale(0.2)'
                          }}
                        >
                          {template.elements.map(element => {
                            if (element.type === 'box') {
                              return (
                                <div
                                  key={element.id}
                                  style={{
                                    position: 'absolute',
                                    left: element.position.x,
                                    top: element.position.y,
                                    width: element.size.width,
                                    height: element.size.height,
                                    backgroundColor: element.backgroundColor,
                                    borderColor: element.borderColor,
                                    borderWidth: element.borderWidth,
                                    borderStyle: element.borderStyle,
                                    borderRadius: element.borderRadius,
                                    opacity: element.opacity,
                                  }}
                                />
                              );
                            }
                            if (element.type === 'text') {
                              return (
                                <div
                                  key={element.id}
                                  style={{
                                    position: 'absolute',
                                    left: element.position.x,
                                    top: element.position.y,
                                    width: element.size.width,
                                    height: element.size.height,
                                    fontSize: element.fontSize,
                                    fontFamily: element.fontFamily,
                                    fontWeight: element.fontWeight,
                                    fontStyle: element.fontStyle,
                                    color: element.color,
                                    textAlign: element.textAlign,
                                  }}
                                >
                                  {element.content}
                                </div>
                              );
                            }
                            if (element.type === 'line') {
                              return (
                                <div
                                  key={element.id}
                                  style={{
                                    position: 'absolute',
                                    left: element.startPoint.x,
                                    top: element.startPoint.y,
                                    width: element.endPoint.x - element.startPoint.x,
                                    height: element.width,
                                    backgroundColor: element.color,
                                  }}
                                />
                              );
                            }
                            if (element.type === 'table') {
                              return (
                                <div
                                  key={element.id}
                                  style={{
                                    position: 'absolute',
                                    left: element.position.x,
                                    top: element.position.y,
                                    width: element.size.width,
                                    height: element.size.height,
                                  }}
                                >
                                  <table style={{ width: '100%', height: '100%', borderCollapse: 'collapse', fontSize: '5px' }}>
                                    <thead>
                                      <tr>
                                        {element.headerLabels?.slice(0, 4).map((label, idx) => (
                                          <th key={idx} style={{ backgroundColor: element.headerBgColor, color: element.headerTextColor, border: '0.5px solid #000', padding: '1px', fontSize: '4px' }}>{label.split('\n')[0]}</th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      <tr><td colSpan={4} style={{ border: '0.5px solid #000', padding: '1px', textAlign: 'center', fontSize: '4px' }}>...</td></tr>
                                    </tbody>
                                  </table>
                                </div>
                              );
                            }
                            return null;
                          })}
                        </div>
                      </div>

                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 
                                    transition-all flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100">
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePreview(template);
                          }}
                          size="sm"
                          variant="secondary"
                        >
                          👁️ Preview
                        </Button>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectTemplate(template);
                          }}
                          size="sm"
                        >
                          ✓ Use This
                        </Button>
                      </div>
                    </div>

                    {/* Template Info */}
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-lg text-neutral-900 dark:text-neutral-100">
                          {template.name}
                        </h3>
                        <span className="px-2 py-1 text-xs rounded-full bg-primary-100 dark:bg-primary-900 
                                       text-primary-700 dark:text-primary-300 capitalize">
                          {template.category}
                        </span>
                      </div>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-3 line-clamp-2">
                        {template.description}
                      </p>
                      
                      {/* Tags */}
                      <div className="flex flex-wrap gap-1">
                        {template.tags.slice(0, 3).map(tag => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 text-xs rounded bg-neutral-200 dark:bg-neutral-700 
                                     text-neutral-600 dark:text-neutral-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Quick Info Footer */}
                    <div className="px-4 py-3 border-t border-neutral-200 dark:border-neutral-700 
                                  flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                      <span>📄 {template.pageSize}</span>
                      <span>📐 {template.orientation}</span>
                      <span>🧩 {template.elements.length} elements</span>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-neutral-200 dark:border-neutral-700 p-4 bg-neutral-50 dark:bg-neutral-900">
            <div className="flex items-center justify-between">
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Showing {filteredTemplates.length} of {allGradeSheetTemplates.length} templates
              </p>
              <Button onClick={onClose} variant="secondary">
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Preview Modal */}
      {previewTemplate && (
        <Modal isOpen={!!previewTemplate} onClose={closePreview} size="large">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                  {previewTemplate.name}
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400 mt-1">
                  {previewTemplate.description}
                </p>
              </div>
              <div className="flex gap-2">
                <Button onClick={closePreview} variant="secondary">
                  Close
                </Button>
                <Button onClick={() => handleSelectTemplate(previewTemplate)}>
                  Use This Template
                </Button>
              </div>
            </div>

            {/* Full Preview */}
            <div className="bg-neutral-100 dark:bg-neutral-800 rounded-lg p-8 overflow-auto max-h-[70vh]">
              <div
                className="mx-auto shadow-2xl"
                style={{
                  width: `${previewTemplate.canvasSettings.width}px`,
                  height: `${previewTemplate.canvasSettings.height}px`,
                  backgroundColor: previewTemplate.backgroundColor,
                  position: 'relative',
                }}
              >
                {/* Render all elements */}
                {previewTemplate.elements.map(element => {
                  if (element.type === 'box') {
                    return (
                      <div
                        key={element.id}
                        style={{
                          position: 'absolute',
                          left: element.position.x,
                          top: element.position.y,
                          width: element.size.width,
                          height: element.size.height,
                          backgroundColor: element.backgroundColor,
                          borderColor: element.borderColor,
                          borderWidth: element.borderWidth,
                          borderStyle: element.borderStyle,
                          borderRadius: element.borderRadius,
                          opacity: element.opacity,
                          zIndex: element.zIndex,
                        }}
                      />
                    );
                  }
                  if (element.type === 'text') {
                    return (
                      <div
                        key={element.id}
                        style={{
                          position: 'absolute',
                          left: element.position.x,
                          top: element.position.y,
                          width: element.size.width,
                          height: element.size.height,
                          fontSize: element.fontSize,
                          fontFamily: element.fontFamily,
                          fontWeight: element.fontWeight,
                          fontStyle: element.fontStyle,
                          color: element.color,
                          textAlign: element.textAlign,
                          backgroundColor: element.backgroundColor,
                          zIndex: element.zIndex,
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        {element.content}
                      </div>
                    );
                  }
                  if (element.type === 'line') {
                    return (
                      <div
                        key={element.id}
                        style={{
                          position: 'absolute',
                          left: element.startPoint.x,
                          top: element.startPoint.y,
                          width: element.endPoint.x - element.startPoint.x,
                          height: element.width,
                          backgroundColor: element.color,
                          zIndex: element.zIndex,
                        }}
                      />
                    );
                  }
                  if (element.type === 'logo') {
                    return (
                      <div
                        key={element.id}
                        style={{
                          position: 'absolute',
                          left: element.position.x,
                          top: element.position.y,
                          width: element.size.width,
                          height: element.size.height,
                          backgroundColor: '#E5E7EB',
                          borderRadius: element.borderRadius,
                          opacity: element.opacity,
                          zIndex: element.zIndex,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '12px',
                          color: '#6B7280',
                        }}
                      >
                        Logo
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            </div>

            {/* Template Details */}
            <div className="mt-6 grid grid-cols-3 gap-4">
              <Card className="p-4">
                <div className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">Page Size</div>
                <div className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                  {previewTemplate.pageSize}
                </div>
              </Card>
              <Card className="p-4">
                <div className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">Orientation</div>
                <div className="text-lg font-bold text-neutral-900 dark:text-neutral-100 capitalize">
                  {previewTemplate.orientation}
                </div>
              </Card>
              <Card className="p-4">
                <div className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">Elements</div>
                <div className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                  {previewTemplate.elements.length}
                </div>
              </Card>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};

export default TemplateGallery;
