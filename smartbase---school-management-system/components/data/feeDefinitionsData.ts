// FIX: Corrected import path for FeeDefinition type.
import { FeeDefinition } from '../../types';

export const feeDefinitionsData: FeeDefinition[] = [
  {
    id: 'fee-def-1',
    title: 'Tuition Fee',
    description: 'Annual tuition for the academic year.',
    amount: 5500,
    applicableGrades: 'all',
  },
  {
    id: 'fee-def-2',
    title: 'Uniform Fee',
    description: 'Cost for one set of the standard school uniform.',
    amount: 120,
    applicableGrades: 'all',
  },
  {
    id: 'fee-def-3',
    title: 'Book Fee',
    description: 'Fee for all required textbooks for the year.',
    amount: 250,
    applicableGrades: 'all',
  },
  {
    id: 'fee-def-4',
    title: 'Lab Fee',
    description: 'Required for all students taking science classes.',
    amount: 75,
    applicableGrades: [9, 10, 11, 12],
  },
  {
    id: 'fee-def-5',
    title: 'Senior Trip Fee',
    description: 'Fee for the annual senior class trip.',
    amount: 300,
    applicableGrades: [12],
  },
];