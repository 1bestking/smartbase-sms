import React, { useState, useMemo, useEffect } from 'react';
import { GradeSubmission, SavedTemplate, Instructor, SchoolClass, CanvasElement, Student, TableElementProps, TableCell } from '../../../types/academics';
import { TemplateDesigner } from './TemplateDesigner';
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../src/config/firebase';
import toast from 'react-hot-toast';

interface GradeSubmissionsProps {
    submissions: GradeSubmission[];
    templates: SavedTemplate[];
    instructors: Instructor[];
    classes: SchoolClass[];
    students: Student[];
    onConfirm: (submissionId: string) => void;
    schoolId?: string;
}

export const GradeSubmissions: React.FC<GradeSubmissionsProps> = ({ submissions, templates, instructors, classes, students, onConfirm, schoolId }) => {
    const [previewingSubmission, setPreviewingSubmission] = useState<GradeSubmission | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [realtimeSubmissions, setRealtimeSubmissions] = useState<any[]>([]);
    const [loadingRealtime, setLoadingRealtime] = useState(true);
    const [rejectingSubmission, setRejectingSubmission] = useState<GradeSubmission | null>(null);
    const [rejectionNote, setRejectionNote] = useState('');
    const [isRejecting, setIsRejecting] = useState(false);

    // Set up real-time listener for grade submissions
    useEffect(() => {
        if (!schoolId) {
            setLoadingRealtime(false);
            return;
        }

        console.log('📡 Setting up real-time listener for grade submissions...');
        
        const submissionsRef = collection(db, 'gradeSubmissions');
        const q = query(
            submissionsRef,
            where('schoolId', '==', schoolId),
            where('status', '==', 'submitted'),
            orderBy('submittedAt', 'desc')
        );

        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                const submissionsData = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data(),
                }));
                console.log(`✅ Loaded ${submissionsData.length} real-time submissions`);
                setRealtimeSubmissions(submissionsData);
                setLoadingRealtime(false);
            },
            (error) => {
                console.error('❌ Error in submissions listener:', error);
                setLoadingRealtime(false);
            }
        );

        return () => {
            console.log('🧹 Cleaning up submissions listener');
            unsubscribe();
        };
    }, [schoolId]);

    // Use real-time submissions if available, otherwise fallback to prop submissions
    const allSubmissions = realtimeSubmissions.length > 0 ? realtimeSubmissions : submissions;

    const pendingSubmissions = useMemo(() => {
        return allSubmissions.filter((s: any) => s.status === 'submitted');
    }, [allSubmissions]);

    const getSubmissionDetails = (submission: GradeSubmission) => {
        return {
            templateName: templates.find(t => t.id === submission.templateId)?.name || 'Unknown Template',
            instructorName: instructors.find(i => i.id === submission.instructorId)?.name || 'Unknown Instructor',
            className: classes.find(c => c.id === submission.classId)?.name || 'Unknown Class',
        };
    };
    
    // Generates a preview of a filled-out grade sheet based on a template and submission data.
    /**
     * Deserialize table elements from Firestore format
     */
    const deserializeTableElements = (elements: any[]): CanvasElement[] => {
        if (!elements || !Array.isArray(elements)) return [];
        
        return elements.map(element => {
            if (element.type === 'table' && element._rowCount !== undefined) {
                const rows: TableCell[][] = [];
                for (let i = 0; i < element._rowCount; i++) {
                    rows[i] = [];
                }
                
                if (Array.isArray(element.data)) {
                    element.data.forEach((cell: any) => {
                        const { _row, _col, ...cellData } = cell;
                        if (_row !== undefined && _col !== undefined && rows[_row]) {
                            rows[_row][_col] = cellData;
                        }
                    });
                }
                
                const { _rowCount, _colCount, ...restElement } = element;
                return { ...restElement, data: rows } as TableElementProps;
            }
            return element as CanvasElement;
        });
    };

    const generatePreviewElements = (submission: any): CanvasElement[] => {
        // Use the templateElements from the submission (already filled by teacher)
        if (submission.templateElements && Array.isArray(submission.templateElements) && submission.templateElements.length > 0) {
            console.log('📄 Loading submitted template elements:', submission.templateElements.length);
            console.log('📋 Raw submission data (first element):', JSON.stringify(submission.templateElements[0], null, 2));
            
            const deserialized = deserializeTableElements(submission.templateElements);
            console.log('✅ Deserialized elements for preview:', deserialized.length);
            
            // Debug: log table data if present
            deserialized.forEach((el, idx) => {
                console.log(`📋 Element ${idx} type:`, el.type);
                if (el.type === 'table') {
                    const tableEl = el as TableElementProps;
                    console.log(`📊 Table ${idx} has ${tableEl.data?.length || 0} rows and ${tableEl.data?.[0]?.length || 0} columns`);
                    if (tableEl.data && tableEl.data.length > 0) {
                        console.log('📄 Header row (row 0):', JSON.stringify(tableEl.data[0]));
                        if (tableEl.data.length > 1) {
                            console.log('📄 Data row 1:', JSON.stringify(tableEl.data[1]));
                        }
                        if (tableEl.data.length > 2) {
                            console.log('📄 Data row 2:', JSON.stringify(tableEl.data[2]));
                        }
                    }
                }
            });
            
            // CRITICAL: Return the deserialized elements directly - they contain the teacher's filled data
            console.log('🎯 Returning deserialized elements with teacher grades');
            return deserialized;
        }
        
        // Fallback to template if no submitted elements
        console.warn('⚠️ WARNING: No templateElements found in submission!');
        console.warn('   This means teacher grades were NOT saved properly.');
        console.warn('   Submission data:', { 
            hasTemplateElements: !!submission.templateElements,
            isArray: Array.isArray(submission.templateElements),
            length: submission.templateElements?.length,
            submissionKeys: Object.keys(submission)
        });
        
        const template = templates.find(t => t.id === submission.templateId);
        if (!template) {
            console.error('❌ Template not found for submission:', submission.templateId);
            return [];
        }

        let previewElements: CanvasElement[] = JSON.parse(JSON.stringify(template.elements));
        
        // Handle MASTER sheet previews by filling the table with submitted data
        if (template.type === 'master' && submission.submittedData) {
            const tableIndex = previewElements.findIndex(el => el.type === 'table');
            if (tableIndex === -1) return previewElements;

            const tableEl = previewElements[tableIndex] as TableElementProps;
            const headerRow = tableEl.data[0];
            const newTableData: TableCell[][] = [headerRow];
            const newRowHeights = [tableEl.rowHeights[0] || 40];

            submission.submittedData.forEach(studentData => {
                const studentInfo = students.find(s => s.id === studentData.studentId);
                const studentName = studentInfo?.name || 'Unknown Student';

                // This logic assumes the master sheet columns are: ID, Name, Grade1, Grade2, ..., Comments
                const grades = [
                    studentData.grades['1st Period']?.[0] || '',
                    studentData.grades['2nd Period']?.[0] || '',
                    studentData.grades['3rd Period']?.[0] || '',
                    studentData.grades['Final Exam']?.[0] || '',
                ].map(g => ({ content: String(g) }));

                const newRow: TableCell[] = [
                    { content: studentData.studentId },
                    { content: studentName },
                    ...grades,
                    { content: studentData.comments || '' },
                ];
                newTableData.push(newRow);
                newRowHeights.push(40);
            });

            previewElements[tableIndex] = { ...tableEl, data: newTableData, rowHeights: newRowHeights };
            return previewElements;
        }

        // Handle STUDENT sheet previews (original logic, but now using real data if available)
        if (template.type === 'student') {
            const studentData = submission.submittedData?.[0]; // Use first student for preview
            if (!studentData) return previewElements;
            
            const student = students.find(s => s.id === studentData.studentId);

            previewElements = previewElements.map(el => {
                if (el.type === 'text') {
                    if (el.content.includes('Alice Johnson')) return { ...el, content: el.content.replace('Alice Johnson', student?.name || 'N/A') };
                    if (el.content.includes('student-001')) return { ...el, content: el.content.replace('student-001', student?.id || 'N/A') };
                }
                if (el.type === 'table') {
                    const tableEl = el as TableElementProps;
                    const newData = [...tableEl.data];
                    // This is a simplified mapping. A real app would need a more robust way to map submitted grades to the table structure.
                    Object.entries(studentData.grades).forEach(([subject, scores]) => {
                        const rowIndex = newData.findIndex(row => row[0]?.content === subject);
                        if (rowIndex > 0) {
                            scores.forEach((score, i) => {
                                if (newData[rowIndex][i+1]) {
                                    newData[rowIndex][i+1].content = String(score);
                                }
                            });
                        }
                    });
                     // Note: Totals/Averages are not recalculated in this mock.
                    return { ...el, data: newData };
                }
                return el;
            });
        }

        return previewElements;
    }

    // Filter submissions based on search query - MUST be called before any conditional returns
    const filteredSubmissions = useMemo(() => {
        if (!searchQuery.trim()) return pendingSubmissions;
        
        const query = searchQuery.toLowerCase();
        return pendingSubmissions.filter((submission: any) => {
            const templateName = templates.find(t => t.id === submission.templateId)?.name || '';
            const instructorName = instructors.find(i => i.id === submission.instructorId)?.name || submission.instructorName || '';
            const className = classes.find(c => c.id === submission.classId)?.name || submission.className || '';
            const subject = submission.subject || '';
            
            return (
                templateName.toLowerCase().includes(query) ||
                instructorName.toLowerCase().includes(query) ||
                className.toLowerCase().includes(query) ||
                subject.toLowerCase().includes(query)
            );
        });
    }, [pendingSubmissions, searchQuery, templates, instructors, classes]);

    const handleRejectSubmission = async () => {
        if (!rejectingSubmission || !rejectionNote.trim()) {
            toast.error('Please provide a reason for rejection');
            return;
        }

        setIsRejecting(true);
        try {
            const submissionRef = doc(db, 'gradeSubmissions', rejectingSubmission.id);
            await updateDoc(submissionRef, {
                status: 'rejected',
                rejectionNote: rejectionNote.trim(),
                rejectedAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });

            toast.success('Submission rejected. Teacher has been notified.');
            setRejectingSubmission(null);
            setRejectionNote('');
        } catch (error) {
            console.error('Error rejecting submission:', error);
            toast.error('Failed to reject submission. Please try again.');
        } finally {
            setIsRejecting(false);
        }
    };

    const previewElements = previewingSubmission ? generatePreviewElements(previewingSubmission) : [];

    if (previewingSubmission) {
         return (
            <div className="fixed inset-0 bg-slate-800 z-40">
                <div className="h-full w-full relative">
                    <button onClick={() => setPreviewingSubmission(null)} className="absolute top-2 right-2 md:top-4 md:right-4 z-50 bg-white rounded-full p-1.5 md:p-2 text-slate-700 hover:bg-slate-200 shadow-lg">
                        <i data-feather="x" className="w-5 h-5 md:w-6 md:h-6"></i>
                    </button>
                    <div className="bg-slate-100 h-full w-full overflow-hidden">
                        <TemplateDesigner 
                            key={previewingSubmission.id} 
                            initialElements={previewElements} 
                            onSave={() => {}} 
                            readOnly={true}
                            schoolId={schoolId}
                        />
                    </div>
                </div>
            </div>
        )
    }

    if (loadingRealtime) {
        return (
            <div className="flex items-center justify-center py-12 bg-white rounded-lg shadow">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading submissions...</p>
                </div>
            </div>
        );
    }

    if (pendingSubmissions.length === 0) {
        return (
            <div className="text-center py-8 md:py-12 px-4 bg-white rounded-lg shadow">
                <i data-feather="inbox" className="w-12 h-12 md:w-16 md:h-16 mx-auto text-slate-400"></i>
                <h3 className="mt-3 md:mt-4 text-lg md:text-xl font-semibold text-slate-800">All caught up!</h3>
                <p className="mt-1.5 md:mt-2 text-sm md:text-base text-slate-500">There are no new grade submissions to review.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Search Bar */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-4 shadow-md">
                <div className="flex items-center gap-3">
                    <div className="flex-shrink-0">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <input
                        type="text"
                        placeholder="Search by teacher, class, subject, or template..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="flex-1 px-4 py-2.5 border-2 border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="flex-shrink-0 px-3 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg text-sm font-medium text-slate-700 transition-colors"
                        >
                            Clear
                        </button>
                    )}
                </div>
                {searchQuery && (
                    <p className="mt-2 text-sm text-blue-700 font-medium">
                        Found {filteredSubmissions.length} submission{filteredSubmissions.length !== 1 ? 's' : ''}
                    </p>
                )}
            </div>

            {/* Submissions Table */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Template</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Teacher</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Class</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Subject</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Submitted</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                            <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {filteredSubmissions.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-12 text-center">
                                    <div className="text-slate-500">
                                        <svg className="w-12 h-12 mx-auto mb-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                        <p className="font-medium">No submissions found</p>
                                        <p className="text-sm mt-1">Try adjusting your search query</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            filteredSubmissions.map((submission: any) => {
                            const { templateName, instructorName, className } = getSubmissionDetails(submission);
                            const instructor = instructors.find(i => i.id === submission.instructorId);
                            const submittedDate = new Date(submission.submittedAt).toLocaleDateString();
                            const submittedTime = new Date(submission.submittedAt).toLocaleTimeString();

                            const statusBadge = submission.status === 'submitted' 
                                ? 'bg-orange-100 text-orange-800'
                                : submission.status === 'confirmed'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800';
                            
                            return (
                                <tr key={submission.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{templateName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <div className="flex items-center space-x-3">
                                            <div className="flex-shrink-0 h-10 w-10">
                                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                                                    {instructorName.split(' ').map(n => n[0]).join('')}
                                                </div>
                                            </div>
                                            <div>
                                                <div className="font-medium text-slate-900">{instructorName}</div>
                                                <div className="text-xs text-slate-500">Teacher</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{className}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                        <div className="font-medium">{submission.subject || 'N/A'}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                        <div>{submittedDate}</div>
                                        <div className="text-xs text-slate-400">{submittedTime}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusBadge}`}>
                                            {submission.status === 'submitted' ? 'Pending Review' : submission.status}
                                        </span>
                                    </td>
                                    <td className="px-3 md:px-6 py-3 md:py-4 whitespace-nowrap text-right text-xs sm:text-sm font-medium">
                                        <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-2 sm:justify-end">
                                        <button 
                                            onClick={() => setPreviewingSubmission(submission)} 
                                            className="inline-flex items-center justify-center px-2 md:px-3 py-1 border border-slate-300 rounded-md text-slate-700 bg-white hover:bg-slate-50 transition-colors"
                                        >
                                            <i data-feather="eye" className="w-3.5 h-3.5 md:w-4 md:h-4 mr-1"></i>
                                            Preview
                                        </button>
                                        <button 
                                            onClick={() => onConfirm(submission.id)} 
                                            className="inline-flex items-center justify-center px-2 md:px-3 py-1 border border-transparent rounded-md text-white bg-green-600 hover:bg-green-700 transition-colors"
                                        >
                                            <i data-feather="check" className="w-3.5 h-3.5 md:w-4 md:h-4 mr-1"></i>
                                            Approve
                                        </button>
                                        <button 
                                            onClick={() => {
                                                setRejectingSubmission(submission);
                                                setRejectionNote('');
                                            }} 
                                            className="inline-flex items-center justify-center px-2 md:px-3 py-1 border border-transparent rounded-md text-white bg-red-600 hover:bg-red-700 transition-colors"
                                        >
                                            <i data-feather="x" className="w-3.5 h-3.5 md:w-4 md:h-4 mr-1"></i>
                                            Reject
                                        </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        }))}
                    </tbody>
                </table>
            </div>
            </div>

            {/* Rejection Modal */}
            {rejectingSubmission && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xl font-bold text-slate-900">Reject Submission</h3>
                                <button
                                    onClick={() => {
                                        setRejectingSubmission(null);
                                        setRejectionNote('');
                                    }}
                                    className="text-slate-400 hover:text-slate-600"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            
                            <div className="mb-4">
                                <p className="text-sm text-slate-600 mb-2">
                                    <strong>Teacher:</strong> {instructors.find(i => i.id === rejectingSubmission.instructorId)?.name || rejectingSubmission.instructorName}
                                </p>
                                <p className="text-sm text-slate-600 mb-2">
                                    <strong>Subject:</strong> {rejectingSubmission.subject}
                                </p>
                                <p className="text-sm text-slate-600">
                                    <strong>Class:</strong> {classes.find(c => c.id === rejectingSubmission.classId)?.name || rejectingSubmission.className}
                                </p>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Reason for Rejection <span className="text-red-600">*</span>
                                </label>
                                <textarea
                                    value={rejectionNote}
                                    onChange={(e) => setRejectionNote(e.target.value)}
                                    placeholder="Explain why this submission is being rejected and what the teacher needs to fix..."
                                    rows={5}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                                />
                                {rejectionNote.trim().length > 0 && (
                                    <p className="text-xs text-slate-500 mt-1">
                                        {rejectionNote.trim().length} characters
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => {
                                        setRejectingSubmission(null);
                                        setRejectionNote('');
                                    }}
                                    disabled={isRejecting}
                                    className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleRejectSubmission}
                                    disabled={isRejecting || !rejectionNote.trim()}
                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isRejecting ? '⏳ Rejecting...' : '❌ Reject Submission'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
