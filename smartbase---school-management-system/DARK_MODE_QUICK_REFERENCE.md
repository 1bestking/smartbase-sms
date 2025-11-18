# Dark Mode Quick Reference Guide

## 🎨 Color Mapping Cheatsheet

### Backgrounds
```tsx
// Light → Dark
bg-white           → dark:bg-neutral-900
bg-slate-50        → dark:bg-neutral-800
bg-slate-100       → dark:bg-neutral-800
bg-gray-50         → dark:bg-neutral-800
```

### Text Colors
```tsx
// Light → Dark
text-slate-900     → dark:text-neutral-100
text-slate-800     → dark:text-neutral-100
text-slate-700     → dark:text-neutral-200
text-slate-600     → dark:text-neutral-300
text-slate-500     → dark:text-neutral-400
text-gray-400      → dark:text-neutral-500
```

### Borders
```tsx
// Light → Dark
border-slate-200   → dark:border-neutral-700
border-slate-300   → dark:border-neutral-600
border-gray-200    → dark:border-neutral-700
```

### Accent Colors (Interactive Elements)
```tsx
// Light → Dark
text-blue-600      → dark:text-blue-400
text-purple-600    → dark:text-purple-400
bg-blue-600        → dark:bg-blue-500
hover:bg-blue-700  → dark:hover:bg-blue-600
```

## 🔧 Common Patterns

### Card/Panel
```tsx
<div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700">
  <h3 className="text-slate-900 dark:text-neutral-100">Title</h3>
  <p className="text-slate-600 dark:text-neutral-400">Description</p>
</div>
```

### Button
```tsx
// Primary Button
<button className="bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white">
  Click me
</button>

// Secondary Button
<button className="bg-slate-200 dark:bg-neutral-700 hover:bg-slate-300 dark:hover:bg-neutral-600 text-slate-900 dark:text-neutral-100">
  Click me
</button>
```

### Input Field
```tsx
<input 
  type="text"
  className="bg-white dark:bg-neutral-700 
             border-slate-300 dark:border-neutral-600 
             text-slate-900 dark:text-neutral-100 
             placeholder:text-slate-400 dark:placeholder:text-neutral-400
             focus:ring-blue-500 dark:focus:ring-blue-400"
/>
```

### Textarea
```tsx
<textarea 
  className="bg-white dark:bg-neutral-700 
             border-slate-300 dark:border-neutral-600 
             text-slate-900 dark:text-neutral-100
             focus:ring-blue-500 dark:focus:ring-blue-400"
/>
```

### Select Dropdown
```tsx
<select className="bg-white dark:bg-neutral-700 
                   border-slate-300 dark:border-neutral-600 
                   text-slate-900 dark:text-neutral-100">
  <option>Option 1</option>
  <option>Option 2</option>
</select>
```

### Table
```tsx
<table className="w-full">
  <thead className="bg-slate-50 dark:bg-neutral-800">
    <tr>
      <th className="text-slate-900 dark:text-neutral-100">Header</th>
    </tr>
  </thead>
  <tbody className="bg-white dark:bg-neutral-900">
    <tr className="border-b border-slate-200 dark:border-neutral-700 hover:bg-slate-50 dark:hover:bg-neutral-800">
      <td className="text-slate-600 dark:text-neutral-300">Data</td>
    </tr>
  </tbody>
</table>
```

### Modal/Dialog
```tsx
<div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70">
  <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl">
    <div className="border-b border-slate-200 dark:border-neutral-700 p-4">
      <h2 className="text-slate-900 dark:text-neutral-100">Title</h2>
    </div>
    <div className="p-4">
      <p className="text-slate-600 dark:text-neutral-300">Content</p>
    </div>
  </div>
</div>
```

### Badge/Pill
```tsx
// Status badge
<span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
  Active
</span>

<span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-2 py-1 rounded">
  Success
</span>

<span className="bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 px-2 py-1 rounded">
  Error
</span>
```

### Icon Colors
```tsx
// Default icon
<svg className="text-slate-600 dark:text-neutral-400">...</svg>

// Selected/Active icon
<svg className="text-blue-600 dark:text-blue-400">...</svg>

// Hover effect
<svg className="text-slate-500 dark:text-neutral-400 hover:text-blue-600 dark:hover:text-blue-400">...</svg>
```

## 📋 Checklist for New Components

When adding a new component, ensure:

- [ ] Background color has `dark:` variant
- [ ] Text color has `dark:` variant
- [ ] Border color has `dark:` variant
- [ ] Hover states work in dark mode
- [ ] Focus states are visible in dark mode
- [ ] Icons have proper contrast
- [ ] Disabled states are clear
- [ ] All child elements are styled
- [ ] Tested with theme toggle

## 🎯 Designer-Specific Classes

### Canvas Area
```tsx
<div className="bg-gradient-to-br from-slate-100 via-blue-50/20 to-slate-50 
                dark:from-neutral-900 dark:via-neutral-900 dark:to-neutral-800">
```

### Toolbar
```tsx
<div className="bg-white dark:bg-neutral-900 border-r border-slate-200 dark:border-neutral-700">
  <button className="bg-white dark:bg-neutral-800 hover:bg-blue-50 dark:hover:bg-blue-900/20">
```

### Properties Panel
```tsx
<div className="bg-white dark:bg-neutral-900 border-l border-slate-200 dark:border-neutral-700">
  <label className="text-slate-700 dark:text-neutral-300">Label</label>
```

### Layers Panel
```tsx
// Selected layer
<div className="bg-blue-50 dark:bg-blue-900/30 border-l-2 border-blue-500 dark:border-blue-400">

// Hover state
<div className="hover:bg-slate-50 dark:hover:bg-neutral-800">
```

## ⚡ Pro Tips

1. **Use neutral palette for dark mode**: More consistent than gray or slate
2. **Lighter accents in dark mode**: blue-400 instead of blue-600 for better contrast
3. **Test with toggle**: Always verify theme switches smoothly
4. **Opacity for overlays**: Use `bg-opacity-50 dark:bg-opacity-70` for backdrops
5. **Consistent borders**: Always `neutral-700` in dark mode
6. **Ring colors**: `ring-blue-500 dark:ring-blue-400` for focus states

## 🚫 Common Mistakes

❌ **Don't**: Use only one color scale
```tsx
// Bad
<div className="bg-gray-100 dark:bg-gray-800">
```

✅ **Do**: Use appropriate scales
```tsx
// Good
<div className="bg-slate-100 dark:bg-neutral-800">
```

❌ **Don't**: Forget hover states
```tsx
// Bad
<button className="bg-white dark:bg-neutral-800">
```

✅ **Do**: Include all interactive states
```tsx
// Good
<button className="bg-white dark:bg-neutral-800 hover:bg-slate-50 dark:hover:bg-neutral-700">
```

❌ **Don't**: Use same opacity in both modes
```tsx
// Bad
<div className="bg-black bg-opacity-50">
```

✅ **Do**: Adjust opacity for dark mode
```tsx
// Good
<div className="bg-black bg-opacity-50 dark:bg-opacity-70">
```

## 🔍 Debugging Dark Mode

### Check if theme is applied:
```tsx
// In browser console
document.documentElement.classList.contains('dark') // Should return true
```

### Verify localStorage:
```tsx
// In browser console
localStorage.getItem('app-theme') // Should return 'light' or 'dark'
```

### Toggle theme programmatically:
```tsx
// In React component
const { setTheme } = useTheme();
setTheme('dark'); // or 'light'
```

---

**Remember**: When in doubt, check existing components for reference patterns!
