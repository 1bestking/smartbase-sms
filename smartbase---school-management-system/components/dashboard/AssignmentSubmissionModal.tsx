import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Textarea from '../ui/Textarea';
import { Assignment } from '../../types';
import { ArrowUpTrayIcon } from '../icons/ArrowUpTrayIcon';

interface AssignmentSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  assignment: Assignment;
}

const AssignmentSubmissionModal: React.FC<AssignmentSubmissionModalProps> = ({ isOpen, onClose, assignment }) => {
  const [file, setFile] = useState<File | null>(null);
  const [comments, setComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate submission
    setTimeout(() => {
      console.log('Submitting:', { assignmentId: assignment.id, file, comments });
      setIsSubmitting(false);
      onClose();
    }, 1500);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Submit: ${assignment.title}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">Upload File</label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-neutral-300 dark:border-neutral-600 border-dashed rounded-md">
            <div className="space-y-1 text-center">
              <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-neutral-400" />
              <div className="flex text-sm text-neutral-600 dark:text-neutral-400">
                <label
                  htmlFor="file-upload"
                  className="relative cursor-pointer bg-white dark:bg-neutral-800 rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none"
                >
                  <span>Upload a file</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-500">PNG, JPG, PDF, DOCX up to 10MB</p>
              {file && <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">Selected: {file.name}</p>}
            </div>
          </div>
        </div>
        <Textarea
          label="Comments (Optional)"
          rows={3}
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          placeholder="Add any comments for your teacher..."
        />
        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={isSubmitting || !file}>
            {isSubmitting ? 'Submitting...' : 'Submit Assignment'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AssignmentSubmissionModal;