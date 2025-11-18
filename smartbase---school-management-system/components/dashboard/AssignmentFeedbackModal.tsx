import React from 'react';
import Modal from '../ui/Modal';
import { Assignment } from '../../types';
import { ChatBubbleBottomCenterTextIcon } from '../icons/ChatBubbleBottomCenterTextIcon';

interface AssignmentFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  assignment: Assignment;
}

const AssignmentFeedbackModal: React.FC<AssignmentFeedbackModalProps> = ({ isOpen, onClose, assignment }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Teacher Feedback">
      <div>
        <h3 className="font-bold text-lg text-neutral-800 dark:text-neutral-100">{assignment.title}</h3>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">Grade: {assignment.grade}%</p>
        
        <div className="mt-4 p-4 bg-neutral-100 dark:bg-neutral-700/50 rounded-lg">
           <p className="text-sm text-neutral-700 dark:text-neutral-200">{assignment.feedback}</p>
        </div>

      </div>
    </Modal>
  );
};

export default AssignmentFeedbackModal;