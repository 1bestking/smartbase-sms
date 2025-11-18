# Receipt System - Quick Access Guide

## 🎯 How to Access Receipts by Role

### ✅ **Admin** (role='admin')
**Access**: Left Sidebar → Click "Receipts"

**Features Available**:
- ✅ View all school receipts
- ✅ Create/manage receipt templates
- ✅ Void receipts with reason
- ✅ Search and filter all receipts
- ✅ Download PDF receipts
- ✅ Set default templates
- ✅ Assign templates to categories

**Component**: `AdminReceipts` (with tabs for Receipts Dashboard and Template Designer)

---

### ✅ **Registration Operator** (role='registrationOperator')
**Access**: Left Sidebar → Click "Receipts"

**Features Available**:
- ✅ View all school receipts (read-only)
- ✅ Search and filter receipts
- ✅ Download PDF receipts
- ❌ Cannot void receipts
- ❌ Cannot manage templates

**Component**: `ReceiptsViewer` (read-only mode)

---

### ✅ **Parent** (role='parent')
**Access**: Left Sidebar → Click "Receipts"

**Features Available**:
- ✅ View receipts for linked children only
- ✅ Search personal receipts
- ✅ Download PDF receipts
- ❌ Cannot see other students' receipts
- ❌ Cannot void or manage templates

**Component**: `MyReceipts` (filtered by parent's childrenIds)

---

### ✅ **Student** (role='student')
**Access**: Left Sidebar → Click "Receipts"

**Features Available**:
- ✅ View personal receipts only
- ✅ Search personal receipts
- ✅ Download PDF receipts
- ❌ Cannot see other students' receipts
- ❌ Cannot void or manage templates

**Component**: `MyReceipts` (filtered by studentId)

---

### ❌ **SuperAdmin** (role='superAdmin')
**Access**: NOT AVAILABLE

**Reason**: SuperAdmin manages the platform and schools at a high level, not individual school operations like receipts. Receipt management is a school-level operation handled by Admins.

---

### ❌ **Teacher** (role='teacher')
**Access**: NOT AVAILABLE

**Reason**: Teachers are not involved in financial/payment operations. They focus on academic activities.

---

### ❌ **Staff** (role='staff')
**Access**: NOT AVAILABLE

**Reason**: Staff members handle operational tasks but not financial/payment operations unless specifically assigned as Registration Operators.

---

## 🔍 Troubleshooting

### "I don't see the Receipts menu in my sidebar"

**Check your role**:
1. Look at your user profile/dashboard header
2. Confirm your role is one of: Admin, Registration Operator, Parent, or Student
3. If you're SuperAdmin, Teacher, or Staff → This is correct, you should NOT see it

### "I can see Receipts but get permission errors"

**Check Firestore rules**:
1. Ensure you're logged in (authenticated)
2. For Operators: Verify your role is set correctly in Firestore
3. For Parents: Verify your `childrenIds` array is properly set
4. For Students: Verify your user document exists and has correct `studentId`

### "Receipts are not auto-generating"

**Check payment requirements**:
1. Payment `status` must be `'completed'`
2. Payment `paidAmount` must be > 0
3. A default receipt template must be set
4. Check browser console for errors

### "I'm Admin but can't void receipts"

**Check**:
1. Confirm you're using `AdminReceipts` component (not ReceiptsViewer)
2. Check your user document in Firestore has `role: 'admin'`
3. Ensure you're not accidentally logged in as Registration Operator

---

## 📋 Quick Feature Matrix

| Feature | Admin | RegOp | Parent | Student | SuperAdmin | Teacher | Staff |
|---------|:-----:|:-----:|:------:|:-------:|:----------:|:-------:|:-----:|
| **Sidebar Menu** | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **View All Receipts** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **View Personal** | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Search/Filter** | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Download PDF** | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Void Receipts** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Manage Templates** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Auto-Generate** | ✅ | ✅ | - | - | ❌ | ❌ | ❌ |

---

## 🚀 First-Time Setup (For Admins)

### Step 1: Create a Receipt Template
1. Login as Admin
2. Click "Receipts" in sidebar
3. Click "Template Designer" tab
4. Fill in template details
5. Click "Create Template"

### Step 2: Set Default Template
1. In template list, find your template
2. Click "Set as Default"
3. This template will be used for auto-generation

### Step 3: Test Receipt Generation
1. Create a new payment
2. Set status to "completed"
3. Set paidAmount > 0
4. Receipt should auto-generate
5. Check "Receipts Dashboard" tab to verify

---

## 📖 See Also

- `RECEIPT_SYSTEM_FINAL_SUMMARY.md` - Complete technical documentation
- `RECEIPT_QUICK_START.md` - Testing guide
- `RECEIPT_SYSTEM_DEPLOYMENT.md` - Deployment instructions

---

*Last Updated: Final Implementation*  
*Status: Production Ready ✅*
