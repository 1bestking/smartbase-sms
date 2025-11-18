// FIX: Corrected import path for GradeSubmission type.
import { GradeSubmission } from '../../types';

export const gradeSubmissionsData: GradeSubmission[] = [
  {
    id: 'sub1',
    studentId: 'S001-SCH01',
    studentName: 'Sophia Miller',
    studentAvatar: 'https://picsum.photos/id/1011/100/100',
    assignmentTitle: 'Essay: The Great Gatsby',
    submissionDate: 'October 17, 2025',
    status: 'Pending',
  },
  {
    id: 'sub2',
    studentId: 'S004-SCH01',
    studentName: 'Liam Rodriguez',
    studentAvatar: 'https://picsum.photos/id/1012/100/100',
    assignmentTitle: 'Renaissance Art History Presentation',
    submissionDate: 'October 21, 2025',
    status: 'Pending',
  },
  {
    id: 'sub3',
    studentId: 'S006-SCH01',
    studentName: 'Noah Williams',
    studentAvatar: 'https://picsum.photos/id/1014/100/100',
    assignmentTitle: 'Algebra II: Problem Set 4',
    submissionDate: 'October 10, 2025',
    status: 'Graded',
    grade: 65,
    feedback: 'Good effort, Noah. Please review the concepts on quadratic equations. Your understanding of linear equations is solid, but you seem to be struggling with more complex functions. Let\'s connect during office hours to go over this.'
  },
   {
    id: 'sub4',
    studentId: 'S005-SCH01',
    studentName: 'Ava Nguyen',
    studentAvatar: 'https://picsum.photos/id/1013/100/100',
    assignmentTitle: 'Cellular Respiration Worksheet',
    submissionDate: 'October 24, 2025',
    status: 'Pending',
  },
];