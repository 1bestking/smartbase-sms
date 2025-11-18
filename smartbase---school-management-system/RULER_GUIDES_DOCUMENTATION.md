# Canvas Rulers and Alignment Guides

## Overview
The canvas now features professional rulers and alignment guides to help designers position elements precisely, stay within sheet boundaries, and center content accurately.

## Features

### 1. **Horizontal Ruler** (Top Edge)
- **Location**: Top of canvas, above the paper
- **Measurements**: Displayed in centimeters (cm)
- **Marks**:
  - **Major marks** every 100px (≈2.6cm) with numeric labels
  - **Minor marks** every 50px (≈1.3cm)
  - **Micro marks** every 10px for fine precision
- **Color coding**: Dark gray (#64748b) for major marks, lighter gray (#94a3b8) for minor marks

### 2. **Vertical Ruler** (Left Edge)
- **Location**: Left side of canvas, next to the paper
- **Measurements**: Displayed in centimeters (cm)
- **Marks**: Same as horizontal ruler
- **Labels**: Rotated 90° for vertical readability

### 3. **Corner Square**
- **Location**: Top-left corner where rulers meet
- **Purpose**: Indicates ruler origin (0,0)
- **Icon**: Ruler/measurement icon
- **Color**: Light gray background

### 4. **Center Guide Lines**
- **Vertical Center Line**: Dashed blue line running down the middle of the paper
- **Horizontal Center Line**: Dashed blue line running across the middle of the paper
- **Purpose**: Help center elements and maintain symmetry
- **Style**: Semi-transparent (#3b82f6, 40% opacity)
- **Pattern**: Dashed lines for subtle visibility

### 5. **Sheet Boundary Indicator**
- **Appearance**: Orange border around the paper edges
- **Purpose**: Clearly shows printable area boundaries
- **Opacity**: 20% for subtle but visible indication
- **Warning**: Elements outside this boundary may not print correctly

## Visual Layout

```
┌────┬────────────────────────────────────────┐
│ □  │ 0   2   4   6   8   10  12  14  16  cm│ ← Horizontal Ruler
├────┼────────────────────────────────────────┤
│  0 │╔═══════════════════════════════════╗  │
│    ││                 ║                 ║  │
│  2 ││                 ║                 ║  │
│    ││────────────  ══ ═════ ──────────│  │ ← Center Lines
│  4 ││                 ║                 ║  │
│    ││                 ║                 ║  │
│  6 ││                 ║                 ║  │
│    │╚═══════════════════════════════════╝  │
│ cm │       Orange Boundary Box              │
│  ↑ │                                        │
└────┴────────────────────────────────────────┘
Vertical
Ruler

Legend:
□ = Corner square
═ = Sheet boundary (orange)
║ = Vertical center line (blue dashed)
── = Horizontal center line (blue dashed)
```

## Benefits

### For Designers
1. **Precise Positioning**: Measure exact distances using ruler marks
2. **Center Alignment**: Easy to center elements using guide lines
3. **Boundary Awareness**: Clear indication when approaching paper edges
4. **Professional Layout**: Industry-standard ruler system like Adobe/Figma

### For Printing
1. **Safe Zones**: Boundary indicator prevents content loss
2. **Margin Control**: Visible measurements help maintain proper margins
3. **Symmetry**: Center guides ensure balanced designs

## How to Use

### Centering Elements
1. Position element near center
2. Align with vertical center line (blue dashed) for horizontal centering
3. Align with horizontal center line (blue dashed) for vertical centering
4. Use both lines to center precisely in all directions

### Checking Boundaries
1. Watch the orange boundary box
2. Keep important content inside the boundary
3. Use rulers to measure margins from edges
4. Standard safe margin: 0.5-1cm from edges

### Measuring Distances
1. Look at the ruler marks while dragging elements
2. Major marks (with numbers) show centimeter measurements
3. Count minor marks between major marks for precise positioning
4. Each small mark represents 10 pixels (≈0.26cm)

### Reading Measurements
- **0 cm**: Top-left origin point
- **Numbers on rulers**: Distance in centimeters from origin
- **Major ticks**: Every 100px (≈2.6cm)
- **Minor ticks**: Every 50px (≈1.3cm)
- **Micro ticks**: Every 10px (≈0.26cm)

## Technical Details

### Coordinate System
- **Origin (0,0)**: Top-left corner of the paper
- **X-axis**: Increases to the right
- **Y-axis**: Increases downward
- **Units**: Pixels (converted to cm for display)

### Conversion
- **96 pixels** = 1 inch = **2.54 cm**
- **1 cm** ≈ **37.8 pixels**
- Rulers display converted cm values for user convenience

### Zoom Behavior
- Rulers scale with zoom level
- Measurements remain accurate at all zoom levels
- Guide lines adjust automatically
- Boundary indicator scales proportionally

## Customization Options

The ruler system supports:
- ✅ Show/hide guide lines (center lines)
- ✅ Zoom-responsive measurements
- ✅ Automatic unit conversion
- ✅ Boundary indicators

## Professional Standards

This ruler system follows industry standards from:
- Adobe Photoshop/Illustrator
- Figma/Sketch
- Microsoft Publisher
- Canva Pro

Designers familiar with these tools will find the interface intuitive and familiar.

## Tips for Best Results

1. 💡 **Use center guides** for symmetrical layouts
2. 💡 **Stay inside orange boundary** for safe printing
3. 💡 **Check ruler marks** when aligning multiple elements
4. 💡 **Zoom in** for precise positioning (rulers remain accurate)
5. 💡 **Maintain margins** of at least 0.5cm from edges
6. 💡 **Reference ruler numbers** when positioning header/footer elements

## Keyboard Shortcuts

While using rulers:
- **Arrow keys**: Nudge selected elements by 1px
- **Shift + Arrow**: Nudge by 10px (one ruler micro-mark)
- **Ctrl/Cmd + 0**: Reset zoom to 100%
- **Ctrl/Cmd + Plus**: Zoom in for precision
- **Ctrl/Cmd + Minus**: Zoom out for overview
