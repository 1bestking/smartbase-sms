# Role-Based User Creation & Data Assignment

## Overview
This system implements comprehensive user account creation with permanent assignment of role-specific data for Teachers, Parents, Staff, and Registration Operators.

## Key Features

### 1. **Teacher Account Creation**
When an admin creates a teacher account through the "Register New User" modal:

#### Permanently Assigned Data:
- **Subjects** (Array): Specific subjects the teacher will teach (e.g., ["Physics", "Mathematics"])
- **Grades Assigned** (Array): Classes/grades the teacher is assigned to (e.g., [10, 11, 12])
- **Degree**: Educational qualification
- **Experience**: Years of teaching experience
- **Age**: Teacher's age

#### How It Works:
1. Admin fills out the Teacher form in `AdvancedUserForm.tsx`
2. Data is submitted to the API via `ManageUsers.tsx`
3. API service (`src/services/api.ts`) sends data to Firebase Cloud Function
4. Cloud Function (`functions/src/index.ts`) stores ALL teacher data permanently in Firestore
5. Teacher's dashboard reads `subjects` and `gradesAssigned` from their user document

#### Dashboard Integration:
```typescript
// Teacher dashboard can access:
const teacherSubjects = user.subjects; // ["Physics", "Mathematics"]
const teacherGrades = user.gradesAssigned; // [10, 11, 12]
```

### 2. **Parent Account Creation**
When an admin creates a parent account:

#### Permanently Assigned Data:
- **Occupation**: Parent's profession
- **Workplace**: Where they work
- **Relationship**: Relationship to child (Mother, Father, Guardian, etc.)
- **Children IDs** (Array): All linked student IDs
- **linkedStudentId**: Primary/first child (for backward compatibility)

#### How It Works:
1. Admin enters parent information and links to student ID(s)
2. Data is permanently stored in Firestore user document
3. Parent dashboard reads `childrenIds` to display all their children's information

#### Dashboard Integration:
```typescript
// Parent dashboard can access:
const childrenIds = user.childrenIds; // ["S123456", "S789012"]
const parentOccupation = user.occupation;
const parentRelationship = user.relationship;
```

### 3. **Staff Account Creation**
When an admin creates a staff member account:

#### Permanently Assigned Data:
- **Job Title**: Position/role (e.g., "Librarian", "Janitor", "Lab Assistant")
- **Credentials**: Qualifications and experience
- **Address**: Contact information

#### How It Works:
1. Admin fills out staff information with job title and credentials
2. Data is permanently stored in Firestore
3. Staff dashboard displays their role and responsibilities

#### Dashboard Integration:
```typescript
// Staff dashboard can access:
const staffJobTitle = user.jobTitle; // "School Librarian"
const staffCredentials = user.credentials;
```

### 4. **Registration Operator Account Creation**
When an admin creates a registration operator:

#### Permanently Assigned Data:
- **Login ID**: Unique identifier for the operator
- **Email & Password**: Credentials for main login page
- **Operator Permissions** (Array): Specific permissions granted
- **School ID**: The school they manage

#### Special Rules:
- **Multiple Operators Allowed**: A school can have multiple registration operators
- **Single Dashboard**: All operators share the same Registration Operator Dashboard
- **Multi-User Management**: Multiple operators can work simultaneously
- **Only Admin Can Create**: Only school admins can create registration operators

#### How It Works:
1. Admin creates operator account with email, password, and login ID
2. Operator credentials are stored in Firebase Authentication
3. Operator can log in on the main login page using their email/password
4. All operators for a school access the same dashboard but with their own accounts
5. Audit logs track which operator performed each action

#### Dashboard Integration:
```typescript
// Registration Operator dashboard:
const operatorSchoolId = user.schoolId; // "school-1"
const operatorPermissions = user.operatorPermissions; // ["create_users", "view_payments"]
const operatorLoginId = user.loginId; // "REG001"
```

## Implementation Details

### File Structure:
```
components/dashboard/
├── AdvancedUserForm.tsx        # User creation form with role-specific fields
├── ManageUsers.tsx             # User management interface
└── TeacherDashboard.tsx        # Reads subjects & gradesAssigned

src/services/
└── api.ts                      # API service with comprehensive payload

functions/src/
└── index.ts                    # Cloud Function that stores all data permanently

types.ts                        # Type definitions with all role fields
```

### Data Flow:
```
Admin Form → AdvancedUserForm → ManageUsers → API Service → Cloud Function → Firestore
                                                                              ↓
                                                                    User Document with
                                                                    all role-specific data
                                                                              ↓
                                                              Role-specific Dashboard reads data
```

### Firestore Document Structure:

#### Teacher Document Example:
```typescript
{
  uid: "abc123",
  email: "teacher@school.com",
  firstName: "John",
  lastName: "Doe",
  role: "teacher",
  schoolId: "school-1",
  // Teacher-specific fields (PERMANENT)
  subjects: ["Physics", "Mathematics"],
  gradesAssigned: [10, 11, 12],
  degree: "M.Sc. Physics",
  experience: 5,
  age: 35,
  avatar: "https://...",
  status: "active",
  createdAt: Timestamp,
  createdBy: "admin-uid"
}
```

#### Parent Document Example:
```typescript
{
  uid: "def456",
  email: "parent@example.com",
  firstName: "Jane",
  lastName: "Smith",
  role: "parent",
  schoolId: "school-1",
  // Parent-specific fields (PERMANENT)
  occupation: "Software Engineer",
  workplace: "Tech Corp",
  relationship: "Mother",
  childrenIds: ["S123456", "S789012"],
  linkedStudentId: "S123456", // Primary child
  avatar: "https://...",
  status: "active",
  createdAt: Timestamp
}
```

#### Staff Document Example:
```typescript
{
  uid: "ghi789",
  email: "staff@school.com",
  firstName: "Mike",
  lastName: "Johnson",
  role: "staff",
  schoolId: "school-1",
  // Staff-specific fields (PERMANENT)
  jobTitle: "School Librarian",
  credentials: "M.L.S., 10 years experience",
  address: "123 Main St",
  avatar: "https://...",
  status: "active",
  createdAt: Timestamp
}
```

#### Registration Operator Document Example:
```typescript
{
  uid: "jkl012",
  email: "operator@school.com",
  firstName: "Sarah",
  lastName: "Williams",
  role: "regOperator",
  schoolId: "school-1",
  // RegOperator-specific fields (PERMANENT)
  loginId: "REG001",
  operatorPermissions: ["create_users", "view_payments", "manage_students"],
  avatar: "https://...",
  status: "active",
  createdAt: Timestamp,
  createdBy: "admin-uid"
}
```

## Usage Examples

### Creating a Teacher:
1. Admin opens "Register New User" modal
2. Selects "Teacher" tab
3. Fills in:
   - Name: "John Doe"
   - Email: "john.doe@school.com"
   - Password: (auto-generated or custom)
   - Degree: "M.Sc. Physics"
   - Experience: 5 years
   - Subjects: "Physics, Mathematics" (comma-separated)
   - Assigned Grades: "10, 11, 12" (comma-separated)
4. Clicks "Register Teacher"
5. Teacher account is created with permanent subject and class assignments

### Creating a Registration Operator:
1. Admin opens "Register New User" modal
2. Selects "Registration Operator" tab (only visible to admin)
3. Fills in:
   - Name: "Sarah Williams"
   - Email: "sarah@school.com" (for main login page)
   - Password: "SecurePass123" (for main login page)
   - Login ID: "REG001" (unique identifier)
4. Clicks "Create Operator Account"
5. Operator can now log in on the main page with email/password
6. Multiple operators can be created for the same school

## Dashboard Updates Required

To fully utilize this system, update the following dashboards:

### TeacherDashboardOverview.tsx
```typescript
import { useAuth } from '../../context/AuthContext';

const TeacherDashboardOverview = () => {
  const { user } = useAuth();
  
  // Read permanently assigned subjects and grades
  const mySubjects = user?.subjects || [];
  const myGrades = user?.gradesAssigned || [];
  
  return (
    <div>
      <h2>My Assigned Subjects</h2>
      <ul>
        {mySubjects.map(subject => <li key={subject}>{subject}</li>)}
      </ul>
      
      <h2>My Assigned Grades</h2>
      <ul>
        {myGrades.map(grade => <li key={grade}>Grade {grade}</li>)}
      </ul>
    </div>
  );
};
```

### ParentDashboard.tsx
```typescript
import { useAuth } from '../../context/AuthContext';

const ParentDashboard = () => {
  const { user } = useAuth();
  const childrenIds = user?.childrenIds || [];
  
  // Fetch children data based on childrenIds
  // Display information for all linked children
};
```

### StaffDashboard.tsx
```typescript
import { useAuth } from '../../context/AuthContext';

const StaffDashboard = () => {
  const { user } = useAuth();
  const jobTitle = user?.jobTitle;
  const credentials = user?.credentials;
  
  return (
    <div>
      <h1>Welcome, {user?.name}</h1>
      <p>Position: {jobTitle}</p>
      <p>Credentials: {credentials}</p>
    </div>
  );
};
```

## Security & Permissions

### Registration Operator Restrictions:
- Can only be created by admins or super admins
- Multiple operators allowed per school
- Each operator has their own authentication credentials
- All operators share the same dashboard interface
- Audit logs track individual operator actions
- Operators can manage: students, teachers, parents, staff
- Operators CANNOT create other registration operators

### Data Integrity:
- All role-specific fields are validated before storage
- Data is permanently stored in Firestore (not temporary)
- Fields cannot be accidentally overwritten
- Audit logs track all user creation activities

## Benefits

1. **Permanent Assignment**: Teacher subjects and classes are set during account creation
2. **Multi-Role Support**: Each role has its specific data structure
3. **Scalability**: Multiple registration operators can manage the school simultaneously
4. **Security**: Only authorized users can create specific role types
5. **Audit Trail**: All actions are logged with operator identification
6. **Flexibility**: Parent can be linked to multiple children
7. **Consistency**: Staff roles are clearly defined and stored

## Testing Checklist

- [ ] Create a teacher with subjects and grades - verify data persists
- [ ] Create a parent linked to multiple children - verify childrenIds array
- [ ] Create a staff member with job title - verify dashboard displays correctly
- [ ] Create multiple registration operators - verify all can log in independently
- [ ] Verify registration operator cannot create other operators
- [ ] Verify teacher dashboard reads subjects and gradesAssigned correctly
- [ ] Verify parent dashboard shows all linked children
- [ ] Verify audit logs track operator actions correctly

## Future Enhancements

1. Allow admins to edit teacher subject/grade assignments post-creation
2. Add bulk import for creating multiple users
3. Implement role-based permissions matrix
4. Add automated email notifications for account creation
5. Create operator activity dashboard for admins
6. Add support for co-teachers (multiple teachers per subject/grade)
7. Implement parent-teacher communication based on assignments
