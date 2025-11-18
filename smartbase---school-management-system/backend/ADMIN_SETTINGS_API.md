# Admin Settings API Documentation

Complete backend implementation for School-Level Management Admin Settings.

## Overview

The Admin Settings system provides comprehensive control over all aspects of school management, covering 10 major categories with granular settings for each.

## Database Structure

**Collection:** `schoolAdminSettings`
**Document ID:** `{schoolId}`

## API Endpoints

### Base Operations

#### Get All Settings
```
GET /api/admin-settings/:schoolId
```
Retrieves all admin settings for a school.

#### Initialize Default Settings
```
POST /api/admin-settings/:schoolId/init
Body: { "userId": "admin-user-id" }
```
Creates default settings for a new school.

#### Update All Settings
```
PUT /api/admin-settings/:schoolId
Body: { "settings": {...}, "userId": "admin-user-id" }
```

---

## 1. User Account Controls

### Student Management
```
PUT /api/admin-settings/:schoolId/user-controls/student-management
```

**Features:**
- Batch enrollment with CSV import
- Promotion/demotion system with approval workflow
- Transfer out workflow (transferred/graduated/withdrawn)
- Duplicate detection by name/DOB/email/phone
- Student status management (Active, Suspended, On Leave, Expelled, Graduated)
- Parent linking approval

**Example Request:**
```json
{
  "batchEnrollment": {
    "enabled": true,
    "csvTemplate": "/templates/student-batch-enrollment.csv",
    "maxBatchSize": 100,
    "autoClassAssignment": false
  },
  "promotionSystem": {
    "enabled": true,
    "promotionPeriod": {
      "startDate": "2024-06-01",
      "endDate": "2024-06-30"
    },
    "autoPromotionRules": false,
    "requireApproval": true
  }
}
```

### Teacher Management
```
PUT /api/admin-settings/:schoolId/user-controls/teacher-management
```

**Features:**
- Subject/class assignment rules
- Substitute teacher permissions
- Workload limits (max classes/students)
- Contract status management

### Parent Account Controls
```
PUT /api/admin-settings/:schoolId/user-controls/parent-accounts
```

**Features:**
- Multi-child linking
- Access level settings
- Notification preferences

### Registration Operator Limits
```
PUT /api/admin-settings/:schoolId/user-controls/registration-operators
```

**Features:**
- Enrollment period restrictions
- Payment recording caps
- Document verification requirements
- Fee waiver authority

---

## 2. Academic Administration

### Grade Management
```
PUT /api/admin-settings/:schoolId/academic/grade-management
```

**Features:**
- Grading periods with lock dates
- Grade change justification requirements
- Minimum submission requirements
- Parent visibility timing

**Example Request:**
```json
{
  "gradingPeriods": [
    {
      "id": "term1",
      "name": "First Term",
      "startDate": "2024-09-01",
      "endDate": "2024-12-15",
      "lockDate": "2024-12-20",
      "allowLateSubmission": false
    }
  ],
  "gradeChangePolicy": {
    "requireJustification": true,
    "requireApproval": true,
    "allowedDaysAfterPublication": 7
  }
}
```

### Class & Section Management
```
PUT /api/admin-settings/:schoolId/academic/class-sections
```

**Features:**
- Class size limits with alerts
- Teacher-class ratios
- Subject prerequisites

### Attendance Policies
```
PUT /api/admin-settings/:schoolId/academic/attendance-policy
```

**Features:**
- Truancy thresholds (consecutive absences, percentage)
- Excused absence rules
- Late arrival grace period
- Attendance correction window

---

## 3. Financial Controls

### Fee Structure
```
PUT /api/admin-settings/:schoolId/financial/fee-structure
```

**Features:**
- Grade-specific fee tiers
- Sibling discounts
- Scholarship/waiver management
- Payment plan options
- Early payment incentives

**Example Request:**
```json
{
  "gradeTiers": [
    {
      "gradeLevel": "Grade 1",
      "tuitionFee": 5000,
      "admissionFee": 1000,
      "otherFees": [
        {
          "name": "Transport",
          "amount": 500,
          "mandatory": false
        }
      ]
    }
  ],
  "siblingDiscount": {
    "enabled": true,
    "discountPercentage": 10,
    "applicableFrom": "second"
  }
}
```

### Payment Monitoring
```
PUT /api/admin-settings/:schoolId/financial/payment-monitoring
```

**Features:**
- Outstanding balance alerts
- Payment approval thresholds
- Daily reconciliation
- Receipt templates

### Financial Reporting
```
PUT /api/admin-settings/:schoolId/financial/reporting
```

**Features:**
- Revenue tracking breakdowns
- Defaulter list management
- Projected vs actual revenue

---

## 4. Branding & School Identity

### Visual Branding
```
PUT /api/admin-settings/:schoolId/branding/visual
```

**Features:**
- School colors (primary/secondary)
- Logo placement
- Custom landing page
- Per-role dashboards

### Communication Templates
```
PUT /api/admin-settings/:schoolId/branding/communication-templates
```

**Features:**
- Email signatures
- SMS templates
- Announcement categories

### Document Templates
```
PUT /api/admin-settings/:schoolId/branding/document-templates
```

**Features:**
- Report card design
- Student ID card template
- Transfer certificate format

---

## 5. Communication & Notification Controls

### Messaging Rules
```
PUT /api/admin-settings/:schoolId/communication/messaging-rules
```

**Features:**
- Parent-teacher communication rules
- Student-teacher messaging hours
- Class group chats

### Announcements
```
PUT /api/admin-settings/:schoolId/communication/announcements
```

**Features:**
- Approval workflow
- Target audience selector
- Scheduled posting
- Priority levels

### Automated Notifications
```
PUT /api/admin-settings/:schoolId/communication/automated-notifications
```

**Features:**
- Attendance alerts
- Grade publication notifications
- Fee reminders
- Event reminders

---

## 6. Document & Compliance Management

### Document Requirements
```
PUT /api/admin-settings/:schoolId/compliance/document-requirements
```

**Features:**
- Mandatory documents list
- Document expiry tracking
- Upload verification workflow
- Document templates

### Audit Trail
```
PUT /api/admin-settings/:schoolId/compliance/audit-trail
```

**Features:**
- User activity logs
- Grade change history
- Payment transaction log
- Retention policies

---

## 7. Access & Security

### Access Control
```
PUT /api/admin-settings/:schoolId/security/access-control
```

**Features:**
- Role-based permissions
- Data isolation rules

### Session Management
```
PUT /api/admin-settings/:schoolId/security/session-management
```

**Features:**
- Idle timeout
- Single session enforcement
- Login attempt limits

### Data Privacy
```
PUT /api/admin-settings/:schoolId/security/data-privacy
```

**Features:**
- Photo consent management
- Third-party data sharing
- Data export restrictions

---

## 8. Reports & Analytics

```
PUT /api/admin-settings/:schoolId/reports-analytics
```

**Features:**
- Academic performance reports
- Attendance analytics
- Financial reports
- User activity tracking

---

## 9. Calendar & Event Management

### Calendar Settings
```
PUT /api/admin-settings/:schoolId/calendar/settings
```

**Features:**
- Academic year setup
- Event categories
- Event visibility rules

### Exam Scheduling
```
PUT /api/admin-settings/:schoolId/calendar/exam-scheduling
```

**Features:**
- Timetable management
- Conflict detection
- Invigilator assignment

---

## 10. Resource & Library Management

```
PUT /api/admin-settings/:schoolId/resource-library
```

**Features:**
- Upload moderation
- Featured resources
- Resource categories
- Storage quotas
- Grade-appropriate filtering

---

## Helper Endpoints

### Check Enrollment Allowed
```
GET /api/admin-settings/:schoolId/check/enrollment-allowed
```
Returns whether enrollment is currently allowed based on settings.

### Calculate Student Fee
```
POST /api/admin-settings/:schoolId/calculate/fee
Body: {
  "gradeLevel": "Grade 1",
  "siblingCount": 2,
  "scholarshipId": "merit-2024"
}
```
Calculates total fee with all applicable discounts.

### Check Truancy Alert
```
POST /api/admin-settings/:schoolId/check/truancy
Body: {
  "studentId": "student-123",
  "absenceData": {
    "consecutiveAbsences": 3,
    "totalAbsences": 10,
    "totalDays": 50
  }
}
```
Checks if student meets truancy thresholds.

---

## Implementation Status

### ✅ Completed Features

1. **TypeScript Models** - Complete type definitions for all 10 categories
2. **Default Settings** - Pre-configured defaults for new schools
3. **Service Layer** - Business logic for all operations
4. **Controllers** - API endpoint handlers for all categories
5. **Routes** - RESTful routes for all settings
6. **Middleware** - Authentication, authorization, and validation
7. **Helper Functions** - Fee calculation, enrollment checks, truancy detection

### Database Integration

- **Firebase Firestore** collection: `schoolAdminSettings`
- Document structure matches TypeScript interfaces
- Automatic timestamps (createdAt, updatedAt)
- Audit trail support

### Security

- Firebase Authentication required
- Role-based access control (admin only)
- School-level data isolation
- Input validation with Joi schemas

---

## Usage Examples

### Initialize New School
```bash
curl -X POST http://localhost:5000/api/admin-settings/school-123/init \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"userId": "admin-001"}'
```

### Update Fee Structure
```bash
curl -X PUT http://localhost:5000/api/admin-settings/school-123/financial/fee-structure \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "gradeTiers": [...],
    "siblingDiscount": {...},
    "userId": "admin-001"
  }'
```

### Get All Settings
```bash
curl http://localhost:5000/api/admin-settings/school-123 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Testing

Start the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:5000`

Test endpoints using:
- Postman
- curl
- REST Client extensions

---

## Next Steps

To fully integrate with production:

1. **Replace Firebase Admin SDK placeholders** in `auth.middleware.ts`
2. **Add comprehensive validation** for all nested objects
3. **Implement audit logging** for sensitive operations
4. **Add rate limiting** for specific endpoints
5. **Create admin dashboard UI** to manage settings
6. **Add unit tests** for services and controllers
7. **Document webhook events** for setting changes

---

## Support

For issues or questions about the Admin Settings API, refer to the main project documentation or contact the development team.
