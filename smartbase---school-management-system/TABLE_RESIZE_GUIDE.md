# Table Resize Guide

## Overview
Tables now have a clean, professional interface with simple drag-to-resize functionality for both columns and rows.

## Features

### Column Width Adjustment
- **Visual Indicator**: Hover over any column header to see a blue resize handle on the right edge
- **How to Resize**: Click and drag the blue handle left or right
- **Minimum Width**: 20px (prevents columns from becoming too narrow)
- **Scope**: Affects the entire column including all cells below

### Row Height Adjustment  
- **Visual Indicator**: Hover over any row to see a blue resize handle on the bottom edge
- **How to Resize**: Click and drag the blue handle up or down
- **Minimum Height**: 20px (prevents rows from becoming too short)
- **Scope**: Affects only that specific row

## Visual Feedback

### Default State
- Clean table with no visible controls
- Professional appearance without clutter

### Hover State
- **Columns**: Blue vertical bar (2px wide) appears on right edge of column header
- **Rows**: Blue horizontal bar (2px tall) spans bottom edge of row
- Bars turn brighter blue (#3B82F6) when hovered directly
- Cursor changes to resize cursor (↔ for columns, ↕ for rows)

## Usage Instructions

### Adjusting Column Width
1. Move mouse over any column header
2. Wait for blue resize handle to appear on right edge
3. Click and hold on the blue handle
4. Drag left to narrow or right to widen
5. Release mouse when desired width is reached
6. The entire column (header + all cells) adjusts together

### Adjusting Row Height
1. Move mouse over any row
2. Wait for blue resize handle to appear on bottom edge
3. Click and hold on the blue handle
4. Drag up to shorten or down to heighten
5. Release mouse when desired height is reached
6. Only that specific row adjusts

## Benefits

✅ **Clean Interface**: No buttons or clutter when not in use
✅ **Intuitive**: Standard drag-to-resize interaction pattern
✅ **Precise Control**: Each column and row independently adjustable
✅ **Visual Feedback**: Clear indicators show what can be resized
✅ **Smooth Animation**: Transitions provide professional feel
✅ **Safe Limits**: Minimum sizes prevent accidental over-shrinking

## Context Menu (Right-Click)
For advanced operations, right-click on selected cells to:
- Insert row above/below
- Insert column left/right  
- Delete row/column
- Merge cells
- Split cells
- Clear contents

## Import Data
Click the "Import" button (top-right, visible on hover) to:
- Upload CSV or Excel files
- Auto-populate table with data
- Maintain formatting and structure
