# Enhanced Table Features

## Overview
The table element has been significantly enhanced to provide a more professional and user-friendly experience for creating and editing tables in the grade sheet designer.

## New Features

### 1. **Visual Plus Buttons for Adding Rows and Columns**

#### Quick Add Buttons (Hover-Activated)
- **Add Column Button**: Appears on the right side of the table when hovering
  - Green button with "+" icon and "Col" label
  - Adds a new column to the end of the table
  
- **Add Row Button**: Appears at the bottom of the table when hovering
  - Green button with "+" icon and "Row" label
  - Adds a new row to the end of the table

#### Inline Add Buttons
- **Column Headers**: Each column header has control buttons that appear on hover
  - Green "+" button (top-right): Adds a new column immediately after
  - Red "−" button (bottom-right): Deletes the column (disabled if only 1 column remains)
  - Blue resize handle (right edge): Drag to adjust column width
  
- **Table Rows**: Each row has control buttons that appear on hover
  - Green "+" button (bottom-left): Adds a new row immediately below
  - Red "−" button (bottom-center): Deletes the row (disabled if only header + 1 row remains)
  - Blue resize handle (bottom edge): Drag to adjust row height

### 2. **Professional Default Table Structure**
When adding a new table, it now comes with:
- **4 columns** (Column 1, Column 2, Column 3, Column 4)
- **4 rows total** (1 header row + 3 data rows)
- **Dimensions**: 600px width × 220px height
- **Styling**:
  - Blue header (#3B82F6) with white text
  - Clean borders (#E2E8F0)
  - Font size: 12px
  - Proper column widths (150px each)
  - Row heights: 40px for header, 60px for data rows

### 3. **Dynamic Size Customization**
- **Column Width Adjustment**: 
  - Drag the blue resize handle on the right edge of column headers
  - Minimum width: 20px
  - Smooth real-time resizing
  
- **Row Height Adjustment**:
  - Drag the blue resize handle on the bottom edge of rows
  - Minimum height: 20px
  - Independent control for each row

### 4. **Delete/Minimize Controls**
- **Delete Columns**: Red "−" button on each column header
  - Cannot delete if only 1 column remains
  - Removes column and adjusts table width automatically
  
- **Delete Rows**: Red "−" button on each row
  - Cannot delete if only header + 1 data row remains
  - Removes row and adjusts table height automatically

### 5. **Enhanced Interaction**
- **Cell Selection**: Click cells to select, Ctrl+Click for multiple selection, Shift+Click for range selection
- **Context Menu**: Right-click on selected cells for advanced options:
  - Insert row above/below
  - Insert column left/right
  - Delete row/column
  - Merge cells
  - Split cells
  - Clear contents

### 6. **Import Functionality**
- Import CSV/Excel data directly into the table
- "Import" button appears in the top-right corner on hover
- Maintains formatting and structure

### 7. **Cell Formatting Toolbar**
- Appears when cells are selected
- Allows formatting of:
  - Text color
  - Background color
  - Font size
  - Font weight
  - Text alignment

## User Experience

### Adding Columns
1. Hover over the table
2. **Option A**: Click the green "Col" button on the right side to add a column at the end
3. **Option B**: Hover over a specific column header and click the green "+" button to add a column after that specific position

### Deleting/Minimizing Columns
1. Hover over the column header you want to remove
2. Click the red "−" button that appears
3. Note: Cannot delete if only 1 column remains

### Resizing Columns
1. Hover over any column header
2. Drag the blue resize handle on the right edge
3. Adjust to your desired width (minimum 20px)

### Adding Rows
1. Hover over the table
2. **Option A**: Click the green "Row" button at the bottom to add a row at the end
3. **Option B**: Hover over a specific row and click the green "+" button to add a row below that specific position

### Deleting/Minimizing Rows
1. Hover over the row you want to remove
2. Click the red "−" button that appears at the bottom
3. Note: Cannot delete if only header + 1 data row remains

### Resizing Rows
1. Hover over any row
2. Drag the blue resize handle on the bottom edge
3. Adjust to your desired height (minimum 20px)

### Editing Cells
1. Click on any cell to start editing
2. Type your content
3. Press Enter to save, or Escape to cancel
4. Select multiple cells and right-click for bulk operations

## Technical Implementation

### Components Modified
- **TableRenderer.tsx**: Enhanced with visual plus buttons and improved interaction
- **TemplateDesigner.tsx**: Updated default table structure
- **Toolbar.tsx**: Updated to support image uploads from local storage

### Key Features
- Smooth transitions and hover effects for better UX
- Z-index management to ensure buttons appear above content
- Event propagation management to prevent conflicts
- Responsive button positioning based on table dimensions

## Benefits
1. **Intuitive Interface**: Visual buttons make it clear how to expand, shrink, or delete rows/columns
2. **Professional Appearance**: Better default structure looks more polished
3. **Flexibility**: Multiple ways to add/remove/resize rows/columns for different workflows
4. **Efficiency**: Quick access to common operations without context menus
5. **User-Friendly**: Clear visual feedback and tooltips guide users
6. **Full Customization**: Every column width and row height can be individually adjusted
7. **Safety Features**: Prevents deletion of last column or last data row to maintain table integrity
8. **Smooth Experience**: Real-time resizing with visual feedback
