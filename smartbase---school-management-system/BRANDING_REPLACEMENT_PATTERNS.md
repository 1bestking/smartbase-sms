# Branding Replacement Patterns

Quick reference for replacing hardcoded colors with branded alternatives.

## Common Replacements

### Background Colors

**Replace:**
```tsx
className="bg-white dark:bg-gray-800"
```

**With:**
```tsx
className="bg-branded-surface"
// OR use inline style:
style={styles.surfaceBg}
```

**Replace:**
```tsx
className="bg-gray-50 dark:bg-gray-700"
```

**With:**
```tsx
style={{ backgroundColor: colors.primaryColor + '10' }}
```

**Replace:**
```tsx
className="bg-blue-600"
```

**With:**
```tsx
className="bg-branded-primary"
// OR
style={styles.primaryBg}
```

### Text Colors

**Replace:**
```tsx
className="text-gray-900 dark:text-white"
```

**With:**
```tsx
style={styles.textPrimary}
```

**Replace:**
```tsx
className="text-gray-600 dark:text-gray-400"
```

**With:**
```tsx
style={styles.textSecondary}
```

**Replace:**
```tsx
className="text-blue-600"
```

**With:**
```tsx
className="text-branded-primary"
// OR
style={styles.primaryText}
```

### Borders

**Replace:**
```tsx
className="border-gray-200 dark:border-gray-700"
```

**With:**
```tsx
style={{ borderColor: colors.primaryColor + '30' }}
```

**Replace:**
```tsx
className="border-blue-600"
```

**With:**
```tsx
className="border-branded-primary"
```

### Buttons

**Replace:**
```tsx
className="bg-blue-600 text-white hover:bg-blue-700"
```

**With:**
```tsx
className="btn-branded-primary"
// OR use BrandedButton component:
<BrandedButton variant="primary">Text</BrandedButton>
```

**Replace:**
```tsx
className="bg-red-100 text-red-800 hover:bg-red-200"
```

**With:**
```tsx
className="bg-red-100 text-red-800 hover:bg-red-200" // Keep semantic colors for status
// OR create a warning variant
```

### Tabs

**Replace:**
```tsx
className={`px-4 py-2 border-b-2 ${
  isActive
    ? 'border-blue-600 text-blue-600'
    : 'border-transparent text-gray-600'
}`}
```

**With:**
```tsx
className={`px-4 py-2 border-b-2 transition-colors ${
  isActive ? '' : ''
}`}
style={isActive 
  ? { borderColor: colors.primaryColor, color: colors.primaryColor }
  : { borderColor: 'transparent', ...styles.textSecondary }
}
```

### Cards

**Replace:**
```tsx
className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg p-4"
```

**With:**
```tsx
className="card-branded rounded-lg p-4"
// OR use BrandedCard component:
<BrandedCard padding="md">Content</BrandedCard>
```

### Inputs

**Replace:**
```tsx
className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
```

**With:**
```tsx
className="input-branded"
```

## Automation Script

For bulk replacement, use this PowerShell script:

```powershell
$file = "path/to/file.tsx"
$content = Get-Content $file -Raw

# Replace backgrounds
$content = $content -replace 'className="([^"]*?)bg-white dark:bg-gray-800([^"]*?)"', 'className="$1bg-branded-surface$2"'
$content = $content -replace 'className="([^"]*?)bg-gray-50 dark:bg-gray-700([^"]*?)"', 'className="$1$2" style={{ backgroundColor: colors.primaryColor + ''10'' }}'

# Replace text colors
$content = $content -replace 'text-gray-900 dark:text-white', 'text-branded-primary'
$content = $content -replace 'text-gray-600 dark:text-gray-400', 'text-gray-600 dark:text-gray-400" style={styles.textSecondary'

# Save
Set-Content $file $content
```

## Notes

- Keep semantic colors (red, yellow, green) for statuses
- Use branded colors for structural elements (cards, headers, etc.)
- Test with multiple school branding configurations
