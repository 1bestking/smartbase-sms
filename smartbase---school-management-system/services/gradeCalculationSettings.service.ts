import { collection, doc, getDoc, setDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { db } from '../src/config/firebase';
import { GradeCalculationSettings } from '../types/academics';

/**
 * Get grade calculation settings for a school
 */
export const getSchoolGradeSettings = async (schoolId: string): Promise<GradeCalculationSettings | null> => {
  try {
    const settingsRef = doc(db, 'gradeCalculationSettings', schoolId);
    const settingsDoc = await getDoc(settingsRef);
    
    if (settingsDoc.exists()) {
      return { id: settingsDoc.id, ...settingsDoc.data() } as GradeCalculationSettings;
    }
    
    // Return default settings if none exist
    return {
      id: schoolId,
      schoolId,
      calculationMethod: 'simple_average',
      passingThreshold: 70,
      failingThreshold: 69,
      roundingRule: 'round',
      decimalPlaces: 1,
      updatedAt: new Date().toISOString(),
      updatedBy: 'system'
    };
  } catch (error) {
    console.error('Error fetching grade calculation settings:', error);
    throw error;
  }
};

/**
 * Update grade calculation settings for a school
 */
export const updateSchoolGradeSettings = async (
  schoolId: string,
  settings: Partial<GradeCalculationSettings>,
  updatedBy: string
): Promise<void> => {
  try {
    const settingsRef = doc(db, 'gradeCalculationSettings', schoolId);
    
    await setDoc(settingsRef, {
      ...settings,
      schoolId,
      updatedAt: serverTimestamp(),
      updatedBy
    }, { merge: true });
    
    console.log('✅ Grade calculation settings updated for school:', schoolId);
  } catch (error) {
    console.error('❌ Error updating grade calculation settings:', error);
    throw error;
  }
};

/**
 * Calculate final grade based on school settings
 */
export const calculateFinalGrade = (
  grades: number[],
  settings: GradeCalculationSettings
): number => {
  if (grades.length === 0) return 0;
  
  let workingGrades = [...grades];
  
  // Apply drop lowest/highest if configured
  if (settings.calculationMethod === 'drop_lowest' && settings.dropCount) {
    workingGrades.sort((a, b) => a - b);
    workingGrades = workingGrades.slice(settings.dropCount);
  } else if (settings.calculationMethod === 'drop_highest' && settings.dropCount) {
    workingGrades.sort((a, b) => b - a);
    workingGrades = workingGrades.slice(settings.dropCount);
  }
  
  // Calculate average
  let average: number;
  
  if (settings.calculationMethod === 'weighted_average' && settings.weightedColumns) {
    // Weighted average calculation
    let totalWeightedScore = 0;
    let totalWeight = 0;
    
    workingGrades.forEach((grade, index) => {
      const weightConfig = settings.weightedColumns?.find(w => w.columnIndex === index);
      const weight = weightConfig?.weight || 1;
      totalWeightedScore += grade * weight;
      totalWeight += weight;
    });
    
    average = totalWeight > 0 ? totalWeightedScore / totalWeight : 0;
  } else {
    // Simple average
    average = workingGrades.reduce((sum, g) => sum + g, 0) / workingGrades.length;
  }
  
  // Apply rounding rule
  switch (settings.roundingRule) {
    case 'round_up':
      return Math.ceil(average * Math.pow(10, settings.decimalPlaces)) / Math.pow(10, settings.decimalPlaces);
    case 'round_down':
      return Math.floor(average * Math.pow(10, settings.decimalPlaces)) / Math.pow(10, settings.decimalPlaces);
    case 'no_rounding':
      return average;
    case 'round':
    default:
      return Math.round(average * Math.pow(10, settings.decimalPlaces)) / Math.pow(10, settings.decimalPlaces);
  }
};
