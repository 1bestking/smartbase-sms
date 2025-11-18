# Branding Quick Implementation Guide

## 🚀 Quick Start

This guide shows you how to apply branding to new components in 5 minutes.

## Method 1: CSS Variables (Recommended)

### Inline Styles
```tsx
function MyComponent() {
  return (
    <div style={{
      backgroundColor: 'var(--surface-color)',
      color: 'var(--text-primary)',
      borderColor: 'var(--border-color)'
    }}>
      <h1 style={{ color: 'var(--primary-color)' }}>Title</h1>
      <p style={{ color: 'var(--text-secondary)' }}>Description</p>
    </div>
  );
}
```

### Available CSS Variables
```css
/* Core Colors */
--primary-color
--secondary-color
--accent-color

/* Surfaces */
--background-color  /* Page background */
--surface-color     /* Cards, panels */
--border-color      /* All borders */

/* Text */
--text-primary      /* Main text */
--text-secondary    /* Muted text */

/* Status */
--success-color
--warning-color
--error-color
--info-color
```

## Method 2: Tailwind Classes

Tailwind classes automatically use CSS variables:

```tsx
function MyComponent() {
  return (
    <div className="bg-surface border border-custom rounded-lg p-4">
      <h1 className="text-primary-500 font-bold">Title</h1>
      <p className="text-secondary">Description</p>
      <button className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded">
        Click Me
      </button>
    </div>
  );
}
```

### Available Tailwind Classes
```tsx
// Backgrounds
bg-primary-500       // Primary color
bg-secondary-500     // Secondary color
bg-surface           // Card background
bg-page              // Page background

// Text
text-primary         // Main text color
text-secondary       // Secondary text color
text-primary-500     // Primary brand color

// Borders
border-custom        // Brand border color
border-primary-500   // Primary brand color
```

## Method 3: Utility Classes

Use pre-built branded utility classes from `index.css`:

```tsx
function MyComponent() {
  return (
    <div className="card-branded">
      <h1 className="text-branded-primary">Title</h1>
      <button className="btn-branded-primary">Action</button>
      <a href="#" className="link-branded">Learn More</a>
      <div className="bg-branded-gradient p-4 rounded">
        Gradient background
      </div>
    </div>
  );
}
```

### Available Utility Classes
```css
/* Buttons */
.btn-branded-primary     /* Primary button */
.btn-branded-outline     /* Outlined button */

/* Backgrounds */
.bg-branded-primary      /* Solid primary */
.bg-branded-secondary    /* Solid secondary */
.bg-branded-gradient     /* Gradient */
.bg-branded-animated     /* Animated gradient */

/* Text */
.text-branded-primary    /* Primary color text */
.text-branded-secondary  /* Secondary color text */

/* Cards & Containers */
.card-branded            /* Branded card */
.modal-branded           /* Branded modal */
.modal-branded-header    /* Modal header with gradient */

/* Inputs */
.input-branded           /* Branded input */
.select-branded          /* Branded select */

/* Misc */
.badge-branded           /* Branded badge */
.progress-branded        /* Progress bar */
.link-branded            /* Branded link */
.shadow-branded          /* Branded shadow */
.alert-branded           /* Branded alert */
```

## Method 4: useDynamicBranding Hook

For complex styling needs:

```tsx
import { useDynamicBranding } from '../../hooks/useDynamicBranding';

function MyComponent() {
  const { branding, styles, colors } = useDynamicBranding();
  
  return (
    <div style={styles.surfaceBg}>
      {/* Access branding info */}
      <img src={branding.logo} alt={branding.schoolName} />
      <h1>{branding.schoolName}</h1>
      
      {/* Use pre-built styles */}
      <div style={styles.gradient}>Gradient Box</div>
      <div style={styles.primaryBg}>Primary Box</div>
      
      {/* Access colors directly */}
      <div style={{ backgroundColor: colors.primaryColor }}>
        Custom styled
      </div>
    </div>
  );
}
```

### Available from Hook
```tsx
const { branding, styles, colors } = useDynamicBranding();

// branding object
branding.schoolName
branding.logo
branding.motto
branding.primaryColor
branding.secondaryColor
branding.colorScheme  // Full color scheme

// Pre-built styles
styles.primaryBg
styles.secondaryBg
styles.accentBg
styles.surfaceBg
styles.pageBg
styles.primaryText
styles.secondaryText
styles.gradient
styles.gradientReverse
styles.gradientVertical
styles.primaryShadow

// Colors (direct access)
colors.primaryColor
colors.secondaryColor
colors.accentColor
colors.backgroundColor
colors.surfaceColor
colors.textPrimaryColor
colors.textSecondaryColor
colors.borderColor
colors.successColor
colors.warningColor
colors.errorColor
colors.infoColor
```

## Common Patterns

### Buttons
```tsx
// Primary Button
<button 
  className="px-4 py-2 rounded text-white transition"
  style={{ backgroundColor: 'var(--primary-color)' }}
>
  Submit
</button>

// Or use utility class
<button className="btn-branded-primary">Submit</button>

// Or use Tailwind
<button className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded">
  Submit
</button>
```

### Cards
```tsx
// Using inline styles
<div style={{
  backgroundColor: 'var(--surface-color)',
  border: '1px solid var(--border-color)',
  borderRadius: '0.5rem',
  padding: '1rem'
}}>
  Content
</div>

// Or use utility class
<div className="card-branded p-4">
  Content
</div>
```

### Inputs
```tsx
// Using component
import Input from '../ui/Input';
<Input label="Name" placeholder="Enter name" />

// Or custom
<input 
  className="input-branded"
  placeholder="Enter text"
/>
```

### Headers with Gradient
```tsx
<div 
  className="p-6 text-white rounded-t-lg"
  style={{
    background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))'
  }}
>
  <h2 className="text-2xl font-bold">Section Title</h2>
</div>

// Or use utility class
<div className="bg-branded-gradient p-6 text-white rounded-t-lg">
  <h2 className="text-2xl font-bold">Section Title</h2>
</div>
```

### Navigation Items
```tsx
<button
  className="px-4 py-2 rounded transition"
  style={
    isActive 
      ? { background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))', color: 'white' }
      : { color: 'var(--text-primary)' }
  }
>
  Menu Item
</button>
```

### Status Badges
```tsx
<span 
  className="px-3 py-1 rounded-full text-sm font-semibold"
  style={{ 
    backgroundColor: 'var(--success-color)',
    color: 'white'
  }}
>
  Active
</span>
```

## Testing Your Implementation

1. **Test with different themes:**
   - Go to Admin → Branding
   - Try different preset themes
   - Verify your component updates

2. **Test custom colors:**
   - Change primary color
   - Change secondary color
   - Verify gradients update

3. **Test real-time updates:**
   - Open component in one tab
   - Change branding in another tab
   - Verify component updates automatically

## Checklist for New Components

- [ ] No hardcoded colors (e.g., `#6366f1`, `blue-500`)
- [ ] Uses CSS variables or Tailwind branded classes
- [ ] Tested with multiple preset themes
- [ ] Tested with custom colors
- [ ] Gradients use both primary and secondary colors
- [ ] Text is readable on all color combinations
- [ ] Component updates in real-time when branding changes
- [ ] Mobile responsive
- [ ] Accessible (sufficient contrast)

## Examples from Existing Components

### Sidebar (Active Menu Item)
```tsx
<button
  className="w-full flex items-center p-3 rounded-lg text-sm font-medium transition-all"
  style={
    isActive 
      ? { 
          background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))',
          color: 'white'
        }
      : { 
          color: 'var(--text-primary)',
          backgroundColor: 'transparent'
        }
  }
>
  <Icon className="w-5 h-5" />
  <span>Menu Item</span>
</button>
```

### Card Component
```tsx
<div
  className="backdrop-blur-xl rounded-xl shadow-md hover:shadow-lg transition-all"
  style={{
    backgroundColor: 'var(--surface-color)',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'var(--border-color)',
  }}
>
  {children}
</div>
```

### Button Component
```tsx
<button
  className="px-4 py-2 rounded-md text-white hover:opacity-90 transition-all"
  style={{ backgroundColor: 'var(--primary-color)' }}
>
  {children}
</button>
```

## Migration Guide

Converting existing components to use branding:

### Before:
```tsx
<div className="bg-blue-500 text-white p-4">
  <h1 className="text-white">Title</h1>
</div>
```

### After:
```tsx
<div className="p-4 text-white" style={{ backgroundColor: 'var(--primary-color)' }}>
  <h1 className="text-white">Title</h1>
</div>

// Or better:
<div className="bg-primary-500 text-white p-4">
  <h1 className="text-white">Title</h1>
</div>
```

## Common Mistakes to Avoid

❌ **Don't use hardcoded colors:**
```tsx
<div className="bg-blue-500">Bad</div>
<div style={{ backgroundColor: '#6366f1' }}>Bad</div>
```

✅ **Do use CSS variables or branded classes:**
```tsx
<div className="bg-primary-500">Good</div>
<div style={{ backgroundColor: 'var(--primary-color)' }}>Good</div>
```

❌ **Don't override with !important:**
```tsx
<div style={{ backgroundColor: '#6366f1 !important' }}>Bad</div>
```

✅ **Do let CSS variables cascade:**
```tsx
<div style={{ backgroundColor: 'var(--primary-color)' }}>Good</div>
```

## Performance Tips

1. **Prefer Tailwind classes** over inline styles when possible
2. **Use utility classes** for repeated patterns
3. **Memoize** complex styled components
4. **Avoid** recreating style objects on every render

```tsx
// Good - Tailwind classes (no JS overhead)
<div className="bg-primary-500">Content</div>

// Good - Utility class (no JS overhead)
<div className="bg-branded-gradient">Content</div>

// OK - Inline styles (small JS overhead)
<div style={{ backgroundColor: 'var(--primary-color)' }}>Content</div>

// Better - Memoized styles
const styles = useMemo(() => ({
  container: { backgroundColor: 'var(--primary-color)' }
}), []);
<div style={styles.container}>Content</div>
```

## Need Help?

1. Check `COMPREHENSIVE_BRANDING_GUIDE.md` for detailed info
2. Look at existing branded components in `/components`
3. Test in Admin → Branding section
4. Check browser console for errors

---

**Last Updated:** 2025-11-12  
**Quick Ref:** Use `var(--primary-color)` for all brand colors!
