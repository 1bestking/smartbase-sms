import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { db } from '../../../src/config/firebase';
import toast from 'react-hot-toast';

interface TemplateAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: {
    id: string;
    name: string;
    type: string;
    elements?: any[]; // Template structure for immediate assignment
  };
  instructors: Array<{ id: string; name: string; assignedClasses?: (string | number)[] }>;
  classes: Array<{ id: string | number; name: string; grade?: number }>;
  schoolId: string;
  onAssignmentComplete?: () => void;
}

export const TemplateAssignmentModal: React.FC<TemplateAssignmentModalProps> = ({
  isOpen,
  onClose,
  template,
  instructors,
  classes,
  schoolId,
  onAssignmentComplete,
}) => {
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [academicYear, setAcademicYear] = useState('2024/2025');
  const [isAssigning, setIsAssigning] = useState(false);

  const subjects = [
    'Mathematics', 'English', 'Science', 'History', 'Geography',
    'Physics', 'Chemistry', 'Biology', 'Computer Science', 'Art',
    'Music', 'Physical Education', 'Languages', 'Social Studies', 'Economics'
  ];

  if (!isOpen) return null;

  const handleAssign = async () => {
    if (!selectedTeacher || !selectedClass || !selectedSubject) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsAssigning(true);

    try {
      const teacher = instructors.find(t => t.id === selectedTeacher);
      const classObj = classes.find(c => String(c.id) === String(selectedClass));

      if (!teacher || !classObj) {
        throw new Error('Invalid teacher or class selection');
      }

      console.log('📤 Assigning template from Template Library:', {
        templateId: template.id,
        templateName: template.name,
        teacherId: teacher.id,
        teacherName: teacher.name,
        classId: classObj.id,
        className: classObj.name,
        subject: selectedSubject
      });

      // Fetch full template data including elements
      let templateElements = template.elements || [];
      
      if (!templateElements || templateElements.length === 0) {
        console.log('🔍 Fetching template elements from spreadsheetTemplates...');
        const templateRef = doc(db, 'spreadsheetTemplates', template.id);
        const templateSnap = await getDoc(templateRef);
        
        if (templateSnap.exists()) {
          const templateData = templateSnap.data();
          templateElements = templateData.elements || [];
          console.log(`✅ Fetched ${templateElements.length} elements from template`);
        } else {
          console.warn('⚠️ Template not found in spreadsheetTemplates');
        }
      }

      // CRITICAL: Save to 'templateAssignments' collection for real-time gradebook updates
      // This matches what EnhancedGradebook listens to
      const assignmentData = {
        schoolId,
        templateId: template.id,
        templateName: template.name,
        templateType: template.type,
        
        // Teacher/Instructor fields (both for compatibility)
        teacherId: teacher.id,
        teacherName: teacher.name,
        instructorId: teacher.id,         // Gradebook queries by this
        instructorName: teacher.name,
        
        // Class information
        classId: String(classObj.id),
        className: classObj.name,
        grade: classObj.grade,
        
        // Subject
        subject: selectedSubject,         // Gradebook queries by this
        subjectName: selectedSubject,     // Alias for compatibility
        
        // Template structure - CRITICAL for gradebook
        elements: templateElements,       // Original template
        templateElements,                 // Gradebook looks for this field
        
        // Metadata
        academicYear,
        status: 'assigned',
        assignedBy: schoolId,             // Admin who assigned
        assignedByName: 'Admin',
        assignedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isActive: true,
      };

      console.log('💾 Saving to templateAssignments collection for real-time updates');
      console.log('📊 Template elements count:', templateElements.length);
      
      const docRef = await addDoc(collection(db, 'templateAssignments'), assignmentData);
      
      console.log('✅ Template assigned successfully! Document ID:', docRef.id);
      console.log('🎯 Teacher will see this in real-time in their gradebook');

      toast.success(
        `✅ Template assigned to ${teacher.name} for ${classObj.name} - ${selectedSubject}`,
        { duration: 4000, icon: '🎉' }
      );
      
      if (onAssignmentComplete) {
        onAssignmentComplete();
      }
      
      onClose();
    } catch (error) {
      console.error('❌ Error assigning template:', error);
      toast.error('Failed to assign template. Please try again.');
    } finally {
      setIsAssigning(false);
    }
  };

  // Filter classes based on selected teacher's assigned classes
  const availableClasses = selectedTeacher
    ? classes.filter(c => {
        const teacher = instructors.find(t => t.id === selectedTeacher);
        if (!teacher?.assignedClasses || teacher.assignedClasses.length === 0) {
          return true; // Show all if teacher has no specific assignments
        }
        return teacher.assignedClasses.some(ac => String(ac) === String(c.grade) || String(ac) === String(c.id));
      })
    : classes;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Assign Template</h2>
              <p className="text-blue-100 mt-1 text-sm">
                Assign "{template.name}" to a teacher and class
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Template Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{template.name}</h3>
                <p className="text-sm text-gray-600">Type: {template.type}</p>
              </div>
            </div>
          </div>

          {/* Teacher Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Teacher <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedTeacher}
              onChange={(e) => {
                setSelectedTeacher(e.target.value);
                setSelectedClass(''); // Reset class when teacher changes
              }}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              disabled={isAssigning}
            >
              <option value="">Select a teacher...</option>
              {instructors.map(teacher => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.name}
                  {teacher.assignedClasses && teacher.assignedClasses.length > 0 && 
                    ` (Grades: ${teacher.assignedClasses.join(', ')})`
                  }
                </option>
              ))}
            </select>
          </div>

          {/* Class Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Class <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              disabled={!selectedTeacher || isAssigning}
            >
              <option value="">Select a class...</option>
              {availableClasses.map(classObj => (
                <option key={classObj.id} value={classObj.id}>
                  {classObj.name}{classObj.grade ? ` (Grade ${classObj.grade})` : ''}
                </option>
              ))}
            </select>
            {selectedTeacher && availableClasses.length === 0 && (
              <p className="text-sm text-amber-600 mt-1">
                No classes available for this teacher
              </p>
            )}
          </div>

          {/* Subject Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Subject <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              disabled={isAssigning}
            >
              <option value="">Select a subject...</option>
              {subjects.map(subject => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>

          {/* Academic Year */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Academic Year
            </label>
            <input
              type="text"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              placeholder="e.g., 2024/2025"
              disabled={isAssigning}
            />
          </div>

          {/* Assignment Summary */}
          {selectedTeacher && selectedClass && selectedSubject && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-semibold text-green-900 mb-2 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Assignment Summary
              </h4>
              <div className="space-y-1 text-sm text-green-800">
                <p><strong>Teacher:</strong> {instructors.find(t => t.id === selectedTeacher)?.name}</p>
                <p><strong>Class:</strong> {classes.find(c => String(c.id) === String(selectedClass))?.name}</p>
                <p><strong>Subject:</strong> {selectedSubject}</p>
                <p><strong>Year:</strong> {academicYear}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 bg-gray-50 rounded-b-xl">
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              disabled={isAssigning}
              className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleAssign}
              disabled={!selectedTeacher || !selectedClass || !selectedSubject || isAssigning}
              className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isAssigning ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Assigning...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Assign Template
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
