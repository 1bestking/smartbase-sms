



import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
// FIX: Corrected import path for Assignment type.
import { Assignment } from '../../types';

interface AssignmentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (assignment: Assignment) => void;
  assignment: Assignment | null;
  defaultSubject?: string;
}

const AssignmentFormModal: React.FC<AssignmentFormModalProps> = ({ isOpen, onClose, onSave, assignment, defaultSubject }) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(defaultSubject || '');
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (assignment) {
      setTitle(assignment.title);
      setSubject(assignment.subject);
      // Format date for input type="date"
      try {
        const date = new Date(assignment.dueDate);
        const formattedDate = date.toISOString().split('T')[0];
        setDueDate(formattedDate);
      } catch (e) {
        setDueDate('');
      }
      setDescription(assignment.feedback || ''); // Re-using feedback field for description
    } else {
      setTitle('');
      setSubject(defaultSubject || '');
      setDueDate('');
      setDescription('');
    }
  }, [assignment, isOpen, defaultSubject]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newAssignment: Assignment = {
      id: assignment ? assignment.id : `asgn-${Date.now()}`,
      title,
      subject,
      dueDate: new Date(dueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      status: 'Pending',
      feedback: description
    };
    onSave(newAssignment);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={assignment ? 'Edit Assignment' : 'Create New Assignment'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Title" value={title} onChange={e => setTitle(e.target.value)} required />
        <Input label="Subject" value={subject} onChange={e => setSubject(e.target.value)} required />
        <Input label="Due Date" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required />
        <Textarea label="Description / Instructions" value={description} onChange={e => setDescription(e.target.value)} rows={5} />
        <div className="flex justify-end pt-2">
            <Button type="button" variant="secondary" onClick={onClose} className="mr-2">Cancel</Button>
            <Button type="submit">Save Assignment</Button>
        </div>
      </form>
    </Modal>
  );
};

export default AssignmentFormModal;