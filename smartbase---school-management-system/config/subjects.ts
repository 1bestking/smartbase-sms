import { Subject } from '../types';

/**
 * Predefined subjects for school management system
 * These can be extended by individual schools through their admin panel
 */

export interface SubjectDefinition {
  name: string;
  code: string;
  category: 'Core' | 'Elective' | 'Language' | 'Arts' | 'Physical Education' | 'Technology';
  description?: string;
  icon?: string;
}

export const DEFAULT_SUBJECTS: SubjectDefinition[] = [
  // Core Subjects
  {
    name: 'Mathematics',
    code: 'MATH',
    category: 'Core',
    description: 'Mathematics and Numeracy',
    icon: '🔢'
  },
  {
    name: 'English Language',
    code: 'ENG',
    category: 'Core',
    description: 'English Language and Literature',
    icon: '📚'
  },
  {
    name: 'Science',
    code: 'SCI',
    category: 'Core',
    description: 'General Science',
    icon: '🔬'
  },
  {
    name: 'Physics',
    code: 'PHY',
    category: 'Core',
    description: 'Physics',
    icon: '⚡'
  },
  {
    name: 'Chemistry',
    code: 'CHEM',
    category: 'Core',
    description: 'Chemistry',
    icon: '⚗️'
  },
  {
    name: 'Biology',
    code: 'BIO',
    category: 'Core',
    description: 'Biology',
    icon: '🧬'
  },
  {
    name: 'Social Studies',
    code: 'SOC',
    category: 'Core',
    description: 'Social Studies and Civics',
    icon: '🌍'
  },
  {
    name: 'History',
    code: 'HIST',
    category: 'Core',
    description: 'History',
    icon: '📜'
  },
  {
    name: 'Geography',
    code: 'GEO',
    category: 'Core',
    description: 'Geography',
    icon: '🗺️'
  },
  
  // Languages
  {
    name: 'French',
    code: 'FRE',
    category: 'Language',
    description: 'French Language',
    icon: '🇫🇷'
  },
  {
    name: 'Spanish',
    code: 'SPA',
    category: 'Language',
    description: 'Spanish Language',
    icon: '🇪🇸'
  },
  {
    name: 'Kiswahili',
    code: 'KIS',
    category: 'Language',
    description: 'Kiswahili Language',
    icon: '🗣️'
  },
  
  // Arts
  {
    name: 'Art & Design',
    code: 'ART',
    category: 'Arts',
    description: 'Visual Arts and Design',
    icon: '🎨'
  },
  {
    name: 'Music',
    code: 'MUS',
    category: 'Arts',
    description: 'Music Theory and Practice',
    icon: '🎵'
  },
  {
    name: 'Drama',
    code: 'DRA',
    category: 'Arts',
    description: 'Drama and Theatre Arts',
    icon: '🎭'
  },
  
  // Physical Education
  {
    name: 'Physical Education',
    code: 'PE',
    category: 'Physical Education',
    description: 'Physical Education and Sports',
    icon: '⚽'
  },
  {
    name: 'Health Education',
    code: 'HE',
    category: 'Physical Education',
    description: 'Health and Wellness',
    icon: '🏥'
  },
  
  // Technology
  {
    name: 'Computer Science',
    code: 'CS',
    category: 'Technology',
    description: 'Computer Science and ICT',
    icon: '💻'
  },
  {
    name: 'Information Technology',
    code: 'IT',
    category: 'Technology',
    description: 'Information Technology',
    icon: '🖥️'
  },
  
  // Electives
  {
    name: 'Business Studies',
    code: 'BUS',
    category: 'Elective',
    description: 'Business and Economics',
    icon: '💼'
  },
  {
    name: 'Economics',
    code: 'ECON',
    category: 'Elective',
    description: 'Economics',
    icon: '📈'
  },
  {
    name: 'Accounting',
    code: 'ACC',
    category: 'Elective',
    description: 'Accounting and Finance',
    icon: '💰'
  },
  {
    name: 'Religious Studies',
    code: 'RS',
    category: 'Elective',
    description: 'Religious Education',
    icon: '🙏'
  },
  {
    name: 'Home Science',
    code: 'HS',
    category: 'Elective',
    description: 'Home Science and Nutrition',
    icon: '👨‍🍳'
  },
  {
    name: 'Agriculture',
    code: 'AGR',
    category: 'Elective',
    description: 'Agriculture and Farming',
    icon: '🌾'
  }
];

/**
 * Get subjects by category
 */
export const getSubjectsByCategory = (category: SubjectDefinition['category']): SubjectDefinition[] => {
  return DEFAULT_SUBJECTS.filter(subject => subject.category === category);
};

/**
 * Get all subject categories
 */
export const getAllCategories = (): SubjectDefinition['category'][] => {
  return Array.from(new Set(DEFAULT_SUBJECTS.map(s => s.category)));
};

/**
 * Search subjects by name or code
 */
export const searchSubjects = (query: string): SubjectDefinition[] => {
  const lowerQuery = query.toLowerCase();
  return DEFAULT_SUBJECTS.filter(
    subject => 
      subject.name.toLowerCase().includes(lowerQuery) || 
      subject.code.toLowerCase().includes(lowerQuery)
  );
};

/**
 * Get subject by code
 */
export const getSubjectByCode = (code: string): SubjectDefinition | undefined => {
  return DEFAULT_SUBJECTS.find(subject => subject.code === code);
};

/**
 * Core subjects that are typically mandatory
 */
export const CORE_SUBJECTS = DEFAULT_SUBJECTS.filter(s => s.category === 'Core');

/**
 * Grade level subject recommendations
 */
export const GRADE_SUBJECT_RECOMMENDATIONS: Record<number, string[]> = {
  7: ['Mathematics', 'English Language', 'Science', 'Social Studies', 'Kiswahili', 'Physical Education'],
  8: ['Mathematics', 'English Language', 'Science', 'Social Studies', 'Kiswahili', 'Physical Education', 'Computer Science'],
  9: ['Mathematics', 'English Language', 'Physics', 'Chemistry', 'Biology', 'History', 'Geography', 'Kiswahili'],
  10: ['Mathematics', 'English Language', 'Physics', 'Chemistry', 'Biology', 'History', 'Geography', 'Business Studies']
};

/**
 * Get recommended subjects for a grade level
 */
export const getRecommendedSubjects = (gradeLevel: number): SubjectDefinition[] => {
  const recommendedNames = GRADE_SUBJECT_RECOMMENDATIONS[gradeLevel] || [];
  return DEFAULT_SUBJECTS.filter(subject => recommendedNames.includes(subject.name));
};
