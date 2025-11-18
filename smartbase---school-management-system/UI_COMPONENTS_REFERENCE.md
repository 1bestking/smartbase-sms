# 🎨 UI Components Reference Guide

## 📍 Where to Find Each UI Component

This guide shows you exactly where each new UI component is located in your application.

---

## 1️⃣ **User Management Page** - `ManageUsers.tsx`

### Location: Admin Dashboard → User Management

### UI Elements Added:

#### A. Teacher Assignment Button (📚)
**Location:** In the "Actions" column of the users table, visible only for teachers

```
┌─────────────────────────────────────────────────────────────┐
│  User Management                                             │
├─────────────────────────────────────────────────────────────┤
│  Name          │ Role    │ Status │ Last Login │ Actions   │
├─────────────────────────────────────────────────────────────┤
│  John Doe      │ Teacher │ Active │ 2025-01-26 │ 👁️ ✏️ 📚 🔒 🗑️ │
│  Alice Johnson │ Student │ Active │ 2025-01-25 │ 👁️ ✏️    🔒 🗑️ │
└─────────────────────────────────────────────────────────────┘
                                                    ↑
                                         📚 = Assign Classes Button
                                         (Only appears for teachers)
```

**What it does:**
- Opens `TeacherAssignmentForm` modal
- Allows admin to assign grades and subjects to teachers
- Creates/updates teacher-class-subject assignments

**How to use:**
1. Find a teacher in the user list
2. Look in the Actions column
3. Click the 📚 button
4. Modal opens with assignment form

---

#### B. Teacher Assignment Modal
**Triggered by:** Clicking 📚 button

```
┌───────────────────────────────────────────────────────────┐
│  Assign Classes & Subjects to John Doe              [×]  │
├───────────────────────────────────────────────────────────┤
│                                                           │
│  Select Grade Levels:                                     │
│  ☐ Grade 1   ☐ Grade 2   ☐ Grade 3   ☐ Grade 4          │
│  ☑ Grade 7   ☑ Grade 8   ☐ Grade 9   ☐ Grade 10         │
│                                                           │
│  ─────────────────────────────────────────────────────   │
│                                                           │
│  Grade 7 - Select Subjects:                              │
│  ☑ Mathematics  ☑ Science  ☐ English  ☐ History         │
│                                                           │
│  Grade 8 - Select Subjects:                              │
│  ☑ Physics  ☑ Chemistry  ☐ Biology  ☐ Math              │
│                                                           │
│  ─────────────────────────────────────────────────────   │
│                                                           │
│  Current Assignments:                                     │
│  • Grade 7: Mathematics, Science                         │
│  • Grade 8: Physics, Chemistry                           │
│                                                           │
│               [Cancel]        [Assign Teacher]            │
└───────────────────────────────────────────────────────────┘
```

**Features:**
- Grade level checkboxes
- Subject checkboxes per grade
- Current assignments summary
- Save/Cancel buttons

---

#### C. Student Auto-Link Indicator
**Location:** Student creation form

```
┌─────────────────────────────────────────────────────┐
│  Create Student Account                       [×]   │
├─────────────────────────────────────────────────────┤
│  Name:         [Alice Johnson                ]      │
│  Email:        [alice@school.com             ]      │
│  Grade Level:  [7                            ]      │
│                 ● Auto-assigned to Grade 7    ←─────┐
│                                                      │
│  Date of Birth: [2010-05-15]                       │
│                                                      │
│       [Cancel]        [Create Student Account]      │
└─────────────────────────────────────────────────────┘
                      Auto-link indicator shows which
                      teachers will be linked
```

**Features:**
- Shows which grade the student will be assigned to
- Automatically links student to teachers in that grade
- No manual linking required

---

## 2️⃣ **Academics Section** - `Academics.tsx`

### Location: Admin Dashboard → Academics

### UI Elements Added:

#### A. Floating Action Button for Template Assignment (📚)
**Location:** Bottom right corner, above the bulk upload button

```
                                                    Application Screen
┌───────────────────────────────────────────────────────────────────┐
│  Academics                                                         │
│                                                                    │
│  Dashboard  Templates  Designer  Submissions  Publish             │
│  ───────────────────────────────────────────────────────────     │
│                                                                    │
│  [Dashboard content here...]                                      │
│                                                                    │
│                                                                    │
│                                                                    │
│                                                                    │
│                                                          ┌────┐   │
│                                                          │ 📚 │←─ │
│                                                          └────┘   │
│                                                          Assign   │
│                                                         Template  │
│                                                                    │
│                                                          ┌────┐   │
│                                                          │ ☁️ │   │
│                                                          └────┘   │
│                                                          Bulk     │
│                                                         Upload    │
└───────────────────────────────────────────────────────────────────┘

Button positions:
- 📚 Assign Template: 112px from bottom (above bulk upload)
- ☁️ Bulk Upload: 24px from bottom
```

**Features:**
- Always visible on academics page
- Floating above content
- Tooltip on hover: "Assign Template to Teacher"
- Opens `AssignTemplateForm` modal

---

#### B. Assign Template Modal
**Triggered by:** Clicking floating 📚 button

```
┌────────────────────────────────────────────────────────────┐
│  Assign Master Grade Sheet Template                  [×]  │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  Select Teacher:                                           │
│  [John Doe                              ▼]                 │
│                                                            │
│  Select Grade/Class:                                       │
│  [Grade 7                               ▼]                 │
│  (Auto-loaded from teacher's assignments)                  │
│                                                            │
│  Select Subject:                                           │
│  [Mathematics                           ▼]                 │
│  (Auto-loaded from teacher's subjects)                     │
│                                                            │
│  ─────────────────────────────────────────────────────    │
│                                                            │
│  Preview:                                                  │
│  Teacher: John Doe                                         │
│  Class: Grade 7                                            │
│  Subject: Mathematics                                      │
│  Template: Master Grade Sheet                             │
│                                                            │
│               [Cancel]        [Assign Template]            │
└────────────────────────────────────────────────────────────┘
```

**Features:**
- Teacher dropdown (populated from database)
- Class dropdown (auto-loaded based on teacher)
- Subject dropdown (auto-loaded based on teacher)
- Assignment preview
- Validation before submission

**Smart Features:**
- When you select a teacher, only their assigned classes appear
- When you select a class, only subjects they teach in that class appear
- Prevents invalid assignments

---

## 3️⃣ **Teacher Dashboard** - `TeacherAcademics.tsx`

### Location: Teacher Dashboard → Academics

### UI Elements Added:

#### A. Master Grade Sheets Tab
**Location:** Navigation tabs at top of teacher academics page

```
┌───────────────────────────────────────────────────────────────┐
│  Teacher Academics                                             │
├───────────────────────────────────────────────────────────────┤
│  🏠 Home  │  📋 Master Grade Sheets  │  ✓ Attendance          │
│  ─────────────────────────────────────────────────────────   │
│                        ↑                                       │
│              Enhanced with new component                       │
└───────────────────────────────────────────────────────────────┘
```

**What's Changed:**
- Old: Used generic `TeacherAssignedTemplates` component
- New: Uses enhanced `TeacherAssignedTemplatesView` component
- Shows assigned templates with full grade entry capabilities

---

#### B. Assigned Templates View
**Location:** Under "Master Grade Sheets" tab

```
┌────────────────────────────────────────────────────────────────┐
│  Master Grade Sheets                                           │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ Grade 7 - Mathematics                        [View/Edit] │ │
│  │ Status: Assigned                                         │ │
│  │ Assigned: 2025-01-20                                     │ │
│  │ Students: 15                                             │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ Grade 7 - Science                            [View/Edit] │ │
│  │ Status: Submitted                                        │ │
│  │ Assigned: 2025-01-18                                     │ │
│  │ Submitted: 2025-01-25                                    │ │
│  │ Students: 15                                             │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ Grade 8 - Physics                            [View/Edit] │ │
│  │ Status: Assigned                                         │ │
│  │ Assigned: 2025-01-22                                     │ │
│  │ Students: 18                                             │ │
│  └──────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────┘
```

**Features:**
- Card-based layout for each template
- Status indicators (Assigned, Submitted, Confirmed)
- Student count per template
- Quick action buttons
- Real-time updates

---

#### C. Grade Entry Interface
**Triggered by:** Clicking "View/Edit" on a template

```
┌─────────────────────────────────────────────────────────────────┐
│  Grade 7 - Mathematics                                    [Back]│
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Student List (15 students)                                    │
│                                                                 │
│  ┌──────────┬────────┬────────┬────────┬────────┬──────────┐  │
│  │ Student  │ Test 1 │ Test 2 │  Exam  │ Total  │ Comments │  │
│  ├──────────┼────────┼────────┼────────┼────────┼──────────┤  │
│  │ Alice J. │ [85  ] │ [90  ] │ [88  ] │  88    │ [Good  ] │  │
│  │ Bob S.   │ [75  ] │ [80  ] │ [78  ] │  78    │ [      ] │  │
│  │ Carol W. │ [92  ] │ [95  ] │ [93  ] │  93    │ [Excel]  │  │
│  │ ...      │        │        │        │        │          │  │
│  └──────────┴────────┴────────┴────────┴────────┴──────────┘  │
│                                                                 │
│  Last Saved: Never                                             │
│                                                                 │
│         [Save Draft]  [Submit Grades]                          │
└─────────────────────────────────────────────────────────────────┘
```

**Features:**
- Spreadsheet-like grade entry
- Auto-calculation of totals
- Comments field per student
- Save draft functionality
- Submit for admin review

---

## 4️⃣ **Student Creation Form** - `AdvancedUserFormNew.tsx`

### Location: User Management → Add New User → Student Tab

### UI Elements Enhanced:

#### Grade Level with Auto-Link Indicator

```
┌─────────────────────────────────────────────────────────┐
│  Academic Information                                   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Grade Level:  [7                            ]          │
│                ● Auto-assigned to Grade 7    ←──────────┤
│                                                         │
│                  This indicator shows:                  │
│                  - Student will be in Grade 7           │
│                  - Will be linked to Grade 7 teachers   │
│                  - No manual linking needed             │
└─────────────────────────────────────────────────────────┘
```

**Behind the Scenes:**
When student is created, the `useStudentAutoLink` hook:
1. Finds all teachers assigned to Grade 7
2. Links student to those teachers
3. Updates student document with `assignedTeacherId`
4. Student immediately appears in teacher's grade sheets

---

## 📊 Component Hierarchy

```
Application
│
├─── Admin Dashboard
│    │
│    ├─── User Management (ManageUsers.tsx)
│    │    ├─── User List Table
│    │    │    └─── 📚 Button (per teacher row)
│    │    │         └─── TeacherAssignmentForm Modal
│    │    │
│    │    └─── Add User Button
│    │         └─── AdvancedUserFormNew
│    │              └─── Student Tab (with auto-link)
│    │
│    └─── Academics (Academics.tsx)
│         ├─── Navigation Tabs
│         ├─── Dashboard Content
│         │
│         └─── Floating Buttons (Bottom Right)
│              ├─── 📚 Assign Template Button
│              │    └─── AssignTemplateForm Modal
│              │
│              └─── ☁️ Bulk Upload Button
│
└─── Teacher Dashboard
     │
     └─── Academics (TeacherAcademics.tsx)
          ├─── Home Tab
          ├─── Master Grade Sheets Tab
          │    └─── TeacherAssignedTemplatesView
          │         ├─── Template Cards List
          │         └─── Grade Entry Interface
          │
          └─── Attendance Tab
```

---

## 🎨 Visual Style Guide

### Buttons

**📚 Teacher Assignment Button (in table):**
- Style: Ghost variant, small size
- Color: Blue (text-blue-600, hover:text-blue-800)
- Icon: 📚 emoji
- Location: Actions column in user table

**📚 Floating Assign Template Button:**
- Style: Circular floating action button
- Size: 56px × 56px (desktop), 48px × 48px (mobile)
- Color: Gradient blue-to-cyan
- Shadow: Large shadow with hover glow
- Position: Fixed, bottom-right
- Z-index: 30 (above content, below modals)

**☁️ Floating Bulk Upload Button:**
- Style: Circular floating action button
- Size: 56px × 56px (desktop), 48px × 48px (mobile)
- Color: Gradient purple-to-pink
- Shadow: Large shadow with hover glow
- Position: Fixed, bottom-right (below assign template)
- Z-index: 30

### Modals

**All Assignment Modals:**
- Width: max-w-2xl to max-w-4xl
- Background: White (dark mode: dark gray)
- Overlay: Black with 50% opacity
- Z-index: 50 (above floating buttons)
- Border-radius: rounded-lg
- Padding: p-6
- Close button: Top-right corner with [×]

### Colors

**Status Badges:**
- Assigned: Blue (`bg-blue-100 text-blue-800`)
- Submitted: Yellow (`bg-yellow-100 text-yellow-800`)
- Confirmed: Green (`bg-green-100 text-green-800`)
- Rejected: Red (`bg-red-100 text-red-800`)

---

## 🔍 Quick Reference: Where Is What?

| Feature | Component | Location | Trigger |
|---------|-----------|----------|---------|
| Assign classes to teacher | `TeacherAssignmentForm` | User Management | 📚 button in teacher row |
| Assign template to teacher | `AssignTemplateForm` | Academics section | Floating 📚 button |
| View assigned templates | `TeacherAssignedTemplatesView` | Teacher Dashboard | Master Grade Sheets tab |
| Student auto-link | `useStudentAutoLink` hook | User creation | Automatic on student creation |
| Grade entry | Part of `TeacherAssignedTemplatesView` | Teacher Dashboard | Click "View/Edit" on template |

---

## 💡 Tips for Finding UI Elements

### Finding the 📚 Button in User Management:
1. Log in as admin
2. Go to User Management
3. Look in the table's "Actions" column
4. Scroll to a teacher row
5. Look for the 📚 emoji button

### Finding the Floating 📚 Button in Academics:
1. Log in as admin
2. Go to Academics section
3. Look at bottom-right corner of screen
4. You'll see two floating buttons stacked:
   - Top: 📚 (blue gradient)
   - Bottom: ☁️ (purple gradient)

### Finding Master Grade Sheets as Teacher:
1. Log in as teacher
2. Go to your dashboard
3. Click "Academics" tab
4. Click "Master Grade Sheets" tab
5. Assigned templates appear as cards

---

## 📱 Responsive Design

All components are fully responsive:

**Desktop (≥1024px):**
- Floating buttons: 56px × 56px
- Modals: Full width up to max-width
- Tables: Full horizontal layout

**Tablet (768px - 1023px):**
- Floating buttons: 56px × 56px
- Modals: Adjusted padding
- Tables: Horizontal scroll if needed

**Mobile (<768px):**
- Floating buttons: 48px × 48px
- Modals: Full screen with padding
- Tables: Card layout or horizontal scroll
- Tooltips: Hidden on small screens

---

## 🎯 Component States

### TeacherAssignmentForm States:
- **Initial:** Empty form
- **Loading:** Fetching teacher data
- **Editing:** Modifying assignments
- **Saving:** Submitting to Firestore
- **Success:** Confirmation message
- **Error:** Error message displayed

### AssignTemplateForm States:
- **Initial:** Select teacher dropdown
- **Teacher Selected:** Classes loaded
- **Class Selected:** Subjects loaded
- **Ready to Assign:** All fields filled
- **Assigning:** Submitting to Firestore
- **Success:** Confirmation and close
- **Error:** Error message displayed

### TeacherAssignedTemplatesView States:
- **Loading:** Fetching templates
- **Empty:** No templates assigned
- **List View:** Showing templates as cards
- **Grade Entry:** Editing specific template
- **Submitting:** Saving grades
- **Submitted:** Grades submitted successfully

---

**Need Help?** Refer to `TESTING_GUIDE.md` for detailed testing instructions!
