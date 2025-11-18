import { GradingCustomization, GradeScaleEntry } from '../types';

/**
 * Calculate final grade based on customization settings
 */
export const calculateFinalGrade = (
  scores: { [periodId: string]: number },
  periodWeights: { [periodId: string]: number },
  customization: GradingCustomization
): number => {
  const { calculationMethod, customFormula, roundingMethod, decimalPlaces } = customization;

  let finalScore = 0;

  switch (calculationMethod) {
    case 'weighted':
      finalScore = calculateWeightedAverage(scores, periodWeights);
      break;
    
    case 'average':
      finalScore = calculateArithmeticAverage(scores);
      break;
    
    case 'custom':
      if (customFormula) {
        finalScore = evaluateCustomFormula(customFormula, scores);
      } else {
        finalScore = calculateWeightedAverage(scores, periodWeights);
      }
      break;
    
    default:
      finalScore = calculateWeightedAverage(scores, periodWeights);
  }

  // Apply rounding
  return applyRounding(finalScore, roundingMethod, decimalPlaces);
};

/**
 * Calculate weighted average
 */
export const calculateWeightedAverage = (
  scores: { [periodId: string]: number },
  weights: { [periodId: string]: number }
): number => {
  let totalScore = 0;
  let totalWeight = 0;

  Object.keys(scores).forEach(periodId => {
    const score = scores[periodId];
    const weight = weights[periodId] || 0;
    
    totalScore += score * (weight / 100);
    totalWeight += weight;
  });

  return totalWeight > 0 ? (totalScore / totalWeight) * 100 : 0;
};

/**
 * Calculate arithmetic average
 */
export const calculateArithmeticAverage = (
  scores: { [periodId: string]: number }
): number => {
  const values = Object.values(scores);
  const sum = values.reduce((acc, val) => acc + val, 0);
  return values.length > 0 ? sum / values.length : 0;
};

/**
 * Calculate median score
 */
export const calculateMedian = (
  scores: { [periodId: string]: number }
): number => {
  const values = Object.values(scores).sort((a, b) => a - b);
  const mid = Math.floor(values.length / 2);
  
  if (values.length === 0) return 0;
  if (values.length % 2 === 0) {
    return (values[mid - 1] + values[mid]) / 2;
  }
  return values[mid];
};

/**
 * Evaluate custom formula
 * Supports: +, -, *, /, (), period variables
 * Example: "(period1 * 0.2) + (period2 * 0.3) + (exam * 0.5)"
 */
export const evaluateCustomFormula = (
  formula: string,
  scores: { [periodId: string]: number }
): number => {
  try {
    // Replace period variables with actual scores
    let evaluatedFormula = formula;
    Object.keys(scores).forEach(periodId => {
      const regex = new RegExp(periodId, 'gi');
      evaluatedFormula = evaluatedFormula.replace(regex, scores[periodId].toString());
    });

    // Safety check: only allow numbers, operators, and parentheses
    if (!/^[\d\s+\-*/.()]+$/.test(evaluatedFormula)) {
      throw new Error('Invalid formula characters');
    }

    // Evaluate the formula
    // eslint-disable-next-line no-eval
    const result = eval(evaluatedFormula);
    return typeof result === 'number' ? result : 0;
  } catch (error) {
    console.error('Error evaluating formula:', error);
    return 0;
  }
};

/**
 * Apply rounding to a score
 */
export const applyRounding = (
  score: number,
  method: 'up' | 'down' | 'nearest',
  decimalPlaces: number
): number => {
  const multiplier = Math.pow(10, decimalPlaces);
  
  switch (method) {
    case 'up':
      return Math.ceil(score * multiplier) / multiplier;
    case 'down':
      return Math.floor(score * multiplier) / multiplier;
    case 'nearest':
      return Math.round(score * multiplier) / multiplier;
    default:
      return Math.round(score * multiplier) / multiplier;
  }
};

/**
 * Get letter grade from numeric score
 */
export const getLetterGrade = (
  score: number,
  gradeScale: GradeScaleEntry[]
): GradeScaleEntry | null => {
  const sortedScale = [...gradeScale].sort((a, b) => b.minScore - a.minScore);
  
  for (const entry of sortedScale) {
    if (score >= entry.minScore && score <= entry.maxScore) {
      return entry;
    }
  }
  
  return null;
};

/**
 * Calculate overall average across all subjects
 */
export const calculateOverallAverage = (
  subjectScores: { [subject: string]: number },
  customization: GradingCustomization
): number => {
  const { averageMethod, includeAllSubjects, excludedSubjects = [] } = customization;

  // Filter subjects
  let filteredScores: { [key: string]: number } = { ...subjectScores };
  if (!includeAllSubjects && excludedSubjects.length > 0) {
    excludedSubjects.forEach(subject => {
      delete filteredScores[subject];
    });
  }

  switch (averageMethod) {
    case 'arithmetic':
      return calculateArithmeticAverage(filteredScores);
    
    case 'median':
      return calculateMedian(filteredScores);
    
    case 'weighted':
      // For weighted, all subjects have equal weight by default
      const equalWeights: { [key: string]: number } = {};
      Object.keys(filteredScores).forEach(subject => {
        equalWeights[subject] = 100 / Object.keys(filteredScores).length;
      });
      return calculateWeightedAverage(filteredScores, equalWeights);
    
    case 'custom':
      // Custom average would need a separate formula
      return calculateArithmeticAverage(filteredScores);
    
    default:
      return calculateArithmeticAverage(filteredScores);
  }
};

/**
 * Calculate total score
 */
export const calculateTotalScore = (
  scores: { [periodId: string]: number }
): number => {
  return Object.values(scores).reduce((sum, score) => sum + score, 0);
};

/**
 * Check if student passed
 */
export const hasPassedGrade = (
  score: number,
  passingScore: number
): boolean => {
  return score >= passingScore;
};

/**
 * Check if student made honor roll
 */
export const isHonorRoll = (
  score: number,
  honorRollScore: number
): boolean => {
  return score >= honorRollScore;
};

/**
 * Get rank among students
 */
export const calculateRank = (
  studentScore: number,
  allScores: number[]
): number => {
  const sortedScores = [...allScores].sort((a, b) => b - a);
  return sortedScores.indexOf(studentScore) + 1;
};

/**
 * Default grade scale (A-F system)
 */
export const DEFAULT_GRADE_SCALE: GradeScaleEntry[] = [
  { minScore: 90, maxScore: 100, letterGrade: 'A', gpa: 4.0, description: 'Excellent', color: '#10b981' },
  { minScore: 80, maxScore: 89, letterGrade: 'B', gpa: 3.0, description: 'Very Good', color: '#3b82f6' },
  { minScore: 70, maxScore: 79, letterGrade: 'C', gpa: 2.0, description: 'Good', color: '#f59e0b' },
  { minScore: 60, maxScore: 69, letterGrade: 'D', gpa: 1.0, description: 'Fair', color: '#f97316' },
  { minScore: 0, maxScore: 59, letterGrade: 'F', gpa: 0.0, description: 'Fail', color: '#ef4444' },
];

/**
 * Validate custom formula
 */
export const validateCustomFormula = (
  formula: string,
  periodIds: string[]
): { isValid: boolean; error?: string } => {
  // Check if all period variables are present
  const missingPeriods = periodIds.filter(periodId => {
    const regex = new RegExp(periodId, 'i');
    return !regex.test(formula);
  });

  if (missingPeriods.length > 0) {
    return {
      isValid: false,
      error: `Missing periods in formula: ${missingPeriods.join(', ')}`
    };
  }

  // Check for valid characters
  const testFormula = formula;
  periodIds.forEach(periodId => {
    testFormula.replace(new RegExp(periodId, 'gi'), '1');
  });

  if (!/^[\d\s+\-*/.()]+$/.test(testFormula.trim())) {
    return {
      isValid: false,
      error: 'Formula contains invalid characters'
    };
  }

  // Try to evaluate with test values
  try {
    const testScores: { [key: string]: number } = {};
    periodIds.forEach(periodId => {
      testScores[periodId] = 80;
    });
    evaluateCustomFormula(formula, testScores);
    return { isValid: true };
  } catch (error) {
    return {
      isValid: false,
      error: 'Formula evaluation failed'
    };
  }
};
