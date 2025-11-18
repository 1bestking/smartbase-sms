# Comprehensive Branding Guide

This guide explains how to use the branding system to create a consistent, branded experience across your SmartBase application.

## Table of Contents

1. [Overview](#overview)
2. [Branded Components](#branded-components)
3. [Branded CSS Classes](#branded-css-classes)
4. [Branded Hooks](#branded-hooks)
5. [Usage Examples](#usage-examples)
6. [Migration Guide](#migration-guide)

---

## Overview

The branding system automatically applies school-specific colors, logos, and styling across the entire application. It consists of:

- **Branded React Components** - Pre-built components that automatically use school branding
- **Branded CSS Classes** - Utility classes for quick styling
- **Branded Hooks** - React hooks for accessing branding data and styles

---

## Branded Components

### Import

```tsx
import {
  BrandedContainer,
  BrandedCard,
  BrandedHeader,
  BrandedBadge,
  BrandedButton,
  BrandedDivider,
  BrandedPanel,
} from '../components/ui';
```

### BrandedContainer

Main page container with branded background.

```tsx
<BrandedContainer variant="surface" padding="lg" rounded="lg">
  {/* Your content */}
</BrandedContainer>
```

**Props:**
- `variant`: 'primary' | 'secondary' | 'surface' | 'accent' | 'gradient'
- `padding`: 'none' | 'sm' | 'md' | 'lg' | 'xl'
- `rounded`: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full'
- `shadow`: 'none' | 'sm' | 'md' | 'lg' | 'xl'
- `border`: boolean

### BrandedCard

Card component with automatic branded styling.

```tsx
<BrandedCard variant="surface" padding="lg" shadow="md">
  <h3>Card Title</h3>
  <p>Card content goes here</p>
</BrandedCard>
```

**Props:** Same as BrandedContainer

### BrandedHeader

Section headers with branded colors.

```tsx
<BrandedHeader level={2} gradient={true}>
  Dashboard Overview
</BrandedHeader>
```

**Props:**
- `level`: 1 | 2 | 3 | 4 | 5 | 6
- `gradient`: boolean (applies gradient text effect)

### BrandedButton

Buttons with branded styling.

```tsx
<BrandedButton variant="primary" size="md" onClick={handleClick}>
  Save Changes
</BrandedButton>
```

**Props:**
- `variant`: 'primary' | 'secondary' | 'outline' | 'ghost' | 'gradient'
- `size`: 'sm' | 'md' | 'lg'
- `fullWidth`: boolean

### BrandedBadge

Status badges with branded colors.

```tsx
<BrandedBadge variant="primary" size="md">
  Active
</BrandedBadge>
```

**Props:**
- `variant`: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info'
- `size`: 'sm' | 'md' | 'lg'

### BrandedPanel

Panels with branded headers.

```tsx
<BrandedPanel 
  title="Statistics" 
  variant="gradient"
  headerAction={<button>Edit</button>}
>
  {/* Panel content */}
</BrandedPanel>
```

**Props:**
- `title`: string
- `variant`: 'primary' | 'secondary' | 'surface' | 'gradient'
- `headerAction`: ReactNode

### BrandedDivider

Dividers with branded colors.

```tsx
<BrandedDivider variant="gradient" spacing="md" />
```

**Props:**
- `variant`: 'solid' | 'dashed' | 'gradient'
- `spacing`: 'sm' | 'md' | 'lg'

### Modal (Branded)

The base Modal component now supports branding.

```tsx
<Modal 
  isOpen={isOpen} 
  onClose={onClose} 
  title="Settings"
  variant="gradient"
  size="lg"
>
  {/* Modal content */}
</Modal>
```

**New Props:**
- `variant`: 'default' | 'gradient' | 'primary'

---

## Branded CSS Classes

You can also use CSS classes directly in your JSX:

### Background Colors

```html
<div className="bg-branded-primary">Primary background</div>
<div className="bg-branded-secondary">Secondary background</div>
<div className="bg-branded-gradient">Gradient background</div>
<div className="bg-branded-surface">Surface background</div>
```

### Text Colors

```html
<span className="text-branded-primary">Primary text</span>
<span className="text-branded-secondary">Secondary text</span>
```

### Buttons

```html
<button className="btn-branded-primary">Primary Button</button>
<button className="btn-branded-outline">Outline Button</button>
<button className="btn-branded-gradient">Gradient Button</button>
```

### Cards

```html
<div className="card-branded p-6 rounded-lg">
  <h3 className="text-branded-primary">Card Title</h3>
  <p>Card content</p>
</div>
```

### Borders

```html
<div className="border border-branded-primary">Bordered div</div>
```

### Tables

```html
<table className="table-branded">
  <thead>
    <tr>
      <th>Name</th>
      <th>Email</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>John</td><td>john@example.com</td></tr>
  </tbody>
</table>
```

### Navigation

```html
<nav>
  <a href="#" className="nav-branded nav-branded-active">Dashboard</a>
  <a href="#" className="nav-branded">Students</a>
</nav>
```

### Complete List

All available classes:

**Backgrounds:**
- `.bg-branded-primary`
- `.bg-branded-secondary`
- `.bg-branded-accent`
- `.bg-branded-surface`
- `.bg-branded-page`
- `.bg-branded-gradient`
- `.bg-branded-gradient-reverse`
- `.bg-branded-gradient-vertical`

**Text:**
- `.text-branded-primary`
- `.text-branded-secondary`
- `.text-branded-accent`

**Borders:**
- `.border-branded-primary`
- `.border-branded-secondary`
- `.border-branded-accent`
- `.border-branded-custom`

**Buttons:**
- `.btn-branded-primary`
- `.btn-branded-secondary`
- `.btn-branded-outline`
- `.btn-branded-gradient`

**Cards:**
- `.card-branded`
- `.card-branded-primary`
- `.card-branded-gradient`

**Badges:**
- `.badge-branded-primary`
- `.badge-branded-secondary`

**Inputs:**
- `.input-branded`
- `.focus-branded`

**Links:**
- `.link-branded`

**Dividers:**
- `.divider-branded`
- `.divider-branded-gradient`

**Shadows:**
- `.shadow-branded`

**Modals:**
- `.modal-branded`
- `.modal-branded-header`

**Tables:**
- `.table-branded`
- `.table-branded-striped`

**Tabs:**
- `.tabs-branded`

**Progress:**
- `.progress-branded`
- `.progress-branded-bar`

**Alerts:**
- `.alert-branded-primary`
- `.alert-branded-secondary`

**Navigation:**
- `.nav-branded`
- `.nav-branded-active`

**Dropdowns:**
- `.dropdown-branded`
- `.dropdown-branded-item`

**Pagination:**
- `.pagination-branded`

**Scrollbar:**
- `.scrollbar-branded`

---

## Branded Hooks

### useDynamicBranding

Access branding styles and colors programmatically.

```tsx
import { useDynamicBranding } from '../hooks/useDynamicBranding';

function MyComponent() {
  const { branding, styles, colors } = useDynamicBranding();

  return (
    <div style={styles.primaryBg}>
      <h1 style={styles.primaryText}>{branding.schoolName}</h1>
      <div style={styles.gradient}>Gradient background</div>
    </div>
  );
}
```

**Available Styles:**
- `styles.primaryBg` - Primary background
- `styles.secondaryBg` - Secondary background
- `styles.accentBg` - Accent background
- `styles.surfaceBg` - Surface background
- `styles.pageBg` - Page background
- `styles.primaryText` - Primary text color
- `styles.secondaryText` - Secondary text color
- `styles.gradient` - Primary to secondary gradient
- `styles.gradientReverse` - Reverse gradient
- `styles.primaryShadow` - Branded shadow

### useBrandedClasses

Get pre-built className strings.

```tsx
import { useBrandedClasses } from '../hooks/useDynamicBranding';

function MyComponent() {
  const classes = useBrandedClasses();

  return (
    <button className={classes.primaryBtn}>
      Click Me
    </button>
  );
}
```

### useBranding

Access the full branding context.

```tsx
import { useBranding } from '../src/context/BrandingContext';

function MyComponent() {
  const { branding, loadBranding, isLoading } = useBranding();

  return (
    <div>
      <img src={branding.logo} alt={branding.schoolName} />
      <p>{branding.motto}</p>
    </div>
  );
}
```

---

## Usage Examples

### Example 1: Dashboard Card

```tsx
import { BrandedCard, BrandedHeader, BrandedBadge } from '../components/ui';

function DashboardCard() {
  return (
    <BrandedCard padding="lg" shadow="md">
      <BrandedHeader level={3}>Student Statistics</BrandedHeader>
      <div className="mt-4">
        <BrandedBadge variant="success">Active</BrandedBadge>
        <p className="text-branded-primary mt-2">Total: 150 students</p>
      </div>
    </BrandedCard>
  );
}
```

### Example 2: Page Layout

```tsx
import { BrandedContainer, BrandedHeader, BrandedDivider } from '../components/ui';

function MyPage() {
  return (
    <BrandedContainer variant="surface" padding="xl">
      <BrandedHeader level={1} gradient>Welcome to Dashboard</BrandedHeader>
      <BrandedDivider variant="gradient" spacing="lg" />
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Your content */}
      </div>
    </BrandedContainer>
  );
}
```

### Example 3: Form with Branded Inputs

```tsx
import { BrandedCard, BrandedButton } from '../components/ui';

function MyForm() {
  return (
    <BrandedCard padding="lg">
      <form>
        <input 
          type="text" 
          className="input-branded w-full mb-4 px-4 py-2 rounded-lg" 
          placeholder="Enter name"
        />
        <BrandedButton variant="gradient" fullWidth>
          Submit
        </BrandedButton>
      </form>
    </BrandedCard>
  );
}
```

### Example 4: Modal with Branding

```tsx
import { Modal, BrandedButton } from '../components/ui';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <BrandedButton onClick={() => setIsOpen(true)} variant="primary">
        Open Settings
      </BrandedButton>

      <Modal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)}
        title="Settings"
        variant="gradient"
        size="lg"
      >
        <div className="space-y-4">
          <input className="input-branded w-full px-4 py-2 rounded-lg" />
          <BrandedButton variant="primary" fullWidth>
            Save
          </BrandedButton>
        </div>
      </Modal>
    </>
  );
}
```

### Example 5: Inline Styles with Hook

```tsx
import { useDynamicBranding } from '../hooks/useDynamicBranding';

function CustomComponent() {
  const { styles, colors } = useDynamicBranding();

  return (
    <div style={{
      ...styles.surfaceBg,
      padding: '24px',
      borderRadius: '12px',
      borderLeft: `4px solid ${colors.primaryColor}`
    }}>
      <h3 style={styles.primaryText}>Custom Styled Component</h3>
    </div>
  );
}
```

---

## Migration Guide

### Before (Hardcoded Colors)

```tsx
function OldComponent() {
  return (
    <div className="bg-white dark:bg-neutral-800 p-6 rounded-lg shadow-md">
      <h2 className="text-indigo-600 font-bold">Title</h2>
      <button className="bg-indigo-600 text-white px-4 py-2 rounded">
        Click Me
      </button>
    </div>
  );
}
```

### After (Branded)

```tsx
import { BrandedCard, BrandedHeader, BrandedButton } from '../components/ui';

function NewComponent() {
  return (
    <BrandedCard padding="lg" shadow="md">
      <BrandedHeader level={2}>Title</BrandedHeader>
      <BrandedButton variant="primary">
        Click Me
      </BrandedButton>
    </BrandedCard>
  );
}
```

### Quick Migration Checklist

1. **Replace hardcoded colors:**
   - `bg-indigo-600` → `bg-branded-primary` or `<BrandedContainer variant="primary">`
   - `text-indigo-600` → `text-branded-primary`
   - `border-indigo-600` → `border-branded-primary`

2. **Replace standard divs with branded components:**
   - `<div className="bg-white rounded-lg shadow">` → `<BrandedCard>`
   - `<h2 className="text-blue-600">` → `<BrandedHeader level={2}>`

3. **Replace buttons:**
   - `<button className="bg-blue-600 text-white">` → `<BrandedButton variant="primary">`

4. **Update modals:**
   - Add `variant="gradient"` prop to existing Modal components

5. **Import branded styles:**
   - Ensure `import './src/styles/branded.css'` is in your App.tsx

---

## Best Practices

1. **Use components over classes when possible** - Branded components are easier to maintain
2. **Use CSS classes for quick utility styling** - Great for one-off customizations
3. **Use hooks for complex styling logic** - When you need programmatic access to colors
4. **Always test with different school branding** - Ensure your UI works with various color schemes
5. **Avoid hardcoding colors** - Always use branded components, classes, or hooks

---

## Testing Your Branding

To test that branding is applied correctly:

1. Go to Admin Dashboard → Branding Settings
2. Change the primary and secondary colors
3. Verify that all components update automatically
4. Check modals, buttons, cards, and headers
5. Test both light and dark modes

---

## Support

If you encounter any issues with branding:

1. Check that `BrandingProvider` wraps your app in `App.tsx`
2. Verify that `branded.css` is imported in `App.tsx`
3. Ensure the school has saved branding settings in Firestore
4. Check browser console for any errors

For additional help, refer to the codebase documentation or contact the development team.
