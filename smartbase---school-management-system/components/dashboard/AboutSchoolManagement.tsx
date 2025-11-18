import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Spinner from '../ui/Spinner';
import { AboutSchoolSection, AboutSchoolFile, User } from '../../types';
import { useAboutSchool } from '../../hooks/useAboutSchool';
import { PlusIcon } from '../icons/PlusIcon';
import { TrashIcon } from '../icons/TrashIcon';
import { PencilIcon } from '../icons/PencilIcon';
import { EyeIcon } from '../icons/EyeIcon';
import { EyeSlashIcon } from '../icons/EyeSlashIcon';
import { ArrowUpIcon } from '../icons/ArrowUpIcon';
import { ArrowDownIcon } from '../icons/ArrowDownIcon';
import { DocumentArrowUpIcon } from '../icons/DocumentArrowUpIcon';

interface AboutSchoolManagementProps {
  currentUser: User;
}

const AboutSchoolManagement: React.FC<AboutSchoolManagementProps> = ({ currentUser }) => {
  // Firebase real-time data
  const { 
    sections, 
    loading, 
    error, 
    updateSection, 
    createSection, 
    deleteSection,
    addFile,
    removeFile,
    toggleFileDownload
  } = useAboutSchool({ schoolId: currentUser.schoolId });

  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [editingSection, setEditingSection] = useState<AboutSchoolSection | null>(null);
  const [isCreatingSection, setIsCreatingSection] = useState(false);
  const [editingSchoolProfile, setEditingSchoolProfile] = useState(false);
  const [tempSchoolProfile, setTempSchoolProfile] = useState<AboutSchoolSection | null>(null);

  // Set active section to first section when sections load
  React.useEffect(() => {
    if (sections.length > 0 && !activeSection) {
      setActiveSection(sections[0].id);
    }
  }, [sections, activeSection]);

  const currentSection = sections.find(s => s.id === activeSection);

  // Section Management
  const handleCreateSection = async (name: string) => {
    try {
      await createSection({
        name,
        order: sections.length,
        isVisible: true,
        content: '',
        files: [],
        createdBy: currentUser.id,
        lastEditedBy: currentUser.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      setIsCreatingSection(false);
    } catch (err) {
      alert('Error creating section');
    }
  };

  const handleDeleteSection = async (sectionId: string) => {
    const section = sections.find(s => s.id === sectionId);
    if (section?.isSchoolProfile) {
      alert('School Profile cannot be deleted. You can hide it instead.');
      return;
    }
    if (window.confirm('Delete this section? This cannot be undone.')) {
      try {
        await deleteSection(sectionId);
        if (activeSection === sectionId && sections.length > 0) {
          setActiveSection(sections[0].id);
        }
      } catch (err) {
        alert('Error deleting section');
      }
    }
  };

  const handleToggleVisibility = async (sectionId: string) => {
    const section = sections.find(s => s.id === sectionId);
    if (!section) return;
    try {
      await updateSection(sectionId, { 
        isVisible: !section.isVisible,
        lastEditedBy: currentUser.id,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      alert('Error updating visibility');
    }
  };

  const handleMoveSection = async (sectionId: string, direction: 'up' | 'down') => {
    const index = sections.findIndex(s => s.id === sectionId);
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === sections.length - 1)) {
      return;
    }
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    const section1 = sections[index];
    const section2 = sections[swapIndex];
    
    try {
      await Promise.all([
        updateSection(section1.id, { order: section2.order, updatedAt: new Date().toISOString() }),
        updateSection(section2.id, { order: section1.order, updatedAt: new Date().toISOString() })
      ]);
    } catch (err) {
      alert('Error reordering sections');
    }
  };

  const handleSaveSection = async () => {
    if (!editingSection) return;
    try {
      await updateSection(editingSection.id, {
        name: editingSection.name,
        content: editingSection.content,
        lastEditedBy: currentUser.id,
        updatedAt: new Date().toISOString()
      });
      setEditingSection(null);
    } catch (err) {
      alert('Error saving section');
    }
  };

  // File Management
  const handleAddFile = async (file: File) => {
    if (!currentSection) return;
    
    const fileExtension = file.name.split('.').pop()?.toLowerCase() || 'other';
    const fileType = ['pdf', 'csv', 'doc', 'docx', 'xls', 'xlsx'].includes(fileExtension) 
      ? fileExtension as AboutSchoolFile['type']
      : 'other';

    const newFile: AboutSchoolFile = {
      id: Date.now().toString(),
      name: file.name,
      url: `https://storage.example.com/${file.name}`, // Mock - use Firebase Storage in production
      type: fileType,
      size: file.size,
      allowDownload: true,
      uploadedAt: new Date().toISOString(),
      uploadedBy: currentUser.id
    };

    try {
      await addFile(currentSection.id, newFile);
    } catch (err) {
      alert('Error uploading file');
    }
  };

  const handleToggleDownload = async (fileId: string) => {
    if (!currentSection) return;
    try {
      await toggleFileDownload(currentSection.id, fileId);
    } catch (err) {
      alert('Error toggling file download permission');
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!currentSection || !window.confirm('Delete this file?')) return;
    try {
      await removeFile(currentSection.id, fileId);
    } catch (err) {
      alert('Error deleting file');
    }
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf': return '📄';
      case 'csv': return '📊';
      case 'doc':
      case 'docx': return '📝';
      case 'xls':
      case 'xlsx': return '📈';
      default: return '📎';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-6">
        <div className="text-center text-red-600 dark:text-red-400">
          <p className="font-semibold mb-2">Error loading About School data</p>
          <p className="text-sm">{error.message}</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">
              About School
            </h2>
            <p className="text-neutral-500 dark:text-neutral-400 mt-1">
              Create and manage school information sections
            </p>
          </div>
          <Button onClick={() => setIsCreatingSection(true)} size="sm">
            <PlusIcon className="w-4 h-4 mr-2" />
            New Section
          </Button>
        </div>

        {/* Section List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {sections.map((section, index) => (
            <Card
              key={section.id}
              className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                activeSection === section.id
                  ? 'ring-2 ring-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : ''
              }`}
              onClick={() => setActiveSection(section.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-neutral-800 dark:text-neutral-100">
                    {section.name}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    {section.files.length} file(s)
                  </p>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleMoveSection(section.id, 'up'); }}
                    disabled={index === 0}
                    className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded disabled:opacity-30"
                  >
                    <ArrowUpIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleMoveSection(section.id, 'down'); }}
                    disabled={index === sections.length - 1}
                    className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded disabled:opacity-30"
                  >
                    <ArrowDownIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleToggleVisibility(section.id); }}
                    className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded"
                  >
                    {section.isVisible ? (
                      <EyeIcon className="w-4 h-4 text-green-500" />
                    ) : (
                      <EyeSlashIcon className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteSection(section.id); }}
                    className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
                  >
                    <TrashIcon className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Create Section Form */}
        {isCreatingSection && (
          <Card className="p-4 bg-primary-50 dark:bg-primary-900/20 mb-6">
            <h3 className="font-semibold mb-3">Create New Section</h3>
            <div className="flex gap-2">
              <Input
                id="new-section-input"
                placeholder="Section name (e.g., Fees, Sports, Academics)..."
                className="flex-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const value = (e.target as HTMLInputElement).value.trim();
                    if (value) {
                      handleCreateSection(value);
                      (e.target as HTMLInputElement).value = '';
                    }
                  }
                }}
              />
              <Button
                onClick={() => {
                  const input = document.getElementById('new-section-input') as HTMLInputElement;
                  if (input && input.value.trim()) {
                    handleCreateSection(input.value.trim());
                    input.value = '';
                  }
                }}
              >
                Create
              </Button>
              <Button variant="secondary" onClick={() => setIsCreatingSection(false)}>
                Cancel
              </Button>
            </div>
          </Card>
        )}

        {/* Section Content Editor */}
        {currentSection && (
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-neutral-800 dark:text-neutral-100">
                {currentSection.name}
              </h3>
              {currentSection.isSchoolProfile ? (
                <Button onClick={() => {
                  setEditingSchoolProfile(true);
                  setTempSchoolProfile({ ...currentSection });
                }} size="sm">
                  <PencilIcon className="w-4 h-4 mr-2" />
                  Edit School Profile
                </Button>
              ) : (
                <Button onClick={() => setEditingSection({ ...currentSection })} size="sm">
                  <PencilIcon className="w-4 h-4 mr-2" />
                  Edit Content
                </Button>
              )}
            </div>

            {/* Content Preview */}
            <div className="mb-6">
              <h4 className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Content:
              </h4>
              <div className="p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg">
                <p className="text-neutral-600 dark:text-neutral-300 whitespace-pre-wrap">
                  {currentSection.content || '(No content added yet)'}
                </p>
              </div>
            </div>

            {/* File Upload */}
            <div className="mb-6">
              <h4 className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Files:
              </h4>
              <input
                type="file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleAddFile(file);
                    e.target.value = '';
                  }
                }}
                className="block w-full text-sm text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-primary-900/30 dark:file:text-primary-300"
              />
            </div>

            {/* File List */}
            {currentSection.files.length > 0 && (
              <div className="space-y-2">
                {currentSection.files.map(file => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <span className="text-2xl">{getFileIcon(file.type)}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-neutral-800 dark:text-neutral-100 truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          {file.type.toUpperCase()} • {(file.size || 0 / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleDownload(file.id)}
                        className={`px-3 py-1 text-xs rounded-full font-medium ${
                          file.allowDownload
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                            : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}
                      >
                        {file.allowDownload ? 'Downloadable' : 'View Only'}
                      </button>
                      <button
                        onClick={() => handleDeleteFile(file.id)}
                        className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
                      >
                        <TrashIcon className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}
      </Card>

      {/* Edit Content Modal */}
      {editingSection && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
            <h3 className="text-xl font-bold mb-4">Edit {editingSection.name}</h3>
            <div className="space-y-4">
              <Input
                label="Section Name"
                value={editingSection.name}
                onChange={(e) => setEditingSection({ ...editingSection, name: e.target.value })}
              />
              <Textarea
                label="Content"
                value={editingSection.content}
                onChange={(e) => setEditingSection({ ...editingSection, content: e.target.value })}
                rows={15}
                placeholder="Type your content here... You can leave this empty if you only want to upload files."
              />
              <div className="flex gap-2 justify-end">
                <Button variant="secondary" onClick={() => setEditingSection(null)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveSection}>
                  Save Changes
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* School Profile Edit Modal */}
      {editingSchoolProfile && tempSchoolProfile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6">
            <h3 className="text-2xl font-bold mb-6">Edit School Profile</h3>
            <div className="space-y-6">
              {/* Basic Information */}
              <div>
                <h4 className="font-semibold text-lg mb-3">Basic Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="School Name"
                    value={tempSchoolProfile.schoolName || ''}
                    onChange={(e) => setTempSchoolProfile({ ...tempSchoolProfile, schoolName: e.target.value })}
                  />
                  <Input
                    label="School Motto"
                    value={tempSchoolProfile.schoolMotto || ''}
                    onChange={(e) => setTempSchoolProfile({ ...tempSchoolProfile, schoolMotto: e.target.value })}
                  />
                </div>
              </div>

              {/* Contact Information */}
              <div>
                <h4 className="font-semibold text-lg mb-3">Contact Information</h4>
                <div className="space-y-4">
                  <Input
                    label="Address"
                    value={tempSchoolProfile.schoolAddress || ''}
                    onChange={(e) => setTempSchoolProfile({ ...tempSchoolProfile, schoolAddress: e.target.value })}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      label="Contact Number"
                      value={tempSchoolProfile.schoolContactNumber || ''}
                      onChange={(e) => setTempSchoolProfile({ ...tempSchoolProfile, schoolContactNumber: e.target.value })}
                    />
                    <Input
                      label="Email"
                      type="email"
                      value={tempSchoolProfile.schoolEmail || ''}
                      onChange={(e) => setTempSchoolProfile({ ...tempSchoolProfile, schoolEmail: e.target.value })}
                    />
                    <Input
                      label="Website"
                      value={tempSchoolProfile.schoolWebsite || ''}
                      onChange={(e) => setTempSchoolProfile({ ...tempSchoolProfile, schoolWebsite: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Mission, Vision, History */}
              <div>
                <h4 className="font-semibold text-lg mb-3">About Us</h4>
                <div className="space-y-4">
                  <Textarea
                    label="Mission Statement"
                    value={tempSchoolProfile.schoolMission || ''}
                    onChange={(e) => setTempSchoolProfile({ ...tempSchoolProfile, schoolMission: e.target.value })}
                    rows={4}
                  />
                  <Textarea
                    label="Vision Statement"
                    value={tempSchoolProfile.schoolVision || ''}
                    onChange={(e) => setTempSchoolProfile({ ...tempSchoolProfile, schoolVision: e.target.value })}
                    rows={4}
                  />
                  <Textarea
                    label="School History"
                    value={tempSchoolProfile.schoolHistory || ''}
                    onChange={(e) => setTempSchoolProfile({ ...tempSchoolProfile, schoolHistory: e.target.value })}
                    rows={5}
                  />
                </div>
              </div>

              {/* Principal Information */}
              <div>
                <h4 className="font-semibold text-lg mb-3">Principal's Section</h4>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Principal's Name"
                      value={tempSchoolProfile.principalName || ''}
                      onChange={(e) => setTempSchoolProfile({ ...tempSchoolProfile, principalName: e.target.value })}
                    />
                    <Input
                      label="Principal's Avatar URL"
                      value={tempSchoolProfile.principalAvatar || ''}
                      onChange={(e) => setTempSchoolProfile({ ...tempSchoolProfile, principalAvatar: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                  <Textarea
                    label="Principal's Message"
                    value={tempSchoolProfile.principalMessage || ''}
                    onChange={(e) => setTempSchoolProfile({ ...tempSchoolProfile, principalMessage: e.target.value })}
                    rows={4}
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <Button variant="secondary" onClick={() => {
                  setEditingSchoolProfile(false);
                  setTempSchoolProfile(null);
                }}>
                  Cancel
                </Button>
                <Button onClick={async () => {
                  try {
                    await updateSection(tempSchoolProfile.id, {
                      schoolName: tempSchoolProfile.schoolName,
                      schoolMotto: tempSchoolProfile.schoolMotto,
                      schoolAddress: tempSchoolProfile.schoolAddress,
                      schoolContactNumber: tempSchoolProfile.schoolContactNumber,
                      schoolEmail: tempSchoolProfile.schoolEmail,
                      schoolWebsite: tempSchoolProfile.schoolWebsite,
                      schoolMission: tempSchoolProfile.schoolMission,
                      schoolVision: tempSchoolProfile.schoolVision,
                      schoolHistory: tempSchoolProfile.schoolHistory,
                      principalName: tempSchoolProfile.principalName,
                      principalAvatar: tempSchoolProfile.principalAvatar,
                      principalMessage: tempSchoolProfile.principalMessage,
                      lastEditedBy: currentUser.id,
                      updatedAt: new Date().toISOString()
                    });
                    setEditingSchoolProfile(false);
                    setTempSchoolProfile(null);
                  } catch (err) {
                    alert('Error saving school profile');
                  }
                }}>
                  Save Changes
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AboutSchoolManagement;
