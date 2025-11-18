import React, { useState } from 'react';
import Card from '../ui/Card';
import Tabs from '../ui/Tabs';
import { AboutSchoolSection } from '../../types';
import { DocumentArrowDownIcon } from '../icons/DocumentArrowDownIcon';
import { downloadFile, viewFile } from '../../utils/fileDownload';
import { toast } from 'react-hot-toast';

interface AboutSchoolViewerProps {
  sections?: AboutSchoolSection[];
}

const AboutSchoolViewer: React.FC<AboutSchoolViewerProps> = ({ sections: propSections }) => {
  // Mock data - in production, fetch from Firestore
  const [sections] = useState<AboutSchoolSection[]>(propSections || [
    {
      id: '1',
      name: 'Fees',
      description: 'School fees and payment information',
      order: 1,
      isVisible: true,
      content: 'Tuition: $2,500 per term\nTransportation: $300 per term\nBooks: $150 per semester',
      files: [
        {
          id: '1',
          name: 'Fee_Schedule_2025.pdf',
          url: 'https://example.com/fees.pdf',
          type: 'pdf',
          size: 245000,
          allowDownload: true,
          uploadedAt: '2025-01-01T00:00:00Z',
          uploadedBy: 'admin'
        }
      ],
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z',
      createdBy: 'admin',
      lastEditedBy: 'admin'
    },
    {
      id: '2',
      name: 'Sports',
      description: 'Sports programs and activities',
      order: 2,
      isVisible: true,
      content: 'Available sports:\n- Basketball\n- Soccer\n- Swimming\n- Track & Field',
      files: [],
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z',
      createdBy: 'admin',
      lastEditedBy: 'admin'
    }
  ]);

  const visibleSections = sections.filter(s => s.isVisible);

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

  const getFileColor = (type: string) => {
    switch (type) {
      case 'pdf': return 'bg-red-600 hover:bg-red-700';
      case 'csv': return 'bg-green-600 hover:bg-green-700';
      case 'doc':
      case 'docx': return 'bg-blue-600 hover:bg-blue-700';
      case 'xls':
      case 'xlsx': return 'bg-emerald-600 hover:bg-emerald-700';
      default: return 'bg-gray-600 hover:bg-gray-700';
    }
  };

  if (visibleSections.length === 0) {
    return (
      <Card className="p-8">
        <div className="text-center text-neutral-500 dark:text-neutral-400">
          <p className="text-lg">No information available at this time.</p>
          <p className="text-sm mt-2">Please check back later.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">
            About School
          </h2>
          <p className="text-neutral-500 dark:text-neutral-400 mt-2">
            View important school information and resources
          </p>
        </div>

        <Tabs 
          tabs={visibleSections.map(s => s.name)} 
          defaultTab={visibleSections[0]?.name}
        >
          {(activeTab) => {
            const activeSection = visibleSections.find(s => s.name === activeTab);
            if (!activeSection) return null;

            return (
              <div className="mt-6">
                {/* Special School Profile Display */}
                {activeSection.isSchoolProfile ? (
                  <div className="space-y-6">
                    {/* School Header */}
                    <Card className="p-8">
                      <div className="text-center">
                        <h1 className="text-4xl font-extrabold text-neutral-800 dark:text-neutral-100">
                          {activeSection.schoolName}
                        </h1>
                        <p className="text-xl italic text-neutral-500 dark:text-neutral-400 mt-2">
                          "{activeSection.schoolMotto}"
                        </p>
                        <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-neutral-600 dark:text-neutral-300">
                          {activeSection.schoolAddress && (
                            <span><strong>Address:</strong> {activeSection.schoolAddress}</span>
                          )}
                          {activeSection.schoolContactNumber && (
                            <span><strong>Contact:</strong> {activeSection.schoolContactNumber}</span>
                          )}
                          {activeSection.schoolEmail && (
                            <span><strong>Email:</strong> {activeSection.schoolEmail}</span>
                          )}
                          {activeSection.schoolWebsite && (
                            <span><strong>Website:</strong> {activeSection.schoolWebsite}</span>
                          )}
                        </div>
                      </div>
                    </Card>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Mission, Vision, History */}
                      <div className="lg:col-span-2 space-y-6">
                        {activeSection.schoolMission && (
                          <Card className="p-6">
                            <h3 className="text-lg font-semibold text-primary-600 dark:text-primary-400 mb-3">
                              Our Mission
                            </h3>
                            <p className="text-neutral-600 dark:text-neutral-300">
                              {activeSection.schoolMission}
                            </p>
                          </Card>
                        )}
                        {activeSection.schoolVision && (
                          <Card className="p-6">
                            <h3 className="text-lg font-semibold text-primary-600 dark:text-primary-400 mb-3">
                              Our Vision
                            </h3>
                            <p className="text-neutral-600 dark:text-neutral-300">
                              {activeSection.schoolVision}
                            </p>
                          </Card>
                        )}
                        {activeSection.schoolHistory && (
                          <Card className="p-6">
                            <h3 className="text-lg font-semibold text-primary-600 dark:text-primary-400 mb-3">
                              Our History
                            </h3>
                            <p className="text-neutral-600 dark:text-neutral-300">
                              {activeSection.schoolHistory}
                            </p>
                          </Card>
                        )}
                      </div>

                      {/* Principal Section */}
                      {activeSection.principalName && (
                        <div>
                          <Card className="p-6 text-center">
                            {activeSection.principalAvatar && (
                              <img 
                                src={activeSection.principalAvatar} 
                                alt={activeSection.principalName}
                                className="w-24 h-24 rounded-full mx-auto ring-4 ring-primary-200 dark:ring-primary-800"
                              />
                            )}
                            <h3 className="text-xl font-bold mt-4">
                              {activeSection.principalName}
                            </h3>
                            <p className="text-sm text-neutral-500 dark:text-neutral-400">
                              School Principal
                            </p>
                            {activeSection.principalMessage && (
                              <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-700 text-left">
                                <p className="text-neutral-600 dark:text-neutral-300 italic">
                                  "{activeSection.principalMessage}"
                                </p>
                              </div>
                            )}
                          </Card>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* Regular Section Content */
                  activeSection.content && (
                    <Card className="p-6 mb-6">
                      <div className="prose dark:prose-invert max-w-none">
                        <p className="text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap">
                          {activeSection.content}
                        </p>
                      </div>
                    </Card>
                  )
                )}

                {/* Files Section */}
                {activeSection.files.length > 0 && (
                  <Card className="p-6">
                    <h3 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 mb-4">
                      Attachments
                    </h3>
                    <div className="space-y-3">
                      {activeSection.files.map(file => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-center gap-3 flex-1">
                            <span className="text-3xl">{getFileIcon(file.type)}</span>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-neutral-800 dark:text-neutral-100 truncate">
                                {file.name}
                              </p>
                              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                {file.type.toUpperCase()} • {((file.size || 0) / 1024).toFixed(1)} KB
                              </p>
                            </div>
                          </div>
                          <div>
                            {file.allowDownload ? (
                              <button
                                onClick={async () => {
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
                                }}
                                className={`inline-flex items-center px-4 py-2 ${getFileColor(file.type)} text-white rounded-lg transition-colors text-sm font-medium`}
                              >
                                <DocumentArrowDownIcon className="w-4 h-4 mr-2" />
                                Download
                              </button>
                            ) : (
                              <button
                                onClick={() => viewFile(file.url)}
                                className="inline-flex items-center px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors text-sm font-medium"
                              >
                                View Only
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Empty State */}
                {!activeSection.content && activeSection.files.length === 0 && (
                  <Card className="p-8 text-center">
                    <p className="text-neutral-500 dark:text-neutral-400">
                      No content available in this section yet.
                    </p>
                  </Card>
                )}
              </div>
            );
          }}
        </Tabs>
      </Card>
    </div>
  );
};

export default AboutSchoolViewer;
