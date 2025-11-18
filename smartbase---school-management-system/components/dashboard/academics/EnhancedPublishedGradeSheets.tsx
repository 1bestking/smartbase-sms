import React, { useState, useEffect } from 'react';
import { db } from '../../../src/config/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, getDocs, orderBy, getDoc } from 'firebase/firestore';
import { User } from '../../../types';
import { publishGradesToStudents, PublishGradesOptions } from '../../../services/gradePublishingService';
import { TemplateDesigner } from './TemplateDesigner';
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

interface StudentReportCard {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  gradeLevel: number;
  schoolId: string;
  templateId: string;
  templateName: string;
  subject: string;
  academicYear: string;
  term?: string;
  publishedAt: string;
  publishedBy: string;
  publishedByName: string;
  grades?: any;
}

interface EnhancedPublishedGradeSheetsProps {
  currentUser: User;
}

type ViewMode = 'templates' | 'students';
type FilterType = 'all' | 'grade' | 'class' | 'subject' | 'year';

export const EnhancedPublishedGradeSheets: React.FC<EnhancedPublishedGradeSheetsProps> = ({ currentUser }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('templates');
  const [approvedSubmissions, setApprovedSubmissions] = useState<GradeSubmission[]>([]);
  const [studentReportCards, setStudentReportCards] = useState<StudentReportCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [selectedFilter, setSelectedFilter] = useState<string>('');
  const [expandedGrades, setExpandedGrades] = useState<Set<number>>(new Set());
  const [publishingIds, setPublishingIds] = useState<Set<string>>(new Set());
  const [previewItem, setPreviewItem] = useState<{ type: 'template' | 'reportCard'; data: any; elements?: any[] } | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Real-time listener for approved submissions (teacher templates)
  useEffect(() => {
    if (!currentUser?.schoolId) return;

    console.log('🔍 Setting up real-time listener for approved submissions');
    
    const submissionsRef = collection(db, 'gradeSubmissions');
    const q = query(
      submissionsRef,
      where('schoolId', '==', currentUser.schoolId),
      where('status', 'in', ['confirmed', 'published']),
      orderBy('publishedAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const submissions: GradeSubmission[] = [];
        snapshot.forEach((doc) => {
          submissions.push({ id: doc.id, ...doc.data() } as GradeSubmission);
        });
        
        setApprovedSubmissions(submissions);
        console.log(`✅ Loaded ${submissions.length} approved submissions`);
      },
      (error) => {
        console.error('❌ Error loading approved submissions:', error);
      }
    );

    return () => unsubscribe();
  }, [currentUser?.schoolId]);

  // Real-time listener for student report cards
  useEffect(() => {
    if (!currentUser?.schoolId) return;

    console.log('📚 Setting up real-time listener for student report cards');
    
    const reportCardsRef = collection(db, 'studentGradeSheets');
    const q = query(
      reportCardsRef,
      where('schoolId', '==', currentUser.schoolId),
      orderBy('publishedAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const cards: StudentReportCard[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          cards.push({ 
            id: doc.id, 
            ...data,
            publishedAt: data.publishedAt || data.createdAt || new Date().toISOString()
          } as StudentReportCard);
        });
        
        setStudentReportCards(cards);
        setLoading(false);
        console.log(`✅ Loaded ${cards.length} student report cards`);
      },
      (error) => {
        console.error('❌ Error loading student report cards:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser?.schoolId]);

  // Extract unique filter values
  const uniqueGrades = [...new Set(studentReportCards.map(c => c.gradeLevel))].sort((a, b) => a - b);
  const uniqueClasses = [...new Set(studentReportCards.map(c => c.className))].sort();
  const uniqueSubjects = [...new Set(studentReportCards.map(c => c.subject))].sort();
  const uniqueYears = [...new Set(studentReportCards.map(c => c.academicYear))].sort().reverse();

  // Filter student report cards
  const filteredReportCards = studentReportCards.filter(card => {
    const search = searchQuery.toLowerCase();
    const matchesSearch = 
      card.studentName.toLowerCase().includes(search) ||
      card.className.toLowerCase().includes(search) ||
      card.subject.toLowerCase().includes(search) ||
      card.templateName.toLowerCase().includes(search) ||
      card.academicYear.toLowerCase().includes(search) ||
      `grade ${card.gradeLevel}`.includes(search);

    if (!matchesSearch) return false;

    switch (filterType) {
      case 'grade':
        return selectedFilter === '' || card.gradeLevel === Number(selectedFilter);
      case 'class':
        return selectedFilter === '' || card.className === selectedFilter;
      case 'subject':
        return selectedFilter === '' || card.subject === selectedFilter;
      case 'year':
        return selectedFilter === '' || card.academicYear === selectedFilter;
      default:
        return true;
    }
  });

  // Filter teacher templates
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

  // Group report cards by student
  const groupedByStudent = filteredReportCards.reduce((acc, card) => {
    if (!acc[card.studentId]) {
      acc[card.studentId] = {
        studentId: card.studentId,
        studentName: card.studentName,
        className: card.className,
        gradeLevel: card.gradeLevel,
        cards: []
      };
    }
    acc[card.studentId].cards.push(card);
    return acc;
  }, {} as Record<string, { studentId: string; studentName: string; className: string; gradeLevel: number; cards: StudentReportCard[] }>);

  const handlePreviewTemplate = async (submission: GradeSubmission) => {
    setLoadingPreview(true);
    try {
      // Fetch the template elements from the submission
      const submissionRef = doc(db, 'gradeSubmissions', submission.id);
      const submissionDoc = await getDoc(submissionRef);
      
      if (submissionDoc.exists()) {
        const data = submissionDoc.data();
        const elements = data.templateElements || [];
        
        setPreviewItem({
          type: 'template',
          data: submission,
          elements: elements
        });
      } else {
        toast.error('Template not found');
      }
    } catch (error) {
      console.error('Error loading template preview:', error);
      toast.error('Failed to load preview');
    } finally {
      setLoadingPreview(false);
    }
  };

  const handlePreviewReportCard = async (card: StudentReportCard) => {
    setLoadingPreview(true);
    try {
      // Fetch the report card elements
      const reportCardRef = doc(db, 'studentGradeSheets', card.id);
      const reportCardDoc = await getDoc(reportCardRef);
      
      if (reportCardDoc.exists()) {
        const data = reportCardDoc.data();
        const elements = data.elements || data.templateElements || [];
        
        setPreviewItem({
          type: 'reportCard',
          data: card,
          elements: elements
        });
      } else {
        toast.error('Report card not found');
      }
    } catch (error) {
      console.error('Error loading report card preview:', error);
      toast.error('Failed to load preview');
    } finally {
      setLoadingPreview(false);
    }
  };

  const publishTemplate = async (submission: GradeSubmission) => {
    if (publishingIds.has(submission.id)) return;

    if (!confirm(`Publish grades for ${submission.className} - ${submission.subject}?\n\nThis will extract grades from the teacher template and update student report cards.`)) {
      return;
    }

    setPublishingIds(new Set(publishingIds).add(submission.id));
    const loadingToast = toast.loading('Publishing grades to student report cards...');

    try {
      const options: PublishGradesOptions = {
        schoolId: submission.schoolId,
        classId: submission.classId,
        className: submission.className,
        templateId: submission.templateId,
        publishedBy: currentUser.uid || currentUser.id || 'unknown',
        publishedByName: `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || 'Unknown User'
      };

      const result = await publishGradesToStudents(options);

      if (result.success && result.publishedCount > 0) {
        const submissionRef = doc(db, 'gradeSubmissions', submission.id);
        await updateDoc(submissionRef, {
          status: 'published',
          publishedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });

        toast.success(`✅ Published grades to ${result.publishedCount} students!`, { id: loadingToast });
      } else {
        toast.error(`❌ Publishing failed`, { id: loadingToast });
      }
    } catch (error) {
      console.error('❌ Error publishing grades:', error);
      toast.error(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`, { id: loadingToast });
    } finally {
      const newPublishing = new Set(publishingIds);
      newPublishing.delete(submission.id);
      setPublishingIds(newPublishing);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading published data...</p>
        </div>
      </div>
    );
  }

  // Preview Modal
  if (previewItem) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl w-full h-full max-w-7xl max-h-[90vh] flex flex-col">
          {/* Preview Header */}
          <div className="flex items-center justify-between p-4 border-b border-slate-200">
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {previewItem.type === 'template' ? 'Teacher Template Preview' : 'Student Report Card Preview'}
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                {previewItem.type === 'template' 
                  ? `${previewItem.data.templateName} - ${previewItem.data.instructorName}`
                  : `${previewItem.data.studentName} - ${previewItem.data.subject}`
                }
              </p>
            </div>
            <button
              onClick={() => setPreviewItem(null)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Preview Content */}
          <div className="flex-1 overflow-auto bg-slate-100 p-4">
            {loadingPreview ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-slate-600">Loading preview...</p>
                </div>
              </div>
            ) : previewItem.elements && previewItem.elements.length > 0 ? (
              <TemplateDesigner
                initialElements={previewItem.elements}
                onSave={() => {}}
                readOnly={true}
                schoolId={currentUser.schoolId}
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <svg className="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-slate-600">No template data available</p>
                </div>
              </div>
            )}
          </div>

          {/* Preview Footer */}
          <div className="flex items-center justify-between p-4 border-t border-slate-200 bg-slate-50">
            <div className="text-sm text-slate-600">
              {previewItem.type === 'template' ? (
                <>
                  <span className="font-medium">Class:</span> {previewItem.data.className} | 
                  <span className="font-medium ml-2">Subject:</span> {previewItem.data.subject}
                </>
              ) : (
                <>
                  <span className="font-medium">Academic Year:</span> {previewItem.data.academicYear} | 
                  <span className="font-medium ml-2">Published:</span> {new Date(previewItem.data.publishedAt).toLocaleDateString()}
                </>
              )}
            </div>
            <button
              onClick={() => setPreviewItem(null)}
              className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg transition-colors font-medium"
            >
              Close Preview
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with View Toggle and Stats */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Published Grade Sheets</h2>
            <p className="text-sm text-slate-600 mt-1">
              Track, publish, and manage teacher templates and student report cards
            </p>
            <div className="flex items-center gap-3 mt-3">
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                ✅ {approvedSubmissions.filter(s => s.status === 'published').length} Published
              </span>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                📋 {approvedSubmissions.filter(s => s.status === 'confirmed').length} Ready to Publish
              </span>
              <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-semibold">
                👥 {studentReportCards.length} Student Reports
              </span>
            </div>
          </div>
          
          {/* View Mode Toggle */}
          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('templates')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                viewMode === 'templates'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Teacher Templates
              <span className="ml-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                {approvedSubmissions.length}
              </span>
            </button>
            <button
              onClick={() => setViewMode('students')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                viewMode === 'students'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              Student Report Cards
              <span className="ml-1 px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">
                {studentReportCards.length}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Search */}
          <div className="lg:col-span-2">
            <div className="relative">
              <svg className="absolute left-3 top-3 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder={viewMode === 'students' ? "Search students, classes, subjects, years..." : "Search templates, teachers, subjects..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Filter Type (Students view only) */}
          {viewMode === 'students' && (
            <div className="flex gap-2">
              <select
                value={filterType}
                onChange={(e) => {
                  setFilterType(e.target.value as FilterType);
                  setSelectedFilter('');
                }}
                className="flex-1 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Report Cards</option>
                <option value="grade">Filter by Grade</option>
                <option value="class">Filter by Class</option>
                <option value="subject">Filter by Subject</option>
                <option value="year">Filter by Year</option>
              </select>

              {filterType !== 'all' && (
                <select
                  value={selectedFilter}
                  onChange={(e) => setSelectedFilter(e.target.value)}
                  className="flex-1 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select {filterType}</option>
                  {filterType === 'grade' && uniqueGrades.map(grade => (
                    <option key={grade} value={grade}>Grade {grade}</option>
                  ))}
                  {filterType === 'class' && uniqueClasses.map(className => (
                    <option key={className} value={className}>{className}</option>
                  ))}
                  {filterType === 'subject' && uniqueSubjects.map(subject => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                  {filterType === 'year' && uniqueYears.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              )}
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
          <span className="font-medium">
            {viewMode === 'students' 
              ? `${filteredReportCards.length} report cards found`
              : `${filteredSubmissions.length} templates found`
            }
          </span>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear search
            </button>
          )}
        </div>
      </div>

      {/* Quick Actions Bar (Templates view only) */}
      {viewMode === 'templates' && filteredSubmissions.filter(s => s.status === 'confirmed').length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-blue-900 text-lg">
                  {filteredSubmissions.filter(s => s.status === 'confirmed').length} Templates Ready to Publish
                </h3>
                <p className="text-sm text-blue-700">
                  Publish templates to distribute grades to student report cards
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content Area */}
      {viewMode === 'templates' ? (
        /* Teacher Templates View */
        <div className="space-y-4">
          {filteredSubmissions.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
              <svg className="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No templates found</h3>
              <p className="text-slate-600">Try adjusting your search criteria</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Template</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Teacher</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Class</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Subject</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Published</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredSubmissions.map(submission => (
                      <tr key={submission.id} className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => handlePreviewTemplate(submission)}>
                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{submission.templateName}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{submission.instructorName}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{submission.className}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{submission.subject}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {submission.publishedAt ? new Date(submission.publishedAt).toLocaleDateString() : 'Not yet'}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            submission.status === 'published' 
                              ? 'bg-green-100 text-green-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {submission.status === 'published' ? '✅ Published' : '📋 Ready'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePreviewTemplate(submission);
                              }}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-1"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              Preview
                            </button>
                            {submission.status === 'confirmed' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  publishTemplate(submission);
                                }}
                                disabled={publishingIds.has(submission.id)}
                                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                              >
                                {publishingIds.has(submission.id) ? 'Publishing...' : 'Publish Now'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Student Report Cards View */
        <div className="space-y-4">
          {filteredReportCards.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
              <svg className="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No report cards found</h3>
              <p className="text-slate-600">Try adjusting your search or filter criteria</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Student</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Class/Grade</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Subject</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Template</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Academic Year</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Published</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Published By</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredReportCards.map(card => (
                      <tr key={card.id} className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => handlePreviewReportCard(card)}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold text-sm">
                              {card.studentName.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div>
                              <div className="font-medium text-slate-900">{card.studentName}</div>
                              <div className="text-xs text-slate-500">ID: {card.studentId}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-slate-900">{card.className}</div>
                          <div className="text-xs text-slate-500">Grade {card.gradeLevel}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">{card.subject}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{card.templateName}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{card.academicYear}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {new Date(card.publishedAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">{card.publishedByName}</td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePreviewReportCard(card);
                            }}
                            className="px-3 py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            Preview
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
