# Master Grade Sheet Complete Workflow Guide

## Overview

This document provides a comprehensive guide to the complete master grade sheet workflow in the SmartBase School Management System. The workflow enables admins to create customized grade sheet templates, assign them to teachers, have teachers fill them out, review submissions, and publish individual student grades to student and parent accounts while preserving the original design.

## Workflow Stages

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     MASTER GRADE SHEET WORKFLOW                             │
└─────────────────────────────────────────────────────────────────────────────┘

Stage 1: TEMPLATE CREATION (Admin)
   │
   ├─► Admin uses AdminMasterGradeSheetDesigner
   ├─► Designs custom grade sheet with columns, weights, formulas
   ├─► Customizes styling (colors, fonts, borders, etc.)
   ├─► Can upload Excel template for column structure
   └─► Saves template to library
   
Stage 2: TEMPLATE ASSIGNMENT (Admin)
   │
   ├─► Admin uses MasterGradeSheetManager
   ├─► Selects template from library
   ├─► Assigns to specific teachers, classes, subjects
   ├─► Sets academic term and year
   └─► Teacher receives assigned template (status: "assigned")
   
Stage 3: GRADE ENTRY (Teacher)
   │
   ├─► Teacher opens TeacherMasterGradeSheet
   ├─► Views assigned grade sheet with all students
   ├─► Fills in grades (styling locked - no design changes allowed)
   ├─► System validates grades against column constraints
   ├─► Auto-save drafts every 30 seconds
   ├─► Exports to CSV if needed
   └─► Submits completed sheet to admin (status: "submitted")
   
Stage 4: ADMIN REVIEW (Admin)
   │
   ├─► Admin views submitted sheets in MasterGradeSheetManager
   ├─► Reviews completion percentage and data quality
   ├─► Can request revisions (status: "revision")
   ├─► Can reject with notes (status: "rejected")
   └─► Approves for publication (status: "approved")
   
Stage 5: GRADE PUBLICATION (Admin)
   │
   ├─► Admin uses enhanced GradePublicationManager
   ├─► Reviews approved master grade sheets
   ├─► Previews individual student grades
   ├─► Publishes grades to student/parent accounts
   ├─► System creates individual grade records preserving design
   └─► Generates verification PINs and QR codes
   
Stage 6: STUDENT/PARENT VIEW
   │
   ├─► Student/Parent logs into their account
   ├─► Views published grades via StudentGradeView
   ├─► Sees grades in same design as master sheet
   ├─► Views only their own data (filtered)
   ├─► Can verify authenticity with PIN/QR code
   └─► Can download/print personal grade report
```

## Component Architecture

### 1. AdminMasterGradeSheetDesigner
**Location:** `components/dashboard/AdminMasterGradeSheetDesigner.tsx`

**Purpose:** Allows admins to create and customize master grade sheet templates

**Key Features:**
- Column configuration with weights, min/max values, categories
- Advanced design customization (colors, fonts, borders)
- Excel template upload and parsing
- Formula builder for auto-calculated columns
- Real-time preview with mock data
- Save to template library
- Direct assignment to teachers

**Data Structures:**
```typescript
interface GradeSheetTemplate {
  id: string;
  name: string;
  subject: string;
  className: string;
  period: 'First' | 'Second' | 'Third' | 'Exam' | 'Final';
  columns: GradeColumn[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  formula: string;
  assignments?: TemplateAssignment[];
}

interface DesignSettings {
  headerBgColor: string;
  headerTextColor: string;
  cellBorderColor: string;
  alternateRowColor: string;
  totalColumnBg: string;
  // ... more styling options
}
```

### 2. MasterGradeSheetManager
**Location:** `components/dashboard/MasterGradeSheetManager.tsx`

**Purpose:** Central hub for admins to manage all master grade sheets

**Key Features:**
- Template library management
- Create new grade sheets from templates
- Assign templates to multiple teachers
- View submitted grade sheets
- Review and approve/reject submissions
- Track status of all grade sheets
- Excel upload for bulk creation
- Advanced column setup

**Current Status Flow:**
```typescript
type Status = 'draft' | 'submitted' | 'approved' | 'rejected';

// Status transitions:
// draft → submitted (by teacher)
// submitted → approved (by admin)
// submitted → rejected (by admin)
// rejected → revision (teacher can resubmit)
```

### 3. TeacherMasterGradeSheet
**Location:** `components/dashboard/TeacherMasterGradeSheet.tsx`

**Purpose:** Interface for teachers to fill out assigned grade sheets

**Key Features:**
- Read-only design (teachers cannot modify styling)
- Editable grade cells with validation
- Real-time grade calculations (total, average, letter grade)
- Auto-save to localStorage every 30 seconds
- Completion percentage tracking
- Class average statistics
- Submit to admin when complete
- Export to CSV

**Important Restrictions:**
```typescript
// Teachers can ONLY edit grade values
// They CANNOT modify:
// - Column structure
// - Weights
// - Formulas
// - Colors or styling
// - Student list
```

### 4. GradePublicationManager (Enhanced)
**Location:** `components/dashboard/GradePublicationManager.tsx`

**Current State:** Handles individual assignment grading
**Required Enhancement:** Support master grade sheet publication

**New Features Needed:**
- Display submitted and approved master grade sheets
- Preview individual student grades from master sheet
- Bulk publish grades to all students in a class
- Individual student grade extraction with design preservation
- Generate verification tokens
- Create student-specific grade records

**Enhanced Data Flow:**
```typescript
interface PublicationRequest {
  masterGradeSheetId: string;
  studentIds: string[]; // Can be all or selective
  publishDate: string;
  includeAttendance: boolean;
  includeRemarks: boolean;
  notifyParents: boolean;
}

interface PublishedStudentGrade {
  id: string;
  studentId: string;
  masterGradeSheetId: string;
  templateId: string;
  designSettings: DesignSettings; // Preserved from template
  columns: GradeColumn[]; // Same as master sheet
  grades: { [columnId: string]: number };
  total: number;
  average: number;
  letterGrade: string;
  attendance?: number;
  remarks?: string;
  publishedAt: string;
  publishedBy: string;
  verificationPin: string;
  verificationQRCode: string;
}
```

### 5. StudentGradeView (New Component)
**Location:** `components/dashboard/StudentGradeView.tsx` (to be created)

**Purpose:** Display published grades to students and parents

**Key Features:**
- Shows grades with same design as master grade sheet
- Filtered to show only the logged-in student's data
- Displays all periods/terms
- Shows grade history over time
- Verification PIN display
- QR code for authenticity verification
- Download/print personal grade report
- Parent access with same view

**Design Principles:**
```typescript
// The StudentGradeView should:
// 1. Use the EXACT same design settings from the master template
// 2. Show the SAME column structure and formulas
// 3. Display ONLY the student's own grades
// 4. Include same statistics (total, average, grade)
// 5. Show attendance if included in master sheet
// 6. Display teacher remarks if any
```

## Implementation Guide

### Phase 1: Grade Publication Service

Create a utility service to handle the extraction and publication process:

**File:** `utils/gradePublicationService.ts`

```typescript
import { MasterGradeSheet, StudentGradeEntry, PublishedStudentGrade } from '../types';
import { GradeSheetTemplate } from '../types/gradeSheetTypes';
import { calculateTotal, calculateAverage, getLetterGrade } from './gradeCalculations';
import crypto from 'crypto';

export interface PublicationOptions {
  includeAttendance: boolean;
  includeRemarks: boolean;
  notifyParents: boolean;
  publishDate?: string;
}

/**
 * Extract individual student grades from master grade sheet
 */
export function extractStudentGrades(
  masterSheet: MasterGradeSheet,
  template: GradeSheetTemplate,
  options: PublicationOptions
): PublishedStudentGrade[] {
  const publishedGrades: PublishedStudentGrade[] = [];

  masterSheet.grades.forEach(studentEntry => {
    const publishedGrade = createPublishedGrade(
      studentEntry,
      masterSheet,
      template,
      options
    );
    publishedGrades.push(publishedGrade);
  });

  return publishedGrades;
}

/**
 * Create a published grade record for a single student
 */
function createPublishedGrade(
  studentEntry: StudentGradeEntry,
  masterSheet: MasterGradeSheet,
  template: GradeSheetTemplate,
  options: PublicationOptions
): PublishedStudentGrade {
  const columns = template.columns.filter(col => !col.isAutoCalculated);
  
  // Extract grades for this student
  const grades: { [columnId: string]: number } = {};
  columns.forEach(col => {
    if (studentEntry.scores[col.id] !== undefined) {
      grades[col.id] = studentEntry.scores[col.id];
    }
  });

  // Calculate totals
  const studentGrade = { studentId: studentEntry.studentId, ...grades } as any;
  const total = calculateTotal(studentGrade, columns);
  const average = calculateAverage(studentGrade, columns);
  const letterGrade = getLetterGrade(total);

  // Generate verification credentials
  const verificationPin = generateVerificationPin();
  const qrCodeData = generateQRCodeData(studentEntry.studentId, masterSheet.id, verificationPin);

  return {
    id: `published-${Date.now()}-${studentEntry.studentId}`,
    studentId: studentEntry.studentId,
    studentName: studentEntry.studentName,
    masterGradeSheetId: masterSheet.id,
    templateId: template.id,
    designSettings: extractDesignSettings(template),
    columns: template.columns,
    grades,
    total,
    average,
    letterGrade,
    attendance: options.includeAttendance ? studentEntry.attendance : undefined,
    remarks: options.includeRemarks ? studentEntry.remarks : undefined,
    publishedAt: options.publishDate || new Date().toISOString(),
    publishedBy: 'admin', // Should be actual admin ID
    verificationPin,
    verificationQRCode: qrCodeData,
    academicTerm: masterSheet.academicTerm,
    academicYear: masterSheet.academicYear,
    subjectName: masterSheet.subjectName,
    className: masterSheet.className,
  };
}

/**
 * Extract design settings from template
 */
function extractDesignSettings(template: GradeSheetTemplate): any {
  // Extract design settings if stored in template
  // For now, use defaults - should be stored in template
  return {
    headerBgColor: '#2563EB',
    headerTextColor: '#FFFFFF',
    cellBorderColor: '#D1D5DB',
    alternateRowColor: '#F9FAFB',
    totalColumnBg: '#D1FAE5',
    totalColumnText: '#047857',
  };
}

/**
 * Generate a 6-digit verification PIN
 */
function generateVerificationPin(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Generate QR code data for verification
 */
function generateQRCodeData(
  studentId: string,
  masterSheetId: string,
  pin: string
): string {
  const data = {
    studentId,
    masterSheetId,
    pin,
    timestamp: Date.now(),
  };
  return Buffer.from(JSON.stringify(data)).toString('base64');
}

/**
 * Validate grade sheet is ready for publication
 */
export function validateForPublication(
  masterSheet: MasterGradeSheet
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (masterSheet.status !== 'approved') {
    errors.push('Grade sheet must be approved before publication');
  }

  if (masterSheet.grades.length === 0) {
    errors.push('Grade sheet has no student grades');
  }

  // Check for empty grades
  const incompleteStudents = masterSheet.grades.filter(grade => {
    return Object.keys(grade.scores).length === 0;
  });

  if (incompleteStudents.length > 0) {
    errors.push(`${incompleteStudents.length} students have no grades entered`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Batch publish grades for multiple students
 */
export async function batchPublishGrades(
  publishedGrades: PublishedStudentGrade[],
  notifyParents: boolean = true
): Promise<{ success: boolean; published: number; failed: number; errors: string[] }> {
  let published = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const grade of publishedGrades) {
    try {
      // Save to database
      await savePublishedGrade(grade);
      
      // Notify parents if requested
      if (notifyParents) {
        await notifyParentOfGradePublication(grade);
      }
      
      published++;
    } catch (error: any) {
      failed++;
      errors.push(`Failed to publish grade for ${grade.studentName}: ${error.message}`);
    }
  }

  return {
    success: failed === 0,
    published,
    failed,
    errors,
  };
}

/**
 * Save published grade to database
 */
async function savePublishedGrade(grade: PublishedStudentGrade): Promise<void> {
  // TODO: Implement database save
  // This should save to a PublishedGrades collection/table
  console.log('Saving published grade:', grade);
}

/**
 * Notify parent of grade publication
 */
async function notifyParentOfGradePublication(grade: PublishedStudentGrade): Promise<void> {
  // TODO: Implement parent notification (email/SMS)
  console.log('Notifying parent for student:', grade.studentName);
}
```

### Phase 2: Enhanced GradePublicationManager

Update the existing component to handle master grade sheet publication:

**File:** `components/dashboard/GradePublicationManager.tsx`

**Key Changes:**
1. Add tab/section for "Master Grade Sheets"
2. Display list of approved master grade sheets
3. Add "Preview & Publish" button for each sheet
4. Show publication modal with student list and options
5. Display publication status and history

**New UI Structure:**
```
┌──────────────────────────────────────────────────────────────┐
│ Grade Publication Manager                                     │
├──────────────────────────────────────────────────────────────┤
│ Tabs: [Individual Assignments] [Master Grade Sheets]         │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│ ┌────────────────────────────────────────────────────────┐  │
│ │ Mathematics - Class 10A - First Term                    │  │
│ │ Teacher: John Doe | Submitted: Jan 15, 2025            │  │
│ │ Status: Approved | Students: 30 | Completion: 100%     │  │
│ │                                                         │  │
│ │ [Preview & Publish] [View Details] [Download CSV]      │  │
│ └────────────────────────────────────────────────────────┘  │
│                                                               │
│ ┌────────────────────────────────────────────────────────┐  │
│ │ English - Class 10A - First Term                        │  │
│ │ Teacher: Jane Smith | Submitted: Jan 14, 2025          │  │
│ │ Status: Submitted | Students: 30 | Completion: 95%     │  │
│ │                                                         │  │
│ │ [Review] [Request Revision]                            │  │
│ └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

**Publication Modal:**
```
┌──────────────────────────────────────────────────────────────┐
│ Publish Grades - Mathematics - Class 10A                     │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│ Students to Publish: 30 students                             │
│                                                               │
│ ☑ Include Attendance Records                                │
│ ☑ Include Teacher Remarks                                   │
│ ☑ Notify Parents via Email/SMS                              │
│                                                               │
│ Publication Date: [2025-01-20] [Now]                        │
│                                                               │
│ ┌────────────────────────────────────────────────────────┐  │
│ │ Preview: Sample Student Grade                           │  │
│ │ ┌──────────────────────────────────────────────────┐   │  │
│ │ │ Alice Johnson - Student ID: 12345                 │   │  │
│ │ │ Quiz 1: 85 | Quiz 2: 90 | Test: 88 | Exam: 92   │   │  │
│ │ │ Total: 355/400 | Average: 88.75% | Grade: A      │   │  │
│ │ │ Attendance: 95% | Remarks: Excellent performance │   │  │
│ │ └──────────────────────────────────────────────────┘   │  │
│ └────────────────────────────────────────────────────────┘  │
│                                                               │
│ [Cancel] [Publish to All Students]                           │
└──────────────────────────────────────────────────────────────┘
```

### Phase 3: StudentGradeView Component

Create a new component for students/parents to view their published grades:

**File:** `components/dashboard/StudentGradeView.tsx`

```typescript
import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { PublishedStudentGrade } from '../types';

interface StudentGradeViewProps {
  studentId: string;
  academicYear: string;
}

const StudentGradeView: React.FC<StudentGradeViewProps> = ({
  studentId,
  academicYear,
}) => {
  const [publishedGrades, setPublishedGrades] = useState<PublishedStudentGrade[]>([]);
  const [selectedGrade, setSelectedGrade] = useState<PublishedStudentGrade | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPublishedGrades();
  }, [studentId, academicYear]);

  const loadPublishedGrades = async () => {
    // TODO: Fetch from API
    // For now, using mock data
    setLoading(false);
  };

  const handleDownloadReport = () => {
    // Generate PDF report with same design
    console.log('Downloading report...');
  };

  const handleVerifyGrade = () => {
    // Show verification dialog with PIN and QR code
    alert(`Verification PIN: ${selectedGrade?.verificationPin}`);
  };

  if (loading) {
    return <div>Loading grades...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6 bg-gradient-to-r from-primary-50 to-primary-100">
        <h2 className="text-2xl font-bold text-primary-900">
          My Grades - {academicYear}
        </h2>
        <p className="text-sm text-primary-700 mt-1">
          View your published grades and performance reports
        </p>
      </Card>

      {/* Grade Cards by Term */}
      {publishedGrades.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-neutral-500">No grades published yet</p>
        </Card>
      ) : (
        publishedGrades.map(grade => (
          <Card key={grade.id} className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-neutral-800">
                  {grade.subjectName} - {grade.className}
                </h3>
                <p className="text-sm text-neutral-600">
                  {grade.academicTerm} | Published: {new Date(grade.publishedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => setSelectedGrade(grade)}>
                  View Details
                </Button>
                <Button size="sm" variant="secondary" onClick={handleDownloadReport}>
                  Download PDF
                </Button>
              </div>
            </div>

            {/* Grade Sheet Display - Same Design as Master */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr style={{ backgroundColor: grade.designSettings?.headerBgColor }}>
                    {grade.columns.filter(col => !col.isAutoCalculated).map(col => (
                      <th
                        key={col.id}
                        className="p-3 text-left font-semibold"
                        style={{ color: grade.designSettings?.headerTextColor }}
                      >
                        {col.name}
                        {col.weight && <span className="text-xs ml-1">({col.weight}%)</span>}
                      </th>
                    ))}
                    <th className="p-3 text-left font-semibold" 
                        style={{ 
                          backgroundColor: grade.designSettings?.totalColumnBg,
                          color: grade.designSettings?.totalColumnText 
                        }}>
                      Total
                    </th>
                    <th className="p-3 text-left font-semibold"
                        style={{ 
                          backgroundColor: grade.designSettings?.totalColumnBg,
                          color: grade.designSettings?.totalColumnText 
                        }}>
                      Average
                    </th>
                    <th className="p-3 text-left font-semibold"
                        style={{ 
                          backgroundColor: grade.designSettings?.totalColumnBg,
                          color: grade.designSettings?.totalColumnText 
                        }}>
                      Grade
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    {grade.columns.filter(col => !col.isAutoCalculated).map(col => (
                      <td key={col.id} className="p-3 text-center font-semibold">
                        {grade.grades[col.id] || '-'}
                      </td>
                    ))}
                    <td className="p-3 text-center font-bold text-emerald-700">
                      {grade.total.toFixed(2)}
                    </td>
                    <td className="p-3 text-center font-bold text-blue-700">
                      {grade.average.toFixed(2)}
                    </td>
                    <td className="p-3 text-center font-bold text-purple-700">
                      {grade.letterGrade}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Additional Info */}
            {(grade.attendance || grade.remarks) && (
              <div className="mt-4 pt-4 border-t space-y-2">
                {grade.attendance && (
                  <div className="flex items-center">
                    <span className="font-semibold mr-2">Attendance:</span>
                    <span>{grade.attendance}%</span>
                  </div>
                )}
                {grade.remarks && (
                  <div>
                    <span className="font-semibold">Teacher Remarks:</span>
                    <p className="text-neutral-700 mt-1">{grade.remarks}</p>
                  </div>
                )}
              </div>
            )}

            {/* Verification */}
            <div className="mt-4 pt-4 border-t flex items-center justify-between">
              <div className="text-xs text-neutral-500">
                Verification PIN: <span className="font-mono font-bold">{grade.verificationPin}</span>
              </div>
              <Button size="sm" variant="secondary" onClick={handleVerifyGrade}>
                Verify Authenticity
              </Button>
            </div>
          </Card>
        ))
      )}
    </div>
  );
};

export default StudentGradeView;
```

### Phase 4: Status Tracking and Workflow Management

Add comprehensive status tracking throughout the workflow:

**File:** `utils/gradeSheetWorkflow.ts`

```typescript
export type WorkflowStatus = 
  | 'template_created'
  | 'assigned_to_teacher'
  | 'teacher_filling'
  | 'submitted_for_review'
  | 'admin_reviewing'
  | 'revision_requested'
  | 'approved'
  | 'rejected'
  | 'published_to_students'
  | 'archived';

export interface WorkflowTransition {
  from: WorkflowStatus;
  to: WorkflowStatus;
  actor: 'admin' | 'teacher' | 'system';
  timestamp: string;
  notes?: string;
}

export interface GradeSheetWorkflow {
  gradeSheetId: string;
  currentStatus: WorkflowStatus;
  history: WorkflowTransition[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Valid workflow transitions
 */
const VALID_TRANSITIONS: Record<WorkflowStatus, WorkflowStatus[]> = {
  template_created: ['assigned_to_teacher'],
  assigned_to_teacher: ['teacher_filling'],
  teacher_filling: ['submitted_for_review'],
  submitted_for_review: ['admin_reviewing'],
  admin_reviewing: ['approved', 'rejected', 'revision_requested'],
  revision_requested: ['teacher_filling'],
  approved: ['published_to_students'],
  rejected: ['archived'],
  published_to_students: ['archived'],
  archived: [],
};

/**
 * Validate if a transition is allowed
 */
export function isValidTransition(
  from: WorkflowStatus,
  to: WorkflowStatus
): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) || false;
}

/**
 * Transition grade sheet to new status
 */
export function transitionWorkflow(
  workflow: GradeSheetWorkflow,
  newStatus: WorkflowStatus,
  actor: 'admin' | 'teacher' | 'system',
  notes?: string
): GradeSheetWorkflow {
  if (!isValidTransition(workflow.currentStatus, newStatus)) {
    throw new Error(
      `Invalid transition from ${workflow.currentStatus} to ${newStatus}`
    );
  }

  const transition: WorkflowTransition = {
    from: workflow.currentStatus,
    to: newStatus,
    actor,
    timestamp: new Date().toISOString(),
    notes,
  };

  return {
    ...workflow,
    currentStatus: newStatus,
    history: [...workflow.history, transition],
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Get user-friendly status labels
 */
export function getStatusLabel(status: WorkflowStatus): string {
  const labels: Record<WorkflowStatus, string> = {
    template_created: 'Template Created',
    assigned_to_teacher: 'Assigned to Teacher',
    teacher_filling: 'Teacher Filling Grades',
    submitted_for_review: 'Submitted for Review',
    admin_reviewing: 'Under Admin Review',
    revision_requested: 'Revision Requested',
    approved: 'Approved',
    rejected: 'Rejected',
    published_to_students: 'Published to Students',
    archived: 'Archived',
  };
  return labels[status] || status;
}

/**
 * Get status color for UI
 */
export function getStatusColor(status: WorkflowStatus): string {
  const colors: Record<WorkflowStatus, string> = {
    template_created: 'gray',
    assigned_to_teacher: 'blue',
    teacher_filling: 'yellow',
    submitted_for_review: 'orange',
    admin_reviewing: 'purple',
    revision_requested: 'amber',
    approved: 'emerald',
    rejected: 'red',
    published_to_students: 'green',
    archived: 'gray',
  };
  return colors[status] || 'gray';
}
```

## Database Schema

### Published Grades Table

```sql
CREATE TABLE published_student_grades (
  id VARCHAR(255) PRIMARY KEY,
  student_id VARCHAR(255) NOT NULL,
  student_name VARCHAR(255) NOT NULL,
  master_grade_sheet_id VARCHAR(255) NOT NULL,
  template_id VARCHAR(255) NOT NULL,
  academic_term VARCHAR(100) NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  subject_name VARCHAR(255) NOT NULL,
  class_name VARCHAR(255) NOT NULL,
  
  -- Grades data (JSON)
  grades JSON NOT NULL, -- { columnId: score }
  columns JSON NOT NULL, -- Array of GradeColumn
  design_settings JSON, -- Design customization
  
  -- Calculated values
  total DECIMAL(10, 2),
  average DECIMAL(10, 2),
  letter_grade VARCHAR(5),
  
  -- Optional data
  attendance DECIMAL(5, 2),
  remarks TEXT,
  
  -- Verification
  verification_pin VARCHAR(10) NOT NULL,
  verification_qr_code TEXT NOT NULL,
  
  -- Metadata
  published_at TIMESTAMP NOT NULL,
  published_by VARCHAR(255) NOT NULL,
  
  -- Indexes
  INDEX idx_student (student_id),
  INDEX idx_master_sheet (master_grade_sheet_id),
  INDEX idx_academic (academic_year, academic_term),
  INDEX idx_verification (verification_pin),
  
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (master_grade_sheet_id) REFERENCES master_grade_sheets(id)
);
```

### Workflow Tracking Table

```sql
CREATE TABLE grade_sheet_workflows (
  id VARCHAR(255) PRIMARY KEY,
  grade_sheet_id VARCHAR(255) NOT NULL,
  current_status VARCHAR(50) NOT NULL,
  history JSON NOT NULL, -- Array of WorkflowTransition
  created_at TIMESTAMP NOT NULL,
  updated_at TIMESTAMP NOT NULL,
  
  INDEX idx_grade_sheet (grade_sheet_id),
  INDEX idx_status (current_status),
  
  FOREIGN KEY (grade_sheet_id) REFERENCES master_grade_sheets(id)
);
```

## API Endpoints

### Admin Endpoints

```typescript
// Get all submitted grade sheets for review
GET /api/admin/grade-sheets/submitted

// Approve a grade sheet
POST /api/admin/grade-sheets/:id/approve
Body: { notes?: string }

// Reject a grade sheet
POST /api/admin/grade-sheets/:id/reject
Body: { notes: string }

// Request revision
POST /api/admin/grade-sheets/:id/request-revision
Body: { notes: string }

// Publish grades to students
POST /api/admin/grade-sheets/:id/publish
Body: {
  studentIds?: string[], // Optional, defaults to all
  includeAttendance: boolean,
  includeRemarks: boolean,
  notifyParents: boolean,
  publishDate?: string
}

// Get publication status
GET /api/admin/grade-sheets/:id/publication-status
```

### Teacher Endpoints

```typescript
// Get assigned templates
GET /api/teacher/templates/assigned

// Get grade sheet for filling
GET /api/teacher/grade-sheets/:id

// Save draft
POST /api/teacher/grade-sheets/:id/save-draft
Body: { grades: StudentGradeEntry[] }

// Submit for review
POST /api/teacher/grade-sheets/:id/submit
```

### Student/Parent Endpoints

```typescript
// Get published grades for student
GET /api/student/:studentId/grades
Query: { academicYear?, academicTerm?, subject? }

// Get specific published grade
GET /api/student/:studentId/grades/:gradeId

// Verify grade authenticity
POST /api/student/grades/verify
Body: { gradeId: string, pin: string }

// Download grade report PDF
GET /api/student/:studentId/grades/:gradeId/pdf
```

## Testing Checklist

### Admin Tests
- [ ] Create master grade sheet template
- [ ] Customize design settings
- [ ] Upload Excel template
- [ ] Save template to library
- [ ] Assign template to teacher
- [ ] View submitted grade sheets
- [ ] Approve grade sheet
- [ ] Reject grade sheet with notes
- [ ] Request revision
- [ ] Publish grades to students
- [ ] Verify publication success

### Teacher Tests
- [ ] View assigned templates
- [ ] Open grade sheet for filling
- [ ] Enter grades with validation
- [ ] Test auto-save functionality
- [ ] Try to modify design (should be locked)
- [ ] Export to CSV
- [ ] Submit complete grade sheet
- [ ] Submit incomplete sheet (with warning)
- [ ] Respond to revision request

### Student/Parent Tests
- [ ] View published grades
- [ ] Verify grade design matches template
- [ ] View multiple subjects/terms
- [ ] Check attendance and remarks
- [ ] Verify PIN authenticity
- [ ] Download PDF report
- [ ] Check grade history

## Best Practices

### For Admins
1. **Template Design**: Create reusable templates with clear column names and appropriate weights
2. **Review Process**: Always review completion percentage before approval
3. **Publication Timing**: Coordinate publication dates with school calendar
4. **Parent Notification**: Enable parent notifications for important grade releases
5. **Backup**: Download CSV backups before major grade sheet updates

### For Teachers
1. **Save Frequently**: Use auto-save, but also manually save after major updates
2. **Validate Before Submit**: Check completion percentage and class statistics
3. **Clear Remarks**: Provide meaningful feedback in remarks field
4. **Attendance Tracking**: Ensure attendance data is accurate before submission
5. **Communication**: Notify admin when submitting early or requesting urgent review

### For System Administrators
1. **Database Backups**: Regular backups of published grades table
2. **Audit Logs**: Monitor all grade publications and modifications
3. **Performance**: Index student_id and academic period fields
4. **Security**: Encrypt verification PINs and QR codes
5. **Archival**: Implement automatic archival of old grade sheets

## Troubleshooting

### Common Issues

**Issue**: Teacher cannot submit grade sheet
- **Cause**: Missing grades or validation errors
- **Solution**: Check completion percentage and validate all cells

**Issue**: Published grades not visible to students
- **Cause**: Publication process failed or database error
- **Solution**: Check publication logs and re-run publication

**Issue**: Design not preserved in student view
- **Cause**: Design settings not saved with template
- **Solution**: Re-save template with design settings

**Issue**: Verification PIN not working
- **Cause**: PIN generation error or database mismatch
- **Solution**: Regenerate PINs for affected students

## Future Enhancements

1. **Bulk Operations**: Import student grades from Excel
2. **Grade Comparison**: Compare student performance across terms
3. **Analytics Dashboard**: Visualize grade distributions and trends
4. **Mobile App**: Native mobile app for parents to view grades
5. **Push Notifications**: Real-time notifications when grades are published
6. **Grade Appeals**: Allow students to request grade reviews
7. **Digital Signatures**: Add principal/admin digital signatures to published grades
8. **Blockchain Verification**: Store grade hashes on blockchain for tamper-proof records

## Conclusion

This complete workflow ensures a secure, efficient, and transparent grade management system. Admins have full control over design and approval, teachers can easily fill grades, and students/parents receive verified, professionally formatted grade reports.

The system maintains design consistency throughout the workflow while enforcing proper role-based access controls and validation at each stage.
