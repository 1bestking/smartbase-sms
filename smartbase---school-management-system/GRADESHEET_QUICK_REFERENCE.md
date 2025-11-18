# 📖 Grade Sheet System - Quick Reference Guide

## 🚀 **How to Use the New Features**

---

## For **Students & Parents**

### **1. Verify Your Grade Sheet:**

**Option A: Scan QR Code (Recommended)**
```
1. Open your phone camera
2. Point at QR code on grade sheet
3. Tap the notification/link that appears
4. Enter your 6-digit PIN
5. View your verified grade sheet!
```

**Option B: Manual Entry**
```
1. Go to: [school-url]/verify-grade
2. Click "Enter PIN Manually"
3. Type your 6-digit PIN
4. Click "Verify Grade Sheet"
5. View your verified grade sheet!
```

**Your PIN:**
- Provided by your school when grades are published
- 6 characters (letters and numbers)
- Case-sensitive
- Keep it secure!

---

## For **Teachers**

### **Publishing Grades:**

```typescript
// 1. Grades are published by admin
// 2. System auto-generates:
//    - Verification PIN (sent to student/parent)
//    - QR code URL
//    - Secure PDF with watermark
```

**Nothing changes in your workflow!** Continue entering grades in the Master Grade Sheet as usual.

---

## For **Admins**

### **1. Publish Grades (Generates QR Codes Automatically)**

```typescript
import { extractStudentGrades, batchPublishGrades } from '@/utils/gradePublicationService';

// Extract grades from master sheet
const publishedGrades = extractStudentGrades(
  masterSheet,
  template,
  {
    includeAttendance: true,
    includeRemarks: true,
    notifyParents: true,
  }
);

// Publish to students
await batchPublishGrades(publishedGrades, true);
```

**Result:**
- Each student gets a `PublishedGradeSheet` with:
  - Unique verification PIN
  - QR code URL
  - Digital signature
  - 1-year expiry (auto-set)

---

### **2. Generate Secure PDF with Watermark**

```typescript
import { generateSecurePDF, downloadPDF } from '@/utils/enhancedPDFGenerator';

// Generate official PDF
const pdf = await generateSecurePDF(
  gradeSheet,
  'SMARTBASE Academy',
  schoolLogoBase64,
  {
    pdfType: 'official',         // or 'transcript', 'preview', 'archive'
    downloadedBy: studentName,
    addWatermark: true,          // OFFICIAL COPY watermark
    addQRCode: true,             // QR code in PDF
    addSecurityFooter: true,     // PIN & signature info
  }
);

// Download to user's device
downloadPDF(pdf, `GradeSheet_${studentName}.pdf`);
```

**PDF Features:**
- ✅ "OFFICIAL COPY" watermark (diagonal, repeated 3x)
- ✅ QR code embedded (top right)
- ✅ Security footer with PIN, document ID, signature
- ✅ Download timestamp
- ✅ "Issued to: [Name]" tracking

---

### **3. Revoke a Grade Sheet (If Incorrect)**

```typescript
// Update in database
await gradeAPI.revokeGradeSheet({
  gradeSheetId: 'gs-001',
  revokedBy: 'admin-123',
  revokedReason: 'Incorrect data - awaiting correction',
});
```

**Result:**
- Grade sheet marked as `isRevoked: true`
- Verification attempts show "REVOKED" message
- Students cannot view or download
- Admins see revocation reason

---

### **4. Check Verification Analytics**

```typescript
// Get grade sheet with tracking data
const gradeSheet = await gradeAPI.getPublishedGrade('gs-001');

console.log('Verifications:', gradeSheet.verificationCount);
console.log('Downloads:', gradeSheet.downloadCount);
console.log('Last verified:', gradeSheet.lastVerifiedAt);
```

**Track:**
- How many times a grade sheet was verified
- How many times PDF was downloaded
- Last verification/download timestamp
- Who downloaded it

---

## For **Developers**

### **Key Files:**

```
components/
├── public/
│   └── PublicGradeVerification.tsx    # Public verification page
└── dashboard/
    └── StudentGradeView.tsx           # Student grade viewer

utils/
├── gradePublicationService.ts         # QR generation, decoding
└── enhancedPDFGenerator.ts            # PDF with watermarks

types.ts                                # Updated grade sheet types
App.tsx                                 # Routing for /verify-grade
```

---

### **API Functions:**

#### **QR Code Utilities:**

```typescript
import { 
  decodeQRCodeData, 
  isQRCodeExpired 
} from '@/utils/gradePublicationService';

// Decode QR code from URL parameter
const decoded = decodeQRCodeData(qrCodeParam);
// Returns: { studentId, gradeSheetId, timestamp, schoolId, version }

// Check if expired (default: 365 days)
const expired = isQRCodeExpired(decoded.timestamp);
// Returns: true/false
```

#### **PDF Generation:**

```typescript
import { 
  generateSecurePDF,
  generatePreviewPDF,
  generateTranscriptPDF,
  getPDFBlob,
  getPDFBase64,
  downloadPDF 
} from '@/utils/enhancedPDFGenerator';

// Generate official PDF
const pdf = await generateSecurePDF(gradeSheet, schoolName, logo);

// Generate preview (watermarked "PREVIEW ONLY")
const previewPDF = await generatePreviewPDF(gradeSheet, schoolName);

// Get as blob (for email attachment)
const blob = getPDFBlob(pdf);

// Get as base64 (for embedding)
const base64 = getPDFBase64(pdf);

// Download
downloadPDF(pdf, 'GradeSheet.pdf');
```

---

### **Type Definitions:**

```typescript
interface PublishedGradeSheet {
  // Core data
  id: string;
  studentId: string;
  studentName: string;
  academicTerm: string;
  academicYear: string;
  gradeData: {...};
  
  // Security
  verificationPin: string;
  verificationQRCode: string;
  digitalSignature: string;
  
  // NEW: Expiry & Revocation
  expiresAt?: string;
  isRevoked: boolean;
  revokedAt?: string;
  revokedBy?: string;
  revokedReason?: string;
  
  // NEW: Analytics
  verificationCount?: number;
  lastVerifiedAt?: string;
  downloadCount?: number;
  lastDownloadedAt?: string;
}

interface PDFSecurityOptions {
  addWatermark: boolean;
  watermarkConfig?: Partial<WatermarkOptions>;
  addQRCode: boolean;
  addSecurityFooter: boolean;
  addMetadata: boolean;
  pdfType: 'official' | 'transcript' | 'preview' | 'archive';
  downloadedBy?: string;
  downloadedAt?: string;
}
```

---

## **Common Workflows**

### **Workflow 1: Publish Grades → Generate PDFs**

```typescript
// 1. Admin publishes grades (in admin dashboard)
const publishedGrades = extractStudentGrades(masterSheet, template, options);
await batchPublishGrades(publishedGrades);

// 2. For each student, generate PDF
for (const gradeSheet of publishedGrades) {
  const pdf = await generateSecurePDF(
    gradeSheet,
    'SMARTBASE Academy',
    schoolLogo
  );
  
  // Email to parent with PDF attachment
  await emailService.send({
    to: parent.email,
    subject: `Grade Sheet Published - ${gradeSheet.academicTerm}`,
    attachment: getPDFBlob(pdf),
  });
}
```

---

### **Workflow 2: Student Scans QR Code**

```typescript
// 1. QR code URL: https://school.com/verify-grade?code=ABC123XYZ
// 2. App.tsx detects /verify-grade route
// 3. Renders PublicGradeVerification component with code param
// 4. Component auto-decodes QR code
const decoded = decodeQRCodeData(codeParam);

// 5. User enters PIN
// 6. Verify against API
const gradeSheet = await gradeAPI.verifyPublishedGrade({
  gradeSheetId: decoded.gradeSheetId,
  studentId: decoded.studentId,
  pin: userPin,
});

// 7. Display grade sheet (if valid)
// 8. Increment verification count
await gradeAPI.incrementVerificationCount(gradeSheet.id);
```

---

### **Workflow 3: Admin Revokes Incorrect Grade**

```typescript
// 1. Admin realizes grade sheet has error
await gradeAPI.revokeGradeSheet({
  gradeSheetId: 'gs-001',
  revokedBy: currentAdmin.id,
  revokedReason: 'Data entry error - will republish',
});

// 2. Verification attempts now show "REVOKED" status

// 3. Admin corrects master sheet and republishes
// (generates new grade sheet with new PIN/QR code)
```

---

## **Security Best Practices**

### **For Admins:**
1. ✅ Always notify parents when grades are published
2. ✅ Include verification PIN in notification (securely)
3. ✅ Revoke grade sheets immediately if errors found
4. ✅ Monitor verification count for anomalies
5. ✅ Generate "official" PDFs only for final grades
6. ✅ Use "preview" PDFs for drafts

### **For Students/Parents:**
1. ✅ Keep your PIN confidential
2. ✅ Verify grade sheet authenticity via QR scan
3. ✅ Download PDF for your records
4. ✅ Report suspicious activity to school
5. ✅ Check expiry date on old grade sheets

### **For Developers:**
1. ✅ Never log PINs or sensitive data
2. ✅ Implement rate limiting on verification endpoint
3. ✅ Track failed verification attempts
4. ✅ Use HTTPS for all verification requests
5. ✅ Validate QR code timestamp on server
6. ✅ Add IP tracking to audit logs

---

## **Testing**

### **Manual Test:**
```bash
# 1. Generate a grade sheet with QR code
# 2. Scan QR code with phone
# 3. Should open: [your-domain]/verify-grade?code=XXX
# 4. Enter PIN
# 5. Should see grade sheet (if valid)
# 6. Try wrong PIN (should fail)
# 7. Try expired QR (should warn)
# 8. Try revoked grade (should error)
```

### **Unit Tests (Example):**
```typescript
describe('QR Code Utils', () => {
  it('should decode valid QR code', () => {
    const encoded = 'base64_encoded_data';
    const decoded = decodeQRCodeData(encoded);
    expect(decoded).toBeTruthy();
    expect(decoded.studentId).toBe('student-001');
  });

  it('should detect expired QR codes', () => {
    const oldTimestamp = Date.now() - (366 * 24 * 60 * 60 * 1000); // 366 days
    expect(isQRCodeExpired(oldTimestamp)).toBe(true);
  });
});
```

---

## **Troubleshooting**

### **Problem: QR code doesn't open anything**
**Solution:** Make sure QR code URL is correct format:
```
https://[your-domain]/verify-grade?code=[base64_encoded_data]
```

---

### **Problem: "Invalid QR code" error**
**Possible causes:**
1. QR code is corrupted
2. Base64 decoding failed
3. QR code format changed

**Solution:** Regenerate QR code from admin panel

---

### **Problem: "Grade sheet expired"**
**Cause:** Grade sheet older than 1 year (or custom expiry)

**Solution:** 
1. Check `expiresAt` field
2. Contact school for updated grade sheet
3. Admin can republish with new expiry

---

### **Problem: Watermark not showing in PDF**
**Possible causes:**
1. `addWatermark` is false
2. Opacity too low
3. PDF viewer doesn't support transparency

**Solution:**
```typescript
const pdf = await generateSecurePDF(gradeSheet, schoolName, logo, {
  addWatermark: true,
  watermarkConfig: {
    opacity: 0.2,  // Increase if not visible
    fontSize: 50,   // Increase for larger watermark
  },
});
```

---

## **FAQ**

**Q: How long do grade sheets last?**  
A: By default, 1 year. Configurable via `expiresAt` field.

**Q: Can I verify without a QR code?**  
A: Yes! Use "Enter PIN Manually" option on verification page.

**Q: What if I lose my PIN?**  
A: Contact your school. They can look it up in the admin panel.

**Q: Can employers verify grades?**  
A: Yes! Share the QR code or PIN. No login required.

**Q: Are PDFs tamper-proof?**  
A: Yes. Digital signature in metadata + watermark + QR code.

**Q: Can I print the grade sheet?**  
A: Yes. PDF is print-ready with all security features.

**Q: What happens if grade sheet is revoked?**  
A: Verification shows "REVOKED" message with reason.

---

## **Support**

### **For Users:**
- Scan QR code issues → Contact school IT
- Forgot PIN → Contact school admin
- Grade discrepancies → Contact school office

### **For Developers:**
- API integration help → See `/services/api.ts`
- Type definitions → See `types.ts`
- PDF customization → See `enhancedPDFGenerator.ts`

---

**Last Updated:** October 17, 2025  
**Version:** 2.0.0  
**Status:** Production Ready
