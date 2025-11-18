# Collapsible Panels Guide - Spreadsheet Designer

## Overview
The Toolbar and Properties Panel in the spreadsheet designer now have advanced collapsible functionality, allowing users to maximize canvas space for better design workflow on all devices.

## Features

### 🎯 **Toolbar (Left Panel)**

#### Desktop Features:
1. **Minimize** - Collapse toolbar to icon-only mode (64px width)
2. **Close** - Completely hide the toolbar
3. **Reopen** - Click floating button to restore toolbar

#### Mobile Features:
1. **Slide-out Drawer** - Panel slides in from left
2. **Touch-friendly Toggle** - FAB button at bottom-left
3. **Backdrop** - Dark overlay when open
4. **Auto-close** - Taps on backdrop close the panel

#### States:

**Expanded State** (Default - 256px width on desktop):
- Full toolbox with all controls
- Add elements section
- Undo/Redo controls
- Page & View settings
- Canvas settings
- Custom fonts upload
- Action buttons (Save, Submit)

**Minimized State** (64px width):
- Icon-only toolbar
- Quick access to:
  - Add Text
  - Add Image
  - Add Table
  - Add Shape
  - Add Line
  - Add QR Code
  - Undo/Redo
  - Save Template
- Hover tooltips for each icon

**Closed State** (0px width):
- Toolbar completely hidden
- Floating action button appears
- Click to reopen toolbar

### 🎨 **Properties Panel (Right Panel)**

#### Desktop Features:
1. **Minimize** - Collapse to icon-only mode (64px width)
2. **Close** - Completely hide the panel
3. **Reopen** - Click floating button to restore panel

#### Mobile Features:
1. **Slide-out Drawer** - Panel slides in from right
2. **Touch-friendly Toggle** - FAB button at bottom-right
3. **Backdrop** - Dark overlay when open
4. **Auto-close** - Taps on backdrop close the panel

#### States:

**Expanded State** (Default - 288px/320px width):
- Full properties editor
- Element type indicator
- Delete button
- Layering controls (single element)
- Alignment controls (multiple elements)
- Element-specific properties:
  - Text: Content, font, size, color, alignment
  - Image: URL
  - Shape: Type, colors, borders
  - Table: Colors, font size, cell merge/unmerge
  - Line: Color
  - QR: Data

**Minimized State** (64px width):
- Icon-only panel
- Quick access to:
  - Bring to Front
  - Send to Back
  - Delete Element
- Hover tooltips

**Closed State** (0px width):
- Panel completely hidden
- Only appears when elements are selected
- Floating action button appears
- Click to reopen panel

## Usage Guide

### For Users

#### Desktop Workflow:
```
1. Design Phase (Need more canvas space):
   - Click minimize button on both panels
   - Use icon-only toolbars for quick actions
   - Canvas expands to fill available space

2. Editing Phase (Need full controls):
   - Click expand buttons to restore full panels
   - Access all detailed controls
   - Fine-tune element properties

3. Focused Design (Maximum space):
   - Close both panels completely
   - Use only canvas with selected element
   - Reopen panels when needed via FAB buttons
```

#### Mobile/Tablet Workflow:
```
1. Default State:
   - Panels are hidden on mobile
   - Canvas takes full screen

2. Need to Add Elements:
   - Tap toolbar FAB (bottom-left)
   - Select element type
   - Panel auto-closes after selection

3. Need to Edit Properties:
   - Select an element on canvas
   - Properties FAB appears (bottom-right)
   - Tap to open properties drawer
   - Edit and close when done

4. Quick Actions:
   - Tap backdrop to close any panel
   - Swipe gestures work naturally
```

### Keyboard Shortcuts

All existing shortcuts still work:
- `Ctrl/Cmd + Z` - Undo
- `Ctrl/Cmd + Y` - Redo
- `Delete/Backspace` - Delete selected element(s)

### Button Locations

#### Desktop:
- **Toolbar Minimize**: Top-right of toolbar (chevron icon)
- **Toolbar Close**: Top-right of toolbar (X icon)
- **Properties Minimize**: Top-right of properties panel (chevron icon)
- **Properties Close**: Top-right of properties panel (X icon)

#### Mobile:
- **Toolbar Toggle**: Bottom-left FAB (blue)
- **Properties Toggle**: Bottom-right FAB (indigo)

#### When Closed:
- **Reopen Toolbar**: Top-left FAB on desktop, bottom-left on mobile
- **Reopen Properties**: Top-right FAB on desktop, bottom-right on mobile

## Technical Details

### State Management

Both panels use React local state:
```typescript
const [isOpen, setIsOpen] = useState(true);        // Panel visibility
const [isMinimized, setIsMinimized] = useState(false);  // Minimize state
```

### Responsive Classes

**Toolbar Width:**
```css
/* Closed */
-translate-x-full

/* Minimized */
w-16 lg:w-16

/* Expanded */
w-72 lg:w-64
```

**Properties Width:**
```css
/* Closed */
translate-x-full

/* Minimized */
w-16 lg:w-16

/* Expanded */
w-80 lg:w-72 xl:w-80
```

### Animation

Smooth transitions with:
```css
transition-all duration-300 ease-in-out
```

### Z-Index Layers
```
Canvas: z-0
Backdrop: z-40
Panels: z-50 (fixed mobile), z-10 (relative desktop)
FAB Buttons: z-50
```

## Benefits

### 1. **Increased Canvas Space**
- Minimized panels: +400-500px horizontal space
- Closed panels: +600-800px horizontal space
- Critical for detailed design work

### 2. **Better Mobile Experience**
- Panels don't clutter small screens
- Full canvas access by default
- Quick access via FAB buttons

### 3. **Flexible Workflow**
- Switch between design and editing modes
- Adapt interface to current task
- User controls their workspace

### 4. **Improved Performance**
- Minimized panels render less content
- Faster interactions on complex designs
- Better for tablets and mid-range devices

## Accessibility

### Screen Readers:
- All buttons have `aria-label` attributes
- Panel states announced properly
- Focus management on open/close

### Keyboard Navigation:
- All controls keyboard accessible
- Tab order maintained
- Focus trapped in open panels (mobile)

### Touch Targets:
- Minimum 44x44px touch targets
- Proper spacing between controls
- Large FAB buttons for easy access

## Browser Support

Works across:
- ✅ Chrome/Edge (Desktop & Mobile)
- ✅ Safari (Desktop & iOS)
- ✅ Firefox (Desktop & Android)
- ✅ Samsung Internet

## Known Behaviors

1. **Auto-restore on Page Load**: Panels default to open/expanded state
2. **Mobile Backdrop**: Only shows on mobile, not desktop
3. **Minimize Desktop-only**: Minimize button hidden on mobile (use close instead)
4. **Element Selection**: Properties panel auto-opens when element selected (if closed)
5. **Empty State**: Properties panel shows message when no elements selected

## Future Enhancements

Potential additions:
1. **Remember User Preference**: Save panel states in localStorage
2. **Keyboard Shortcuts**: Add `Ctrl+B` toggle toolbar, `Ctrl+P` toggle properties
3. **Custom Widths**: Allow users to resize panels
4. **Panel Positions**: Allow swapping left/right positions
5. **Floating Panels**: Detach panels from edges (desktop only)

## Troubleshooting

### Issue: Panel won't open
**Solution**: Check if element is selected for properties panel

### Issue: Minimize button not visible
**Solution**: Minimize is desktop-only, use close on mobile

### Issue: FAB button overlaps content
**Solution**: FAB positioned at corners, design accordingly

### Issue: Backdrop doesn't close panel
**Solution**: Backdrop is mobile-only feature

## Examples

### Example 1: Maximum Canvas Space
```
1. Open spreadsheet designer
2. Click minimize on both panels
3. Get ~1200-1400px canvas width
4. Focus on detailed design work
```

### Example 2: Quick Element Addition
```
1. Toolbar minimized
2. Hover over icon
3. See tooltip
4. Click to add element
5. Use properties to customize
```

### Example 3: Mobile Editing
```
1. Open designer on phone
2. Canvas fills screen
3. Tap toolbar FAB
4. Select "Add Table"
5. Table appears on canvas
6. Drawer auto-closes
7. Select table
8. Properties FAB appears
9. Tap to edit properties
```

## Conclusion

The collapsible panels provide a flexible, responsive workspace that adapts to user needs across all devices. Whether you need maximum canvas space for detailed work or quick access to tools, the interface adapts seamlessly.
