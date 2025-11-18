



// FIX: Corrected import path for Fee and Payment types.
import { Fee, Payment } from '../../types';

export const feesData: Fee[] = [
  { id: 'fee1', description: 'Fall 2025 Tuition', amount: 5500.00, dueDate: 'August 15, 2025', status: 'Paid' },
  { id: 'fee2', description: 'Technology Fee', amount: 150.00, dueDate: 'August 15, 2025', status: 'Paid' },
  { id: 'fee3', description: 'Physics Lab Fee', amount: 75.00, dueDate: 'September 5, 2025', status: 'Due' },
  { id: 'fee4', description: 'Spring 2026 Tuition Deposit', amount: 500.00, dueDate: 'November 1, 2025', status: 'Due' },
  { id: 'fee5', description: 'Library Fine', amount: 15.50, dueDate: 'October 1, 2025', status: 'Overdue' },
];

export const paymentsData: Payment[] = [
  { id: 'pay1', date: 'August 10, 2025', amount: 5650.00, method: 'Credit Card **** 1234', status: 'Completed' },
  { id: 'pay2', date: 'July 2, 2025', amount: 250.00, method: 'Bank Transfer', status: 'Completed' },
];