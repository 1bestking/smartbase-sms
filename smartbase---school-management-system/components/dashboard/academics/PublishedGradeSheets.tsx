import React, { useState, useEffect } from 'react';
import { db } from '../../../src/config/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, getDocs } from 'firebase/firestore';
import { User } from '../../../types';
import { publishGradesToStudents, PublishGradesOptions } from '../../../services/gradePublishingService';
import toast from 'react-hot-toast';

interface GradeSubmission {
  id: string;
  templateId: string;
  templateName: string;
  instructorId: string;
  instructorName: string;
  classId: string;
  className: string;
  gradeLevel: number;
  schoolId: string;
  subject: string;
  status: 'submitted' | 'confirmed' | 'rejected' | 'published';
  submittedAt: string;
  confirmedAt?: string;
  publishedAt?: string;
  updatedAt?: any;
}

interface PublishedGradeSheetsProps {
  currentUser: User;
}

export const PublishedGradeSheets: React.FC<PublishedGradeSheetsProps> = ({ currentUser }) => {
  const [approvedSubmissions, setApprovedSubmissions] = useState<GradeSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [expandedGrades, setExpandedGrades] = useState<Set<number>>(new Set());
  const [publishingIds, setPublishingIds] = useState<Set<string>>(new Set());

  // Real-time listener for approved submissions
  useEffect(() => {
    if (!currentUser?.schoolId) return;

    console.log('🔍 Setting up real-time listener for approved submissions');
    
    const submissionsRef = collection(db, 'gradeSubmissions');
    const q = query(
      submissionsRef,
      where('schoolId', '==', currentUser.schoolId),
      where('status', 'in', ['confirmed', 'published'])
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const submissions: GradeSubmission[] = [];
        snapshot.forEach((doc) => {
          submissions.push({ id: doc.id, ...doc.data() } as GradeSubmission);
        });
        
        // Sort by grade level, then by subject
        submissions.sort((a, b) => {
          if (a.gradeLevel !== b.gradeLevel) {
            return a.gradeLevel - b.gradeLevel;
          }
          return a.subject.localeCompare(b.subject);
        });

        setApprovedSubmissions(submissions);
        setLoading(false);
        console.log(`✅ Loaded ${submissions.length} approved submissions in real-time`);
      },
      (error) => {
        console.error('❌ Error loading approved submissions:', error);
        setLoading(false);
      }
    );

    return () => {
      console.log('🗑️ Cleaning up approved submissions listener');
      unsubscribe();
    };
  }, [currentUser?.schoolId]);

  // Group submissions by grade level
  const groupedByGrade = approvedSubmissions.reduce((acc, submission) => {
    const grade = submission.gradeLevel;
    // Only group if grade is a valid number
    if (grade !== undefined && grade !== null && !isNaN(grade)) {
      if (!acc[grade]) {
        acc[grade] = [];
      }
      acc[grade].push(submission);
    }
    return acc;
  }, {} as Record<number, GradeSubmission[]>);

  // Get unique grade levels
  const grades = Object.keys(groupedByGrade)
    .map(Number)
    .sort((a, b) => a - b);

  // Filter submissions based on search query
  const filteredSubmissions = approvedSubmissions.filter(submission => {
    const search = searchQuery.toLowerCase();
    return (
      submission.templateName.toLowerCase().includes(search) ||
      submission.instructorName.toLowerCase().includes(search) ||
      submission.className.toLowerCase().includes(search) ||
      submission.subject.toLowerCase().includes(search) ||
      `grade ${submission.gradeLevel}`.includes(search)
    );
  });

  // Group filtered submissions by grade
  const filteredGroupedByGrade = filteredSubmissions.reduce((acc, submission) => {
    const grade = submission.gradeLevel;
    // Only group if grade is a valid number
    if (grade !== undefined && grade !== null && !isNaN(grade)) {
      if (!acc[grade]) {
        acc[grade] = [];
      }
      acc[grade].push(submission);
    }
    return acc;
  }, {} as Record<number, GradeSubmission[]>);

  const toggleGradeExpansion = (grade: number) => {
    const newExpanded = new Set(expandedGrades);
    if (newExpanded.has(grade)) {
      newExpanded.delete(grade);
    } else {
      newExpanded.add(grade);
    }
    setExpandedGrades(newExpanded);
  };

  const publishTemplate = async (submission: GradeSubmission) => {
    if (publishingIds.has(submission.id)) return;

    if (!confirm(`Publish grades for ${submission.className} - ${submission.subject}?\n\nThis will extract grades from the teacher template and update student report cards.`)) {
      return;
    }

    setPublishingIds(new Set(publishingIds).add(submission.id));
    const loadingToast = toast.loading('Publishing grades to student report cards...');

    try {
      // Call the actual grade publishing service
      const options: PublishGradesOptions = {
        schoolId: submission.schoolId,
        classId: submission.classId,
        className: submission.className,
        templateId: submission.templateId,
        publishedBy: currentUser.uid || currentUser.id || 'unknown',
        publishedByName: `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || 'Unknown User'
      };

      console.log('📤 Publishing grades with options:', options);
      const result = await publishGradesToStudents(options);

      if (result.success && result.publishedCount > 0) {
        // Update submission status
        const submissionRef = doc(db, 'gradeSubmissions', submission.id);
        await updateDoc(submissionRef, {
          status: 'published',
          publishedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });

        toast.success(
          `✅ Published grades to ${result.publishedCount} students!`,
          { id: loadingToast }
        );
        console.log(`✅ Published ${result.publishedCount} students successfully`);
      } else if (result.errors.length > 0) {
        const firstError = result.errors[0];
        const errorMsg = firstError?.error || 'Unknown error';
        const studentName = firstError?.studentName || 'Unknown student';
        
        toast.error(
          `❌ Publishing failed: ${errorMsg}`,
          { id: loadingToast, duration: 6000 }
        );
        
        console.error('\n' + '='.repeat(80));
        console.error('❌ PUBLISHING ERRORS');
        console.error('='.repeat(80));
        console.error(`Total errors: ${result.errors.length}`);
        result.errors.forEach((err, idx) => {
          console.error(`\nError ${idx + 1}:`);
          console.error(`  Student: ${err.studentName || 'N/A'}`);
          console.error(`  Error: ${err.error || 'Unknown'}`);
        });
        console.error('='.repeat(80) + '\n');
      } else {
        toast.warning(
          `⚠️ No students were updated. Check console for details.`,
          { id: loadingToast }
        );
      }
    } catch (error) {
      console.error('❌ Error publishing grades:', error);
      toast.error(
        `❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { id: loadingToast }
      );
    } finally {
      const newPublishing = new Set(publishingIds);
      newPublishing.delete(submission.id);
      setPublishingIds(newPublishing);
    }
  };

  const publishAllInGrade = async (grade: number) => {
    const confirmedInGrade = groupedByGrade[grade]?.filter(s => s.status === 'confirmed') || [];
    
    if (confirmedInGrade.length === 0) {
      alert('No templates to publish in this grade.');
      return;
    }

    if (!confirm(`Publish ${confirmedInGrade.length} template(s) for Grade ${grade}?\n\nThis will extract grades and update all student report cards.`)) {
      return;
    }

    let successCount = 0;
    let errorCount = 0;

    for (const submission of confirmedInGrade) {
      try {
        await publishTemplate(submission);
        successCount++;
      } catch (error) {
        console.error(`Failed to publish ${submission.subject}:`, error);
        errorCount++;
      }
    }

    if (successCount > 0) {
      toast.success(`✅ Published ${successCount} template(s) successfully!`);
    }
    if (errorCount > 0) {
      toast.error(`❌ ${errorCount} template(s) failed to publish`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading published templates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Published Grade Sheets</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Approved templates organized by grade level
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full font-medium">
            {approvedSubmissions.filter(s => s.status === 'published').length} Published
          </span>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-full font-medium">
            {approvedSubmissions.filter(s => s.status === 'confirmed').length} Ready to Publish
          </span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center gap-3">
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by template name, teacher, subject, or grade..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent border-none focus:outline-none text-gray-900 dark:text-white placeholder-gray-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* No Results */}
      {approvedSubmissions.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Published Templates Yet</h3>
          <p className="text-gray-600 dark:text-gray-400">
            Approved submissions will appear here automatically
          </p>
        </div>
      ) : filteredSubmissions.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <p className="text-gray-600 dark:text-gray-400">No templates match your search</p>
        </div>
      ) : (
        /* Grade Folders */
        <div className="space-y-3">
          {Object.keys(filteredGroupedByGrade)
            .map(Number)
            .sort((a, b) => a - b)
            .map((grade) => {
              const submissions = filteredGroupedByGrade[grade] || [];
              const isExpanded = expandedGrades.has(grade);
              const publishedCount = submissions.filter(s => s.status === 'published').length;
              const readyToPublish = submissions.filter(s => s.status === 'confirmed').length;

              return (
                <div
                  key={grade}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
                >
                  {/* Grade Header */}
                  <div
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    onClick={() => toggleGradeExpansion(grade)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-lg font-bold">
                        {isNaN(grade) ? '?' : grade}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          Grade {isNaN(grade) ? 'Unknown' : grade}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {submissions.length} template{submissions.length !== 1 ? 's' : ''} • {publishedCount} published
                          {readyToPublish > 0 && ` • ${readyToPublish} ready`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {readyToPublish > 0 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            publishAllInGrade(grade);
                          }}
                          className="px-4 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors"
                        >
                          Publish All ({readyToPublish})
                        </button>
                      )}
                      <svg
                        className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>

                  {/* Templates List */}
                  {isExpanded && (
                    <div className="border-t border-gray-200 dark:border-gray-700">
                      <div className="divide-y divide-gray-200 dark:divide-gray-700">
                        {submissions.map((submission) => (
                          <div
                            key={submission.id}
                            className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-medium text-gray-900 dark:text-white truncate">
                                    {submission.templateName}
                                  </h4>
                                  <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                                    submission.status === 'published'
                                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                      : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                  }`}>
                                    {submission.status === 'published' ? 'Published' : 'Ready to Publish'}
                                  </span>
                                </div>
                                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                                  <span className="flex items-center gap-1">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    {submission.instructorName}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                    </svg>
                                    {submission.subject}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                    {submission.className}
                                  </span>
                                </div>
                              </div>
                              {submission.status === 'confirmed' && (
                                <button
                                  onClick={() => publishTemplate(submission)}
                                  disabled={publishingIds.has(submission.id)}
                                  className="px-4 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                  {publishingIds.has(submission.id) ? (
                                    <>
                                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                      Publishing...
                                    </>
                                  ) : (
                                    <>
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                      </svg>
                                      Publish Grades
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
};
