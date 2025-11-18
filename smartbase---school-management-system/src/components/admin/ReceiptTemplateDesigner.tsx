import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ReceiptTemplate } from '../../types/receiptTemplate';
import {
  createReceiptTemplate,
  getSchoolReceiptTemplates,
  updateReceiptTemplate,
  setDefaultTemplate,
  archiveReceiptTemplate,
} from '../../services/receiptTemplateService';

type ViewMode = 'list' | 'create' | 'edit';

const ReceiptTemplateDesigner: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [templates, setTemplates] = useState<ReceiptTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<ReceiptTemplate | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    templateName: '',
    description: '',
    category: 'all' as 'tuition' | 'exam' | 'uniform' | 'transport' | 'library' | 'sports' | 'other' | 'all',
    pageSize: 'A4' as 'A4' | 'A5' | 'Letter' | 'Custom',
    orientation: 'portrait' as 'portrait' | 'landscape',
    marginTop: 20,
    marginBottom: 20,
    marginLeft: 20,
    marginRight: 20,
    primaryColor: '#1e40af',
    fontFamily: 'Arial',
    numberingPrefix: 'REC-',
    startingNumber: 1,
    includeQRCode: true,
    includeLogo: true,
    includeDigitalSignature: true,
  });

  useEffect(() => {
    if (user?.schoolId) {
      loadTemplates();
    }
  }, [user?.schoolId]);

  const loadTemplates = async () => {
    if (!user?.schoolId) return;

    try {
      setLoading(true);
      const result = await getSchoolReceiptTemplates(user.schoolId, false);
      setTemplates(result);
    } catch (error) {
      console.error('Error loading templates:', error);
      alert('Failed to load templates');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTemplate = async () => {
    if (!user?.schoolId || !user?.uid) return;

    if (!formData.templateName.trim()) {
      alert('Please enter a template name');
      return;
    }

    try {
      setLoading(true);
      
      const newTemplate: Omit<ReceiptTemplate, 'id' | 'createdAt' | 'updatedAt' | 'usageCount' | 'version'> = {
        schoolId: user.schoolId,
        templateName: formData.templateName,
        description: formData.description,
        isDefault: templates.length === 0, // Set as default if it's the first template
        isActive: true,
        category: formData.category,
        pageSize: formData.pageSize,
        orientation: formData.orientation,
        marginTop: formData.marginTop,
        marginBottom: formData.marginBottom,
        marginLeft: formData.marginLeft,
        marginRight: formData.marginRight,
        headerElements: [],
        showHeader: true,
        headerHeight: 100,
        bodyElements: [],
        footerElements: [],
        showFooter: true,
        footerHeight: 80,
        primaryColor: formData.primaryColor,
        fontFamily: formData.fontFamily,
        includeQRCode: formData.includeQRCode,
        includeBarcode: false,
        includeDigitalSignature: formData.includeDigitalSignature,
        includeLogo: formData.includeLogo,
        includeOfficialStamp: false,
        numberingPrefix: formData.numberingPrefix,
        startingNumber: formData.startingNumber,
        currentNumber: formData.startingNumber,
        createdBy: user.uid,
        createdByName: user.displayName || user.email || 'Unknown',
        isArchived: false,
      };

      await createReceiptTemplate(newTemplate);
      alert('Template created successfully!');
      resetForm();
      setViewMode('list');
      loadTemplates();
    } catch (error) {
      console.error('Error creating template:', error);
      alert('Failed to create template');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTemplate = async () => {
    if (!selectedTemplate?.id) return;

    try {
      setLoading(true);
      await updateReceiptTemplate(selectedTemplate.id, {
        templateName: formData.templateName,
        description: formData.description,
        category: formData.category,
        pageSize: formData.pageSize,
        orientation: formData.orientation,
        marginTop: formData.marginTop,
        marginBottom: formData.marginBottom,
        marginLeft: formData.marginLeft,
        marginRight: formData.marginRight,
        primaryColor: formData.primaryColor,
        fontFamily: formData.fontFamily,
        includeQRCode: formData.includeQRCode,
        includeDigitalSignature: formData.includeDigitalSignature,
        includeLogo: formData.includeLogo,
        numberingPrefix: formData.numberingPrefix,
      });

      alert('Template updated successfully!');
      resetForm();
      setViewMode('list');
      loadTemplates();
    } catch (error) {
      console.error('Error updating template:', error);
      alert('Failed to update template');
    } finally {
      setLoading(false);
    }
  };

  const handleSetDefault = async (templateId: string, category?: string) => {
    if (!user?.schoolId) return;

    try {
      await setDefaultTemplate(templateId, user.schoolId, category);
      alert('Template set as default successfully!');
      loadTemplates();
    } catch (error) {
      console.error('Error setting default template:', error);
      alert('Failed to set default template');
    }
  };

  const handleArchive = async (templateId: string) => {
    if (!confirm('Are you sure you want to archive this template?')) return;

    try {
      await archiveReceiptTemplate(templateId);
      alert('Template archived successfully!');
      loadTemplates();
    } catch (error) {
      console.error('Error archiving template:', error);
      alert('Failed to archive template');
    }
  };

  const handleEdit = (template: ReceiptTemplate) => {
    setSelectedTemplate(template);
    setFormData({
      templateName: template.templateName,
      description: template.description || '',
      category: template.category || 'all',
      pageSize: template.pageSize,
      orientation: template.orientation,
      marginTop: template.marginTop,
      marginBottom: template.marginBottom,
      marginLeft: template.marginLeft,
      marginRight: template.marginRight,
      primaryColor: template.primaryColor || '#1e40af',
      fontFamily: template.fontFamily || 'Arial',
      numberingPrefix: template.numberingPrefix,
      startingNumber: template.startingNumber,
      includeQRCode: template.includeQRCode,
      includeLogo: template.includeLogo,
      includeDigitalSignature: template.includeDigitalSignature,
    });
    setViewMode('edit');
  };

  const resetForm = () => {
    setFormData({
      templateName: '',
      description: '',
      category: 'all',
      pageSize: 'A4',
      orientation: 'portrait',
      marginTop: 20,
      marginBottom: 20,
      marginLeft: 20,
      marginRight: 20,
      primaryColor: '#1e40af',
      fontFamily: 'Arial',
      numberingPrefix: 'REC-',
      startingNumber: 1,
      includeQRCode: true,
      includeLogo: true,
      includeDigitalSignature: true,
    });
    setSelectedTemplate(null);
  };

  const handleCancel = () => {
    resetForm();
    setViewMode('list');
  };

  // Render List View
  if (viewMode === 'list') {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Receipt Templates</h2>
            <p className="text-sm text-gray-600 mt-1">
              Create and manage receipt templates for different fee categories
            </p>
          </div>
          <button
            onClick={() => setViewMode('create')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Template
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading templates...</p>
          </div>
        ) : templates.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="mt-4 text-gray-600">No templates found</p>
            <p className="text-sm text-gray-500 mt-2">Create your first receipt template to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <div key={template.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">{template.templateName}</h3>
                      {template.description && (
                        <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                      )}
                    </div>
                    {template.isDefault && (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">
                        DEFAULT
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Category:</span>
                      <span className="px-2 py-1 bg-gray-100 rounded">{template.category}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Size:</span>
                      <span>{template.pageSize} ({template.orientation})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Used:</span>
                      <span>{template.usageCount || 0} times</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Status:</span>
                      <span className={`px-2 py-1 rounded text-xs ${template.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                        {template.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex gap-2">
                    <button
                      onClick={() => handleEdit(template)}
                      className="flex-1 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 text-sm font-medium"
                    >
                      Edit
                    </button>
                    {!template.isDefault && (
                      <button
                        onClick={() => handleSetDefault(template.id!, template.category)}
                        className="flex-1 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 text-sm font-medium"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      onClick={() => handleArchive(template.id!)}
                      className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                      title="Archive"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Render Create/Edit Form
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={handleCancel}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {viewMode === 'create' ? 'Create Receipt Template' : 'Edit Receipt Template'}
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Configure the receipt template settings and layout
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <form className="space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Template Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.templateName}
                  onChange={(e) => setFormData({ ...formData, templateName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Tuition Receipt Template"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Categories</option>
                  <option value="tuition">Tuition</option>
                  <option value="exam">Exam Fees</option>
                  <option value="uniform">Uniform</option>
                  <option value="transport">Transport</option>
                  <option value="library">Library</option>
                  <option value="sports">Sports</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={2}
                  placeholder="Optional description..."
                />
              </div>
            </div>
          </div>

          {/* Page Settings */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Page Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Page Size</label>
                <select
                  value={formData.pageSize}
                  onChange={(e) => setFormData({ ...formData, pageSize: e.target.value as any })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="A4">A4</option>
                  <option value="A5">A5</option>
                  <option value="Letter">Letter</option>
                  <option value="Custom">Custom</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Orientation</label>
                <select
                  value={formData.orientation}
                  onChange={(e) => setFormData({ ...formData, orientation: e.target.value as any })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Font Family</label>
                <select
                  value={formData.fontFamily}
                  onChange={(e) => setFormData({ ...formData, fontFamily: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Arial">Arial</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Helvetica">Helvetica</option>
                  <option value="Courier New">Courier New</option>
                </select>
              </div>
            </div>
          </div>

          {/* Margins */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Margins (mm)</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Top</label>
                <input
                  type="number"
                  value={formData.marginTop}
                  onChange={(e) => setFormData({ ...formData, marginTop: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bottom</label>
                <input
                  type="number"
                  value={formData.marginBottom}
                  onChange={(e) => setFormData({ ...formData, marginBottom: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Left</label>
                <input
                  type="number"
                  value={formData.marginLeft}
                  onChange={(e) => setFormData({ ...formData, marginLeft: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Right</label>
                <input
                  type="number"
                  value={formData.marginRight}
                  onChange={(e) => setFormData({ ...formData, marginRight: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Branding */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Branding</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Primary Color</label>
                <input
                  type="color"
                  value={formData.primaryColor}
                  onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                  className="w-full h-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Receipt Number Prefix</label>
                <input
                  type="text"
                  value={formData.numberingPrefix}
                  onChange={(e) => setFormData({ ...formData, numberingPrefix: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., REC-"
                />
              </div>
            </div>
          </div>

          {/* Features */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Features</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.includeLogo}
                  onChange={(e) => setFormData({ ...formData, includeLogo: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Include School Logo</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.includeQRCode}
                  onChange={(e) => setFormData({ ...formData, includeQRCode: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Include QR Code for Verification</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.includeDigitalSignature}
                  onChange={(e) => setFormData({ ...formData, includeDigitalSignature: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Include Digital Signature</span>
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-2 border rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={viewMode === 'create' ? handleCreateTemplate : handleUpdateTemplate}
              disabled={loading || !formData.templateName.trim()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Saving...' : viewMode === 'create' ? 'Create Template' : 'Update Template'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReceiptTemplateDesigner;
