import React, { useState, useEffect } from 'react';
import { SpreadsheetTemplate } from '../../hooks/useSpreadsheetTemplates';
import { useTeacherAssignments } from '../../hooks/useTeacherAssignments';
import { collection, query, where, getDocs, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import toast from 'react-hot-toast';
import { gradeSubmissionService, StudentGrade } from '../../src/services/gradeSubmission.service';

interface TemplateAssignmentGradeEntryProps {
  isOpen: boolean;
  onClose: () => void;
  template: SpreadsheetTemplate;
  currentUser: {
    id: string;
    schoolId: string;
    firstName: string;
    lastName: string;
  };
}

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  rollNumber?: string;
  grade: number;
  section?: string;
}

interface TemplateField {
  name: string;
  label: string;
  maxScore?: number;
  type?: string;
}

const TemplateAssignmentGradeEntry: React.FC<TemplateAssignmentGradeEntryProps> = ({
  isOpen,
  onClose,
  template,
  currentUser
}) => {
  console.log('🎭 TemplateAssignmentGradeEntry rendered:', {
    isOpen,
    templateName: template.name,
    currentUser
  });
  
  const [step, setStep] = useState<'select' | 'grid'>('select');
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [students, setStudents] = useState<Student[]>([]);
  const [gradeData, setGradeData] = useState<Record<string, Record<string, any>>>({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fetch teacher's assigned classes
  const { assignedClasses, loading: classesLoading } = useTeacherAssignments(
    currentUser.id,
    currentUser.schoolId
  );

  // Get selected class info
  const classInfo = assignedClasses.find(c => c.classId === selectedClass);

  // Reset when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setStep('select');
      setSelectedClass('');
      setSelectedSubject('');
      setStudents([]);
      setGradeData({});
    }
  }, [isOpen]);

  // Fetch students when class is selected
  useEffect(() => {
    const fetchStudents = async () => {
      if (!selectedClass || !classInfo) return;

      setLoading(true);
      try {
        const studentsQuery = query(
          collection(db, 'users'),
          where('schoolId', '==', currentUser.schoolId),
          where('role', '==', 'student'),
          where('grade', '==', classInfo.grade)
        );

        const snapshot = await getDocs(studentsQuery);
        const studentData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Student));

        // Sort by roll number or name
        studentData.sort((a, b) => {
          if (a.rollNumber && b.rollNumber) {
            return a.rollNumber.localeCompare(b.rollNumber);
          }
          return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
        });

        setStudents(studentData);
        
        // Initialize grade data
        const initialGrades: Record<string, Record<string, any>> = {};
        studentData.forEach(student => {
          initialGrades[student.id] = {};
        });
        setGradeData(initialGrades);
      } catch (error) {
        console.error('Error fetching students:', error);
        toast.error('Failed to load students');
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [selectedClass, classInfo, currentUser.schoolId]);

  const handleProceedToGrid = () => {
    if (!selectedClass || !selectedSubject) {
      toast.error('Please select both class and subject');
      return;
    }
    setStep('grid');
  };

  const handleGradeChange = (studentId: string, field: string, value: any) => {
    setGradeData(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value
      }
    }));
  };

  const handleSubmitGrades = async () => {
    if (!classInfo) return;

    // Check if at least some grades are entered
    const hasGrades = Object.values(gradeData).some(grades => 
      Object.keys(grades).length > 0
    );

    if (!hasGrades) {
      toast.error('Please enter grades for at least one student');
      return;
    }

    setSubmitting(true);
    try {
      const studentGrades: StudentGrade[] = students.map(student => ({
        studentId: student.id,
        studentName: `${student.firstName} ${student.lastName}`,
        grades: gradeData[student.id] || {}
      }));

      await gradeSubmissionService.submitGrades({
        teacherId: currentUser.id,
        teacherName: `${currentUser.firstName} ${currentUser.lastName}`,
        schoolId: currentUser.schoolId,
        classId: classInfo.classId,
        className: classInfo.className,
        grade: classInfo.grade,
        section: '',
        subject: selectedSubject,
        templateId: template.id,
        templateName: template.name,
        studentGrades,
        academicYear: new Date().getFullYear().toString()
      });

      // Also save the template assignment
      await addDoc(collection(db, 'teacherTemplateAssignments'), {
        teacherId: currentUser.id,
        schoolId: currentUser.schoolId,
        templateId: template.id,
        templateName: template.name,
        classId: classInfo.classId,
        className: classInfo.className,
        grade: classInfo.grade,
        subject: selectedSubject,
        assignedAt: Timestamp.now(),
        isActive: true
      });

      toast.success('Template assigned and grades submitted for approval!');
      onClose();
    } catch (error) {
      console.error('Error submitting grades:', error);
      toast.error('Failed to submit grades');
    } finally {
      setSubmitting(false);
    }
  };

  const getTemplateFields = (): TemplateField[] => {
    if (!template.templateData?.fields) {
      // Fallback to elements if fields not available
      if (template.elements) {
        return template.elements
          .filter(el => el.type === 'text' && el.text?.includes('Score'))
          .map(el => ({
            name: el.text?.toLowerCase().replace(/\s+/g, '_') || 'field',
            label: el.text || 'Field',
            maxScore: 100
          }));
      }
      return [];
    }
    return template.templateData.fields;
  };

  const templateFields = getTemplateFields();

  const renderClassSubjectSelection = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold mb-4">Assign Template: {template.name}</h3>
        <p className="text-gray-600 mb-6">
          Select the class and subject you want to assign this template to, then proceed to enter grades.
        </p>
      </div>

      {/* Class Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Class *
        </label>
        {classesLoading ? (
          <div className="text-gray-500">Loading classes...</div>
        ) : assignedClasses.length === 0 ? (
          <div className="text-gray-500">No classes assigned to you yet</div>
        ) : (
          <select
            value={selectedClass}
            onChange={(e) => {
              setSelectedClass(e.target.value);
              setSelectedSubject('');
            }}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">-- Select a class --</option>
            {assignedClasses.map(cls => (
              <option key={cls.classId} value={cls.classId}>
                {cls.className} (Grade {cls.grade})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Subject Selection */}
      {selectedClass && classInfo && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Subject *
          </label>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">-- Select a subject --</option>
            {classInfo.subjects.map((subject, idx) => {
              const subjectName = typeof subject === 'string' ? subject : subject.subjectName;
              return (
                <option key={idx} value={subjectName}>
                  {subjectName}
                </option>
              );
            })}
          </select>
        </div>
      )}

      {/* Template Preview */}
      {template.previewUrl && (
        <div className="mt-6 border border-gray-200 rounded-lg overflow-hidden">
          <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
            <p className="text-sm font-medium text-gray-700">Template Preview</p>
          </div>
          <div className="p-4 bg-white max-h-64 overflow-auto">
            <img src={template.previewUrl} alt="Template preview" className="w-full" />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleProceedToGrid}
          disabled={!selectedClass || !selectedSubject}
        >
          Proceed to Grade Entry →
        </Button>
      </div>
    </div>
  );

  const renderGradeGrid = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold">Grade Entry: {template.name}</h3>
          <p className="text-sm text-gray-600 mt-1">
            {classInfo?.className} • {selectedSubject} • {students.length} students
          </p>
        </div>
        <Button variant="secondary" onClick={() => setStep('select')} size="sm">
          ← Back to Selection
        </Button>
      </div>

      {/* Grade Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="text-gray-600">Loading students...</div>
        </div>
      ) : students.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-600">No students found in this class</p>
        </div>
      ) : (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          {/* Grid Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
            <div className="grid gap-4 p-4" style={{
              gridTemplateColumns: `250px repeat(${templateFields.length}, minmax(120px, 1fr))`
            }}>
              <div className="font-semibold">Student Name</div>
              {templateFields.map((field, idx) => (
                <div key={idx} className="font-semibold text-center">
                  <div>{field.label}</div>
                  {field.maxScore && (
                    <div className="text-xs text-blue-100">Max: {field.maxScore}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Grid Body */}
          <div className="bg-white max-h-[500px] overflow-y-auto">
            {students.map((student, studentIdx) => (
              <div
                key={student.id}
                className={`grid gap-4 p-4 border-b border-gray-200 hover:bg-blue-50 transition-colors ${
                  studentIdx % 2 === 0 ? 'bg-gray-50' : 'bg-white'
                }`}
                style={{
                  gridTemplateColumns: `250px repeat(${templateFields.length}, minmax(120px, 1fr))`
                }}
              >
                {/* Student Name */}
                <div className="flex items-center">
                  <div>
                    <div className="font-medium text-gray-900">
                      {student.firstName} {student.lastName}
                    </div>
                    {student.rollNumber && (
                      <div className="text-xs text-gray-500">Roll: {student.rollNumber}</div>
                    )}
                  </div>
                </div>

                {/* Grade Inputs */}
                {templateFields.map((field, fieldIdx) => (
                  <div key={fieldIdx} className="flex items-center justify-center">
                    <input
                      type="number"
                      min="0"
                      max={field.maxScore || 100}
                      value={gradeData[student.id]?.[field.name] || ''}
                      onChange={(e) => handleGradeChange(student.id, field.name, e.target.value)}
                      className="w-full px-3 py-2 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submit Actions */}
      <div className="flex justify-between items-center pt-4 border-t">
        <div className="text-sm text-gray-600">
          <p className="font-medium">Ready to submit?</p>
          <p>Grades will be sent to admin for approval</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmitGrades}
            disabled={submitting}
            className="bg-green-600 hover:bg-green-700"
          >
            {submitting ? 'Submitting...' : 'Submit for Approval'}
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title=""
      size="4xl"
    >
      {step === 'select' ? renderClassSubjectSelection() : renderGradeGrid()}
    </Modal>
  );
};

export default TemplateAssignmentGradeEntry;
