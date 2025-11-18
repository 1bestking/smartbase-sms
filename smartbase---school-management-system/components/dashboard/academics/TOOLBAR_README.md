# Cell Formatting Toolbar - Microsoft Word-like Experience

## Overview
An enhanced, context-aware formatting toolbar that appears when cells are selected, similar to Microsoft Word's formatting experience.

## Key Features

### 🎯 Smart Positioning
- **Auto-positioning**: Appears above selected cells by default
- **Edge detection**: Automatically repositions if too close to screen edges
- **Dynamic adjustment**: Moves below selection if insufficient space above
- **Smooth following**: Tracks selection changes with fluid motion

### ✨ Smooth Animations
- **Fade-in effect**: Gentle opacity transition on appearance
- **Scale animation**: Subtle zoom effect for natural feel
- **Micro-interactions**: Buttons scale on hover/click for tactile feedback
- **Color picker slides**: Dropdowns animate smoothly into view

### ⌨️ Keyboard Shortcuts
- **Ctrl/Cmd + B**: Toggle bold
- **Ctrl/Cmd + I**: Toggle italic
- **Ctrl/Cmd + U**: Toggle underline

### 🎨 Visual Design
- **Semi-transparent backdrop**: `bg-white/95 backdrop-blur-sm` for modern glassmorphism
- **Rounded corners**: `rounded-xl` for softer appearance
- **Subtle shadows**: `shadow-2xl` for depth without distraction
- **Active state indicators**: Blue highlight for active formatting
- **Hover effects**: Scale and background color transitions

### 🔧 Enhanced Interactions
- **Click outside to close**: Color pickers auto-close when clicking elsewhere
- **Clear background button**: Quick removal of cell background colors
- **Multi-cell support**: Shows count of selected cells
- **Protected columns**: Respects read-only column restrictions

## Usage

```tsx
<CellFormattingToolbar
  selectedCells={[{ row: 0, col: 1 }, { row: 0, col: 2 }]}
  tableData={tableData}
  position={{ x: 250, y: 150 }}
  onApplyFormatting={(formatting) => {
    // Apply formatting to selected cells
  }}
/>
```

## Technical Implementation

### Smart Edge Detection Algorithm
```typescript
// Prevents toolbar from going off-screen
const padding = 16;
let newX = position.x;
let newY = position.y - 60;

if (newX + toolbarRect.width > window.innerWidth - padding) {
  newX = window.innerWidth - toolbarRect.width - padding;
}
if (newY < padding) {
  newY = position.y + 40; // Flip below selection
}
```

### Animation States
- **Hidden**: `opacity: 0, scale(0.95), translateY(-8px)`
- **Visible**: `opacity: 1, scale(1), translateY(0)`
- **Transition**: `duration-200 ease-out`

## Styling Classes

### Main Container
- `bg-white/95 backdrop-blur-sm` - Semi-transparent with blur
- `rounded-xl` - Rounded corners
- `shadow-2xl` - Strong shadow
- `border border-gray-200/80` - Subtle border
- `transition-all duration-200` - Smooth transitions

### Buttons
- **Default**: `hover:bg-gray-100 hover:scale-105 active:scale-95`
- **Active**: `bg-blue-100 text-blue-700 shadow-sm`

### Color Pickers
- `rounded-xl shadow-2xl` - Enhanced appearance
- `animate-in fade-in slide-in-from-top-2` - Entry animation
- Labels and clear buttons for better UX

## Future Enhancements
- [ ] Font size selector
- [ ] Font family dropdown
- [ ] Preset color palette
- [ ] Format painter tool
- [ ] Undo/redo formatting changes
- [ ] Responsive mobile layout
- [ ] Touch gesture support

## Browser Compatibility
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Performance Notes
- Uses `useRef` to avoid unnecessary re-renders
- Event listeners properly cleaned up in `useEffect`
- Position calculations optimized with `useMemo` pattern
- Backdrop blur uses GPU acceleration
