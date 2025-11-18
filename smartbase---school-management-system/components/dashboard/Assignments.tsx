
import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { Assignment } from '../../types';
import { DocumentTextIcon } from '../icons/DocumentTextIcon';
import AssignmentSubmissionModal from './AssignmentSubmissionModal';
import AIAssignmentHelper from './learners/AIAssignmentHelper';
import AssignmentFeedbackModal from './AssignmentFeedbackModal';
import { SparklesIcon } from '../icons/SparklesIcon';
import { ChatBubbleBottomCenterTextIcon } from '../icons/ChatBubbleBottomCenterTextIcon';
import PersonalTasks from './PersonalTasks';
import { useAssignments } from '../../hooks/useAssignments';
import { useAuth } from '../../src/context/AuthContext';
import Spinner from '../ui/Spinner';


const StatusBadge: React.FC<{ status: Assignment['status'] }> = ({ status }) => {
  const baseClasses = 'px-2.5 py-0.5 text-xs font-medium rounded-full inline-block';
  const statusClasses = {
    Graded: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300',
    Submitted: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300',
  };
  return <span className={`${baseClasses} ${statusClasses[status]}`}>{status}</span>;
};


const Assignments: React.FC = () => {
  const { currentUser } = useAuth();
  const { assignments, loading, error } = useAssignments({ studentId: currentUser?.id });
  const [isSubmissionModalOpen, setIsSubmissionModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isHelperOpen, setIsHelperOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);

  const handleOpenSubmission = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setIsSubmissionModalOpen(true);
  };

  const handleOpenFeedback = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setIsFeedbackModalOpen(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        {selectedAssignment && (
          <AssignmentSubmissionModal
            isOpen={isSubmissionModalOpen}
            onClose={() => setIsSubmissionModalOpen(false)}
            assignment={selectedAssignment}
          />
        )}
        {/* FIX: Corrected a variable name from 'assignment' to 'selectedAssignment' to resolve a 'Cannot find name' error when checking for feedback to display the feedback modal. */}
        {selectedAssignment && selectedAssignment.feedback && (
          <AssignmentFeedbackModal
            isOpen={isFeedbackModalOpen}
            onClose={() => setIsFeedbackModalOpen(false)}
            assignment={selectedAssignment}
          />
        )}
        {isHelperOpen && <AIAssignmentHelper onClose={() => setIsHelperOpen(false)} />}
        <Card className="p-0 overflow-hidden">
          <div className="p-6 flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center">
                <DocumentTextIcon className="w-6 h-6 mr-3 text-primary-500" />
                Assignments
              </h3>
              <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">Track and submit your coursework.</p>
            </div>
            <Button variant="secondary" onClick={() => setIsHelperOpen(true)}>
              <SparklesIcon className="w-5 h-5 mr-2" />
              AI Assignment Helper
            </Button>
          </div>
          {loading ? (
            <div className="p-8 flex justify-center">
              <Spinner size="lg" />
            </div>
          ) : error ? (
            <div className="p-8 text-center text-red-500">
              Error loading assignments: {error}
            </div>
          ) : assignments.length === 0 ? (
            <div className="p-8 text-center text-neutral-500 dark:text-neutral-400">
              No assignments found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-neutral-500 dark:text-neutral-400">
                <thead className="text-xs text-neutral-700 uppercase bg-neutral-50 dark:bg-neutral-700 dark:text-neutral-300">
                  <tr>
                    <th scope="col" className="px-6 py-3">Title</th>
                    <th scope="col" className="px-6 py-3">Subject</th>
                    <th scope="col" className="px-6 py-3">Due Date</th>
                    <th scope="col" className="px-6 py-3 text-center">Status</th>
                    <th scope="col" className="px-6 py-3 text-center">Grade</th>
                    <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((assignment) => (
                    <tr key={assignment.id} className="bg-white dark:bg-neutral-800 border-b dark:border-neutral-700">
                      <th scope="row" className="px-6 py-4 font-medium text-neutral-900 dark:text-white whitespace-nowrap">
                        {assignment.title}
                      </th>
                      <td className="px-6 py-4">{assignment.subject}</td>
                      <td className="px-6 py-4">{assignment.dueDate}</td>
                      <td className="px-6 py-4 text-center"><StatusBadge status={assignment.status} /></td>
                      <td className="px-6 py-4 text-center font-semibold">{assignment.grade ? `${assignment.grade}%` : 'N/A'}</td>
                      <td className="px-6 py-4 text-right">
                        {assignment.status === 'Pending' && <Button size="sm" onClick={() => handleOpenSubmission(assignment)}>Submit</Button>}
                        {assignment.status === 'Graded' && assignment.feedback && 
                          <Button size="sm" variant="secondary" onClick={() => handleOpenFeedback(assignment)}>
                            <ChatBubbleBottomCenterTextIcon className="w-4 h-4 mr-2" />
                            View Feedback
                          </Button>
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
      <div className="lg:col-span-1">
          <PersonalTasks />
      </div>
    </div>
  );
};

export default Assignments;