# Teacher Dashboard Refactor - Step-by-Step Implementation Guide

## 📋 Pre-Implementation Checklist

Before we begin, ensure:
- ✅ Firebase is properly configured (check `src/config/firebase.ts`)
- ✅ Admin dashboard has spreadsheet template system active
- ✅ Teachers can be created with unique IDs
- ✅ Classes and subjects are set up in Firebase
- ✅ All dependencies are installed (`npm install`)

---

## 🎯 Implementation Roadmap

### **Phase 1: Foundation Setup** (Days 1-3)

#### Step 1.1: Create New Folder Structure
```bash
# Create new folders
mkdir -p src/components/teacher/modern
mkdir -p src/components/ui/3d
mkdir -p src/hooks/teacher
mkdir -p src/services/teacher
mkdir -p src/utils/teacher
mkdir -p src/types/teacher
```

#### Step 1.2: Create Type Definitions
**File:** `src/types/teacher/index.ts`
```typescript
import { Timestamp } from 'firebase/firestore';

export interface TeacherProfile {
  uid: string;
  uniqueId: string;
  schoolId: string;
  adminId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'teacher';
  avatar?: string;
  employeeId?: string;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface TeacherAssignment {
  id: string;
  teacherId: string;
  teacherName: string;
  schoolId: string;
  adminId: string;
  classId: string;
  className: string;
  grade: number;
  section: string;
  subjects: SubjectAssignment[];
  students: StudentInfo[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
  assignedBy: string;
  academicYear: string;
  term: string;
}

export interface SubjectAssignment {
  subjectId: string;
  subjectName: string;
  gradeTemplateId?: string;
  attendanceTemplateId?: string;
  isActive: boolean;
}

export interface StudentInfo {
  studentId: string;
  studentName: string;
  rollNumber: string;
  avatar?: string;
}

export interface GradeTemplate {
  id: string;
  schoolId: string;
  adminId: string;
  createdBy: string;
  createdByName: string;
  name: string;
  description: string;
  format: 'CSG' | 'CGS' | 'Excel';
  columns: TemplateColumn[];
  gradingScale: GradingScale;
  assignedTo: string[];
  assignedClasses: string[];
  assignedSubjects: string[];
  visibility: 'visible' | 'blocked';
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  version: number;
}

export interface TemplateColumn {
  id: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'date';
  required: boolean;
  validation?: {
    min?: number;
    max?: number;
    options?: string[];
  };
}

export interface GradingScale {
  type: 'percentage' | 'points' | 'letter';
  maxScore: number;
  passingScore: number;
  grades?: Array<{
    min: number;
    max: number;
    grade: string;
    gpa?: number;
  }>;
}

export interface GradeSubmission {
  id: string;
  submissionId: string;
  teacherId: string;
  teacherName: string;
  adminId: string;
  schoolId: string;
  classId: string;
  className: string;
  grade: number;
  subject: string;
  section: string;
  templateId: string;
  templateName: string;
  format: 'CSG' | 'CGS' | 'Excel';
  academicYear: string;
  term: string;
  examType: string;
  grades: StudentGrade[];
  stats: GradeStats;
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'published';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  submittedAt?: Timestamp;
  reviewedAt?: Timestamp;
  publishedAt?: Timestamp;
  reviewedBy?: string;
  reviewerName?: string;
  reviewNotes?: string;
  rejectionReason?: string;
  version: number;
  previousVersionId?: string;
}

export interface StudentGrade {
  studentId: string;
  studentName: string;
  rollNumber: string;
  scores: Record<string, any>;
  totalScore: number;
  percentage: number;
  grade?: string;
  remarks?: string;
}

export interface GradeStats {
  totalStudents: number;
  submitted: number;
  absent: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  passPercentage: number;
}

export interface AttendanceSubmission {
  id: string;
  submissionId: string;
  teacherId: string;
  teacherName: string;
  adminId: string;
  schoolId: string;
  classId: string;
  className: string;
  grade: number;
  subject: string;
  section: string;
  date: string;
  dayOfWeek: string;
  period: string;
  attendance: AttendanceRecord[];
  stats: AttendanceStats;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  submittedAt?: Timestamp;
  reviewedAt?: Timestamp;
  reviewedBy?: string;
  reviewNotes?: string;
}

export interface AttendanceRecord {
  studentId: string;
  studentName: string;
  rollNumber: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  remarks?: string;
  timeMarked?: Timestamp;
}

export interface AttendanceStats {
  totalStudents: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attendanceRate: number;
}
```

#### Step 1.3: Create Firebase Service Layer
**File:** `src/services/teacher/teacherService.ts`
```typescript
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  Timestamp,
  orderBy,
  limit 
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import type { 
  TeacherAssignment, 
  GradeTemplate, 
  GradeSubmission,
  AttendanceSubmission 
} from '../../types/teacher';
import { v4 as uuidv4 } from 'uuid';

export class TeacherService {
  
  /**
   * Get teacher's assigned classes and subjects with real-time updates
   */
  static subscribeToAssignments(
    teacherId: string, 
    schoolId: string, 
    callback: (assignments: TeacherAssignment[]) => void
  ) {
    const q = query(
      collection(db, 'teacherAssignments'),
      where('teacherId', '==', teacherId),
      where('schoolId', '==', schoolId),
      orderBy('createdAt', 'desc')
    );
    
    return onSnapshot(q, (snapshot) => {
      const assignments: TeacherAssignment[] = [];
      snapshot.forEach((doc) => {
        assignments.push({ id: doc.id, ...doc.data() } as TeacherAssignment);
      });
      callback(assignments);
    });
  }

  /**
   * Get available grade templates assigned to teacher
   */
  static subscribeToGradeTemplates(
    teacherId: string,
    schoolId: string,
    callback: (templates: GradeTemplate[]) => void
  ) {
    const q = query(
      collection(db, 'gradeTemplates'),
      where('schoolId', '==', schoolId),
      where('assignedTo', 'array-contains', teacherId),
      where('visibility', '==', 'visible'),
      where('isActive', '==', true),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const templates: GradeTemplate[] = [];
      snapshot.forEach((doc) => {
        templates.push({ id: doc.id, ...doc.data() } as GradeTemplate);
      });
      callback(templates);
    });
  }

  /**
   * Save grade submission as draft
   */
  static async saveGradeDraft(submission: Partial<GradeSubmission>) {
    const submissionId = submission.id || uuidv4();
    const docRef = doc(db, 'gradeSubmissions', submissionId);
    
    const data = {
      ...submission,
      id: submissionId,
      submissionId,
      status: 'draft',
      updatedAt: Timestamp.now(),
      createdAt: submission.createdAt || Timestamp.now(),
      version: (submission.version || 0) + 1
    };

    await setDoc(docRef, data, { merge: true });
    return submissionId;
  }

  /**
   * Submit grades to admin for review
   */
  static async submitGradesToAdmin(submissionId: string) {
    const docRef = doc(db, 'gradeSubmissions', submissionId);
    
    await updateDoc(docRef, {
      status: 'submitted',
      submittedAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
  }

  /**
   * Get teacher's grade submissions
   */
  static subscribeToGradeSubmissions(
    teacherId: string,
    schoolId: string,
    callback: (submissions: GradeSubmission[]) => void
  ) {
    const q = query(
      collection(db, 'gradeSubmissions'),
      where('teacherId', '==', teacherId),
      where('schoolId', '==', schoolId),
      orderBy('updatedAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const submissions: GradeSubmission[] = [];
      snapshot.forEach((doc) => {
        submissions.push({ id: doc.id, ...doc.data() } as GradeSubmission);
      });
      callback(submissions);
    });
  }

  /**
   * Save attendance as draft
   */
  static async saveAttendanceDraft(attendance: Partial<AttendanceSubmission>) {
    const submissionId = attendance.id || uuidv4();
    const docRef = doc(db, 'attendanceSubmissions', submissionId);
    
    const data = {
      ...attendance,
      id: submissionId,
      submissionId,
      status: 'draft',
      updatedAt: Timestamp.now(),
      createdAt: attendance.createdAt || Timestamp.now()
    };

    await setDoc(docRef, data, { merge: true });
    return submissionId;
  }

  /**
   * Submit attendance to admin
   */
  static async submitAttendanceToAdmin(submissionId: string) {
    const docRef = doc(db, 'attendanceSubmissions', submissionId);
    
    await updateDoc(docRef, {
      status: 'submitted',
      submittedAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
  }

  /**
   * Calculate grade statistics
   */
  static calculateGradeStats(grades: any[]): GradeStats {
    const validGrades = grades.filter(g => g.totalScore !== null && !isNaN(g.totalScore));
    const totalStudents = grades.length;
    const submitted = validGrades.length;
    const absent = totalStudents - submitted;

    if (submitted === 0) {
      return {
        totalStudents,
        submitted: 0,
        absent: totalStudents,
        averageScore: 0,
        highestScore: 0,
        lowestScore: 0,
        passPercentage: 0
      };
    }

    const scores = validGrades.map(g => g.totalScore);
    const averageScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const highestScore = Math.max(...scores);
    const lowestScore = Math.min(...scores);
    
    // Assuming passing score is 40%
    const passingScore = 40;
    const passedCount = validGrades.filter(g => g.percentage >= passingScore).length;
    const passPercentage = (passedCount / submitted) * 100;

    return {
      totalStudents,
      submitted,
      absent,
      averageScore: Math.round(averageScore * 100) / 100,
      highestScore,
      lowestScore,
      passPercentage: Math.round(passPercentage * 100) / 100
    };
  }

  /**
   * Calculate attendance statistics
   */
  static calculateAttendanceStats(attendance: AttendanceRecord[]): AttendanceStats {
    const totalStudents = attendance.length;
    const present = attendance.filter(a => a.status === 'present').length;
    const absent = attendance.filter(a => a.status === 'absent').length;
    const late = attendance.filter(a => a.status === 'late').length;
    const excused = attendance.filter(a => a.status === 'excused').length;
    const attendanceRate = totalStudents > 0 
      ? ((present + late) / totalStudents) * 100 
      : 0;

    return {
      totalStudents,
      present,
      absent,
      late,
      excused,
      attendanceRate: Math.round(attendanceRate * 100) / 100
    };
  }
}
```

#### Step 1.4: Create Custom Hooks
**File:** `src/hooks/teacher/useTeacherData.ts`
```typescript
import { useState, useEffect } from 'react';
import { TeacherService } from '../../services/teacher/teacherService';
import type { 
  TeacherAssignment, 
  GradeTemplate, 
  GradeSubmission 
} from '../../types/teacher';

export function useTeacherAssignments(teacherId: string, schoolId: string) {
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teacherId || !schoolId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = TeacherService.subscribeToAssignments(
      teacherId,
      schoolId,
      (data) => {
        setAssignments(data);
        setLoading(false);
        setError(null);
      }
    );

    return () => unsubscribe();
  }, [teacherId, schoolId]);

  return { assignments, loading, error };
}

export function useGradeTemplates(teacherId: string, schoolId: string) {
  const [templates, setTemplates] = useState<GradeTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teacherId || !schoolId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = TeacherService.subscribeToGradeTemplates(
      teacherId,
      schoolId,
      (data) => {
        setTemplates(data);
        setLoading(false);
        setError(null);
      }
    );

    return () => unsubscribe();
  }, [teacherId, schoolId]);

  return { templates, loading, error };
}

export function useGradeSubmissions(teacherId: string, schoolId: string) {
  const [submissions, setSubmissions] = useState<GradeSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teacherId || !schoolId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = TeacherService.subscribeToGradeSubmissions(
      teacherId,
      schoolId,
      (data) => {
        setSubmissions(data);
        setLoading(false);
        setError(null);
      }
    );

    return () => unsubscribe();
  }, [teacherId, schoolId]);

  return { submissions, loading, error };
}
```

---

### **Phase 2: UI Component Library** (Days 4-7)

#### Step 2.1: Create Design System Utilities
**File:** `src/utils/teacher/designSystem.ts`
```typescript
export const colorPalette = {
  primary: {
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    solid: '#667eea',
    light: '#a8b4f5',
    dark: '#4c5fd5'
  },
  secondary: {
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    solid: '#f093fb',
    light: '#ffc1f3',
    dark: '#d871e3'
  },
  success: {
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    solid: '#4facfe',
  },
  warning: {
    gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    solid: '#fa709a',
  },
  danger: {
    gradient: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
    solid: '#ff6b6b',
  },
  glass: {
    light: 'rgba(255, 255, 255, 0.1)',
    medium: 'rgba(255, 255, 255, 0.15)',
    heavy: 'rgba(255, 255, 255, 0.25)',
    border: 'rgba(255, 255, 255, 0.2)',
  }
};

export const animations = {
  fadeInUp: 'animate-[fadeInUp_0.5s_ease-out]',
  slideInRight: 'animate-[slideInRight_0.4s_ease-out]',
  scaleIn: 'animate-[scaleIn_0.3s_ease-out]',
  float: 'animate-[float_3s_ease-in-out_infinite]',
  pulseGlow: 'animate-[pulse-glow_2s_ease-in-out_infinite]',
};

export const shadows = {
  glass: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
  neumorphic: '20px 20px 60px #d1d9e6, -20px -20px 60px #ffffff',
  elevated: '0 10px 40px rgba(0, 0, 0, 0.1)',
  floating: '0 20px 60px rgba(0, 0, 0, 0.15)',
};
```

#### Step 2.2: Create 3D Glass Card Component
**File:** `src/components/ui/3d/GlassCard.tsx`
```typescript
import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
  gradient?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '', 
  hover = true,
  onClick,
  gradient
}) => {
  return (
    <div
      className={`
        relative overflow-hidden rounded-2xl
        bg-white/10 backdrop-blur-md
        border border-white/20
        shadow-[0_8px_32px_0_rgba(31,38,135,0.37)]
        transition-all duration-300
        ${hover ? 'hover:shadow-[0_12px_48px_0_rgba(31,38,135,0.5)] hover:-translate-y-1' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
      onClick={onClick}
      style={{
        transform: 'perspective(1000px) rotateX(0deg)',
      }}
    >
      {gradient && (
        <div 
          className="absolute inset-0 opacity-10"
          style={{ background: gradient }}
        />
      )}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};
```

#### Step 2.3: Create Floating Action Button
**File:** `src/components/ui/3d/FloatingActionButton.tsx`
```typescript
import React from 'react';

interface FABProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  gradient?: string;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
}

export const FloatingActionButton: React.FC<FABProps> = ({
  icon,
  label,
  onClick,
  gradient = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  position = 'bottom-right'
}) => {
  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'top-right': 'top-6 right-6',
    'top-left': 'top-6 left-6',
  };

  return (
    <button
      onClick={onClick}
      className={`
        fixed ${positionClasses[position]} z-50
        w-16 h-16 rounded-full
        shadow-[0_10px_40px_rgba(0,0,0,0.3)]
        hover:shadow-[0_15px_50px_rgba(0,0,0,0.4)]
        hover:scale-110
        active:scale-95
        transition-all duration-300
        flex items-center justify-center
        text-white text-2xl
        group
      `}
      style={{ background: gradient }}
      aria-label={label}
    >
      {icon}
      <span className="
        absolute right-full mr-4 px-4 py-2
        bg-gray-900 text-white text-sm rounded-lg
        opacity-0 group-hover:opacity-100
        transition-opacity duration-300
        whitespace-nowrap pointer-events-none
      ">
        {label}
      </span>
    </button>
  );
};
```

---

### **Phase 3: Main Dashboard Components** (Days 8-12)

#### Step 3.1: Create Dashboard Context
**File:** `src/context/TeacherDashboardContext.tsx`
```typescript
import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { TeacherAssignment, SubjectAssignment } from '../types/teacher';

interface DashboardContextType {
  selectedAssignment: TeacherAssignment | null;
  setSelectedAssignment: (assignment: TeacherAssignment | null) => void;
  selectedSubject: SubjectAssignment | null;
  setSelectedSubject: (subject: SubjectAssignment | null) => void;
  activeView: string;
  setActiveView: (view: string) => void;
}

const TeacherDashboardContext = createContext<DashboardContextType | undefined>(undefined);

export const TeacherDashboardProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedAssignment, setSelectedAssignment] = useState<TeacherAssignment | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<SubjectAssignment | null>(null);
  const [activeView, setActiveView] = useState('overview');

  return (
    <TeacherDashboardContext.Provider
      value={{
        selectedAssignment,
        setSelectedAssignment,
        selectedSubject,
        setSelectedSubject,
        activeView,
        setActiveView
      }}
    >
      {children}
    </TeacherDashboardContext.Provider>
  );
};

export const useDashboardContext = () => {
  const context = useContext(TeacherDashboardContext);
  if (!context) {
    throw new Error('useDashboardContext must be used within TeacherDashboardProvider');
  }
  return context;
};
```

#### Step 3.2: Create Class Selection Component
**File:** `src/components/teacher/modern/ClassSelector.tsx`
```typescript
import React from 'react';
import { GlassCard } from '../../ui/3d/GlassCard';
import type { TeacherAssignment } from '../../../types/teacher';
import { useDashboardContext } from '../../../context/TeacherDashboardContext';

interface ClassSelectorProps {
  assignments: TeacherAssignment[];
}

export const ClassSelector: React.FC<ClassSelectorProps> = ({ assignments }) => {
  const { setSelectedAssignment, setActiveView } = useDashboardContext();

  const handleSelectClass = (assignment: TeacherAssignment) => {
    setSelectedAssignment(assignment);
    setActiveView('subject-selection');
  };

  return (
    <div className="p-8">
      <h2 className="text-3xl font-bold text-white mb-8">
        Select Your Class
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assignments.map((assignment) => (
          <GlassCard
            key={assignment.id}
            hover
            onClick={() => handleSelectClass(assignment)}
            gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-white">
                  {assignment.className}
                </h3>
                <span className="px-3 py-1 bg-white/20 rounded-full text-white text-sm">
                  Grade {assignment.grade}
                </span>
              </div>
              
              <div className="space-y-3 text-white/80">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                  </svg>
                  <span>{assignment.students.length} Students</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                  </svg>
                  <span>{assignment.subjects.length} Subjects</span>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-white/20">
                <p className="text-sm text-white/60">
                  Section {assignment.section}
                </p>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
};
```

---

## ⚡ Quick Start Commands

After creating all files:

```bash
# Install additional dependencies
npm install uuid
npm install --save-dev @types/uuid

# Start development server
npm run dev

# Build for production
npm run build
```

---

## 📝 Implementation Checklist

### Week 1: Foundation
- [ ] Create folder structure
- [ ] Define TypeScript types
- [ ] Build Firebase service layer
- [ ] Create custom hooks
- [ ] Test data fetching

### Week 2: UI Components
- [ ] Design system utilities
- [ ] Glass card components
- [ ] Floating action buttons
- [ ] Navigation components
- [ ] Loading skeletons

### Week 3: Core Features
- [ ] Dashboard overview
- [ ] Class/subject selection
- [ ] Grade management views
- [ ] Attendance system
- [ ] Submission workflows

### Week 4: Polish & Testing
- [ ] Mobile responsiveness
- [ ] Animations
- [ ] Error handling
- [ ] Performance optimization
- [ ] End-to-end testing

---

## 🚀 Next Steps

1. **Start with Phase 1** - Set up the foundation
2. **Test each component** as you build it
3. **Integrate with existing system** gradually
4. **Get feedback** from actual teachers
5. **Iterate and improve** based on usage

---

**Ready to begin?** Start with Step 1.1 and work through each phase systematically!
