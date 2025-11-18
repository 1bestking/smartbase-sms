# Fee Threshold System Documentation

## Overview

The Fee Threshold System provides a comprehensive solution for managing student fee categories, tracking balances per category, and displaying detailed payment progress to both administrators and students.

## Features

### 1. Fee Category Management
- Define maximum fee amounts per category (tuition, transport, meals, exams, etc.)
- Set categories as mandatory or optional
- Configure due dates and payment terms
- Apply thresholds to specific grades or all students
- Support for multiple currencies

### 2. Student Balance Tracking
- Automatic balance initialization when thresholds are created
- Per-category balance tracking (maximum, paid, remaining)
- Real-time balance updates when payments are made
- Payment history per category
- Overall balance summary

### 3. Student Dashboard
- Visual progress indicators per fee category
- Overall payment completion percentage
- Category-specific payment status (paid, partial, pending, overdue)
- Breakdown of mandatory vs optional fees
- Due date tracking

### 4. Payment Integration
- Automatic balance updates when payments are processed
- Category mapping from payment types
- Support for partial payments
- Payment notification system integration

## Data Structure

### Fee Category Threshold
```typescript
{
  id: string;
  schoolId: string;
  category: FeeCategory; // 'tuition' | 'transport' | 'meal' | 'exam' | etc.
  categoryLabel: string;
  maximumAmount: number;
  currency: string;
  description?: string;
  applicableToGrades?: number[];
  mandatory: boolean;
  allowPartialPayment: boolean;
  dueDate?: string;
  academicYear: string;
  term?: string;
  status: 'active' | 'inactive' | 'archived';
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### Student Fee Balance
```typescript
{
  id: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  grade?: number;
  className?: string;
  categoryBalances: CategoryBalance[];
  totalMaximum: number;
  totalPaid: number;
  totalBalance: number;
  academicYear: string;
  lastUpdated: Timestamp;
}
```

### Category Balance
```typescript
{
  category: FeeCategory;
  categoryLabel: string;
  maximumAmount: number;
  paidAmount: number;
  balance: number;
  lastPaymentDate?: string;
  lastPaymentId?: string;
}
```

## Available Fee Categories

The system supports the following fee categories:

| Category | Icon | Description |
|----------|------|-------------|
| Tuition | 📚 | Core academic tuition fees |
| Transport | 🚌 | School bus or transportation services |
| Meal | 🍽️ | Cafeteria or meal plan fees |
| Exam | 📝 | Examination and assessment fees |
| Uniform | 👕 | School uniform costs |
| Activity | 🎭 | Extracurricular activities |
| Laboratory | 🔬 | Lab usage and materials |
| Library | 📖 | Library services and materials |
| Sports | ⚽ | Sports programs and equipment |
| Technology | 💻 | Technology fees and resources |
| Accommodation | 🏠 | Dormitory or boarding fees |
| Miscellaneous | 📋 | Other fees |

## Components

### 1. FeeThresholdManager
**Location:** `src/components/fee-management/FeeThresholdManager.tsx`

Admin component for managing fee category thresholds.

**Features:**
- Create new fee category thresholds
- Edit existing thresholds
- View all active fee categories
- Set maximum amounts per category
- Configure due dates and terms
- Apply to specific grades

**Usage:**
```tsx
import { FeeThresholdManager } from '../components/fee-management/FeeThresholdManager';

<FeeThresholdManager />
```

### 2. StudentFeeBalanceDashboard
**Location:** `src/components/fee-management/StudentFeeBalanceDashboard.tsx`

Student-facing component displaying balance and payment progress.

**Features:**
- Overall payment summary cards
- Progress bar for total completion
- Per-category balance cards
- Visual status indicators
- Due date reminders
- Mandatory fee highlighting

**Usage:**
```tsx
import { StudentFeeBalanceDashboard } from '../components/fee-management/StudentFeeBalanceDashboard';

<StudentFeeBalanceDashboard />
```

## Hooks

### useFeeThresholds
**Location:** `src/hooks/useFeeThresholds.ts`

Custom hook for managing fee thresholds and student balances.

**API:**
```typescript
const {
  thresholds,         // Array of fee thresholds
  loading,            // Loading state
  error,              // Error message
  createThreshold,    // Create new threshold
  updateThreshold,    // Update existing threshold
  initializeStudentBalance,  // Initialize balance for student
  updateBalanceOnPayment,    // Update balance after payment
  processPayment,     // Process payment and update balance
} = useFeeThresholds({ schoolId, realtime });
```

**Example:**
```typescript
// Create a new fee threshold
await createThreshold({
  schoolId: 'school123',
  category: 'tuition',
  categoryLabel: 'Tuition Fees',
  maximumAmount: 5000,
  currency: 'USD',
  mandatory: true,
  allowPartialPayment: true,
  academicYear: '2024-2025',
  status: 'active',
  createdBy: userId,
});

// Initialize student balance
await initializeStudentBalance('student456');

// Update balance after payment
await updateBalanceOnPayment(
  'balanceId',
  'tuition',
  1000,
  'payment789'
);
```

## Services

### paymentProcessor
**Location:** `src/services/paymentProcessor.ts`

Service for processing payments with automatic balance updates.

**Functions:**

#### processPaymentWithBalance
Creates a payment and automatically updates the student's fee balance.

```typescript
const paymentId = await processPaymentWithBalance({
  schoolId: 'school123',
  studentId: 'student456',
  studentName: 'John Doe',
  feeName: 'Tuition',
  amount: 5000,
  paidAmount: 1000,
  status: 'partial',
  // ... other payment fields
}, 'tuition'); // Optional: specify category explicitly
```

#### updatePaymentWithBalance
Updates an existing payment and adjusts the balance accordingly.

```typescript
await updatePaymentWithBalance(
  'payment789',
  {
    paidAmount: 2000,
    status: 'partial',
  },
  'tuition' // Optional: specify category
);
```

#### updateStudentBalanceForPayment
Directly updates a student's balance for a specific category.

```typescript
await updateStudentBalanceForPayment({
  schoolId: 'school123',
  studentId: 'student456',
  category: 'tuition',
  paidAmount: 1000,
  paymentId: 'payment789',
});
```

## Payment Type to Category Mapping

The system automatically maps payment types to fee categories:

```typescript
{
  'tuition': 'tuition',
  'transport': 'transport',
  'meal': 'meal',
  'exam': 'exam',
  'uniform': 'uniform',
  'activity': 'activity',
  'laboratory': 'laboratory',
  'library': 'library',
  'sports': 'sports',
  'technology': 'technology',
  'other': 'miscellaneous',
}
```

## Setup & Integration

### 1. Set Up Fee Thresholds

As an admin or operator, use the FeeThresholdManager to create fee categories:

1. Navigate to the Fee Management section
2. Click "Add Fee Category"
3. Select the category type
4. Enter the maximum amount
5. Configure due dates and settings
6. Specify applicable grades (optional)
7. Save the threshold

### 2. Initialize Student Balances

Student balances are automatically initialized when:
- A new fee threshold is created
- A payment is processed for a student without a balance record

Manual initialization:
```typescript
const { initializeStudentBalance } = useFeeThresholds({ schoolId });
await initializeStudentBalance(studentId);
```

### 3. Process Payments

When recording a payment, use the payment processor service:

```typescript
import { processPaymentWithBalance } from '../services/paymentProcessor';

const paymentId = await processPaymentWithBalance({
  schoolId,
  studentId,
  studentName,
  feeName: 'Tuition Fees',
  amount: 5000,
  paidAmount: 2000,
  status: 'partial',
  method: 'bank_transfer',
  processedBy: operatorId,
  processedByName: operatorName,
}, 'tuition');
```

The system will:
- Create the payment record
- Update the student's balance for the category
- Recalculate totals
- Send notifications

### 4. Display Student Dashboard

Integrate the student dashboard in the payments page:

```tsx
import { StudentFeeBalanceDashboard } from '../components/fee-management/StudentFeeBalanceDashboard';

<StudentFeeBalanceDashboard />
```

## Firestore Security Rules

Add these rules to your Firestore security rules:

```javascript
// Fee Category Thresholds
match /schools/{schoolId}/feeThresholds/{thresholdId} {
  // Admins and operators can read/write
  allow read: if isSchoolMember(schoolId);
  allow create, update: if isSchoolAdmin(schoolId) || isOperator(schoolId);
  allow delete: if isSchoolAdmin(schoolId);
}

// Student Fee Balances
match /schools/{schoolId}/studentFeeBalances/{balanceId} {
  // Students can read their own balance
  allow read: if isSchoolMember(schoolId) || 
                 resource.data.studentId == request.auth.uid;
  
  // Only admins and operators can write
  allow create, update: if isSchoolAdmin(schoolId) || isOperator(schoolId);
  allow delete: if isSchoolAdmin(schoolId);
}
```

## Integration with Existing Payment System

The fee threshold system integrates seamlessly with the existing payment infrastructure:

### Existing Payments Page
**Location:** `src/pages/student/Payments.tsx`

The page now includes two views:
1. **Dashboard View** - Shows fee category balances and progress
2. **List View** - Shows traditional payment list and history

Toggle between views using the buttons in the header.

### Payment Recording
When operators record payments, they can optionally specify the fee category to ensure accurate balance tracking.

## Best Practices

### 1. Initialize Balances Early
- Set up fee thresholds at the start of the academic year
- Initialize balances for all enrolled students
- Update thresholds before processing payments

### 2. Consistent Category Mapping
- Use standard fee names that map to categories
- Explicitly specify categories when recording payments
- Review unmapped payments regularly

### 3. Regular Reconciliation
- Compare payment records with balance totals
- Verify category balances match payment history
- Check for students with missing balance records

### 4. Communication
- Display due dates prominently on student dashboards
- Send reminders for overdue categories
- Highlight mandatory fees

### 5. Academic Year Management
- Archive previous year's thresholds
- Create new thresholds for each academic year
- Carry forward unpaid balances appropriately

## Troubleshooting

### Balance Not Updating After Payment

**Cause:** Payment type doesn't map to a fee category

**Solution:**
```typescript
// Specify category explicitly when creating payment
await processPaymentWithBalance(paymentData, 'tuition');
```

### Student Balance Not Found

**Cause:** Balance record not initialized for student

**Solution:**
```typescript
const { initializeStudentBalance } = useFeeThresholds({ schoolId });
await initializeStudentBalance(studentId);
```

### Incorrect Balance Amounts

**Cause:** Manual payment updates without balance sync

**Solution:** Use `updatePaymentWithBalance` instead of direct payment updates:
```typescript
import { updatePaymentWithBalance } from '../services/paymentProcessor';
await updatePaymentWithBalance(paymentId, updates, category);
```

### Categories Not Showing in Dashboard

**Cause:** Thresholds marked as inactive or archived

**Solution:** Verify threshold status:
```typescript
await updateThreshold(thresholdId, { status: 'active' });
```

## Future Enhancements

Potential improvements to the fee threshold system:

1. **Payment Plans** - Configure installment schedules per category
2. **Discounts & Scholarships** - Apply category-specific discounts
3. **Late Fees** - Automatic late fee calculation for overdue categories
4. **Reports** - Detailed reports on category-wise collections
5. **Forecasting** - Predict payment completion rates
6. **Bulk Operations** - Batch update thresholds for multiple students
7. **Parent Portal** - Show combined balances for multiple children
8. **Export** - Export balance data to CSV/PDF

## Support

For issues or questions about the fee threshold system:
1. Check this documentation
2. Review console logs for error messages
3. Verify Firestore security rules
4. Ensure proper permissions for users
5. Contact the development team

## Version History

- **v1.0.0** (Current) - Initial fee threshold system implementation
  - Fee category management
  - Student balance tracking
  - Dashboard components
  - Payment integration
  - Automatic balance updates
