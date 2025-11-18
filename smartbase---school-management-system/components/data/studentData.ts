
// FIX: Removed unused attendance-related type imports after moving data to its own file.
import { Grade, Assignment } from '../../types';

export const assignmentsData: Assignment[] = [
  { id: 'assign1', title: 'Algebra II: Problem Set 5', subject: 'Mathematics', dueDate: 'October 15, 2025', status: 'Graded', grade: 94, feedback: "Excellent work, Sophia! Your solutions were clear and well-reasoned. Keep an eye on your use of significant figures in the final answers." },
  { id: 'assign2', title: 'Lab Report: Projectile Motion', subject: 'Physics', dueDate: 'October 12, 2025', status: 'Graded', grade: 88, feedback: "A solid report. Your data analysis was thorough, but the conclusion could be strengthened by connecting your results back to the initial hypothesis more explicitly." },
  { id: 'assign3', title: 'Essay: The Great Gatsby', subject: 'English', dueDate: 'October 18, 2025', status: 'Submitted' },
  { id: 'assign4', title: 'Renaissance Art History Presentation', subject: 'Art', dueDate: 'October 22, 2025', status: 'Pending' },
  { id: 'assign5', title: 'Cellular Respiration Worksheet', subject: 'Biology', dueDate: 'October 25, 2025', status: 'Pending' },
];