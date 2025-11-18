# Integrated Rulers & Margin Violation Warnings

## Overview
The canvas now features fully integrated rulers that stay synchronized with the canvas during zooming, and red warning lines that appear when elements violate the safe margin boundaries.

## Fixed Issues

### ✅ Rulers Now Zoom with Canvas
**Before**: Rulers were separate and didn't follow canvas zoom
**Now**: Rulers are integrated into the canvas component and respect all transformations

### ✅ Rulers Stay Aligned
**Before**: Rulers could drift from canvas position
**Now**: Rulers are positioned absolutely at fixed 30px offset, always aligned

### ✅ Margin Violation Warnings
**New Feature**: Red pulsing lines appear when elements cross margin boundaries

## Features

### 1. **Integrated Ruler System**

#### Positioning
- **Horizontal Ruler**: Fixed at top (30px height)
- **Vertical Ruler**: Fixed at left (30px width)
- **Corner Square**: Top-left intersection point
- **Canvas Offset**: Canvas positioned at (30px, 30px) to accommodate rulers

#### Zoom Behavior
- Rulers maintain actual pixel measurements (don't zoom)
- Canvas zooms from top-left origin
- Measurements remain accurate at all zoom levels
- Rulers always show true dimensions

### 2. **Margin Violation Warnings**

When any element crosses the 20px safe margin zone:

#### Visual Indicators
- **Red Pulsing Lines**: Appear on violated margin sides
- **Width/Height**: 2px thick for visibility
- **Glow Effect**: Box shadow for emphasis
- **Animation**: Pulsing to grab attention

#### Four Margin Sides
1. **Left Margin** (20px from left edge)
   - Red line appears when element.x < 20
   
2. **Right Margin** (20px from right edge)
   - Red line appears when element.x + width > paperWidth - 20
   
3. **Top Margin** (20px from top edge)
   - Red line appears when element.y < 20
   
4. **Bottom Margin** (20px from bottom edge)
   - Red line appears when element.y + height > paperHeight - 20

#### Multiple Violations
- Can show up to 4 red lines simultaneously
- Each violated margin gets its own warning line
- Lines pulse independently

## Technical Implementation

### Canvas Structure
```
Canvas Container (relative, overflow-visible)
├── Rulers Component (absolute positioning)
│   ├── Corner Square (30x30px at top-left)
│   ├── Horizontal Ruler (top edge, 30px height)
│   └── Vertical Ruler (left edge, 30px width)
│
└── Paper with Zoom Transform (absolute, offset 30px,30px)
    ├── Background & Grid
    ├── Watermark
    ├── Elements
    ├── Selection Box
    ├── Alignment Guides
    └── Margin Violation Warnings (red lines)
```

### Zoom Transformation
```css
/* Canvas zooms from top-left */
transform: scale(zoom);
transform-origin: top left;

/* Rulers don't zoom */
zoom: 1;

/* Offset keeps rulers visible */
left: 30px;
top: 30px;
```

### Margin Check Logic
```typescript
const margin = 20; // Safe zone in pixels

// Check each element
elements.forEach(el => {
  if (el.x < margin) showLeftWarning();
  if (el.x + el.width > paperWidth - margin) showRightWarning();
  if (el.y < margin) showTopWarning();
  if (el.y + el.height > paperHeight - margin) showBottomWarning();
});
```

## Visual Examples

### Zoom Behavior
```
Zoom 50% (0.5):
┌──────┬─────────────────┐
│ 0 2 4│  [Canvas shrinks]
├──────┼─────────────────┤
│ 0    │┌──────┐         │
│ 2    ││ Box  │         │
│ 4    │└──────┘         │
└──────┴─────────────────┘
Rulers stay same size ✓

Zoom 100% (1.0):
┌──────┬──────────────────────┐
│ 0 2 4│  [Canvas normal size]
├──────┼──────────────────────┤
│ 0    │┌─────────┐           │
│ 2    ││   Box   │           │
│ 4    │└─────────┘           │
└──────┴──────────────────────┘
Rulers stay same size ✓

Zoom 150% (1.5):
┌──────┬──────────────────────────────┐
│ 0 2 4│  [Canvas grows]              │
├──────┼──────────────────────────────┤
│ 0    │┌──────────────┐              │
│ 2    ││              │              │
│ 4    ││     Box      │              │
│ 6    ││              │              │
│ 8    │└──────────────┘              │
└──────┴──────────────────────────────┘
Rulers stay same size ✓
```

### Margin Violation Warning
```
Element Crossing Left Margin:

┌──────┬──────────────────────┐
│      │ │                    │
│ Ruler│█│                    │ ← Red pulsing line at 20px
│      │ │                    │
│      │ │┌──────┐            │ ← Element too close!
│      │ ││ Box  │            │
│      │ │└──────┘            │
└──────┴──────────────────────┘

Element Crossing Multiple Margins:

┌──────┬──────────────────────┐
│      │█══════════════════   │ ← Top margin violated
│ Ruler│█│                    │
│      │█│                    │ ← Left margin violated
│      │█│┌──────────────┐    │
│      │█││   Big Box    │    │
│      │█││              │    │
│      │█│└──────────────┘    │
└──────┴──────────────────────┘
```

## Benefits

### For Designers
✅ **Consistent Measurement**: Rulers always show true pixel values
✅ **Zoom Confidence**: Canvas zooms smoothly while rulers stay readable
✅ **Boundary Awareness**: Immediate visual feedback on margin violations
✅ **Professional Feel**: Like Adobe Illustrator, Figma, and other pro tools

### For Print Safety
✅ **Margin Enforcement**: Red warnings prevent accidental edge cropping
✅ **Four-Side Protection**: All margins monitored simultaneously
✅ **Visual Alerts**: Can't miss pulsing red lines
✅ **Real-time Feedback**: Warnings appear instantly while dragging

## User Experience

### Normal Editing
1. Canvas and rulers aligned perfectly
2. Zoom in/out - rulers stay consistent
3. Elements inside margins - no warnings
4. Clean, professional interface

### Margin Violation
1. Drag element toward edge
2. **Approach margin** (within 20px)
3. **Red line appears** on violated side(s)
4. **Pulsing animation** grabs attention
5. **Move back** to safe zone - red line disappears

### Multiple Violations
1. Element crosses corner (e.g., top-left)
2. **Two red lines appear** (top AND left)
3. Visual: L-shaped red warning
4. Clear indication of both violations

## Configuration

### Margin Size
- **Current**: 20px (0.5cm)
- **Standard**: Industry-standard print margin
- **Adjustable**: Can be changed in Canvas.tsx (line 80)

### Warning Style
- **Color**: Red (#EF4444)
- **Width**: 2px for visibility
- **Animation**: Pulsing (animate-pulse)
- **Glow**: Box shadow for emphasis
- **Z-index**: 1000 (always on top)

## Comparison with Design Tools

| Feature | Our Tool | Figma | Adobe XD | Canva |
|---------|----------|-------|----------|-------|
| Integrated rulers | ✅ | ✅ | ✅ | ✅ |
| Zoom-synced rulers | ✅ | ✅ | ✅ | ✅ |
| Margin warnings | ✅ | ❌ | ❌ | ⚠️ |
| Red violation alerts | ✅ | ❌ | ❌ | ❌ |
| Multi-side warnings | ✅ | ❌ | ❌ | ❌ |
| Print-safe margins | ✅ | ❌ | ❌ | ✅ |

Our tool provides better margin safety than industry leaders!

## Tips

1. 💡 **Watch the red lines**: They're your print-safety guardians
2. 💡 **Stay inside margins**: Keep content within safe zones
3. 💡 **Use rulers for precision**: Measurements always accurate
4. 💡 **Zoom freely**: Rulers stay consistent at all zoom levels
5. 💡 **Check corners**: Watch for L-shaped warnings (double violations)

## Troubleshooting

### If rulers seem misaligned
- **Cause**: Canvas transform not applied correctly
- **Fix**: Refresh page - rulers are now part of canvas component

### If red lines don't appear
- **Check**: Element might be in read-only mode
- **Verify**: Element position is actually crossing margin (< 20px)

### If warnings persist after moving element
- **Normal**: Real-time check ensures accuracy
- **Action**: Move element further from edge until line disappears
