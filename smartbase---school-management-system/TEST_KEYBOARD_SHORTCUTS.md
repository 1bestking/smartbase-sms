# Quick Testing Guide: Designer Page Keyboard Shortcuts

## 🎯 How to Test All Keyboard Shortcuts

### Prerequisites:
1. Navigate to the Designer Page in your application
2. Add a few elements to the canvas (text, shapes, tables, etc.)
3. Open Developer Console (F12) to see any errors

---

## 🧪 Step-by-Step Testing

### 1. Selection Shortcuts ✅
```
Test Steps:
1. Add 3-4 elements to the canvas
2. Press Ctrl+A → All elements should be selected (highlighted with blue border)
3. Press Esc → All selections should be cleared
4. Click on a single element → That element should be selected
5. Hold Shift and click another element → Both should be selected
6. Click and drag on empty canvas → Selection box should appear and select intersecting elements
```
**Expected Result**: All selection operations work smoothly with visual feedback

---

### 2. Editing Shortcuts ✅
```
Test Steps:
1. Select 2 elements
2. Press Ctrl+C → Toast notification: "Copied 2 elements"
3. Press Ctrl+V → Elements should paste with 20px offset, Toast: "Pasted 2 elements"
4. Select 1 element
5. Press Ctrl+D → Element duplicates with offset
6. Select elements and press Ctrl+X → Toast: "Cut X elements", elements disappear
7. Press Ctrl+V → Cut elements should reappear
8. Select element and press Delete or Backspace → Element deleted with toast
```
**Expected Result**: All clipboard operations work with proper feedback

---

### 3. Undo/Redo Shortcuts ✅
```
Test Steps:
1. Add a text element
2. Press Ctrl+Z → Text element should disappear (undo)
3. Press Ctrl+Y → Text element should reappear (redo)
4. Press Ctrl+Shift+Z → Same as Ctrl+Y (alternate redo)
5. Do multiple operations and press Ctrl+Z multiple times
```
**Expected Result**: History navigation works correctly

---

### 4. Layer/Order Shortcuts ✅
```
Test Steps:
1. Add 3 overlapping elements
2. Select the bottom element
3. Press Ctrl+] → Element moves up one layer, Toast: "Brought forward"
4. Press Ctrl+Shift+] → Element moves to top, Toast: "Brought to front"
5. Press Ctrl+[ → Element moves down one layer, Toast: "Sent backward"
6. Press Ctrl+Shift+[ → Element moves to bottom, Toast: "Sent to back"
```
**Expected Result**: Z-index ordering changes correctly with visual feedback

---

### 5. Grouping Shortcuts ✅
```
Test Steps:
1. Select 2+ elements
2. Press Ctrl+G → Elements should group together, Toast confirmation
3. Select the group
4. Press Ctrl+Shift+G → Group should ungroup
5. Select 1 element
6. Press Ctrl+L → Element locks (lock icon appears), Toast: "Elements locked"
7. Try to move the locked element → Should not move
8. Press Ctrl+L again → Element unlocks, Toast: "Elements unlocked"
```
**Expected Result**: Grouping and locking work as expected

---

### 6. Movement Shortcuts ✅
```
Test Steps:
1. Select an element
2. Press Arrow Up → Element moves up 1px
3. Press Arrow Down → Element moves down 1px
4. Press Arrow Left → Element moves left 1px
5. Press Arrow Right → Element moves right 1px
6. Hold Shift and press Arrow Up → Element moves up 10px
7. Hold Shift and press Arrow Down → Element moves down 10px
8. Hold Shift and press Arrow Left → Element moves left 10px
9. Hold Shift and press Arrow Right → Element moves right 10px
```
**Expected Result**: Precise element positioning via keyboard

---

### 7. View/Zoom Shortcuts ✅
```
Test Steps:
1. Hold Ctrl and scroll mouse wheel down → Canvas zooms out
2. Hold Ctrl and scroll mouse wheel up → Canvas zooms in
3. Press Ctrl+0 → Zoom resets to 100%, Toast: "Zoom reset to 100%"
4. Zoom out to less than 100%
5. Hold Space and drag on canvas → Canvas should pan
6. Release Space → Pan mode stops
```
**Expected Result**: Zoom and pan operations work smoothly

---

### 8. Action Shortcuts ✅
```
Test Steps:
1. Make some changes to the canvas
2. Press Ctrl+S → Template saves, Toast: "Template saved successfully!"
3. Press ? (Shift+/) → Keyboard shortcuts modal appears
4. Close the modal
5. Double-click on a text element → Inline text editor appears
```
**Expected Result**: All action shortcuts trigger correctly

---

## 📊 Testing Matrix

| Category | Shortcut | Expected Behavior | Pass/Fail |
|----------|----------|-------------------|-----------|
| **Selection** | Ctrl+A | Select all | ⬜ |
| | Esc | Deselect all | ⬜ |
| | Shift+Click | Multi-select | ⬜ |
| | Drag | Box selection | ⬜ |
| **Editing** | Ctrl+C | Copy | ⬜ |
| | Ctrl+V | Paste | ⬜ |
| | Ctrl+X | Cut | ⬜ |
| | Ctrl+D | Duplicate | ⬜ |
| | Delete/Backspace | Delete | ⬜ |
| **History** | Ctrl+Z | Undo | ⬜ |
| | Ctrl+Y | Redo | ⬜ |
| | Ctrl+Shift+Z | Redo (alt) | ⬜ |
| **Layers** | Ctrl+] | Forward | ⬜ |
| | Ctrl+[ | Backward | ⬜ |
| | Ctrl+Shift+] | To front | ⬜ |
| | Ctrl+Shift+[ | To back | ⬜ |
| **Groups** | Ctrl+G | Group | ⬜ |
| | Ctrl+Shift+G | Ungroup | ⬜ |
| | Ctrl+L | Lock/Unlock | ⬜ |
| **Movement** | Arrows | Nudge 1px | ⬜ |
| | Shift+Arrows | Nudge 10px | ⬜ |
| **View** | Ctrl+Scroll | Zoom | ⬜ |
| | Ctrl+0 | Reset zoom | ⬜ |
| | Space+Drag | Pan | ⬜ |
| **Actions** | Ctrl+S | Save | ⬜ |
| | ? | Show help | ⬜ |
| | Double-Click | Edit text | ⬜ |

---

## 🔍 Things to Watch For

### ✅ Expected Behaviors:
- Toast notifications appear for all actions
- Visual feedback (highlights, borders, cursors)
- No console errors
- Shortcuts don't work when typing in input fields
- Both Ctrl (Windows) and Cmd (Mac) work

### ❌ Potential Issues:
- Shortcuts triggering while typing in text inputs
- Missing toast notifications
- Incorrect z-index changes
- Elements not moving with arrow keys
- Zoom not responding to Ctrl+Scroll

---

## 🐛 Debugging Tips

If a shortcut doesn't work:

1. **Check Console**: Look for JavaScript errors
2. **Check Focus**: Make sure canvas area has focus
3. **Check Read-Only Mode**: Shortcuts disabled in read-only mode
4. **Check Selection**: Some shortcuts require elements to be selected
5. **Check Browser**: Some shortcuts may conflict with browser shortcuts

---

## 📝 Test Results Template

```
Test Date: ___________
Tested By: ___________
Browser: ___________
OS: ___________

Results:
- Selection Shortcuts: [ ] Pass [ ] Fail
- Editing Shortcuts: [ ] Pass [ ] Fail
- Undo/Redo Shortcuts: [ ] Pass [ ] Fail
- Layer Shortcuts: [ ] Pass [ ] Fail
- Grouping Shortcuts: [ ] Pass [ ] Fail
- Movement Shortcuts: [ ] Pass [ ] Fail
- View Shortcuts: [ ] Pass [ ] Fail
- Action Shortcuts: [ ] Pass [ ] Fail

Notes:
_________________________________
_________________________________
_________________________________
```

---

## 🎓 Pro Tips

1. **Press ? anytime** to see the full keyboard shortcuts modal
2. **Use Shift+Click** for multi-select instead of Ctrl+Click
3. **Hold Shift with arrows** for faster positioning (10px)
4. **Use Ctrl+D** for quick duplication instead of Ctrl+C → Ctrl+V
5. **Lock elements** (Ctrl+L) to prevent accidental moves

---

**Happy Testing!** 🚀
