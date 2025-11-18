# Fee Threshold System - Quick Start Guide

## What's New?

The school management system now includes a comprehensive fee threshold system that allows:

✅ **Admins/Operators** to set maximum fee amounts per category (tuition, transport, meals, etc.)  
✅ **Automatic tracking** of student balances per fee category  
✅ **Visual dashboards** showing payment progress for students  
✅ **Real-time updates** when payments are made  
✅ **Per-category status** (paid, partial, pending, overdue)

## Files Created/Modified

### New Files
1. **Types**
   - `src/types/feeThreshold.ts` - Type definitions for fee categories and balances

2. **Hooks**
   - `src/hooks/useFeeThresholds.ts` - React hook for fee threshold management

3. **Components**
   - `src/components/fee-management/FeeThresholdManager.tsx` - Admin UI for managing thresholds
   - `src/components/fee-management/StudentFeeBalanceDashboard.tsx` - Student dashboard

4. **Services**
   - `src/services/paymentProcessor.ts` - Payment processing with balance updates

5. **Documentation**
   - `FEE_THRESHOLD_SYSTEM.md` - Complete documentation
   - `FEE_THRESHOLD_QUICKSTART.md` - This file

### Modified Files
- `src/pages/student/Payments.tsx` - Updated to include balance dashboard

## Quick Setup (5 Steps)

### Step 1: Add the Fee Management Route

Add a route for admins/operators to access the fee threshold manager:

```tsx
// In your admin routes file
import { FeeThresholdManager } from '../components/fee-management/FeeThresholdManager';

<Route path="/admin/fee-management" element={<FeeThresholdManager />} />
```

### Step 2: Create Fee Category Thresholds

As an admin, navigate to the fee management page and create thresholds:

1. Click "Add Fee Category"
2. Select category (e.g., Tuition)
3. Enter maximum amount (e.g., $5000)
4. Set due date (optional)
5. Mark as mandatory if required
6. Save

**Example categories to create:**
- Tuition: $5,000 (mandatory)
- Transport: $800 (optional)
- Meals: $600 (optional)
- Exams: $300 (mandatory)

### Step 3: Initialize Student Balances (Optional)

Student balances are automatically initialized when:
- A fee threshold is created
- A payment is processed

For manual initialization (e.g., bulk setup):

```typescript
import { useFeeThresholds } from '../hooks/useFeeThresholds';

const { initializeStudentBalance } = useFeeThresholds({ schoolId });

// For each student
await initializeStudentBalance(studentId);
```

### Step 4: Update Payment Processing

Replace direct payment creation with the payment processor:

**Before:**
```typescript
import { createPayment } from '../services/feeService';
await createPayment(paymentData);
```

**After:**
```typescript
import { processPaymentWithBalance } from '../services/paymentProcessor';
await processPaymentWithBalance(paymentData, 'tuition'); // specify category
```

### Step 5: Test the Student Dashboard

1. Log in as a student
2. Navigate to Payments page
3. Click "Dashboard" button (top right)
4. View fee category balances and progress

## Usage Examples

### Creating a Fee Threshold

```typescript
import { useFeeThresholds } from '../hooks/useFeeThresholds';

const { createThreshold } = useFeeThresholds({ schoolId });

await createThreshold({
  schoolId: 'school123',
  category: 'tuition',
  categoryLabel: 'Tuition Fees',
  maximumAmount: 5000,
  currency: 'USD',
  description: 'Annual tuition for 2024-2025',
  mandatory: true,
  allowPartialPayment: true,
  dueDate: '2024-12-31',
  academicYear: '2024-2025',
  status: 'active',
  createdBy: user.id,
});
```

### Processing a Payment

```typescript
import { processPaymentWithBalance } from '../services/paymentProcessor';

const paymentId = await processPaymentWithBalance({
  schoolId: 'school123',
  studentId: 'student456',
  studentName: 'John Doe',
  feeName: 'Tuition Fees',
  amount: 5000,
  paidAmount: 2000,
  status: 'partial',
  method: 'bank_transfer',
  currency: 'USD',
  processedBy: operator.id,
  processedByName: operator.name,
}, 'tuition'); // Fee category

// Result:
// - Payment created
// - Student balance updated
// - Tuition category shows $2000 paid, $3000 remaining
// - Dashboard shows 40% completion
```

### Viewing Student Balances

```tsx
import { StudentFeeBalanceDashboard } from '../components/fee-management/StudentFeeBalanceDashboard';

function StudentPaymentsPage() {
  return (
    <div>
      <h1>My Payments</h1>
      <StudentFeeBalanceDashboard />
    </div>
  );
}
```

## Fee Categories

| Category | Icon | Use Case |
|----------|------|----------|
| Tuition | 📚 | Core academic fees |
| Transport | 🚌 | Bus/transport services |
| Meal | 🍽️ | Cafeteria/meal plans |
| Exam | 📝 | Examination fees |
| Uniform | 👕 | School uniforms |
| Activity | 🎭 | Extracurricular activities |
| Laboratory | 🔬 | Lab fees and materials |
| Library | 📖 | Library services |
| Sports | ⚽ | Sports programs |
| Technology | 💻 | Tech fees |
| Accommodation | 🏠 | Boarding fees |
| Miscellaneous | 📋 | Other fees |

## Payment Status Indicators

- 🟢 **Paid** - 100% of category amount paid
- 🟡 **Partial** - Some payment made, balance remaining
- 🔵 **Pending** - No payment made yet
- 🔴 **Overdue** - Past due date with no payment

## Common Scenarios

### Scenario 1: New Academic Year

1. Archive previous year's thresholds
2. Create new thresholds for current year
3. Set appropriate due dates
4. System auto-initializes balances for enrolled students

### Scenario 2: Mid-Year Student Enrollment

1. New student enrolls
2. When first payment is processed, balance is auto-initialized
3. Student sees all active fee categories in dashboard
4. Only mandatory fees are highlighted

### Scenario 3: Partial Payment

1. Student pays $2000 towards $5000 tuition
2. Category shows:
   - Maximum: $5,000
   - Paid: $2,000
   - Balance: $3,000
   - Status: Partial (40% complete)
3. Progress bar reflects 40% completion

### Scenario 4: Multiple Payments

1. Student pays $1000 for tuition
2. Later pays $500 for transport
3. Dashboard shows:
   - Tuition: $1000 paid
   - Transport: $500 paid
   - Overall progress calculated across all categories

## Firestore Structure

```
schools/
  {schoolId}/
    feeThresholds/
      {thresholdId}
        - category: 'tuition'
        - maximumAmount: 5000
        - status: 'active'
        - ...
    
    studentFeeBalances/
      {balanceId}
        - studentId: 'student456'
        - categoryBalances: [
            {
              category: 'tuition',
              maximumAmount: 5000,
              paidAmount: 2000,
              balance: 3000
            },
            ...
          ]
        - totalPaid: 2500
        - totalBalance: 3500

payments/
  {paymentId}
    - studentId: 'student456'
    - feeName: 'Tuition'
    - amount: 5000
    - paidAmount: 2000
    - ...
```

## Security Rules

Add to `firestore.rules`:

```javascript
match /schools/{schoolId}/feeThresholds/{thresholdId} {
  allow read: if isSchoolMember(schoolId);
  allow create, update: if isSchoolAdmin(schoolId) || isOperator(schoolId);
  allow delete: if isSchoolAdmin(schoolId);
}

match /schools/{schoolId}/studentFeeBalances/{balanceId} {
  allow read: if isSchoolMember(schoolId) || 
                 resource.data.studentId == request.auth.uid;
  allow create, update: if isSchoolAdmin(schoolId) || isOperator(schoolId);
}
```

## Troubleshooting

### Issue: Balance not updating after payment
**Solution:** Use `processPaymentWithBalance()` instead of direct payment creation

### Issue: Categories not showing in student dashboard
**Solution:** Ensure thresholds have `status: 'active'`

### Issue: Wrong category balance
**Solution:** Specify category explicitly when processing payment

### Issue: Student balance not found
**Solution:** Initialize balance manually or process a payment (auto-initializes)

## Next Steps

1. ✅ Set up fee thresholds for your school
2. ✅ Update payment processing to use `processPaymentWithBalance()`
3. ✅ Add fee management route to admin navigation
4. ✅ Test with sample payments
5. ✅ Roll out to production

## Support

For detailed documentation, see `FEE_THRESHOLD_SYSTEM.md`

For questions or issues:
1. Check console logs for error messages
2. Verify Firestore security rules
3. Review the full documentation
4. Contact the development team

---

**Version:** 1.0.0  
**Last Updated:** 2024
