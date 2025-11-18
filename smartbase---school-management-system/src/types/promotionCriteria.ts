export interface PromotionCriteria {
  id?: string;
  schoolId: string;
  grade: number;
  academicYear: string;
  
  // Keyword matching for report card averages
  averageKeywords: string[]; // e.g., ["average", "year average", "yearly average", "overall average"]
  
  // Minimum requirements
  minimumAverage: number; // Minimum average score required (0-100)
  minimumAttendance: number; // Minimum attendance percentage (0-100)
  
  // Custom rules
  customRules: PromotionRule[];
  
  // Behavior settings
  autoPromote: boolean; // Automatically mark eligible students for promotion
  requireAllRules: boolean; // If true, ALL rules must pass; if false, ANY rule can pass
  
  // Metadata
  createdAt: any; // Firestore timestamp
  updatedAt: any; // Firestore timestamp
  createdBy: string; // User ID
}

export interface PromotionRule {
  id: string;
  name: string;
  type: 'subject' | 'category' | 'custom';
  condition: 'minimum' | 'maximum' | 'range' | 'equals';
  
  // For subject/category rules
  subjectId?: string;
  categoryName?: string;
  
  // Threshold values
  minValue?: number;
  maxValue?: number;
  targetValue?: number;
  
  // Custom field matching
  customField?: string; // Custom field from report card to check
  
  enabled: boolean;
}

export interface StudentEligibility {
  studentId: string;
  studentName: string;
  grade: number;
  
  // Calculated values
  calculatedAverage: number | null;
  calculatedAttendance: number | null;
  
  // Eligibility status
  isEligible: boolean;
  eligibilityReasons: EligibilityReason[];
  
  // Matched data
  matchedKeyword: string | null; // Which keyword was found in report card
  reportCardData: any; // Full report card data for reference
}

export interface EligibilityReason {
  type: 'average' | 'attendance' | 'rule' | 'success';
  passed: boolean;
  message: string;
  requiredValue?: number;
  actualValue?: number;
  ruleName?: string;
}

export interface PromotionCriteriaStats {
  totalStudents: number;
  eligibleStudents: number;
  ineligibleStudents: number;
  averageScore: number;
  averageAttendance: number;
}
