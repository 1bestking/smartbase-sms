# Table Controls Visual Guide

## Table Control Layout

```
┌─────────────────────────────────────────────────────────────┐
│                     IMPORT (Top-Right)                       │
├─────────────┬─────────────┬─────────────┬─────────────┬──────┤
│  COLUMN 1   │  COLUMN 2   │  COLUMN 3   │  COLUMN 4   │ +COL │
│    [+]      │    [+]      │    [+]      │    [+]      │      │
│    [-]      │    [-]      │    [-]      │    [-]      │      │
│    [|]      │    [|]      │    [|]      │    [|]      │      │
├─────────────┼─────────────┼─────────────┼─────────────┤      │
│             │             │             │             │      │
│    [+][-][─]│    [+][-][─]│    [+][-][─]│    [+][-][─]│      │
├─────────────┼─────────────┼─────────────┼─────────────┤      │
│             │             │             │             │      │
│    [+][-][─]│    [+][-][─]│    [+][-][─]│    [+][-][─]│      │
├─────────────┼─────────────┼─────────────┼─────────────┤      │
│             │             │             │             │      │
│    [+][-][─]│    [+][-][─]│    [+][-][─]│    [+][-][─]│      │
└─────────────┴─────────────┴─────────────┴─────────────┴──────┘
                           [+ROW]

Legend:
[+]   = Green plus button (Add)
[-]   = Red minus button (Delete)
[|]   = Blue vertical resize handle (Column width)
[─]   = Blue horizontal resize handle (Row height)
+COL  = Quick add column button
+ROW  = Quick add row button
```

## Control Positions

### Column Header Controls (On Hover)
```
┌──────────────────┐
│   COLUMN NAME    │[+] ← Add column after (Green, top-right)
│                  │[-] ← Delete column (Red, bottom-right)
│                  │[|] ← Resize handle (Blue, right edge)
└──────────────────┘
```

### Row Controls (On Hover)
```
┌──────────────────┐
│   Cell Content   │
│                  │
└──────────────────┘
     [+]  [-] [─────] ← Bottom edge controls
     ↑    ↑     ↑
  Add row │  Resize handle
    below │  (Drag vertically)
   Delete │
    row   │
```

## Button Colors and Actions

### 🟢 Green Buttons (ADD)
- **Purpose**: Add new rows or columns
- **Column**: Adds column immediately after
- **Row**: Adds row immediately below
- **Quick Add**: Adds at the end of table

### 🔴 Red Buttons (DELETE/MINIMIZE)
- **Purpose**: Remove rows or columns
- **Protection**: 
  - Cannot delete last column
  - Cannot delete header row
  - Cannot delete if only 1 data row remains
- **Effect**: Automatically adjusts table dimensions

### 🔵 Blue Handles (RESIZE)
- **Purpose**: Adjust column widths and row heights
- **Column Resize**: Drag left/right (min: 20px)
- **Row Resize**: Drag up/down (min: 20px)
- **Feedback**: Changes to brighter blue on hover

## Usage Workflow

### To Expand a Table:
1. ✅ Hover over table
2. ✅ Click green [+] buttons where you want to add
3. ✅ Or use quick add buttons (Col/Row) for end additions

### To Minimize a Table:
1. ✅ Hover over row/column to remove
2. ✅ Click red [-] button
3. ✅ Confirm minimum requirements are met

### To Customize Sizes:
1. ✅ Hover over header (columns) or row edge
2. ✅ Grab blue resize handle
3. ✅ Drag to desired size
4. ✅ Release when satisfied

## Visibility States

### Default State (No Hover)
- ❌ No buttons visible
- ❌ No resize handles visible
- ✅ Clean, professional appearance

### Hover State (Column Header)
- ✅ Green [+] button appears (top-right)
- ✅ Red [-] button appears (bottom-right)
- ✅ Blue resize handle appears (right edge)

### Hover State (Row)
- ✅ Green [+] button appears (bottom-left)
- ✅ Red [-] button appears (bottom-center)
- ✅ Blue resize handle appears (bottom edge)

### Hover State (Entire Table)
- ✅ Import button (top-right corner)
- ✅ Quick add Col button (right side)
- ✅ Quick add Row button (bottom)

## Safety Features

### Minimum Requirements
- ⚠️ At least **1 column** must remain
- ⚠️ At least **1 header row** + **1 data row** must remain
- ⚠️ Minimum column width: **20px**
- ⚠️ Minimum row height: **20px**

### Disabled States
Delete buttons become disabled (grayed out) when:
- Only 1 column remains
- Only header + 1 data row remains
- Hovering shows tooltip explaining why

## Advanced Features

### Cell Selection + Context Menu
1. Click cell → Single selection
2. Ctrl+Click → Multi-select
3. Shift+Click → Range select
4. Right-click → Context menu with:
   - Insert row above/below
   - Insert column left/right
   - Delete row/column
   - Merge cells
   - Split cells
   - Clear contents

### Formatting Toolbar
When cells are selected:
- Text color picker
- Background color picker
- Font size selector
- Font weight options
- Text alignment options

### Import Data
- Click Import button (top-right on hover)
- Upload CSV or Excel file
- Data automatically populates table
- Maintains structure and formatting

## Tips for Best Experience

1. 💡 **Hover first**: All controls are hover-activated for clean interface
2. 💡 **Use quick buttons**: For adding multiple rows/columns at the end
3. 💡 **Use inline buttons**: For precise insertion at specific positions
4. 💡 **Resize before adding**: Set ideal column widths first, then add more
5. 💡 **Right-click for bulk**: Use context menu for multiple operations
6. 💡 **Import for large tables**: Use CSV/Excel import for pre-existing data
