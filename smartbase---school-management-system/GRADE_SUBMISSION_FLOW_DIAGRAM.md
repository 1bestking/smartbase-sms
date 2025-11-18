# Grade Submission System - Flow Diagram

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         SCHOOL MANAGEMENT SYSTEM                      │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
            ┌───────▼────────┐            ┌────────▼────────┐
            │  TEACHER SIDE  │            │   ADMIN SIDE    │
            └───────┬────────┘            └────────┬────────┘
                    │                               │
                    │                               │
    ┌───────────────▼───────────────┐  ┌───────────▼────────────────┐
    │   EnhancedGradebook.tsx       │  │  Academics.tsx             │
    │   - Select class & subject    │  │  - Navigate to Submissions │
    │   - Fill student grades       │  │  - View all submissions    │
    │   - Save progress (optional)  │  │  - Search & filter         │
    │   - Submit to Admin          │  │  - Preview templates       │
    └───────────────┬───────────────┘  │  - Approve/Reject         │
                    │                   └────────────┬──────────────┘
                    │                               │
                    │      ┌────────────────────┐   │
                    │      │   FIREBASE         │   │
                    └──────► gradeSubmissions   ◄───┘
                           │                    │
                           │  Real-time sync   │
                           │  via onSnapshot   │
                           └────────┬───────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
        ┌───────────▼──────────┐      ┌───────────▼──────────┐
        │  SideNav.tsx         │      │ GradeSubmissions.tsx │
        │  - Badge counter     │      │ - Submissions list   │
        │  - Real-time updates │      │ - Search box         │
        └──────────────────────┘      │ - Preview mode       │
                                      └──────────────────────┘
```

---

## Teacher Workflow - Detailed Steps

```
START: Teacher Dashboard
    │
    ├─► Navigate to Gradebook
    │
    ├─► Select Class
    │      │
    │      └─► Dropdown shows assigned classes
    │
    ├─► Select Subject
    │      │
    │      └─► Dropdown shows subjects for that class
    │
    ├─► Template Loads Automatically
    │      │
    │      ├─► Real-time listener fetches from Firebase
    │      │
    │      └─► Deserializes template elements
    │             │
    │             └─► Displays canvas with table/text/etc
    │
    ├─► Fill in Grades
    │      │
    │      ├─► Enter data in table cells
    │      │
    │      ├─► Edit text fields
    │      │
    │      └─► Make any allowed modifications
    │
    ├─► [OPTIONAL] Click "Save" Button
    │      │
    │      ├─► Serializes elements
    │      │
    │      └─► Updates teacherTemplateAssignments.editedElements
    │
    ├─► Click "Submit to Admin" Button
    │      │
    │      ├─► Auto-saves current state
    │      │
    │      ├─► Serializes template elements
    │      │
    │      ├─► Creates submission document
    │      │      │
    │      │      └─► Includes: schoolId, templateId, 
    │      │                   instructorId, classId,
    │      │                   subject, templateElements
    │      │
    │      ├─► Saves to gradeSubmissions collection
    │      │
    │      └─► Updates teacherTemplateAssignments
    │             │
    │             └─► Sets submissionId and status
    │
    ├─► Success Toast Notification
    │      │
    │      └─► "✅ Grades submitted to admin successfully!"
    │
    └─► Status Changes to "Submitted - Awaiting Admin Review"

END: Submission Complete
```

---

## Admin Workflow - Detailed Steps

```
START: Admin navigates to Academics section
    │
    ├─► Real-time listener activates
    │      │
    │      ├─► Queries gradeSubmissions collection
    │      │      │
    │      │      └─► WHERE status = 'submitted'
    │      │
    │      └─► Badge count updates instantly
    │             │
    │             └─► Displayed on "Submissions" tab
    │
    ├─► Click "Submissions" Tab
    │      │
    │      └─► Opens GradeSubmissions.tsx component
    │
    ├─► View Submissions List
    │      │
    │      ├─► Real-time table of all submissions
    │      │
    │      └─► Shows: Template, Teacher, Class, 
    │                Subject, Date, Status, Actions
    │
    ├─► [OPTIONAL] Use Search Box
    │      │
    │      ├─► Type search query
    │      │
    │      ├─► Filters by: teacher name, class name,
    │      │               subject, template name
    │      │
    │      └─► Results update as you type
    │
    ├─► Click "Preview" Button
    │      │
    │      ├─► Loads submitted templateElements
    │      │
    │      ├─► Deserializes table elements
    │      │
    │      ├─► Opens full-screen read-only view
    │      │      │
    │      │      └─► TemplateDesigner with readOnly=true
    │      │
    │      └─► Shows exact template as teacher filled it
    │
    ├─► [OPTIONAL] Close Preview
    │      │
    │      └─► Returns to submissions list
    │
    └─► Click "Approve" Button
           │
           ├─► Calls onConfirm(submissionId)
           │
           ├─► Updates submission status to 'confirmed'
           │
           ├─► Success toast notification
           │
           └─► Submission removed from pending list

END: Submission Approved
```

---

## Real-time Data Flow

```
┌──────────────────────────────────────────────────────────────────┐
│                       FIREBASE FIRESTORE                          │
│                                                                   │
│  Collection: gradeSubmissions                                    │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Document ID: auto-generated                               │ │
│  │  ┌──────────────────────────────────────────────────────┐  │ │
│  │  │  schoolId: "school123"                               │  │ │
│  │  │  templateId: "template456"                           │  │ │
│  │  │  templateName: "Q1 Math Grade Sheet"                 │  │ │
│  │  │  instructorId: "teacher789"                          │  │ │
│  │  │  instructorName: "John Smith"                        │  │ │
│  │  │  classId: "7A"                                       │  │ │
│  │  │  className: "Grade 7 - Section A"                    │  │ │
│  │  │  subject: "Mathematics"                              │  │ │
│  │  │  templateElements: [ {...}, {...} ]                  │  │ │
│  │  │  status: "submitted"                                 │  │ │
│  │  │  submittedAt: Timestamp                              │  │ │
│  │  └──────────────────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────────────────┘ │
└──────────────────────────┬───────────────────────────────────────┘
                           │
                           │ Real-time Sync (onSnapshot)
                           │
         ┌─────────────────┴──────────────────┐
         │                                    │
         ▼                                    ▼
┌────────────────────┐              ┌────────────────────┐
│   SideNav.tsx      │              │ GradeSubmissions   │
│                    │              │                    │
│  useEffect(() => { │              │  useEffect(() => { │
│    onSnapshot(     │              │    onSnapshot(     │
│      query(...)    │              │      query(...)    │
│      (snapshot) => │              │      (snapshot) => │
│        badge = size│              │        setList()   │
│    )               │              │    )               │
│  })                │              │  })                │
│                    │              │                    │
│  Badge: [3] 🔴     │              │  List updates      │
└────────────────────┘              └────────────────────┘
```

---

## Data Serialization Flow

### Teacher Submits (Serialization)

```
Template Elements (2D Array)
    │
    ├─► Table element with data:
    │      [
    │        [ {content: "Name"}, {content: "Grade"} ],
    │        [ {content: "Alice"}, {content: "95"} ],
    │        [ {content: "Bob"}, {content: "87"} ]
    │      ]
    │
    ├─► serializeElements() function
    │      │
    │      └─► Flattens to:
    │           {
    │             type: "table",
    │             _rowCount: 3,
    │             _colCount: 2,
    │             data: [
    │               { _row: 0, _col: 0, content: "Name" },
    │               { _row: 0, _col: 1, content: "Grade" },
    │               { _row: 1, _col: 0, content: "Alice" },
    │               { _row: 1, _col: 1, content: "95" },
    │               ...
    │             ]
    │           }
    │
    └─► Saved to Firebase ✅
```

### Admin Views (Deserialization)

```
Firebase Document (Flat Structure)
    │
    ├─► templateElements array with serialized tables
    │
    ├─► deserializeTableElements() function
    │      │
    │      └─► Reconstructs to 2D array:
    │           {
    │             type: "table",
    │             data: [
    │               [ {content: "Name"}, {content: "Grade"} ],
    │               [ {content: "Alice"}, {content: "95"} ],
    │               [ {content: "Bob"}, {content: "87"} ]
    │             ]
    │           }
    │
    └─► Displayed in TemplateDesigner ✅
```

---

## Search Functionality Flow

```
User Types in Search Box
    │
    ├─► onChange event triggered
    │
    ├─► setSearchQuery(e.target.value)
    │
    ├─► useMemo recalculates filtered list
    │      │
    │      ├─► Converts query to lowercase
    │      │
    │      └─► Filters submissions where:
    │           │
    │           ├─► templateName includes query OR
    │           ├─► instructorName includes query OR
    │           ├─► className includes query OR
    │           └─► subject includes query
    │
    ├─► filteredSubmissions updates
    │
    └─► Table re-renders with filtered results
           │
           ├─► Shows match count
           │
           └─► Displays only matching submissions
```

---

## Badge Update Flow

```
Teacher Submits Grade
    │
    ├─► New document added to gradeSubmissions
    │
    ├─► Firebase triggers all active listeners
    │
    ├─► SideNav listener receives update
    │      │
    │      ├─► query: WHERE status = 'submitted'
    │      │
    │      └─► onSnapshot callback fires
    │             │
    │             └─► setPendingCount(snapshot.size)
    │
    ├─► Badge UI updates instantly
    │      │
    │      ├─► Shows new count (e.g., 3 → 4)
    │      │
    │      └─► Red pulse animation
    │
    └─► GradeSubmissions list also updates
           │
           └─► New submission appears at top
```

---

## Error Handling Flow

```
Teacher Clicks "Submit to Admin"
    │
    ├─► Validation checks
    │      │
    │      ├─► Has selectedClass? ✓
    │      ├─► Has selectedSubject? ✓
    │      ├─► Has template? ✓
    │      └─► Has templateAssignmentId? ✓
    │
    ├─► [IF FAIL] Show error toast
    │      │
    │      └─► "Please select a class and subject..."
    │
    ├─► try { ... } catch (error) { ... }
    │      │
    │      ├─► Attempt submission
    │      │
    │      ├─► [SUCCESS] Toast: "✅ Submitted!"
    │      │
    │      └─► [FAIL] Toast: "❌ Failed to submit"
    │             │
    │             └─► Log error to console
    │
    └─► finally { setSubmitting(false) }
```

---

## Component Hierarchy

```
Academics.tsx
    │
    ├─► SideNav.tsx
    │      │
    │      ├─► Props: schoolId, userRole
    │      │
    │      └─► Badge: pendingCount
    │
    └─► GradeSubmissions.tsx (when activeView = 'submissions')
           │
           ├─► Props: submissions, templates, instructors, classes
           │
           ├─► State: searchQuery, realtimeSubmissions, previewingSubmission
           │
           ├─► Search Box Component
           │
           ├─► Submissions Table
           │      │
           │      └─► Maps filteredSubmissions to rows
           │
           └─► Preview Modal (conditional)
                  │
                  └─► TemplateDesigner (readOnly=true)
```

---

## Summary

This comprehensive flow diagram shows how the grade submission system works from end to end, including:

✅ Teacher submission workflow  
✅ Admin review workflow  
✅ Real-time data synchronization  
✅ Data serialization/deserialization  
✅ Search functionality  
✅ Badge notifications  
✅ Error handling  
✅ Component hierarchy  

All components work together seamlessly to provide a professional, real-time grade submission and review system.
