import React, { useState } from 'react';
import { SpreadsheetTemplate } from '../../hooks/useSpreadsheetTemplates';
import { useTeacherAssignments } from '../../hooks/useTeacherAssignments';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import toast from 'react-hot-toast';

interface SimpleTemplateAssignModalProps {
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

const SimpleTemplateAssignModal: React.FC<SimpleTemplateAssignModalProps> = ({
  isOpen,
  onClose,
  template,
  currentUser
}) => {
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [assigning, setAssigning] = useState(false);

  // Fetch teacher's assigned classes
  const { assignedClasses, loading: classesLoading } = useTeacherAssignments(
    currentUser.id,
    currentUser.schoolId
  );

  // Get selected class info
  const classInfo = assignedClasses.find(c => c.classId === selectedClass);

  const handleAssign = async () => {
    if (!selectedClass || !selectedSubject) {
      toast.error('Please select both class and subject');
      return;
    }

    if (!classInfo) return;

    setAssigning(true);
    try {
      // Save template assignment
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
        isActive: true,
        assignedBy: currentUser.id
      });

      toast.success(`Template "${template.name}" assigned to ${classInfo.className} - ${selectedSubject}!`);
      toast.success('Go to Gradebook to enter grades', { duration: 4000 });
      onClose();
    } catch (error) {
      console.error('Error assigning template:', error);
      toast.error('Failed to assign template');
    } finally {
      setAssigning(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Assign Template: ${template.name}`}
      size="lg"
    >
      <div className="space-y-6">
        <p className="text-gray-600">
          Select the class and subject where you want to use this template. 
          After assigning, go to <strong>Gradebook</strong> to enter grades.
        </p>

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

        {/* Instructions */}
        {selectedClass && selectedSubject && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Next step:</strong> After assigning, go to the <strong>Gradebook</strong> tab, 
              select <strong>{classInfo?.className}</strong> and <strong>{selectedSubject}</strong>, 
              and you'll see this template ready for grade entry.
            </p>
          </div>
        )}

        {/* Template Preview */}
        {template.previewUrl && (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
              <p className="text-sm font-medium text-gray-700">Template Preview</p>
            </div>
            <div className="p-4 bg-white max-h-48 overflow-auto">
              <img src={template.previewUrl} alt="Template preview" className="w-full" />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="secondary" onClick={onClose} disabled={assigning}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleAssign}
            disabled={!selectedClass || !selectedSubject || assigning}
          >
            {assigning ? 'Assigning...' : 'Assign Template'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default SimpleTemplateAssignModal;
