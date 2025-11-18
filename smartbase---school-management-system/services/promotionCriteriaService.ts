import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../src/config/firebase';
import { 
  PromotionCriteria, 
  StudentEligibility, 
  EligibilityReason,
  PromotionCriteriaStats 
} from '../src/types/promotionCriteria';

/**
 * Save or update promotion criteria for a grade
 */
export const savePromotionCriteria = async (
  criteria: Omit<PromotionCriteria, 'id' | 'createdAt' | 'updatedAt'>
): Promise<void> => {
  try {
    const criteriaRef = doc(
      db, 
      'schools', 
      criteria.schoolId, 
      'promotionCriteria', 
      `grade_${criteria.grade}`
    );

    const existingDoc = await getDoc(criteriaRef);
    
    await setDoc(criteriaRef, {
      ...criteria,
      updatedAt: serverTimestamp(),
      ...(existingDoc.exists() ? {} : { createdAt: serverTimestamp() })
    });

    console.log(`✅ Saved promotion criteria for grade ${criteria.grade}`);
  } catch (error) {
    console.error('Error saving promotion criteria:', error);
    throw new Error('Failed to save promotion criteria');
  }
};

/**
 * Get promotion criteria for a specific grade
 */
export const getPromotionCriteria = async (
  schoolId: string,
  grade: number
): Promise<PromotionCriteria | null> => {
  try {
    const criteriaRef = doc(
      db, 
      'schools', 
      schoolId, 
      'promotionCriteria', 
      `grade_${grade}`
    );

    const docSnap = await getDoc(criteriaRef);
    
    if (!docSnap.exists()) {
      return null;
    }

    return {
      id: docSnap.id,
      ...docSnap.data()
    } as PromotionCriteria;
  } catch (error) {
    console.error('Error getting promotion criteria:', error);
    return null;
  }
};

/**
 * Extract average value from report card using keyword matching
 */
const extractAverageFromReportCard = (
  reportCard: any,
  keywords: string[]
): { value: number | null; keyword: string | null } => {
  if (!reportCard || !keywords || keywords.length === 0) {
    return { value: null, keyword: null };
  }

  // Normalize keywords for case-insensitive matching
  const normalizedKeywords = keywords.map(k => k.toLowerCase().trim());

  // Search in different possible locations
  const searchLocations = [
    reportCard,
    reportCard.grades,
    reportCard.performance,
    reportCard.summary,
    reportCard.statistics
  ];

  for (const location of searchLocations) {
    if (!location || typeof location !== 'object') continue;

    // Check each field in the location
    for (const [key, value] of Object.entries(location)) {
      const normalizedKey = key.toLowerCase().trim();
      
      // Check if the key matches any keyword
      for (const keyword of normalizedKeywords) {
        if (normalizedKey.includes(keyword) || keyword.includes(normalizedKey)) {
          // Try to extract numeric value
          const numericValue = typeof value === 'number' 
            ? value 
            : typeof value === 'string' 
              ? parseFloat(value) 
              : null;

          if (numericValue !== null && !isNaN(numericValue)) {
            return { 
              value: numericValue, 
              keyword: keywords[normalizedKeywords.indexOf(keyword)] 
            };
          }
        }
      }
    }
  }

  // Fallback: check if there's a "gpa" or "overallGrade" field
  const fallbackFields = ['gpa', 'overallGrade', 'overallAverage', 'totalAverage'];
  for (const field of fallbackFields) {
    const value = reportCard[field];
    if (typeof value === 'number' && !isNaN(value)) {
      return { value, keyword: field };
    }
  }

  return { value: null, keyword: null };
};

/**
 * Calculate attendance percentage for a student
 */
const calculateAttendance = async (
  studentId: string,
  schoolId: string,
  academicYear: string
): Promise<number | null> => {
  try {
    const attendanceQuery = query(
      collection(db, 'attendance'),
      where('studentId', '==', studentId),
      where('schoolId', '==', schoolId),
      where('academicYear', '==', academicYear)
    );

    const snapshot = await getDocs(attendanceQuery);
    
    if (snapshot.empty) {
      return null;
    }

    let totalDays = 0;
    let presentDays = 0;

    snapshot.forEach(doc => {
      const data = doc.data();
      totalDays++;
      if (data.status === 'present') {
        presentDays++;
      }
    });

    return totalDays > 0 ? (presentDays / totalDays) * 100 : null;
  } catch (error) {
    console.error('Error calculating attendance:', error);
    return null;
  }
};

/**
 * Validate student against promotion criteria
 */
export const validateStudentEligibility = async (
  studentId: string,
  studentName: string,
  grade: number,
  schoolId: string,
  academicYear: string,
  reportCard: any,
  criteria: PromotionCriteria
): Promise<StudentEligibility> => {
  const reasons: EligibilityReason[] = [];
  let isEligible = true;

  // 1. Extract average using keyword matching
  const { value: calculatedAverage, keyword: matchedKeyword } = extractAverageFromReportCard(
    reportCard,
    criteria.averageKeywords
  );

  // 2. Calculate attendance
  const calculatedAttendance = await calculateAttendance(studentId, schoolId, academicYear);

  // 3. Check average requirement
  if (calculatedAverage !== null) {
    const averagePassed = calculatedAverage >= criteria.minimumAverage;
    reasons.push({
      type: 'average',
      passed: averagePassed,
      message: averagePassed 
        ? `Average meets requirement (${calculatedAverage.toFixed(1)}% ≥ ${criteria.minimumAverage}%)`
        : `Average below requirement (${calculatedAverage.toFixed(1)}% < ${criteria.minimumAverage}%)`,
      requiredValue: criteria.minimumAverage,
      actualValue: calculatedAverage
    });
    
    if (!averagePassed) {
      isEligible = false;
    }
  } else {
    reasons.push({
      type: 'average',
      passed: false,
      message: `Could not find average in report card using keywords: ${criteria.averageKeywords.join(', ')}`,
      requiredValue: criteria.minimumAverage,
      actualValue: null
    });
    isEligible = false;
  }

  // 4. Check attendance requirement
  if (calculatedAttendance !== null) {
    const attendancePassed = calculatedAttendance >= criteria.minimumAttendance;
    reasons.push({
      type: 'attendance',
      passed: attendancePassed,
      message: attendancePassed
        ? `Attendance meets requirement (${calculatedAttendance.toFixed(1)}% ≥ ${criteria.minimumAttendance}%)`
        : `Attendance below requirement (${calculatedAttendance.toFixed(1)}% < ${criteria.minimumAttendance}%)`,
      requiredValue: criteria.minimumAttendance,
      actualValue: calculatedAttendance
    });
    
    if (!attendancePassed) {
      isEligible = false;
    }
  } else {
    reasons.push({
      type: 'attendance',
      passed: false,
      message: 'No attendance records found',
      requiredValue: criteria.minimumAttendance,
      actualValue: null
    });
    isEligible = false;
  }

  // 5. Check custom rules
  for (const rule of criteria.customRules) {
    if (!rule.enabled) continue;

    const rulePassed = evaluateCustomRule(rule, reportCard);
    reasons.push({
      type: 'rule',
      passed: rulePassed,
      message: rulePassed 
        ? `Custom rule "${rule.name}" passed`
        : `Custom rule "${rule.name}" failed`,
      ruleName: rule.name
    });

    if (criteria.requireAllRules && !rulePassed) {
      isEligible = false;
    } else if (!criteria.requireAllRules && rulePassed) {
      // If ANY rule can pass and this one passed, mark as eligible
      // (but still check other requirements)
    }
  }

  // 6. Add success message if eligible
  if (isEligible) {
    reasons.unshift({
      type: 'success',
      passed: true,
      message: '✅ Student meets all promotion criteria'
    });
  }

  return {
    studentId,
    studentName,
    grade,
    calculatedAverage,
    calculatedAttendance,
    isEligible,
    eligibilityReasons: reasons,
    matchedKeyword,
    reportCardData: reportCard
  };
};

/**
 * Evaluate a custom rule against report card data
 */
const evaluateCustomRule = (rule: any, reportCard: any): boolean => {
  try {
    if (rule.type === 'subject' && rule.subjectId) {
      // Check subject grade
      const subjectGrade = reportCard.subjects?.[rule.subjectId]?.grade;
      if (subjectGrade === undefined) return false;

      switch (rule.condition) {
        case 'minimum':
          return subjectGrade >= (rule.minValue || 0);
        case 'maximum':
          return subjectGrade <= (rule.maxValue || 100);
        case 'range':
          return subjectGrade >= (rule.minValue || 0) && subjectGrade <= (rule.maxValue || 100);
        case 'equals':
          return subjectGrade === rule.targetValue;
        default:
          return false;
      }
    }

    if (rule.type === 'custom' && rule.customField) {
      // Check custom field
      const fieldValue = reportCard[rule.customField];
      if (fieldValue === undefined) return false;

      const numValue = typeof fieldValue === 'number' ? fieldValue : parseFloat(fieldValue);
      if (isNaN(numValue)) return false;

      switch (rule.condition) {
        case 'minimum':
          return numValue >= (rule.minValue || 0);
        case 'maximum':
          return numValue <= (rule.maxValue || 100);
        case 'range':
          return numValue >= (rule.minValue || 0) && numValue <= (rule.maxValue || 100);
        case 'equals':
          return numValue === rule.targetValue;
        default:
          return false;
      }
    }

    return false;
  } catch (error) {
    console.error('Error evaluating custom rule:', error);
    return false;
  }
};

/**
 * Get eligibility statistics for a grade
 */
export const getPromotionStats = async (
  schoolId: string,
  grade: number,
  academicYear: string,
  students: StudentEligibility[]
): Promise<PromotionCriteriaStats> => {
  const eligibleStudents = students.filter(s => s.isEligible).length;
  const ineligibleStudents = students.length - eligibleStudents;

  const validAverages = students
    .map(s => s.calculatedAverage)
    .filter((a): a is number => a !== null);
  
  const validAttendances = students
    .map(s => s.calculatedAttendance)
    .filter((a): a is number => a !== null);

  const averageScore = validAverages.length > 0
    ? validAverages.reduce((sum, a) => sum + a, 0) / validAverages.length
    : 0;

  const averageAttendance = validAttendances.length > 0
    ? validAttendances.reduce((sum, a) => sum + a, 0) / validAttendances.length
    : 0;

  return {
    totalStudents: students.length,
    eligibleStudents,
    ineligibleStudents,
    averageScore,
    averageAttendance
  };
};

/**
 * Get default promotion criteria for a grade
 */
export const getDefaultCriteria = (
  schoolId: string,
  grade: number,
  academicYear: string,
  userId: string
): Omit<PromotionCriteria, 'id' | 'createdAt' | 'updatedAt'> => {
  return {
    schoolId,
    grade,
    academicYear,
    averageKeywords: ['average', 'year average', 'yearly average', 'overall average', 'gpa'],
    minimumAverage: 60,
    minimumAttendance: 75,
    customRules: [],
    autoPromote: false,
    requireAllRules: true,
    createdBy: userId
  };
};
