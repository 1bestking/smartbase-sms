export type ElementType = 'text' | 'image' | 'table' | 'line' | 'qr' | 'shape' | 'group' | 'chart';

export interface BaseElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number; // Rotation angle in degrees (0-360)
  locked?: boolean; // Lock element to prevent accidental moves
  opacity?: number; // Opacity (0-1, default 1)
  groupId?: string; // ID of group this element belongs to
}

export interface TextElementProps extends BaseElement {
  type: 'text';
  content: string;
  fontSize: number;
  fontWeight: number;
  color: string;
  textAlign: 'left' | 'center' | 'right' | 'justify';
  fontFamily?: string;
  // Rich text formatting
  fontStyle?: 'normal' | 'italic';
  textDecoration?: 'none' | 'underline' | 'line-through';
  lineHeight?: number; // Line height multiplier (e.g., 1.5 = 150%)
  letterSpacing?: number; // Letter spacing in pixels
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
}

export interface ImageElementProps extends BaseElement {
  type: 'image';
  src: string;
}

export interface LineElementProps extends BaseElement {
  type: 'line';
  color: string;
}

export interface QRElementProps extends BaseElement {
  type: 'qr';
  data: string;
}

export interface ShapeElementProps extends BaseElement {
  type: 'shape';
  shapeType: 'rectangle' | 'circle' | 'ellipse' | 'triangle' | 'star' | 'arrow' | 'polygon';
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  borderRadius?: number; // For rectangles
  sides?: number; // For polygons (default 6)
  // Shadow properties
  shadowX?: number;
  shadowY?: number;
  shadowBlur?: number;
  shadowColor?: string;
  shadowOpacity?: number;
  // Gradient properties
  gradientType?: 'none' | 'linear' | 'radial';
  gradientStartColor?: string;
  gradientEndColor?: string;
  gradientAngle?: number; // For linear gradients (0-360)
}

export interface TableCell {
  content: string;
  rowspan?: number;
  colspan?: number;
  isMerged?: boolean;
  maxPoints?: number; // Maximum points allowed for this column (set in header row)
  // Cell-specific formatting
  fontWeight?: number;
  fontStyle?: 'normal' | 'italic';
  textDecoration?: 'none' | 'underline';
  textAlign?: 'left' | 'center' | 'right';
  color?: string;
  backgroundColor?: string;
}

export interface TableElementProps extends BaseElement {
  type: 'table';
  data: TableCell[][];
  headerColor: string;
  headerTextColor: string;
  borderColor: string;
  fontSize: number;
  colWidths: number[];
  rowHeights: number[];
  // Table styling
  alternateRowColor?: string;
  cellPadding?: number;
  textAlign?: 'left' | 'center' | 'right'; // Default alignment for all cells
}

export interface GroupElementProps extends BaseElement {
  type: 'group';
  children: string[]; // IDs of elements in this group
  name?: string;
}

export interface ChartElementProps extends BaseElement {
  type: 'chart';
  chartType: 'bar' | 'line' | 'pie';
  data: { label: string; value: number }[];
}

export type CanvasElement = TextElementProps | ImageElementProps | LineElementProps | QRElementProps | TableElementProps | ShapeElementProps | GroupElementProps | ChartElementProps;

export interface PaperSize {
  name: string;
  width: number;
  height: number;
}

export interface CustomFont {
    name: string;
    family: string;
    url: string;
}

export interface SavedTemplate {
  id: string;
  name: string;
  type: 'student' | 'master';
  elements: CanvasElement[];
  previewImage: string;
}

export interface SubjectAssignment {
  subjectId: string;
  subjectName: string;
  isActive: boolean;
}

export interface ClassAssignment {
  classId: string;
  className: string;
  grade: number;
  subjects: SubjectAssignment[];
}

export interface Instructor {
  id: string;
  name: string;
  assignedClasses?: ClassAssignment[]; // Full class-subject mappings
  gradesAssigned?: number[]; // Quick reference [7, 8, 9]
  subjects?: string[]; // Quick reference ['Math', 'English']
}

export interface Student {
  id: string;
  name: string;
  classId: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  grade?: number;
}

export interface Assignment {
  id: string;
  templateId: string;
  instructorId: string;
  classId: string;
  academicYear: string;
  status: 'assigned' | 'submitted' | 'confirmed' | 'published';
}

export interface PublishedGradeSheet {
  id: string;
  studentId: string;
  classId: string;
  academicYear: string;
  title: string;
  elements: CanvasElement[];
  publishedAt: string;
}

export interface StudentGradeData {
  studentId: string;
  grades: { [subject: string]: (number | string)[] };
  comments?: string;
}

export interface GradeSubmission {
  id: string;
  templateId: string;
  instructorId: string;
  classId: string;
  className?: string;
  instructorName?: string;
  academicYear: string;
  status: 'assigned' | 'submitted' | 'confirmed' | 'published';
  subject: string;
  submittedData?: StudentGradeData[]; 
  submittedAt: string;
  updatedAt?: any;
}

// Gradesheet Configuration Types
export interface FieldMapping {
  type: 'text' | 'table';
  elementId: string; // ID of the element in template
  field: 'studentName' | 'studentId' | 'className' | 'gradesTable';
}

export interface TableStructure {
  tableElementId: string;
  subjectsIn: 'rows' | 'columns';
  periodsIn: 'rows' | 'columns';
  dataStartRow: number; // 0-based index
  dataStartColumn: number; // 0-based index
  subjectColumnIndex?: number; // For row-based subjects
  subjectRowIndex?: number; // For column-based subjects
}

export interface GradeSheetConfiguration {
  id: string;
  schoolId: string;
  keyword: string; // e.g., "Grade 7 Report Card"
  templateId?: string; // Optional reference to template
  templateName?: string; // Optional template name for display
  fieldMappings: FieldMapping[]; // Maps student info fields
  tableStructure: TableStructure; // Maps grade table structure
  classIds: string[]; // Classes this config applies to
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface GradeCalculationSettings {
  id: string;
  schoolId: string;
  calculationMethod: 'simple_average' | 'weighted_average' | 'drop_lowest' | 'drop_highest' | 'custom';
  passingThreshold: number; // e.g., 70
  failingThreshold: number; // e.g., 69
  roundingRule: 'round' | 'round_up' | 'round_down' | 'no_rounding';
  decimalPlaces: number; // e.g., 1 for 85.5
  weightedColumns?: { columnIndex: number; weight: number }[]; // For weighted average
  dropCount?: number; // Number of lowest/highest grades to drop
  updatedAt: string;
  updatedBy: string;
}

export interface SchoolSubject {
  id: string;
  schoolId: string;
  name: string;
  classId: string;
  grade: number;
  assignedTeachers: string[];
  isActive: boolean;
  createdAt: string;
}

export interface MasterGradeSheetTemplate {
  id: string;
  schoolId: string;
  name: string;
  type: 'master';
  elements: CanvasElement[];
  assignedTeacherId: string;
  teacherName: string;
  classId: string;
  className: string;
  grade: number;
  subjectId: string;
  subjectName: string;
  academicYear: string;
  status: 'assigned' | 'in-progress' | 'submitted' | 'approved';
  assignedAt: string;
  assignedBy: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TeacherClassSubject {
  id: string;
  schoolId: string;
  teacherId: string;
  teacherName: string;
  classId: string;
  className: string;
  grade: number;
  subjectId: string;
  subjectName: string;
  academicYear: string;
  isActive: boolean;
  assignedAt: string;
  assignedBy: string;
}

// Color range configuration for grades
export interface GradeColorRange {
  id: string;
  minValue: number; // e.g., 0, 60, 70, 80, 90
  maxValue: number; // e.g., 59, 69, 79, 89, 100
  color: string; // Hex color code e.g., "#DC2626"
  label: string; // e.g., "Fail", "D", "C", "B", "A"
}

// Grade Settings - Admin-defined keywords and formulas
export interface GradeKeyword {
  id: string;
  keyword: string; // e.g., "Assignment", "Exam", "Quiz"
  maxPoints: number; // e.g., 40, 20, 10
  description?: string;
  isActive: boolean;
  createdAt: string;
  colorRanges?: GradeColorRange[]; // Color coding for this keyword's grades
}

export interface GradeFormula {
  id: string;
  name: string; // e.g., "Average", "Total", "Final Grade"
  formula: string; // e.g., "(Assignment + Exam + Quiz) / 3"
  description?: string;
  isActive: boolean;
  createdAt: string;
  colorRanges?: GradeColorRange[]; // Color coding for calculated results
}

// Report Card Keyword - Placeholders for student data auto-replacement
export interface ReportCardKeyword {
  id: string;
  keyword: string; // e.g., "{{studentName}}", "{{studentId}}", "{{grade}}", "{{class}}"
  fieldName: string; // Internal field name: "studentName", "studentId", "grade", "classId", "className"
  description: string; // User-friendly description
  example: string; // Example value: "John Doe", "STU-001", "Grade 5"
  isActive: boolean;
  createdAt: string;
}

// Subject Keyword - For mapping subject grades to report card cells
export interface SubjectKeyword {
  id: string;
  subjectName: string; // e.g., "Mathematics", "English", "Science"
  subjectCode?: string; // Optional short code: "MATH", "ENG", "SCI"
  periods: string[]; // e.g., ["1st", "2nd", "3rd", "4th", "5th", "6th"] or ["Term 1", "Term 2", "Term 3"]
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

// Helper to generate subject-period keywords
export const generateSubjectPeriodKeyword = (subjectName: string, period: string): string => {
  // Convert "Mathematics" + "1st" => "{{mathematics_1st}}"
  const cleanSubject = subjectName.toLowerCase().replace(/\s+/g, '_');
  const cleanPeriod = period.toLowerCase().replace(/\s+/g, '_');
  return `{{${cleanSubject}_${cleanPeriod}}}`;
};

export interface GradeSettings {
  id: string;
  schoolId: string;
  keywords: GradeKeyword[];
  formulas: GradeFormula[];
  reportCardKeywords?: ReportCardKeyword[]; // Placeholders for report card auto-fill
  subjectKeywords?: SubjectKeyword[]; // Subject keywords for grade mapping to report cards
  globalColorRanges?: GradeColorRange[]; // Default color ranges for all grades
  updatedAt: string;
  updatedBy: string; // Admin/user ID who last updated
}
