# Assignment Management System

## Overview
The Assignment Management system enables teachers to create, distribute, and manage assignments (homework, projects, quizzes, exams) for their classes with real-time tracking and grading capabilities.

## Features

### 1. Assignment Creation
- **Title & Description** - Clear identification of assignments
- **Type Selection** - 4 types with visual icons:
  - 📝 Homework
  - 🎨 Project
  - 📋 Quiz
  - 📊 Exam
- **Due Date/Time** - Flexible deadline setting
- **Max Score** - Configurable point values
- **Instructions** - Detailed guidance for students
- **Attachments** - Support for supplementary materials (planned)

### 2. Assignment List View
- **Statistics Dashboard** - 4 key metrics:
  - Total assignments count
  - Active assignments
  - Overdue assignments
  - Closed assignments
- **Assignment Cards** - Rich metadata display:
  - Type icon and title
  - Description
  - Due date
  - Max score
  - Submission rate (submitted/total students)
  - Status badge
- **Quick Actions** - Per-assignment controls:
  - View details
  - Grade submissions
  - Delete assignment

### 3. Status Management
- **Draft** - Work in progress (yellow)
- **Active** - Open for submissions (green)
- **Closed** - No longer accepting submissions (gray)

### 4. Student Tracking
- Automatic initialization of student records
- Track submission status per student:
  - Pending
  - Submitted
  - Graded
  - Late
- Score and feedback management

### 5. Empty State
- Friendly UI when no assignments exist
- Quick CTA to create first assignment
- Visual icon (📚) for empty state

## Component Structure

```
AssignmentManagement.tsx
├── List View
│   ├── Header (title + create button)
│   ├── Statistics Cards (4 metrics)
│   ├── Assignment Cards Grid
│   │   ├── Assignment Info
│   │   ├── Metadata Grid
│   │   └── Action Buttons
│   └── Back Button
│
├── Create View
│   ├── Form Header
│   ├── Form Fields
│   │   ├── Title & Type (row 1)
│   │   ├── Due Date & Max Score (row 2)
│   │   ├── Description
│   │   └── Instructions
│   └── Action Buttons (Create/Cancel)
│
├── View Mode (planned)
└── Grade Mode (planned)
```

## Data Flow

### 1. Load Assignments
```typescript
useEffect(() => {
  if (selectedAssignment && selectedSubject) {
    loadAssignments();
  }
}, [selectedAssignment, selectedSubject]);

const loadAssignments = async () => {
  const data = await TeacherService.getAssignments(
    teacherId,
    selectedAssignment.classId,
    selectedSubject.subjectId
  );
  setAssignments(data);
};
```

### 2. Create Assignment
```typescript
const handleCreateAssignment = async () => {
  const newAssignment = {
    ...formData,
    teacherId,
    teacherName,
    schoolId,
    classId: selectedAssignment.classId,
    className: selectedAssignment.className,
    grade: selectedAssignment.grade,
    subject: selectedSubject.subjectName,
    subjectId: selectedSubject.subjectId,
    status: 'active',
    students: selectedAssignment.students.map(s => ({
      studentId: s.studentId,
      studentName: s.studentName,
      rollNumber: s.rollNumber,
      status: 'pending',
      submittedAt: null,
      score: null,
      feedback: ''
    }))
  };

  await createAssignment(newAssignment);
  loadAssignments();
};
```

### 3. Delete Assignment
```typescript
const handleDeleteAssignment = async (assignmentId: string) => {
  if (!confirm('Are you sure?')) return;
  
  await deleteAssignment(assignmentId);
  loadAssignments();
};
```

### 4. Calculate Submission Rate
```typescript
const submittedCount = assignment.students?.filter(
  s => s.status === 'submitted'
).length || 0;

const totalStudents = assignment.students?.length || 0;

const submissionRate = totalStudents > 0 
  ? (submittedCount / totalStudents) * 100 
  : 0;
```

## Firebase Structure

### Collection: `assignments`
```typescript
{
  id: string;
  teacherId: string;
  teacherName: string;
  schoolId: string;
  classId: string;
  className: string;
  grade: number;
  subject: string;
  subjectId: string;
  title: string;
  description: string;
  type: 'homework' | 'project' | 'quiz' | 'exam';
  instructions: string;
  dueDate: string;               // ISO 8601 format
  maxScore: number;
  attachments: string[];
  status: 'draft' | 'active' | 'closed';
  createdAt: string;
  updatedAt: string;
  students: AssignmentStudent[];
}
```

### AssignmentStudent Type
```typescript
interface AssignmentStudent {
  studentId: string;
  studentName: string;
  rollNumber: string;
  status: 'pending' | 'submitted' | 'graded' | 'late';
  submittedAt: string | null;
  score: number | null;
  feedback: string;
  attachments?: string[];
}
```

### AssignmentSubmission Type (Future)
```typescript
interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  submittedAt: string;
  content: string;
  attachments: string[];
  score: number | null;
  feedback: string;
  status: 'pending' | 'graded';
  gradedAt?: string;
  gradedBy?: string;
}
```

## Integration Points

### 1. Dashboard Context
```typescript
const { 
  selectedAssignment,    // Current class
  selectedSubject,       // Current subject
  setActiveView         // Navigation control
} = useDashboardContext();
```

### 2. Custom Hooks
```typescript
const { 
  createAssignment,     // Create new assignment
  updateAssignment,     // Update existing
  deleteAssignment,     // Delete assignment
  loading,              // Loading state
  error                 // Error message
} = useAssignmentOperations();
```

### 3. Service Layer
```typescript
TeacherService.getAssignments(teacherId, classId, subjectId)
TeacherService.createAssignment(assignment)
TeacherService.updateAssignment(assignmentId, data)
TeacherService.deleteAssignment(assignmentId)
```

## UI/UX Features

### Design System Integration
- 3D glassmorphism cards
- Color-coded statistics (primary/success/warning/info gradients)
- Responsive grid layouts
- Smooth hover effects and transitions
- Status badges with semantic colors
- Type icons for visual identification

### Visual Feedback
- Loading states during async operations
- Success/error alerts for user actions
- Disabled states for invalid forms
- Empty state with clear call-to-action
- Hover effects on interactive elements

### Navigation Flow
```
Overview → Classes → Subjects → [Grades | Attendance | Assignments]
                                            ↓
                                   Assignment Management
                                            ↓
                                    [List | Create | View | Grade]
```

## Usage Examples

### 1. Access Assignment Management
```typescript
<ModernTeacherDashboard user={currentUser} />
// Navigate: Home → Classes → Select Class → Select Subject → 📚 Assignments
```

### 2. Create New Assignment
```typescript
// Teacher workflow:
1. Click "Create Assignment" button
2. Fill in required fields:
   - Title: "Chapter 5 Homework"
   - Type: Homework
   - Due Date: Tomorrow at 11:59 PM
   - Max Score: 100
   - Description: "Complete exercises 1-10"
   - Instructions: "Show your work for full credit..."
3. Click "Create Assignment"
4. System initializes student tracking
5. Assignment appears in list
```

### 3. View Assignment Statistics
```typescript
// Dashboard shows:
- Total: 12 assignments
- Active: 8 assignments
- Overdue: 2 assignments
- Closed: 2 assignments

// Per assignment:
- "Math Quiz 3"
- Due: Oct 30, 2025
- Score: 50 points
- Submissions: 25/30 (83%)
- Status: Active
```

### 4. Delete Assignment
```typescript
// Teacher workflow:
1. Click "Delete" button on assignment card
2. Confirm deletion in dialog
3. Assignment removed from Firebase
4. List refreshes automatically
```

## Form Validation

### Required Fields
- Title (text input)
- Description (textarea)
- Type (select dropdown)
- Due Date (datetime-local input)

### Optional Fields
- Instructions (textarea)
- Attachments (file upload - planned)

### Validation Rules
```typescript
disabled={
  !formData.title || 
  !formData.description || 
  !formData.dueDate || 
  loading
}
```

## Error Handling

### Missing Context
```typescript
if (!selectedAssignment || !selectedSubject) {
  return (
    <div className="text-center">
      <h3>No Class or Subject Selected</h3>
      <button onClick={() => setActiveView('class-selection')}>
        ← Back to Classes
      </button>
    </div>
  );
}
```

### API Errors
```typescript
try {
  await createAssignment(newAssignment);
  alert('✅ Assignment created successfully!');
} catch (error) {
  alert('❌ Failed to create assignment');
  console.error(error);
}
```

### Empty State
```typescript
{assignments.length === 0 ? (
  <GlassCard>
    <div className="text-center">
      <div className="text-6xl mb-4">📚</div>
      <h3>No Assignments Yet</h3>
      <p>Create your first assignment to get started</p>
      <button onClick={() => setViewMode('create')}>
        + Create Assignment
      </button>
    </div>
  </GlassCard>
) : (
  // Show assignment list
)}
```

## Future Enhancements

### Phase 6.1: View & Grade Modes (Planned)
1. **View Mode**
   - Assignment details page
   - Student submission list
   - Submission timeline
   - Download attachments

2. **Grade Mode**
   - Spreadsheet-style grading interface
   - Individual student grading
   - Bulk feedback options
   - Score distribution chart
   - Auto-save drafts

### Phase 6.2: Advanced Features (Planned)
1. **File Attachments**
   - Upload assignment materials
   - PDF, images, documents support
   - File size limits and validation
   - Cloud storage integration

2. **Student Submissions**
   - Student portal for submission
   - File upload from students
   - Submission confirmation
   - Late submission tracking

3. **Auto-Grading**
   - Multiple choice auto-scoring
   - Rubric-based grading
   - Grade templates
   - Batch operations

4. **Notifications**
   - Email reminders for due dates
   - Push notifications
   - Parent notifications
   - Submission receipts

5. **Analytics**
   - Completion rates
   - Average scores
   - Time-to-completion metrics
   - Student performance trends

6. **Templates**
   - Assignment templates library
   - Reusable assignment structures
   - Import from previous terms
   - Share templates with colleagues

7. **Collaboration**
   - Peer review assignments
   - Group assignments
   - Co-grading with TAs
   - Discussion threads

### Performance Optimizations
- Pagination for large assignment lists
- Lazy loading of submissions
- Caching frequently accessed data
- Optimistic UI updates
- Debounced auto-save

## Testing Checklist

### Basic Functionality
- [ ] Load assignments for selected class/subject
- [ ] Create new assignment with all fields
- [ ] Create assignment with required fields only
- [ ] View assignment details
- [ ] Delete assignment with confirmation
- [ ] Navigate back to subjects

### Statistics
- [ ] Verify total count
- [ ] Verify active count
- [ ] Verify overdue count (past due date)
- [ ] Verify closed count

### Assignment Cards
- [ ] Display correct type icon
- [ ] Show formatted due date
- [ ] Calculate submission rate correctly
- [ ] Display correct status badge color
- [ ] Action buttons work (View/Grade/Delete)

### Form Validation
- [ ] Cannot submit without title
- [ ] Cannot submit without description
- [ ] Cannot submit without due date
- [ ] Type defaults to 'homework'
- [ ] Max score defaults to 100

### Empty State
- [ ] Shows when no assignments exist
- [ ] Create button navigates to form
- [ ] Displays friendly message

### Error Handling
- [ ] Handle no class/subject selected
- [ ] Handle API failures gracefully
- [ ] Show error alerts to user
- [ ] Log errors to console

### Responsive Design
- [ ] Mobile layout (single column)
- [ ] Tablet layout (2 columns)
- [ ] Desktop layout (3+ columns)
- [ ] Form fields stack on mobile

### Navigation
- [ ] Back button works in list view
- [ ] Back button works in create view
- [ ] Context persists across views
- [ ] Breadcrumb navigation accurate

## API Reference

### getAssignments
```typescript
TeacherService.getAssignments(
  teacherId: string,
  classId: string,
  subjectId: string
): Promise<Assignment[]>
```

### createAssignment
```typescript
TeacherService.createAssignment(
  assignment: Partial<Assignment>
): Promise<string> // Returns assignmentId
```

### updateAssignment
```typescript
TeacherService.updateAssignment(
  assignmentId: string,
  data: Partial<Assignment>
): Promise<void>
```

### deleteAssignment
```typescript
TeacherService.deleteAssignment(
  assignmentId: string
): Promise<void>
```

## Best Practices

### 1. Assignment Creation
- Use clear, descriptive titles
- Provide detailed instructions
- Set realistic due dates
- Include point values
- Add helpful resources

### 2. Assignment Management
- Archive old assignments instead of deleting
- Update status when closing assignments
- Track submission deadlines
- Provide timely feedback

### 3. Student Communication
- Notify students of new assignments
- Send reminders before due dates
- Communicate grade expectations
- Be available for questions

## Support & Documentation

For additional help:
- See `grade-management.md` for grading workflow patterns
- Check `attendance-management.md` for similar feature structure
- Review `design-system.md` for UI component usage
- Contact: Teacher Dashboard Development Team

---

**Version**: 1.0.0  
**Last Updated**: October 28, 2025  
**Status**: Phase 6 Complete - Basic CRUD operations ✅  
**Next**: View and Grade modes implementation
