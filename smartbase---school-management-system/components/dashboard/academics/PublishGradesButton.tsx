import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { publishGradesToStudents, PublishGradesOptions, PublishResult } from '../../../services/gradePublishingService';

interface PublishGradesButtonProps {
  schoolId: string;
  classId: string;
  className: string;
  templateId: string;
  publishedBy: string;
  publishedByName: string;
}

export const PublishGradesButton: React.FC<PublishGradesButtonProps> = ({
  schoolId,
  classId,
  className,
  templateId,
  publishedBy,
  publishedByName
}) => {
  const [isPublishing, setIsPublishing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [publishResult, setPublishResult] = useState<PublishResult | null>(null);

  const handlePublish = async () => {
    const confirmMessage = `Publish grades for ${className}?\n\n` +
      `This will:\n` +
      `✓ Extract grades from ALL teacher templates\n` +
      `✓ Match students by ID and name\n` +
      `✓ Validate keywords and subject names\n` +
      `✓ Update student report cards in real-time\n` +
      `✓ Write directly to Firestore database\n\n` +
      `⚠️ This action will overwrite existing grades.`;
      
    if (!confirm(confirmMessage)) {
      return;
    }

    setIsPublishing(true);
    toast.loading('🚀 Starting grade publishing...', { id: 'publish-grades' });
    
    // Show detailed progress
    console.log('\n' + '='.repeat(100));
    console.log('👤 USER ACTION: Publish Grades Button Clicked');
    console.log('='.repeat(100));
    console.log('📋 Configuration:');
    console.log('   School:', schoolId);
    console.log('   Class:', className, '(' + classId + ')');
    console.log('   Template:', templateId);
    console.log('   Published by:', publishedByName, '(' + publishedBy + ')');
    console.log('='.repeat(100));
    console.log('💡 TIP: Watch the console below for detailed real-time progress!');
    console.log('='.repeat(100) + '\n');

    try {
      const options: PublishGradesOptions = {
        schoolId,
        classId,
        className,
        templateId,
        publishedBy,
        publishedByName
      };

      const result = await publishGradesToStudents(options);
      setPublishResult(result);
      setShowResults(true);

      if (result.success) {
        toast.success(
          `✅ Published grades to ${result.publishedCount} students!`,
          { id: 'publish-grades', duration: 5000 }
        );
      } else if (result.publishedCount > 0) {
        toast.success(
          `⚠️ Published ${result.publishedCount} students with ${result.errors.length} errors`,
          { id: 'publish-grades', duration: 5000 }
        );
      } else {
        toast.error(
          `❌ Publishing failed: ${result.errors[0]?.error || 'Unknown error'}`,
          { id: 'publish-grades', duration: 5000 }
        );
      }

    } catch (error) {
      console.error('Error publishing grades:', error);
      toast.error(
        `❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { id: 'publish-grades' }
      );
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <>
      <button
        onClick={handlePublish}
        disabled={isPublishing}
        className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg font-medium transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
      >
        {isPublishing ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Publishing...
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Publish Grades
          </>
        )}
      </button>

      {/* Results Modal */}
      {showResults && publishResult && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className={`p-6 ${publishResult.success ? 'bg-green-50 dark:bg-green-900/20' : 'bg-yellow-50 dark:bg-yellow-900/20'}`}>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    {publishResult.success ? '✅' : '⚠️'} Publishing Results
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {className} - {new Date().toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => setShowResults(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-4 p-6 border-b dark:border-gray-700">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">{publishResult.publishedCount}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Published</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-600">{publishResult.skippedCount}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Skipped</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-red-600">{publishResult.errors.length}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Errors</div>
              </div>
            </div>

            {/* Details */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* Successful publishes */}
              {publishResult.details.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <span className="text-green-600">✅</span> Successfully Published
                  </h3>
                  <div className="space-y-2">
                    {publishResult.details.map((detail, idx) => (
                      <div key={idx} className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                        <div className="font-medium text-gray-900 dark:text-white">{detail.studentName}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {detail.subjectsPublished} subjects • {detail.gradesExtracted} grades extracted
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Errors */}
              {publishResult.errors.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <span className="text-red-600">❌</span> Errors
                  </h3>
                  <div className="space-y-2">
                    {publishResult.errors.map((error, idx) => (
                      <div key={idx} className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                        <div className="font-medium text-gray-900 dark:text-white">{error.studentName}</div>
                        <div className="text-sm text-red-600 dark:text-red-400">{error.error}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
              <button
                onClick={() => setShowResults(false)}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
