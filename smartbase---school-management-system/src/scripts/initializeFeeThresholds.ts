/**
 * Fee Threshold Initialization Script
 * 
 * This script helps admins quickly set up standard fee categories for their school.
 * Run this from the browser console or integrate it into your admin setup flow.
 */

import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { FeeCategory } from '../types/feeThreshold';

interface ThresholdTemplate {
  category: FeeCategory;
  categoryLabel: string;
  maximumAmount: number;
  description: string;
  mandatory: boolean;
  allowPartialPayment: boolean;
}

// Standard fee threshold templates for different school types
export const STANDARD_THRESHOLDS: Record<string, ThresholdTemplate[]> = {
  // Primary/Elementary School
  primary: [
    {
      category: 'tuition',
      categoryLabel: 'Tuition Fees',
      maximumAmount: 3000,
      description: 'Annual tuition for primary education',
      mandatory: true,
      allowPartialPayment: true,
    },
    {
      category: 'transport',
      categoryLabel: 'School Transport',
      maximumAmount: 600,
      description: 'Annual bus transportation fees',
      mandatory: false,
      allowPartialPayment: true,
    },
    {
      category: 'meal',
      categoryLabel: 'Meal Plan',
      maximumAmount: 800,
      description: 'Annual cafeteria meal plan',
      mandatory: false,
      allowPartialPayment: true,
    },
    {
      category: 'uniform',
      categoryLabel: 'School Uniform',
      maximumAmount: 200,
      description: 'School uniform and PE kit',
      mandatory: true,
      allowPartialPayment: false,
    },
    {
      category: 'activity',
      categoryLabel: 'Activities & Field Trips',
      maximumAmount: 300,
      description: 'Extracurricular activities and field trips',
      mandatory: false,
      allowPartialPayment: true,
    },
  ],

  // Secondary/High School
  secondary: [
    {
      category: 'tuition',
      categoryLabel: 'Tuition Fees',
      maximumAmount: 5000,
      description: 'Annual tuition for secondary education',
      mandatory: true,
      allowPartialPayment: true,
    },
    {
      category: 'transport',
      categoryLabel: 'School Transport',
      maximumAmount: 800,
      description: 'Annual bus transportation fees',
      mandatory: false,
      allowPartialPayment: true,
    },
    {
      category: 'meal',
      categoryLabel: 'Meal Plan',
      maximumAmount: 1000,
      description: 'Annual cafeteria meal plan',
      mandatory: false,
      allowPartialPayment: true,
    },
    {
      category: 'exam',
      categoryLabel: 'Examination Fees',
      maximumAmount: 400,
      description: 'Internal and external examination fees',
      mandatory: true,
      allowPartialPayment: false,
    },
    {
      category: 'laboratory',
      categoryLabel: 'Laboratory Fees',
      maximumAmount: 500,
      description: 'Science laboratory materials and usage',
      mandatory: true,
      allowPartialPayment: true,
    },
    {
      category: 'library',
      categoryLabel: 'Library Fees',
      maximumAmount: 200,
      description: 'Library access and materials',
      mandatory: true,
      allowPartialPayment: false,
    },
    {
      category: 'technology',
      categoryLabel: 'Technology Fees',
      maximumAmount: 300,
      description: 'Computer lab and technology resources',
      mandatory: true,
      allowPartialPayment: true,
    },
    {
      category: 'sports',
      categoryLabel: 'Sports Program',
      maximumAmount: 400,
      description: 'Sports facilities and equipment',
      mandatory: false,
      allowPartialPayment: true,
    },
    {
      category: 'uniform',
      categoryLabel: 'School Uniform',
      maximumAmount: 250,
      description: 'School uniform, PE kit, and lab coat',
      mandatory: true,
      allowPartialPayment: false,
    },
  ],

  // Boarding School
  boarding: [
    {
      category: 'tuition',
      categoryLabel: 'Tuition Fees',
      maximumAmount: 8000,
      description: 'Annual tuition for boarding school education',
      mandatory: true,
      allowPartialPayment: true,
    },
    {
      category: 'accommodation',
      categoryLabel: 'Boarding & Accommodation',
      maximumAmount: 5000,
      description: 'Dormitory accommodation and utilities',
      mandatory: true,
      allowPartialPayment: true,
    },
    {
      category: 'meal',
      categoryLabel: 'Full Meal Plan',
      maximumAmount: 2500,
      description: 'Three meals per day plus snacks',
      mandatory: true,
      allowPartialPayment: true,
    },
    {
      category: 'exam',
      categoryLabel: 'Examination Fees',
      maximumAmount: 500,
      description: 'Internal and external examination fees',
      mandatory: true,
      allowPartialPayment: false,
    },
    {
      category: 'laboratory',
      categoryLabel: 'Laboratory Fees',
      maximumAmount: 600,
      description: 'Science laboratory materials and usage',
      mandatory: true,
      allowPartialPayment: true,
    },
    {
      category: 'library',
      categoryLabel: 'Library Fees',
      maximumAmount: 250,
      description: 'Library access and materials',
      mandatory: true,
      allowPartialPayment: false,
    },
    {
      category: 'technology',
      categoryLabel: 'Technology Fees',
      maximumAmount: 400,
      description: 'Computer lab and technology resources',
      mandatory: true,
      allowPartialPayment: true,
    },
    {
      category: 'sports',
      categoryLabel: 'Sports & Recreation',
      maximumAmount: 600,
      description: 'Sports facilities, equipment, and activities',
      mandatory: false,
      allowPartialPayment: true,
    },
    {
      category: 'uniform',
      categoryLabel: 'School Uniform',
      maximumAmount: 300,
      description: 'School uniform, PE kit, lab coat, and casual wear',
      mandatory: true,
      allowPartialPayment: false,
    },
    {
      category: 'activity',
      categoryLabel: 'Activities & Excursions',
      maximumAmount: 500,
      description: 'Extracurricular activities and excursions',
      mandatory: false,
      allowPartialPayment: true,
    },
  ],
};

/**
 * Initialize fee thresholds for a school
 */
export async function initializeFeeThresholds(params: {
  schoolId: string;
  schoolType: 'primary' | 'secondary' | 'boarding';
  academicYear: string;
  currency?: string;
  term?: string;
  dueDate?: string;
  createdBy: string;
}): Promise<void> {
  const {
    schoolId,
    schoolType,
    academicYear,
    currency = 'USD',
    term,
    dueDate,
    createdBy,
  } = params;

  const templates = STANDARD_THRESHOLDS[schoolType];

  if (!templates) {
    throw new Error(`Invalid school type: ${schoolType}`);
  }

  const thresholdsRef = collection(db, 'schools', schoolId, 'feeThresholds');

  try {
    const promises = templates.map((template) => {
      return addDoc(thresholdsRef, {
        schoolId,
        category: template.category,
        categoryLabel: template.categoryLabel,
        maximumAmount: template.maximumAmount,
        currency,
        description: template.description,
        mandatory: template.mandatory,
        allowPartialPayment: template.allowPartialPayment,
        dueDate: dueDate || undefined,
        academicYear,
        term: term || undefined,
        status: 'active',
        createdBy,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });

    await Promise.all(promises);

    console.log(
      `✅ Successfully initialized ${templates.length} fee thresholds for ${schoolType} school`
    );
  } catch (error) {
    console.error('Error initializing fee thresholds:', error);
    throw error;
  }
}

/**
 * Example usage - call this from your admin setup page:
 * 
 * import { initializeFeeThresholds } from './scripts/initializeFeeThresholds';
 * 
 * await initializeFeeThresholds({
 *   schoolId: 'school123',
 *   schoolType: 'secondary',
 *   academicYear: '2024-2025',
 *   currency: 'USD',
 *   dueDate: '2024-12-31',
 *   createdBy: adminUser.id,
 * });
 */

export default {
  initializeFeeThresholds,
  STANDARD_THRESHOLDS,
};
