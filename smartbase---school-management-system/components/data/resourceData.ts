
// FIX: Corrected import path for Resource type.
import { Resource } from '../../types';

export const resourceData: Resource[] = [
  {
    id: 'res001',
    title: 'Kinetic Energy Formulas.pdf',
    subject: 'Physics',
    type: 'file',
    url: '/path/to/kinetic-energy.pdf',
    uploadedBy: 'Mr. Anderson',
  },
  {
    id: 'res002',
    title: 'Khan Academy: The Great Gatsby',
    subject: 'English',
    type: 'link',
    url: 'https://www.khanacademy.org/humanities/us-history/modern-us/1920s-america/a/the-great-gatsby',
    uploadedBy: 'Ms. Davis',
  },
  {
    id: 'res003',
    title: 'Crash Course: The Industrial Revolution',
    subject: 'History',
    type: 'link',
    url: 'https://www.youtube.com/watch?v=zhL5DCizj5c',
    uploadedBy: 'Dr. Martinez',
  },
  {
    id: 'res004',
    title: 'Algebra II Problem Set 1.docx',
    subject: 'Mathematics',
    type: 'file',
    url: '/path/to/algebra-set1.docx',
    uploadedBy: 'Mrs. Wilson',
  },
  {
    id: 'res005',
    title: 'Cellular Respiration Diagram.png',
    subject: 'Biology',
    type: 'file',
    url: '/path/to/cellular-respiration.png',
    uploadedBy: 'Ms. Garcia',
  },
  {
    id: 'res006',
    title: 'Shakespearean Sonnets Explained',
    subject: 'English',
    type: 'link',
    url: 'https://www.litcharts.com/literary-devices-and-terms/shakespearean-sonnet',
    uploadedBy: 'Ms. Davis',
  }
];