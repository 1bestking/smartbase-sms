# Testing Guide: Template Save and Assignment Feature

## Prerequisites
- Running application with Firebase configured
- Admin account with access to Academics module
- Teacher account in the same school
- Students assigned to classes

## Test Scenario 1: Create and Save Template Design

### Steps:
1. **Login as Admin**
   - Navigate to Academics module
   - Click "Design Template" button (floating button in dashboard)

2. **Create a Design**
   - Add text elements (title, labels, student names)
   - Add a table for grades
   - Add images or logos if needed
   - Position and style elements as desired
   - Add at least 5 different elements to fully test

3. **Save the Template**
   - Click "Save" button in the designer header
   - Enter template name (e.g., "Grade 7 Math Final Term")
   - Click "Save Template"
   - **Expected**: Success toast message
   - **Expected**: Redirected to Templates tab

4. **Verify in Firebase Console** (Optional)
   - Open Firebase Console
   - Navigate to Firestore Database
   - Check `spreadsheetTemplates` collection
   - Find your template document
   - **Verify**: `elements` array contains all your canvas elements
   - **Verify**: Each element has proper properties (x, y, width, height, content, etc.)

### Expected Console Output:
```
=== SAVING TEMPLATE TO LIBRARY ===
Template Name: Grade 7 Math Final Term
Template Type: master
Elements Count: 8
Elements: [array of elements]
📦 Serialized elements for storage: [detailed elements]
✅ Template saved to library with ID: abc123
📚 Template is now available in the Templates tab for assignment
```

## Test Scenario 2: Assign Template to Teacher

### Steps:
1. **Stay logged in as Admin**
   - Navigate to Templates tab
   - Find the template you just created

2. **Assign Template**
   - Click "Assign to Teacher" button
   - Select a teacher from dropdown
   - Select a class
   - Enter subject (e.g., "Mathematics")
   - Enter academic year (e.g., "2024/2025")
   - Click "Assign Template"
   - **Expected**: Success toast message

3. **Verify Assignment**
   - Navigate to "Assignments" tab
   - **Verify**: New assignment appears in the list
   - **Verify**: Shows correct teacher, class, template name

4. **Check Firebase Console** (Optional)
   - Navigate to `templateAssignments` collection
   - Find your assignment document
   - **Verify**: `templateElements` field contains the full elements array
   - **Verify**: All element properties are present

### Expected Console Output:
```
📋 Assigning template with full canvas design: {
  templateId: 'abc123',
  templateName: 'Grade 7 Math Final Term',
  elementsCount: 8
}
✅ Template assigned with complete canvas design to teacher
```

## Test Scenario 3: Teacher Views Assignment

### Steps:
1. **Logout and Login as Teacher**
   - Use the teacher account that was assigned the template
   - Navigate to Teacher Dashboard

2. **View Assignments**
   - Look for "My Assigned Templates" section
   - **Verify**: The assigned template appears
   - **Verify**: Shows correct status ("New" or "In Progress")
   - **Verify**: Shows template name, subject, class, and academic year

3. **Open Assignment**
   - Click "Start Working" button
   - **Expected**: Assignment opens in preview mode

### Expected Console Output:
```
📂 Opening assignment: {assignment object}
🎨 Template elements in assignment: [array of elements]
✅ Using template elements from assignment: 8 elements
```

## Test Scenario 4: View Template Design

### Steps:
1. **In Preview Mode** (Default view)
   - **Verify**: Exact canvas design is displayed
   - **Verify**: All text elements appear with correct content and styling
   - **Verify**: Tables display with correct structure and data
   - **Verify**: Images render correctly
   - **Verify**: All elements are in correct positions
   - **Verify**: Layout matches what admin created

2. **Test Read-Only Features**
   - Try to select elements (should not be selectable)
   - Try to move elements (should not be movable)
   - Try zoom controls (should work for viewing)
   - Scroll around the canvas (should work)

3. **Check Info Banner**
   - **Verify**: Shows template name
   - **Verify**: Shows element count (e.g., "Template contains 8 design elements")
   - **Verify**: Shows helpful text about preview mode

## Test Scenario 5: Switch to Grade Entry

### Steps:
1. **Click "Enter Grades" Toggle**
   - Click the "Enter Grades" button in the header
   - **Expected**: Switches to edit mode
   - **Expected**: Grade entry form appears

2. **Test Edit Mode**
   - **Verify**: Can enter student grades
   - **Verify**: Can save grades
   - Click "View Design" to switch back
   - **Expected**: Returns to preview mode with canvas visible

## Test Scenario 6: Edge Cases

### Test Empty Template
1. Create template without any elements
2. Try to save
3. **Expected**: Error message "Cannot save empty template!"

### Test Missing Elements
1. Manually delete `templateElements` from assignment in Firebase
2. Teacher opens assignment
3. **Expected**: Falls back to loading from template library
4. **Expected**: Design still displays correctly

### Test Teacher Without Access
1. Login as teacher not assigned to template
2. **Expected**: Template not visible in their assignments list

## Validation Checklist

- [ ] Template saves with all canvas elements
- [ ] All element types preserved (text, table, image, shape)
- [ ] Element positions and sizes correct
- [ ] Element styles and colors correct
- [ ] Table data structure intact
- [ ] Image sources preserved
- [ ] Assignment includes template elements
- [ ] Teacher can view exact design
- [ ] Preview mode is read-only
- [ ] Edit mode allows grade entry
- [ ] Toggle between modes works smoothly
- [ ] Firebase data structure correct
- [ ] Console logs show proper data flow
- [ ] Error handling works (empty templates, missing data)
- [ ] Multiple teachers can be assigned same template
- [ ] Multiple templates can be assigned to same teacher

## Common Issues and Solutions

### Issue: Template elements not showing for teacher
**Solution**: Check that `templateElements` is included in the assignment document in Firebase. Verify admin is using updated code.

### Issue: Elements missing or incomplete
**Solution**: Check serialization in `handleSaveMasterTemplate`. Ensure all element properties are being saved.

### Issue: Canvas appears blank
**Solution**: Check console for errors. Verify `initialElements` prop is passed correctly to `TemplateDesigner`.

### Issue: Read-only mode not working
**Solution**: Verify `readOnly={true}` prop is passed to `TemplateDesigner` component.

### Issue: Old assignments not showing design
**Solution**: Old assignments created before this update won't have `templateElements`. They'll fall back to loading from template library. Consider running a migration script to update old assignments.

## Success Criteria

✅ Admin can create rich designs with multiple element types
✅ Save button permanently stores complete canvas state
✅ Assignment includes full template design
✅ Teacher sees exact design as created by admin
✅ No data loss between save and display
✅ Preview and edit modes work correctly
✅ All element properties preserved (position, style, content)
✅ System handles edge cases gracefully
✅ User-friendly error messages
✅ Smooth workflow from design to assignment to viewing

## Next Steps After Testing

1. Monitor Firebase usage and storage
2. Consider optimizing large images before save
3. Add template preview thumbnails for better UX
4. Implement version history for templates
5. Add ability for teachers to print designs
6. Consider adding annotation features
7. Implement template duplication feature

## Reporting Issues

When reporting issues, please include:
- User role (admin or teacher)
- Step where issue occurred
- Console logs (with timestamps)
- Firebase data snapshots (if applicable)
- Screenshots of the issue
- Browser and version
- Expected vs actual behavior
