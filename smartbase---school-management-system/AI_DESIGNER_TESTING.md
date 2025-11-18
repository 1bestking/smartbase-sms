# AI Designer Testing & Troubleshooting Guide

## How to Test the AI Designer

### Step 1: Open the AI Designer
1. Navigate to the Template Designer page
2. Click the **"AI Designer"** button in the header (purple/pink gradient button with lightbulb icon)

### Step 2: Upload an Image or PDF
1. Click **"Choose Image"** in the modal
2. Select an image or PDF with text, tables, or other content
3. Wait for the preview to load

### Step 3: Process with AI
1. Click **"Generate Editable Template"**
2. Watch the progress bar as it:
   - Loads AI models (10%)
   - Analyzes image (20%)
   - Extracts text positions (30-80%)
   - Creates editable elements (80-90%)
   - Finalizes (90-100%)

### Step 4: Verify Element Extraction
After processing completes, check the browser console (F12) for debug output:

```javascript
OCR words extracted: X
Text words processed: Y
AI Designer: Extracted elements: {
  total: Z,
  text: A,
  tables: B,
  images: C,
  elements: [...]
}
```

### Step 5: Test Element Editability
On the canvas, you should now see:
1. **Background image** - Semi-transparent (30% opacity), locked
2. **Individual text elements** - Each word/text block as a separate element
3. **Table elements** - Detected tables with editable cells
4. **Image elements** - Any detected image regions

Try:
- Clicking on text elements → Should select them
- Double-clicking text → Should open inline editor
- Clicking on tables → Should allow cell editing
- Dragging elements → Should move independently
- Resizing elements → Should work for each element

## Expected Behavior

### Working Correctly ✓
- Each text word appears as a separate text element
- You can click and select individual text elements
- You can edit text content by selecting an element and using the properties panel
- Tables appear as table elements with editable cells
- Background image is visible but locked (semi-transparent)
- Each element can be moved, resized, or deleted independently

### Not Working ✗
If you see these issues:
1. **Only one large element on canvas** → Old editable-pdf implementation still active
2. **Can't click on individual text** → Elements not created properly
3. **No elements appear** → OCR failed or elements not added to canvas
4. **Console errors** → Check browser console for errors

## Troubleshooting

### Issue 1: No Elements Created
**Symptoms:** Progress completes but no elements appear on canvas

**Check:**
1. Open browser console (F12)
2. Look for errors during processing
3. Check the debug output: `AI Designer: Extracted elements:`
4. Verify `total` count is > 0

**Solutions:**
- The image might have no readable text
- OCR failed - try a clearer image with more text
- Try reloading the page and uploading again

### Issue 2: Elements Created But Not Editable
**Symptoms:** Elements appear but can't be selected or edited

**Check:**
1. Verify elements are actually created (check console)
2. Check if elements have the correct `type` property
3. Look for JavaScript errors in console

**Solutions:**
- Make sure Canvas component supports the element types
- Check if DraggableElement component renders text/table/image elements
- Verify no z-index or pointer-events CSS issues

### Issue 3: OCR Not Detecting Text
**Symptoms:** "0 text elements" extracted from image with visible text

**Possible Causes:**
- Text in image is too small or low quality
- Text is handwritten (Tesseract works best with printed text)
- Image is too large or complex
- Language not supported (currently set to 'eng' only)

**Solutions:**
- Use high-resolution images with clear, printed text
- Try preprocessing: increase contrast, remove noise
- For handwritten text, consider different OCR library
- For non-English text, change language in code:
  ```typescript
  await Tesseract.recognize(previewImage, 'fra', ...) // French
  ```

### Issue 4: Table Detection Not Working
**Symptoms:** Tables in image not detected, text appears as individual elements

**Possible Causes:**
- Table doesn't have clear row/column alignment
- Too few rows or columns (min 2×2)
- Text alignment threshold too strict

**Solutions:**
- Adjust `ALIGNMENT_THRESHOLD` in `detectTables()` function (currently 5 pixels)
- Lower `MIN_ROWS` and `MIN_COLS` if needed
- Try images with more clearly structured tables

### Issue 5: Too Many Small Elements
**Symptoms:** Hundreds of tiny text elements, hard to manage

**Solutions:**
This is expected behavior (word-by-word extraction). To improve:

1. **Group nearby text** - Add text grouping logic:
```typescript
// After extracting textWords, group nearby words
const groupedText = groupNearbyWords(textWords, threshold);
```

2. **Increase minimum element size**:
```typescript
width: Math.max((bbox.x1 - bbox.x0) * scale, 50), // Increased from 30
height: Math.max((bbox.y1 - bbox.y0) * scale, 25), // Increased from 15
```

3. **Filter small elements**:
```typescript
textWords.forEach((word, index) => {
  if (word.width < 20 || word.height < 10) return; // Skip tiny elements
  // ... create element
});
```

## Advanced Configuration

### Adjust OCR Settings
In `processImageWithAI()` function:

```typescript
const { data: { words } } = await Tesseract.recognize(
  previewImage,
  'eng', // Change language
  {
    logger: (m) => { /* ... */ },
    // Add more options:
    // tessedit_pageseg_mode: Tesseract.PSM.AUTO, // Page segmentation mode
    // preserve_interword_spaces: '1',
  }
);
```

### Adjust Table Detection Sensitivity
In `detectTables()` function:

```typescript
const ALIGNMENT_THRESHOLD = 10; // Increase for looser alignment (was 5)
const MIN_ROWS = 1; // Decrease for smaller tables (was 2)
const MIN_COLS = 1; // Decrease for single-column lists (was 2)
```

### Adjust Image Detection
In `detectEmbeddedImages()` function:

```typescript
const MIN_IMAGE_SIZE = 100; // Increase to detect only larger images (was 50)
const GRID_SIZE = 25; // Decrease for finer detection (was 50)
```

### Change Background Opacity
In element creation:

```typescript
elements.push({
  // ...
  opacity: 0.5, // Increase for more visible background (was 0.3)
});
```

## Debugging Checklist

- [ ] Browser console open (F12)
- [ ] No JavaScript errors in console
- [ ] Debug logs showing correct element counts
- [ ] Elements array populated with objects
- [ ] `onElementsCreated` callback is called
- [ ] Elements have required properties (id, type, x, y, width, height)
- [ ] Canvas component receives and renders elements
- [ ] Elements are selectable on canvas
- [ ] No CSS issues blocking interaction

## Performance Tips

1. **Large images**: Scale down before processing
   ```typescript
   const targetWidth = Math.min(img.width * 0.5, 500); // Reduced scale
   ```

2. **Many elements**: Consider pagination or lazy rendering

3. **OCR speed**: Tesseract is CPU-intensive, consider:
   - Web Worker for background processing
   - Server-side OCR for large documents
   - Alternative OCR services (Google Cloud Vision, AWS Textract)

## Next Steps

If everything works correctly:
1. ✓ Elements are extracted
2. ✓ Each element is independently selectable
3. ✓ Text can be edited
4. ✓ Elements can be moved/resized

You can now:
- Improve text grouping for better UX
- Add more advanced table detection
- Integrate better image extraction
- Add shape/border detection
- Support more file formats

## Support

If issues persist:
1. Check browser console for errors
2. Verify Tesseract.js is installed: `npm list tesseract.js`
3. Check pdfjs-dist version: `npm list pdfjs-dist`
4. Try with a simple test image (black text on white background)
5. Review the debug logs to see where processing fails
