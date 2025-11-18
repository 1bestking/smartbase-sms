# Receipt System - Routes Integration Guide

## Components Created and Ready

All receipt system components have been created and are located in:

### Admin Components
- `src/components/admin/ReceiptsDashboard.tsx` - Main receipts management dashboard
- `src/components/admin/ReceiptTemplateDesigner.tsx` - Template management interface

### Registration Operator Components
- `src/components/registrationOperator/ReceiptsViewer.tsx` - View-only receipts interface

### Student/Parent Components
- `src/components/student/MyReceipts.tsx` - Personal receipts viewer

## How to Add Routes

Depending on your routing setup, add these routes to your application:

### Option 1: If using React Router with JSX routes

```tsx
// In your admin routes file or AdminDashboard router
import ReceiptsDashboard from './components/admin/ReceiptsDashboard';
import ReceiptTemplateDesigner from './components/admin/ReceiptTemplateDesigner';

// Add to your Routes
<Route path="/admin/receipts" element={<ReceiptsDashboard />} />
<Route path="/admin/receipt-templates" element={<ReceiptTemplateDesigner />} />
```

```tsx
// In your registration operator routes
import ReceiptsViewer from './components/registrationOperator/ReceiptsViewer';

// Add to your Routes
<Route path="/operator/receipts" element={<ReceiptsViewer />} />
```

```tsx
// In your student routes
import MyReceipts from './components/student/MyReceipts';

// Add to your Routes
<Route path="/student/my-receipts" element={<MyReceipts />} />
```

### Option 2: If using a routes configuration object

```typescript
// In your routes configuration
import ReceiptsDashboard from '@/components/admin/ReceiptsDashboard';
import ReceiptTemplateDesigner from '@/components/admin/ReceiptTemplateDesigner';
import ReceiptsViewer from '@/components/registrationOperator/ReceiptsViewer';
import MyReceipts from '@/components/student/MyReceipts';

// Admin routes
const adminRoutes = [
  // ... existing routes
  {
    path: '/admin/receipts',
    component: ReceiptsDashboard,
    name: 'Receipts',
    icon: 'ReceiptIcon', // or whatever icon system you use
  },
  {
    path: '/admin/receipt-templates',
    component: ReceiptTemplateDesigner,
    name: 'Receipt Templates',
    icon: 'ReceiptIcon',
  },
];

// Operator routes
const operatorRoutes = [
  // ... existing routes
  {
    path: '/operator/receipts',
    component: ReceiptsViewer,
    name: 'View Receipts',
    icon: 'ReceiptIcon',
  },
];

// Student routes
const studentRoutes = [
  // ... existing routes
  {
    path: '/student/my-receipts',
    component: MyReceipts,
    name: 'My Receipts',
    icon: 'ReceiptIcon',
  },
];
```

### Option 3: If using a navigation menu configuration

Add menu items to your navigation:

```typescript
// For Admin sidebar/menu
{
  label: 'Receipts',
  icon: ReceiptIcon, // from @mui/icons-material
  path: '/admin/receipts',
},
{
  label: 'Receipt Templates',
  icon: ReceiptIcon,
  path: '/admin/receipt-templates',
}

// For Operator sidebar/menu
{
  label: 'View Receipts',
  icon: ReceiptIcon,
  path: '/operator/receipts',
}

// For Student sidebar/menu
{
  label: 'My Receipts',
  icon: ReceiptIcon,
  path: '/student/my-receipts',
}
```

## Adding to Existing Dashboard Components

If you have dashboard components that load different views, you can import and use the components directly:

### In AdminDashboard.tsx (or similar)

```tsx
import ReceiptsDashboard from './ReceiptsDashboard';
import ReceiptTemplateDesigner from './ReceiptTemplateDesigner';

// In your component's render/return
{activeView === 'receipts' && <ReceiptsDashboard />}
{activeView === 'receipt-templates' && <ReceiptTemplateDesigner />}
```

### In RegistrationOperatorDashboard.tsx (or similar)

```tsx
import ReceiptsViewer from '../registrationOperator/ReceiptsViewer';

// In your component's render/return
{activeView === 'receipts' && <ReceiptsViewer />}
```

### In StudentDashboard.tsx (or similar)

```tsx
import MyReceipts from './MyReceipts';

// In your component's render/return
{activeView === 'my-receipts' && <MyReceipts />}
```

## Testing the Routes

After adding the routes, test them by:

1. **Admin Access:**
   - Navigate to `/admin/receipts`
   - Navigate to `/admin/receipt-templates`
   - Verify you can see the dashboards and create templates

2. **Operator Access:**
   - Navigate to `/operator/receipts`
   - Verify view-only access (no void button)

3. **Student Access:**
   - Navigate to `/student/my-receipts`
   - Verify students only see their own receipts

## Route Protection

Ensure these routes are protected by authentication and role checks:

```tsx
// Example with protected route wrapper
<ProtectedRoute roles={['admin']}>
  <Route path="/admin/receipts" element={<ReceiptsDashboard />} />
  <Route path="/admin/receipt-templates" element={<ReceiptTemplateDesigner />} />
</ProtectedRoute>

<ProtectedRoute roles={['regOperator']}>
  <Route path="/operator/receipts" element={<ReceiptsViewer />} />
</ProtectedRoute>

<ProtectedRoute roles={['student', 'parent']}>
  <Route path="/student/my-receipts" element={<MyReceipts />} />
</ProtectedRoute>
```

## Suggested Menu/Sidebar Organization

### Admin Menu
```
Financial Management
├── Payments
├── Fee Definitions
├── 📄 Receipts          ← NEW
├── 📄 Receipt Templates ← NEW
├── Financial Audit
└── Reconciliation
```

### Operator Menu
```
My Tasks
├── Manage Students
├── Record Payments
├── 📄 View Receipts ← NEW
└── Documents
```

### Student Menu
```
My Dashboard
├── Overview
├── Payments
├── 📄 My Receipts ← NEW
├── Grades
└── Assignments
```

## Icon Imports

The components use Material-UI icons. Make sure these are imported:

```tsx
import { Receipt as ReceiptIcon } from '@mui/icons-material';
```

## Next Steps

1. ✅ Identify your routing configuration file(s)
2. ✅ Add the routes using one of the options above
3. ✅ Add menu/navigation items
4. ✅ Test route access for each role
5. ✅ Proceed to creating default templates

---

**Need Help?** 
If you're unsure about your routing structure, share your main router/navigation file and I can provide specific integration code.
