# Financial Integrity System - Deployment Checklist

Use this checklist to ensure all components are properly set up and tested before going live.

## ✅ Pre-Deployment Checklist

### 1. Dependencies Installation
- [ ] `crypto-js` installed
- [ ] `@types/crypto-js` installed
- [ ] Run `npm install` to verify all dependencies

```bash
npm install
```

### 2. Component Files Created
- [ ] `src/services/financialAudit.ts` ✓
- [ ] `src/services/financialAuditService.ts` ✓ (existing)
- [ ] `src/types/financialAudit.ts` ✓
- [ ] `src/components/admin/AuditTrailViewer.tsx` ✓
- [ ] `src/components/admin/ReconciliationDashboard.tsx` ✓
- [ ] `src/components/admin/FraudAlertsDashboard.tsx` ✓
- [ ] `src/pages/AdminFinancialPage.tsx` ✓ (updated)

### 3. Import Path Verification
Check that all imports use the correct path alias (`@/` or relative paths):

- [ ] Verify imports in `AuditTrailViewer.tsx`
- [ ] Verify imports in `ReconciliationDashboard.tsx`
- [ ] Verify imports in `FraudAlertsDashboard.tsx`
- [ ] Verify imports in `AdminFinancialPage.tsx`

If you see import errors, update `@/` to `../` or vice versa based on your tsconfig.json

### 4. TypeScript Compilation
- [ ] Run TypeScript compiler to check for errors

```bash
npm run build
# or
npx tsc --noEmit
```

Fix any type errors before proceeding.

---

## 🔥 Firebase Setup

### 1. Firestore Composite Indexes

Create indexes in Firebase Console (or use CLI):

**Option A: Manual (Firebase Console)**
- [ ] Go to Firebase Console → Firestore Database → Indexes
- [ ] Create all indexes from `FIRESTORE_SETUP.md`
- [ ] Wait for all indexes to finish building

**Option B: Automated (Firebase CLI)**
- [ ] Copy `firestore.indexes.json` from `FIRESTORE_SETUP.md` to project root
- [ ] Run: `firebase deploy --only firestore:indexes`
- [ ] Wait for deployment to complete

**Required Collections**:
- [ ] financialAuditLogs (4 indexes)
- [ ] fraudAlerts (3 indexes)
- [ ] officialReceipts (3 indexes)
- [ ] paymentVerifications (2 indexes)
- [ ] reconciliations (2 indexes)
- [ ] approvalWorkflows (2 indexes)

**Total: 16 composite indexes**

### 2. Firestore Security Rules

- [ ] Copy security rules from `FIRESTORE_SETUP.md`
- [ ] Add to your `firestore.rules` file
- [ ] Deploy rules: `firebase deploy --only firestore:rules`
- [ ] Test rules with Firebase Rules Simulator

### 3. Environment Variables (Optional)

Add to `.env.local` if you want custom configuration:

```env
# Optional: Custom hash salt (defaults to 'smartbase-default-salt')
NEXT_PUBLIC_HASH_SALT=your-secret-salt-here

# Optional: App URL for QR code verification links
NEXT_PUBLIC_APP_URL=https://yourapp.com
```

---

## 🧪 Testing Checklist

### 1. Basic Navigation
- [ ] Admin can access Financial Management page
- [ ] Tab navigation works (Overview, Audit Trail, Reconciliation, Fraud)
- [ ] Non-admin users see "Access Denied" message

### 2. Financial Overview Tab
- [ ] Dashboard displays correctly
- [ ] Financial metrics load (revenue, owed, completion rate)
- [ ] Student balances table populated
- [ ] Payment clearing works
- [ ] Receipt generated after clearing

### 3. Audit Trail Tab
- [ ] Audit logs load without errors
- [ ] Filter by transaction type works
- [ ] Expanding log shows details (hash, changes, metadata)
- [ ] Transaction hashes visible
- [ ] Blockchain linking (previousHash) visible

### 4. Reconciliation Tab
- [ ] Date range selector works
- [ ] Reconciliation runs successfully
- [ ] Summary cards display correctly
- [ ] Discrepancies table shows (if any)
- [ ] CSV export works
- [ ] Audit log created for reconciliation

### 5. Fraud Alerts Tab
- [ ] Alerts load (may be empty if no fraud detected yet)
- [ ] Filter by status works
- [ ] Filter by severity works
- [ ] Clicking alert shows detail modal
- [ ] Status update works (investigating, resolved)
- [ ] Stats cards display correctly

### 6. End-to-End Test Scenario

**Test Payment Flow with Full Audit Trail**:

1. [ ] Create a test payment
2. [ ] Verify audit log created (Audit Trail tab)
3. [ ] Verify payment verification record created
4. [ ] Verify receipt generated with:
   - [ ] Receipt number (format: SCH-XXXX-YYYY-000001)
   - [ ] Verification code
   - [ ] QR code data
5. [ ] Check for fraud alerts (if duplicate/large amount)
6. [ ] Run reconciliation to include this payment
7. [ ] Verify all data is consistent

**Test Duplicate Detection**:

1. [ ] Create payment for Student A, amount $500
2. [ ] Wait 2 minutes
3. [ ] Create identical payment for Student A, amount $500
4. [ ] Verify fraud alert created with:
   - [ ] Type: duplicate_payment
   - [ ] Severity: medium
   - [ ] Evidence listed
   - [ ] Confidence score displayed

**Test Large Amount Approval**:

1. [ ] Create payment with amount >= $1,000
2. [ ] Verify approval workflow created
3. [ ] Verify audit log includes "requiresApproval: true"
4. [ ] Check approval notification (if implemented)

---

## 📊 Production Monitoring

### 1. Initial Launch (First 24 Hours)

- [ ] Monitor Firestore read/write usage
- [ ] Check for any error spikes in console
- [ ] Verify indexes are being used (not causing full collection scans)
- [ ] Monitor audit log growth rate
- [ ] Check receipt number sequencing

### 2. Week 1 Monitoring

- [ ] Review fraud alerts for false positives
- [ ] Check reconciliation accuracy
- [ ] Verify audit trail completeness
- [ ] Monitor query performance
- [ ] Review user feedback

### 3. Monthly Tasks

- [ ] Export old audit logs for archival
- [ ] Review fraud alert patterns
- [ ] Run full reconciliation for the month
- [ ] Check Firestore storage costs
- [ ] Review and optimize indexes if needed

---

## 🔧 Configuration Tuning

### Fraud Detection Thresholds

Edit `src/services/financialAuditService.ts`:

**Large Amount Threshold** (default: $1,000):
```typescript
export const requiresApproval = (amount: number, currency: string = 'USD'): boolean => {
  const threshold = 1000; // Change this
  return amount >= threshold;
};
```

**Duplicate Detection Window** (default: 60 minutes):
```typescript
// In checkDuplicatePayment function
const timeWindow = params.timeWindowMinutes || 60; // Change default
```

**High Frequency Threshold** (default: 5 payments/hour):
```typescript
// In performFraudCheck function (financialAudit.ts)
if (recentPayments.length > 5) { // Change this
  flags.push('high_frequency');
}
```

### Receipt Number Format

Default: `SCH-{SCHOOL_CODE}-{YEAR}-{SEQUENCE}`

To customize, edit `generateReceiptNumber()` in `financialAuditService.ts`:

```typescript
return `CUSTOM-${schoolCode}-${year}-${paddedNumber}`;
```

---

## 🚨 Rollback Plan

If issues arise, follow this rollback procedure:

### 1. Disable New Features (Quick Fix)
Update `AdminFinancialPage.tsx` to hide tabs:

```tsx
// Temporarily disable new tabs
{activeTab === 'overview' && <AdminFinancialDashboard />}
{activeTab === 'audit' && <div>Coming Soon</div>}
{activeTab === 'reconciliation' && <div>Coming Soon</div>}
{activeTab === 'fraud' && <div>Coming Soon</div>}
```

### 2. Full Rollback
```bash
git revert <commit-hash>
npm install
npm run build
# Re-deploy application
```

### 3. Data Preservation
- Audit logs remain intact (immutable)
- No data loss from rollback
- Can re-enable features once issues resolved

---

## ✨ Success Criteria

Your deployment is successful when:

- [ ] All 16 Firestore indexes built and active
- [ ] Security rules deployed and tested
- [ ] All tabs load without errors
- [ ] Test payments generate audit logs
- [ ] Receipts issued with sequential numbers
- [ ] Fraud detection creates alerts
- [ ] Reconciliation matches expected results
- [ ] No console errors in production
- [ ] Performance within acceptable limits (<3s load time)
- [ ] User feedback is positive

---

## 📞 Support Resources

**Documentation**:
- `FINANCIAL_INTEGRITY_README.md` - Complete feature documentation
- `FIRESTORE_SETUP.md` - Database setup guide
- `DEPLOYMENT_CHECKLIST.md` - This file

**Logs to Check**:
- Browser console (F12)
- Firebase Console → Firestore → Usage tab
- Firebase Console → Functions → Logs (if using Cloud Functions)

**Common Issues & Solutions**:
- Index errors → Check `FIRESTORE_SETUP.md`
- Permission errors → Verify security rules
- Import errors → Check path aliases in tsconfig.json
- Type errors → Run `npm run build` and fix errors

---

## 🎉 Post-Deployment

Once deployed successfully:

1. [ ] Announce new features to admins
2. [ ] Provide training on:
   - Viewing audit trails
   - Running reconciliations
   - Investigating fraud alerts
3. [ ] Set up monitoring alerts
4. [ ] Schedule regular reconciliations
5. [ ] Document any custom configurations

---

**Deployment Date**: _____________
**Deployed By**: _____________
**Version**: 1.0.0
**Status**: ⏳ In Progress → ✅ Complete

---

**Need Help?**
- Review documentation files
- Check Firebase Console for errors
- Test in development environment first
- Create a backup before deploying to production
