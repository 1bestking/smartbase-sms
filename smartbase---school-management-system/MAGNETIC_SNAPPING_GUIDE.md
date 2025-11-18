# Magnetic Snapping & Smart Alignment Guides

## Overview
The canvas now features intelligent magnetic snapping that automatically aligns elements when they get close to each other, the canvas center, or margins. This provides a professional editing experience similar to Adobe Illustrator, Figma, and Canva.

## Features

### 1. **Element-to-Element Magnetic Snapping**
When dragging an element near another element, it automatically snaps to align with:

#### Edge Alignment
- **Left edges** align together
- **Right edges** align together
- **Top edges** align together
- **Bottom edges** align together

#### Center Alignment
- **Horizontal centers** align (elements stack vertically centered)
- **Vertical centers** align (elements line up horizontally centered)

#### Adjacent Alignment  
- **Left edge to right edge** (elements sit side-by-side)
- **Right edge to left edge** (elements sit side-by-side)
- **Top edge to bottom edge** (elements stack vertically)
- **Bottom edge to top edge** (elements stack vertically)

### 2. **Canvas Center Snapping**
Elements automatically snap to the canvas center:
- **Vertical center line**: Snaps when element center approaches horizontal middle
- **Horizontal center line**: Snaps when element center approaches vertical middle
- **Label**: Shows "Canvas Center" when snapped

### 3. **Margin Guides Snapping**
Elements snap to standard print margins (20px / 0.5cm):
- **Left Margin**: Snap to left safe zone
- **Right Margin**: Snap to right safe zone
- **Top Margin**: Snap to top safe zone
- **Bottom Margin**: Snap to bottom safe zone
- **Labels**: Show "Left Margin", "Right Margin", etc.

### 4. **Visual Snap Lines**
When snapping occurs, pink dashed lines appear showing:
- **Type**: Vertical (for X-axis alignment) or Horizontal (for Y-axis alignment)
- **Position**: Exact alignment point
- **Label**: What you're snapping to
- **Animation**: Pulsing effect for visibility
- **Auto-hide**: Disappear when you release the element

## Visual Feedback

### Snap Line Appearance
```
Pink Dashed Line Examples:

Vertical Snap (X-axis):
    │
    │  "Canvas Center"
    │
    │
    │

Horizontal Snap (Y-axis):
────────── "Top Margin"


Element Snapping Together:
┌─────────┐ │ ┌─────────┐
│ Box 1   │ │ │ Box 2   │
└─────────┘ │ └─────────┘
            └─ Pink snap line (right edge aligned)
```

### Snap Threshold
- **Default**: 5 pixels
- **Behavior**: Snapping activates when within 5px of alignment point
- **Feel**: Acts like magnetic attraction - elements "jump" into alignment
- **Smooth**: Not jarring, feels natural and helpful

## How It Works

### While Dragging an Element

1. **Getting Close** (within 5px)
   - System detects nearby alignment opportunities
   - Calculates distance to other elements, center, and margins

2. **Snap Activation**
   - Element position automatically adjusts to align
   - Pink dashed line appears showing alignment
   - Label indicates what you're aligned with

3. **Multiple Snaps**
   - Can snap horizontally AND vertically simultaneously
   - Both snap lines appear at once
   - Creates perfect grid alignment

4. **Release**
   - Element stays at snapped position
   - Snap lines disappear
   - Alignment is permanent

### Smart Priority System

The system checks for snaps in this order:
1. **Other elements** (highest priority - keeps designs consistent)
2. **Canvas center** (helps with symmetry)
3. **Margins** (ensures print safety)

## Use Cases

### Aligning Multiple Elements
```
Before:
┌───┐    ┌───┐
│ A │    │ B │  (slightly misaligned)
└───┘    └───┘

While Dragging B:
┌───┐ │  ┌───┐
│ A │ │  │ B │  (pink snap line appears)
└───┘ │  └───┘

After Release:
┌───┐  ┌───┐
│ A │  │ B │  (perfectly aligned)
└───┘  └───┘
```

### Centering Elements
```
Drag element near center → Snaps to center line → Label shows "Canvas Center"

Canvas:
┌─────────────────────────┐
│                         │
│           ║             │  ← Vertical center line appears
│        ┌──║───┐         │
│        │Center│         │
│        └──║───┘         │
│                         │
└─────────────────────────┘
```

### Margin Safety
```
Drag near edge → Snaps to margin → Label shows "Left Margin"

Canvas:
┌─────────────────────────┐
│ │                       │  ← 20px margin
│ │ ┌──────┐              │
│ │ │ Box  │              │  (snapped to safe zone)
│ │ └──────┘              │
│ │                       │
└─────────────────────────┘
```

## Benefits

### For Designers
✅ **Speed**: No manual pixel-perfect alignment needed
✅ **Precision**: Guaranteed perfect alignment every time
✅ **Consistency**: Elements naturally align with each other
✅ **Visual Feedback**: Always know what you're aligning with
✅ **Professional**: Feels like premium design tools

### For Layout Quality
✅ **Grid-based**: Creates organized, professional layouts
✅ **Symmetry**: Easy to center and balance designs
✅ **Print-safe**: Margin guides prevent edge cropping
✅ **Spacing**: Consistent gaps between elements

## Configuration

### Snap Threshold
- **Current**: 5 pixels (default)
- **Adjustable**: Can be changed via performance settings
- **Recommended**: 
  - 5px for most work (balanced)
  - 10px for looser snapping (easier but less precise)
  - 2px for tight snapping (harder but very precise)

### Enabling/Disabling
- **Default**: Snapping is enabled
- **Toggle**: Can be turned off in settings
- **When Off**: Elements move freely without magnetic effect

## Keyboard Modifiers

While dragging:
- **No modifier**: Full snapping enabled (recommended)
- **Hold Shift**: Snap in 10px increments (for ruler marks)
- **Arrow keys after drag**: Nudge 1px at a time (fine-tune)
- **Shift + Arrow keys**: Nudge 10px at a time

## Tips for Best Results

1. 💡 **Trust the snap**: Don't fight it, let elements jump into alignment
2. 💡 **Watch the lines**: Pink lines tell you exactly what's aligning
3. 💡 **Use center snaps**: Great for headers, titles, and focal points
4. 💡 **Respect margins**: Orange boundary + margin snaps = print-safe designs
5. 💡 **Snap multiple elements**: Select multiple, drag together, they all snap
6. 💡 **Grid layouts**: Use element-to-element snapping to build grids quickly

## Examples of Magnetic Behavior

### Creating a Row of Boxes
1. Place first box
2. Drag second box near first box's right edge
3. **Snap!** Second box jumps to align top edge
4. **Snap!** Second box left edge snaps to first box right edge
5. Result: Perfectly aligned row with no gaps

### Centering a Title
1. Drag title near canvas center
2. **Snap!** Title jumps to center horizontally
3. Visual: Vertical blue dashed line confirms centering
4. Result: Title perfectly centered on page

### Safe Margin Layout
1. Drag text box near left edge
2. **Snap!** Box jumps to 20px margin
3. Visual: "Left Margin" label appears
4. Result: Content safely inside printable area

## Technical Details

### Snap Detection
- **Continuous**: Checks alignment every mouse move
- **Multi-target**: Evaluates all elements, center, and margins simultaneously
- **Distance-based**: Uses Euclidean distance to nearest alignment point
- **Threshold**: Activates within configured pixel distance (default 5px)

### Performance
- **Optimized**: Only checks elements in viewport
- **Efficient**: Uses spatial hashing for large documents
- **Smooth**: No lag or jitter during dragging

### Compatibility
- **Works with**: All element types (text, images, tables, shapes, etc.)
- **Respects**: Locked elements (they snap to others but aren't moved)
- **Multi-select**: Multiple selected elements snap as a group

## Comparison with Other Tools

| Feature | Our Tool | Figma | Adobe XD | Canva |
|---------|----------|-------|----------|-------|
| Element snapping | ✅ | ✅ | ✅ | ✅ |
| Center guides | ✅ | ✅ | ✅ | ✅ |
| Margin guides | ✅ | ❌ | ❌ | ✅ |
| Visual snap lines | ✅ | ✅ | ✅ | ✅ |
| Labels on snap lines | ✅ | ❌ | ❌ | ❌ |
| Print margins | ✅ | ❌ | ❌ | ✅ |

Our tool combines the best features from industry-leading design applications!
