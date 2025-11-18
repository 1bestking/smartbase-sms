# Advanced Receipt System Implementation Guide

## Overview
This document outlines the complete implementation of an advanced receipt management system with:
- Template preview functionality
- Automatic receipt generation based on payment events
- Advanced settings for generation rules (amount thresholds, grade/class filters, personnel filters)
- Template-based receipt rendering

## System Architecture

### 1. **Receipt Settings Configuration**
**File:** `src/types/receiptSettings.ts`

Defines comprehensive settings for receipt generation:

```typescript
interface ReceiptSettings {
  // Template Configuration
  selectedTemplateId: string | null;
  selectedTemplateName: string | null;
  
  // Auto-Generation Rules
  autoGenerateEnabled: boolean;
  generationMode: 'all' | 'threshold' | 'selective';
  
  // Filters
  minimumAmount?: number;
  maximumAmount?: number;
  selectedGrades: number[];
  selectedClasses: string[];
  selectedCategories: string[];
  selectedPaymentMethods: string[];
  selectedPersonnelIds: string[];
  selectedStudentIds: string[];
  
  // Additional Settings
  generateOnPartialPayment: boolean;
  emailReceiptToParent: boolean;
  receiptNumberPrefix: string;
  receiptNumberCurrent: number;
}
```

### 2. **Receipt Settings Service**
**File:** `src/services/receiptSettingsService.ts`

Provides Firebase operations for receipt settings:
- `getReceiptSettings(schoolId)` - Fetch school settings
- `saveReceiptSettings(settings, userId)` - Save/update settings
- `updateSelectedTemplate(schoolId, templateId, templateName, userId)` - Update template
- `shouldGenerateReceipt(settings, paymentData)` - Check if receipt should be generated
- `generateReceiptNumber(settings, number)` - Generate formatted receipt number

### 3. **Receipt Settings Modal**
**File:** `src/components/admin/ReceiptSettingsModal.tsx`

Comprehensive settings UI with tabs:
- **General Settings:** Auto-generation toggle, generation mode, receipt numbering
- **Filters & Rules:** Grade/class filters, fee categories, payment methods, personnel
- **Advanced Options:** Email/SMS, partial payments, parent notifications

## Implementation Plan

### Phase 1: Foundation (Completed ✅)
- [x] Create receipt settings types
- [x] Create receipt settings service
- [x] Create receipt settings modal (foundation)

### Phase 2: Settings Modal Completion
**TODO:** Complete the ReceiptSettingsModal with all tabs

Add to `ReceiptSettingsModal.tsx` after line 298:

```typescript
{/* Filters & Rules Tab */}
{activeTab === 'filters' && settings.generationMode === 'selective' && (
  <div className="space-y-6">
    {/* Grade/Class Filters */}
    <div>
      <label className="flex items-center gap-2 mb-3">
        <input
          type="checkbox"
          checked={settings.enableGradeFilter || false}
          onChange={(e) => updateSetting('enableGradeFilter', e.target.checked)}
          className="w-4 h-4 rounded"
        />
        <span className="font-semibold">Filter by Grade/Class</span>
      </label>
      
      {settings.enableGradeFilter && (
        <div className="bg-gray-50 rounded-xl p-4">
          <p className="text-sm text-gray-600 mb-3">Select grades:</p>
          <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
            {[1,2,3,4,5,6,7,8,9,10,11,12].map(grade => (
              <button
                key={grade}
                onClick={() => toggleArrayItem('selectedGrades', grade)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  settings.selectedGrades?.includes(grade)
                    ? 'bg-purple-600 text-white'
                    : 'bg-white border hover:border-purple-300'
                }`}
              >
                Grade {grade}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>

    {/* Fee Category Filters */}
    <div>
      <label className="flex items-center gap-2 mb-3">
        <input
          type="checkbox"
          checked={settings.enableCategoryFilter || false}
          onChange={(e) => updateSetting('enableCategoryFilter', e.target.checked)}
          className="w-4 h-4 rounded"
        />
        <span className="font-semibold">Filter by Fee Category</span>
      </label>
      
      {settings.enableCategoryFilter && (
        <div className="bg-gray-50 rounded-xl p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {FEE_CATEGORIES.map(category => (
              <label
                key={category}
                className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${
                  settings.selectedCategories?.includes(category)
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={settings.selectedCategories?.includes(category)}
                  onChange={() => toggleArrayItem('selectedCategories', category)}
                  className="w-4 h-4 rounded"
                />
                <span className="text-sm capitalize">{category}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>

    {/* Payment Method Filters */}
    <div>
      <label className="flex items-center gap-2 mb-3">
        <input
          type="checkbox"
          checked={settings.enablePaymentMethodFilter || false}
          onChange={(e) => updateSetting('enablePaymentMethodFilter', e.target.checked)}
          className="w-4 h-4 rounded"
        />
        <span className="font-semibold">Filter by Payment Method</span>
      </label>
      
      {settings.enablePaymentMethodFilter && (
        <div className="bg-gray-50 rounded-xl p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {PAYMENT_METHODS.map(method => (
              <label
                key={method}
                className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${
                  settings.selectedPaymentMethods?.includes(method)
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={settings.selectedPaymentMethods?.includes(method)}
                  onChange={() => toggleArrayItem('selectedPaymentMethods', method)}
                  className="w-4 h-4 rounded"
                />
                <span className="text-sm capitalize">{method.replace('_', ' ')}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  </div>
)}

{/* Advanced Options Tab */}
{activeTab === 'advanced' && (
  <div className="space-y-6">
    {/* Additional Generation Options */}
    <div className="space-y-3">
      <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
        <div>
          <p className="font-medium text-gray-900">Generate for Partial Payments</p>
          <p className="text-sm text-gray-600">Create receipts even if payment is partial</p>
        </div>
        <input
          type="checkbox"
          checked={settings.generateOnPartialPayment || false}
          onChange={(e) => updateSetting('generateOnPartialPayment', e.target.checked)}
          className="w-4 h-4 rounded"
        />
      </label>

      <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
        <div>
          <p className="font-medium text-gray-900">Generate Duplicate for Parent</p>
          <p className="text-sm text-gray-600">Create a separate copy for parents</p>
        </div>
        <input
          type="checkbox"
          checked={settings.generateDuplicateForParent || false}
          onChange={(e) => updateSetting('generateDuplicateForParent', e.target.checked)}
          className="w-4 h-4 rounded"
        />
      </label>

      <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
        <div>
          <p className="font-medium text-gray-900">Email Receipt to Parent</p>
          <p className="text-sm text-gray-600">Automatically send via email</p>
        </div>
        <input
          type="checkbox"
          checked={settings.emailReceiptToParent || false}
          onChange={(e) => updateSetting('emailReceiptToParent', e.target.checked)}
          className="w-4 h-4 rounded"
        />
      </label>

      <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
        <div>
          <p className="font-medium text-gray-900">SMS Receipt to Parent</p>
          <p className="text-sm text-gray-600">Send SMS notification with receipt link</p>
        </div>
        <input
          type="checkbox"
          checked={settings.smsReceiptToParent || false}
          onChange={(e) => updateSetting('smsReceiptToParent', e.target.checked)}
          className="w-4 h-4 rounded"
        />
      </label>
    </div>
  </div>
)}
```

### Phase 3: Template Preview Component
**File:** `src/components/admin/ReceiptTemplatePreview.tsx`

Create a component that renders the selected template with sample data:

```typescript
import React from 'react';
import { TemplateDesigner } from '../../../components/dashboard/academics/TemplateDesigner';

interface ReceiptTemplatePreviewProps {
  template: { id: string; name: string; elements: any[] } | null;
  onClose: () => void;
}

export const ReceiptTemplatePreview: React.FC<ReceiptTemplatePreviewProps> = ({
  template,
  onClose
}) => {
  if (!template) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Receipt Template Preview</h2>
            <p className="text-sm text-blue-100">{template.name}</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Preview */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)] bg-gray-100">
          <div className="bg-white shadow-lg">
            <TemplateDesigner
              initialElements={template.elements}
              onSave={() => {}}
              readOnly={true}
              templateName={template.name}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t bg-gray-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};
```

### Phase 4: Update AdminReceipts & ReceiptsDashboard

Update `AdminReceipts.tsx` to save template to settings:

```typescript
const handleTemplateSelected = async (template: { id: string; name: string; elements: any[] }) => {
  setSelectedTemplate(template);
  setTemplateSelectionMode(false);
  
  // Save to settings
  if (user?.schoolId && user?.uid) {
    try {
      await updateSelectedTemplate(
        user.schoolId,
        template.id,
        template.name,
        user.uid
      );
      toast.success('Receipt template updated in settings!');
    } catch (error) {
      console.error('Error updating template:', error);
      toast.error('Failed to update template settings');
    }
  }
};
```

Update `ReceiptsDashboard.tsx` to add:
1. Settings button in header
2. Template preview button
3. Settings modal
4. Load settings on mount

### Phase 5: Automatic Receipt Generation Service
**File:** `src/services/receiptGenerationService.ts`

Create service that:
1. Monitors payment events
2. Checks settings to determine if receipt should be generated
3. Applies template to generate receipt PDF/HTML
4. Stores receipt in Firebase
5. Sends email/SMS if configured

```typescript
export const generateReceiptFromPayment = async (
  paymentData: ReceiptGenerationRequest,
  template: { id: string; elements: any[] },
  settings: ReceiptSettings
): Promise<ReceiptGenerationResult> => {
  // 1. Check if should generate
  if (!shouldGenerateReceipt(settings, paymentData)) {
    return { success: false, error: 'Does not meet generation criteria' };
  }

  // 2. Generate receipt number
  const receiptNumber = await incrementReceiptNumber(paymentData.schoolId);
  const formattedNumber = generateReceiptNumber(settings, receiptNumber);

  // 3. Apply template and generate PDF/HTML
  const receiptHtml = applyTemplateToReceipt(template, paymentData, formattedNumber);

  // 4. Save to Firebase
  const receiptId = await saveReceiptToFirebase({
    ...paymentData,
    receiptNumber: formattedNumber,
    templateId: template.id,
    html: receiptHtml,
  });

  // 5. Send notifications if enabled
  if (settings.emailReceiptToParent && paymentData.parentEmail) {
    await sendReceiptEmail(paymentData.parentEmail, receiptHtml);
  }

  if (settings.smsReceiptToParent && paymentData.parentPhone) {
    await sendReceiptSMS(paymentData.parentPhone, receiptId);
  }

  return {
    success: true,
    receiptId,
    receiptNumber: formattedNumber,
    generatedAt: new Date(),
  };
};
```

## Database Schema

### Collection: `receiptSettings`
```javascript
{
  id: "auto-generated",
  schoolId: "school-123",
  selectedTemplateId: "template-456",
  selectedTemplateName: "Standard Receipt",
  autoGenerateEnabled: true,
  generationMode: "selective",
  selectedGrades: [1, 2, 3],
  selectedCategories: ["tuition", "exam"],
  receiptNumberPrefix: "REC-",
  receiptNumberCurrent: 1543,
  createdAt: "2025-11-13T...",
  updatedAt: "2025-11-13T...",
  isActive: true
}
```

### Collection: `receipts` (Generated Receipts)
```javascript
{
  id: "auto-generated",
  schoolId: "school-123",
  receiptNumber: "REC-001543",
  templateId: "template-456",
  studentId: "student-789",
  studentName: "John Doe",
  amount: 5000,
  currency: "USD",
  feeCategory: "tuition",
  paymentMethod: "cash",
  paymentDate: "2025-11-13",
  collectorId: "user-321",
  collectorName: "Jane Admin",
  htmlContent: "<html>...</html>",
  pdfUrl: "https://storage.../receipt-001543.pdf",
  status: "generated",
  emailSent: true,
  smsSent: false,
  createdAt: "2025-11-13T...",
}
```

## Integration with Payment System

Add to payment processing logic:

```typescript
// After successful payment
if (paymentSuccess) {
  const settings = await getReceiptSettings(schoolId);
  
  if (settings && settings.autoGenerateEnabled) {
    const template = await getTemplate(settings.selectedTemplateId);
    
    const result = await generateReceiptFromPayment(
      {
        schoolId,
        studentId,
        studentName,
        paymentId,
        amount,
        currency,
        feeCategory,
        feeName,
        paymentMethod,
        paymentDate: new Date(),
        collectorId: currentUserId,
        collectorName: currentUserName,
      },
      template,
      settings
    );
    
    if (result.success) {
      console.log('Receipt generated:', result.receiptNumber);
    }
  }
}
```

## User Guide

### For Administrators:

1. **Select Template:**
   - Navigate to Receipts page
   - Click "Select Receipt Template"
   - Browse Designer Template Library
   - Click "Select Template" on desired template

2. **Configure Settings:**
   - Click "⚙️ Settings" button
   - Configure generation rules:
     - **All Payments:** Generate for every payment
     - **Amount Threshold:** Set min/max amounts
     - **Selective:** Use filters for grades, categories, etc.
   - Set receipt numbering format
   - Enable/disable notifications
   - Save settings

3. **Preview Template:**
   - Click "👁️ Preview" on selected template
   - View how receipts will look
   - Close preview when satisfied

4. **Auto-Generation:**
   - Once configured, receipts generate automatically
   - View generated receipts in receipts list
   - Export, print, or void as needed

## Testing Checklist

- [ ] Template selection saves to settings
- [ ] Settings modal loads existing settings
- [ ] All generation modes work correctly
- [ ] Filters apply properly in selective mode
- [ ] Receipt numbering increments correctly
- [ ] Template preview displays correctly
- [ ] Auto-generation triggers on payment
- [ ] Generated receipts use selected template
- [ ] Email/SMS notifications send when enabled
- [ ] Receipt list shows generated receipts

## Future Enhancements

1. **Template Variables:** Dynamic fields in templates (${studentName}, ${amount})
2. **Batch Generation:** Generate receipts for multiple payments
3. **Receipt Customization:** Per-category template assignment
4. **Analytics:** Receipt generation statistics
5. **Audit Trail:** Track all receipt generation events
6. **Print Queue:** Bulk printing of receipts

---

**Status:** Foundation Complete - Requires Phase 2-5 Implementation  
**Priority:** High  
**Estimated Completion:** 2-3 days for full implementation
