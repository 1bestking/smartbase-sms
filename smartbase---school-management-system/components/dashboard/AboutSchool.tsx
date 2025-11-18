import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import { AboutSchoolSection, AboutSchoolFile, User } from '../../types';
import { useAboutSchool } from '../../hooks/useAboutSchool';
import { DocumentArrowDownIcon } from '../icons/DocumentArrowDownIcon';
import { downloadFile, viewFile } from '../../utils/fileDownload';
import { toast } from 'react-hot-toast';

interface AboutSchoolProps {
  currentUser: User;
}

const AboutSchool: React.FC<AboutSchoolProps> = ({ currentUser }) => {
  const { sections, loading, error } = useAboutSchool({ schoolId: currentUser.schoolId });
  const [activeSection, setActiveSection] = useState<string | null>(null);

  // Set active section to first visible section when sections load
  React.useEffect(() => {
    if (sections.length > 0 && !activeSection) {
      const firstVisible = sections.find(s => s.isVisible);
      if (firstVisible) {
        setActiveSection(firstVisible.id);
      }
    }
  }, [sections, activeSection]);

  // Filter only visible sections and sort by order
  const visibleSections = sections
    .filter(s => s.isVisible)
    .sort((a, b) => a.order - b.order);

  const currentSection = visibleSections.find(s => s.id === activeSection);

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

  const handleDownloadFile = async (file: AboutSchoolFile) => {
    if (!file.allowDownload) {
      toast.error('This file is view-only and cannot be downloaded.');
      viewFile(file.url);
      return;
    }
    
    try {
      toast.loading('Downloading file...');
      await downloadFile(file.url, file.name);
      toast.dismiss();
      toast.success(`Downloaded ${file.name}`);
    } catch (error) {
      toast.dismiss();
      console.error('Download error:', error);
      toast.error('Failed to download file. Opening in new tab instead...');
      viewFile(file.url);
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
          <p className="font-semibold mb-2">Error loading About School information</p>
          <p className="text-sm">{error.message}</p>
        </div>
      </Card>
    );
  }

  if (visibleSections.length === 0) {
    return (
      <Card className="p-6">
        <div className="text-center text-neutral-500 dark:text-neutral-400">
          <p className="font-semibold mb-2">No information available</p>
          <p className="text-sm">School information will appear here once it's added by the administrator.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 mb-6">
          About School
        </h2>

        {/* Section Navigation */}
        <div className="flex flex-wrap gap-2 mb-6 pb-4 border-b border-neutral-200 dark:border-neutral-700">
          {visibleSections.map(section => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                activeSection === section.id
                  ? 'bg-primary-500 text-white shadow-md'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              {section.name}
            </button>
          ))}
        </div>

        {/* Section Content */}
        {currentSection && (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-neutral-800 dark:text-neutral-100">
              {currentSection.name}
            </h3>

            {/* School Profile Special Display */}
            {currentSection.isSchoolProfile && (
              <div className="space-y-6">
                {/* Basic Info */}
                {(currentSection.schoolName || currentSection.schoolMotto) && (
                  <div className="bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 p-6 rounded-lg">
                    {currentSection.schoolName && (
                      <h4 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 mb-2">
                        {currentSection.schoolName}
                      </h4>
                    )}
                    {currentSection.schoolMotto && (
                      <p className="text-primary-700 dark:text-primary-300 italic text-lg">
                        "{currentSection.schoolMotto}"
                      </p>
                    )}
                  </div>
                )}

                {/* Principal's Message */}
                {(currentSection.principalName || currentSection.principalMessage) && (
                  <Card className="p-6 bg-neutral-50 dark:bg-neutral-800/50">
                    <h5 className="font-semibold text-lg mb-3 text-neutral-800 dark:text-neutral-100">
                      Principal's Message
                    </h5>
                    <div className="flex gap-4">
                      {currentSection.principalAvatar && (
                        <img
                          src={currentSection.principalAvatar}
                          alt={currentSection.principalName || 'Principal'}
                          className="w-20 h-20 rounded-full object-cover"
                        />
                      )}
                      <div className="flex-1">
                        {currentSection.principalName && (
                          <p className="font-semibold text-neutral-800 dark:text-neutral-100 mb-2">
                            {currentSection.principalName}
                          </p>
                        )}
                        {currentSection.principalMessage && (
                          <p className="text-neutral-600 dark:text-neutral-300 whitespace-pre-wrap">
                            {currentSection.principalMessage}
                          </p>
                        )}
                      </div>
                    </div>
                  </Card>
                )}

                {/* Contact Information */}
                {(currentSection.schoolAddress || currentSection.schoolContactNumber || 
                  currentSection.schoolEmail || currentSection.schoolWebsite) && (
                  <Card className="p-6">
                    <h5 className="font-semibold text-lg mb-4 text-neutral-800 dark:text-neutral-100">
                      Contact Information
                    </h5>
                    <div className="space-y-2 text-neutral-600 dark:text-neutral-300">
                      {currentSection.schoolAddress && (
                        <p><strong>Address:</strong> {currentSection.schoolAddress}</p>
                      )}
                      {currentSection.schoolContactNumber && (
                        <p><strong>Phone:</strong> {currentSection.schoolContactNumber}</p>
                      )}
                      {currentSection.schoolEmail && (
                        <p><strong>Email:</strong> {currentSection.schoolEmail}</p>
                      )}
                      {currentSection.schoolWebsite && (
                        <p>
                          <strong>Website:</strong>{' '}
                          <a 
                            href={currentSection.schoolWebsite} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-primary-600 dark:text-primary-400 hover:underline"
                          >
                            {currentSection.schoolWebsite}
                          </a>
                        </p>
                      )}
                    </div>
                  </Card>
                )}

                {/* Mission, Vision, History */}
                {currentSection.schoolMission && (
                  <Card className="p-6">
                    <h5 className="font-semibold text-lg mb-3 text-neutral-800 dark:text-neutral-100">
                      Our Mission
                    </h5>
                    <p className="text-neutral-600 dark:text-neutral-300 whitespace-pre-wrap">
                      {currentSection.schoolMission}
                    </p>
                  </Card>
                )}

                {currentSection.schoolVision && (
                  <Card className="p-6">
                    <h5 className="font-semibold text-lg mb-3 text-neutral-800 dark:text-neutral-100">
                      Our Vision
                    </h5>
                    <p className="text-neutral-600 dark:text-neutral-300 whitespace-pre-wrap">
                      {currentSection.schoolVision}
                    </p>
                  </Card>
                )}

                {currentSection.schoolHistory && (
                  <Card className="p-6">
                    <h5 className="font-semibold text-lg mb-3 text-neutral-800 dark:text-neutral-100">
                      Our History
                    </h5>
                    <p className="text-neutral-600 dark:text-neutral-300 whitespace-pre-wrap">
                      {currentSection.schoolHistory}
                    </p>
                  </Card>
                )}
              </div>
            )}

            {/* Regular Section Content */}
            {!currentSection.isSchoolProfile && currentSection.content && (
              <Card className="p-6">
                <p className="text-neutral-600 dark:text-neutral-300 whitespace-pre-wrap leading-relaxed">
                  {currentSection.content}
                </p>
              </Card>
            )}

            {/* Files Section */}
            {currentSection.files.length > 0 && (
              <div>
                <h4 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 mb-4">
                  Documents & Resources
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentSection.files.map(file => (
                    <Card
                      key={file.id}
                      className="p-4 hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => handleDownloadFile(file)}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{getFileIcon(file.type)}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-neutral-800 dark:text-neutral-100 truncate">
                            {file.name}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-neutral-500 dark:text-neutral-400">
                              {file.type.toUpperCase()}
                            </span>
                            {file.size && (
                              <>
                                <span className="text-xs text-neutral-400">•</span>
                                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                                  {(file.size / 1024).toFixed(1)} KB
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        {file.allowDownload ? (
                          <DocumentArrowDownIcon className="w-5 h-5 text-primary-500 flex-shrink-0" />
                        ) : (
                          <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full flex-shrink-0">
                            View Only
                          </span>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State for Section without content */}
            {!currentSection.isSchoolProfile && !currentSection.content && currentSection.files.length === 0 && (
              <Card className="p-6 text-center">
                <p className="text-neutral-500 dark:text-neutral-400">
                  No content available for this section yet.
                </p>
              </Card>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};

export default AboutSchool;
