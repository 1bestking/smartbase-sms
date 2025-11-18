# Student Profile Modal - Visual Guide

## 🎨 User Interface Overview

This document provides a visual walkthrough of the Student Profile Modal feature.

---

## 1. 🖱️ Accessing the Profile

### Super Admin View
**Location**: User Management Page

```
┌─────────────────────────────────────────────────────────────┐
│ Name Column                                                 │
├─────────────────────────────────────────────────────────────┤
│ John Doe         ← CLICKABLE (Purple, underlines on hover) │
│ Jane Smith       ← CLICKABLE                                │
│ Mr. Thompson     ← NOT clickable (Teacher)                  │
│ Emily Johnson    ← CLICKABLE (Student)                      │
└─────────────────────────────────────────────────────────────┘
```

### Registration Operator View
**Location**: User Management Page

```
┌──────────────────────────────────────────────────────────────────┐
│ Name Column            │ Actions Column                         │
├────────────────────────┼────────────────────────────────────────┤
│ John Doe (clickable)   │ [View Profile] [Edit] [Delete]        │
│ Jane Smith (clickable) │ [View Profile] [Edit] [Delete]        │
│ Mr. Thompson          │               [Edit] [Delete]          │
└──────────────────────────────────────────────────────────────────┘
```

---

## 2. 📋 Modal Structure

### Full Modal Layout
```
╔══════════════════════════════════════════════════════════════════╗
║  HEADER (Purple-Indigo Gradient)                            [X]  ║
║  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━     ║
║  John Doe                                                        ║
║  📧 john.doe@school.com  🏫 Central High  🆔 ID: abcd1234...    ║
╠══════════════════════════════════════════════════════════════════╣
║  TABS                                                            ║
║  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━     ║
║  [Grade Sheet] [Attendance] [Payment Track]                     ║
╠══════════════════════════════════════════════════════════════════╣
║  CONTENT AREA (Scrollable)                                      ║
║  ┌────────────────────────────────────────────────────────┐    ║
║  │                                                          │    ║
║  │  Tab content appears here...                            │    ║
║  │                                                          │    ║
║  │  [Statistics cards or data tables]                      │    ║
║  │                                                          │    ║
║  └────────────────────────────────────────────────────────┘    ║
╠══════════════════════════════════════════════════════════════════╣
║  FOOTER                                                          ║
║                                            [Close]               ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 3. 📊 Tab 1: Grade Sheet

### Layout
```
┌────────────────────────────────────────────────────────────┐
│ Grade Submissions                                          │
│ Recent grade submissions containing this student's data    │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  ┌──────────────────────────────────────────┐            │
│  │ Mathematics                 Oct 30, 2025  │            │
│  │ Teacher: Mr. Johnson                      │            │
│  │ ────────────────────────────────────────  │            │
│  │ Submission ID: a1b2c3d4e5f6...            │            │
│  └──────────────────────────────────────────┘            │
│                                                            │
│  ┌──────────────────────────────────────────┐            │
│  │ Science                     Oct 28, 2025  │            │
│  │ Teacher: Ms. Davis                        │            │
│  │ ────────────────────────────────────────  │            │
│  │ Submission ID: b2c3d4e5f6g7...            │            │
│  └──────────────────────────────────────────┘            │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

### Empty State
```
┌────────────────────────────────────────────────────────────┐
│                                                            │
│                       📄                                   │
│                                                            │
│           No grade submissions found                       │
│                                                            │
│  Grade submissions will appear here once teachers          │
│  submit them                                               │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

---

## 4. ✅ Tab 2: Attendance

### Statistics Dashboard
```
┌──────────────────────────────────────────────────────────────┐
│  Statistics                                                  │
├──────────┬──────────┬──────────┬──────────┬────────────────┤
│ 📊 Total │ ✅ Present│ ❌ Absent │ ⏰ Late   │ 📈 Attendance  │
│   120    │    110   │     5    │    5     │      92%       │
│  (blue)  │  (green) │   (red)  │ (yellow) │   (purple)     │
└──────────┴──────────┴──────────┴──────────┴────────────────┘
```

### Records Table
```
┌────────────────────────────────────────────────────────────┐
│ Attendance Records                                         │
│ Last 100 attendance records                                │
├────────────┬────────────────┬─────────────────────────────┤
│ Date       │ Status         │ Marked By                   │
├────────────┼────────────────┼─────────────────────────────┤
│ 2025-10-30 │ [Present]      │ Mr. Smith                   │
│ 2025-10-29 │ [Late]         │ Ms. Johnson                 │
│ 2025-10-28 │ [Present]      │ Mr. Smith                   │
│ 2025-10-27 │ [Excused]      │ System                      │
│ 2025-10-26 │ [Absent]       │ Ms. Johnson                 │
│    ...     │     ...        │    ...                      │
└────────────┴────────────────┴─────────────────────────────┘

Status Badge Colors:
🟢 Green   = Present
🔴 Red     = Absent  
🟡 Yellow  = Late
🔵 Blue    = Excused
```

---

## 5. 💰 Tab 3: Payment Track

### Financial Statistics
```
┌─────────────────────────────────────────────────────────────┐
│  Financial Overview                                         │
├────────────┬───────────┬────────────┬────────────────────────┤
│ 💵 Total   │ ✅ Paid   │ ⏳ Pending │ ⚠️ Overdue            │
│  $2,500.00 │ $2,000.00 │  $400.00   │     $100.00           │
│  (indigo)  │  (green)  │  (yellow)  │      (red)            │
└────────────┴───────────┴────────────┴────────────────────────┘
```

### Payment History Table
```
┌──────────────────────────────────────────────────────────────────────────┐
│ Payment History                                                          │
│ All payment transactions                                                 │
├─────────────┬─────────┬─────────────┬──────────┬──────────┬─────────────┤
│ Fee Name    │ Amount  │ Status      │ Due Date │ Paid Date│ Method      │
├─────────────┼─────────┼─────────────┼──────────┼──────────┼─────────────┤
│ Tuition Fee │ $500.00 │ [Completed] │ 09/01/25 │ 08/28/25 │ Bank Trans. │
│ Lab Fee     │  $50.00 │ [Pending]   │ 10/15/25 │    -     │     -       │
│ Library Fee │  $25.00 │ [Completed] │ 09/15/25 │ 09/14/25 │ Cash        │
│ Sports Fee  │  $75.00 │ [Overdue]   │ 10/01/25 │    -     │     -       │
│     ...     │   ...   │    ...      │   ...    │   ...    │    ...      │
└─────────────┴─────────┴─────────────┴──────────┴──────────┴─────────────┘

Status Badge Colors:
🟢 Green   = Completed
🟡 Yellow  = Pending
🔴 Red     = Overdue (past due date)
⚪ Gray    = Refunded
```

---

## 6. 🎨 Color Palette

### Primary Colors
```
Purple (#7C3AED)   ████████  Super Admin Actions
Indigo (#4F46E5)   ████████  Gradients, Accents
Blue   (#2563EB)   ████████  Operator Actions, Info
```

### Status Colors
```
Green  (#16A34A)   ████████  Success, Present, Paid
Red    (#DC2626)   ████████  Error, Absent, Overdue
Yellow (#CA8A04)   ████████  Warning, Late, Pending
Gray   (#6B7280)   ████████  Neutral, Inactive
```

---

## 7. 📱 Responsive Design

### Desktop (1920px+)
```
┌─────────────────────────────────────────────────────────┐
│                    WIDE MODAL                           │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Statistics in a row (5 cards)                  │   │
│  └─────────────────────────────────────────────────┘   │
│  Full-width table with all columns visible              │
└─────────────────────────────────────────────────────────┘
```

### Tablet (768px - 1024px)
```
┌────────────────────────────────────┐
│        MEDIUM MODAL                │
│  ┌──────────┬──────────┐          │
│  │ Stat 1   │ Stat 2   │          │
│  ├──────────┼──────────┤          │
│  │ Stat 3   │ Stat 4   │          │
│  └──────────┴──────────┘          │
│  Table scrolls horizontally        │
└────────────────────────────────────┘
```

### Mobile (< 768px)
```
┌──────────────────────┐
│   COMPACT MODAL      │
│  ┌────────────────┐  │
│  │  Stat 1        │  │
│  ├────────────────┤  │
│  │  Stat 2        │  │
│  ├────────────────┤  │
│  │  Stat 3        │  │
│  └────────────────┘  │
│  Single column       │
│  Swipe tables        │
└──────────────────────┘
```

---

## 8. 🎬 Animations & Transitions

### Opening Modal
```
1. Click student name
   ↓
2. Background darkens (fade in 200ms)
   ↓
3. Modal slides up from center (300ms)
   ↓
4. Loading spinner appears
   ↓
5. Data fades in when loaded
```

### Switching Tabs
```
1. Click tab
   ↓
2. Tab border animates to new position
   ↓
3. Old content fades out (150ms)
   ↓
4. Loading spinner (if needed)
   ↓
5. New content fades in (200ms)
```

### Hover Effects
```
Student Name:
  Default → Hover
  Text    → Text + Underline
  Normal  → Pointer cursor

Buttons:
  Default → Hover
  Opacity → Slightly lighter
  Scale   → Slightly larger (1.02x)
```

---

## 9. 🔍 Details & Polish

### Typography Hierarchy
```
Student Name:     32px  Bold    Purple/White
Section Headers:  20px  Bold    Gray-900
Tab Labels:       14px  Medium  Gray-600/Purple
Body Text:        14px  Regular Gray-700
Small Labels:     12px  Regular Gray-500
Status Badges:    12px  Bold    Colored
```

### Spacing System
```
Modal Padding:     24px  (6 units)
Card Gaps:         16px  (4 units)
Button Padding:    12px 24px
Icon Size:         20px (w-5 h-5)
Border Radius:     8px  (rounded-lg)
Badge Radius:      16px (rounded-full)
```

### Shadow System
```
Modal:          shadow-2xl (Large, dramatic)
Cards:          shadow-sm  (Subtle)
Hover Cards:    shadow-md  (Medium on hover)
```

---

## 10. ✨ Special Features

### Empty State Icons
```
Grade Sheet:   📄  Document icon (w-16 h-16)
Attendance:    📋  Clipboard icon
Payments:      💰  Money/Wallet icon
```

### Loading State
```
        ◐ ◓ ◑ ◒  Spinning animation
    Loading data...
```

### Status Badges
```
┌─────────────┐
│  [Present]  │  ← Rounded pill shape
└─────────────┘
   Small text, bold, colored background
```

---

## 11. 🎯 User Flow Diagram

```
User Management Page
        │
        ├─ See Student in List
        │
        ├─ Hover over Name
        │    └─ Name underlines (visual feedback)
        │
        ├─ Click Name/Profile Button
        │
        └─ Modal Opens
             │
             ├─ View Grade Sheet (default)
             │    └─ See recent submissions
             │
             ├─ Click Attendance Tab
             │    ├─ Stats cards appear
             │    └─ Records table loads
             │
             ├─ Click Payment Track Tab
             │    ├─ Financial stats appear
             │    └─ Payment history loads
             │
             └─ Close Modal
                  ├─ Click X button
                  ├─ Click Close button
                  └─ Press Escape key
```

---

## 12. 📸 Screenshot Placeholders

> **Note**: Capture actual screenshots and replace these placeholders

### 1. Student Name - Super Admin View
```
[SCREENSHOT: User table with purple clickable student names]
File: student-profile-super-admin-table.png
```

### 2. Student Name - Operator View  
```
[SCREENSHOT: User table with blue names and View Profile button]
File: student-profile-operator-table.png
```

### 3. Modal - Grade Sheet Tab
```
[SCREENSHOT: Full modal showing grade submissions]
File: student-profile-grades-tab.png
```

### 4. Modal - Attendance Tab
```
[SCREENSHOT: Attendance stats and records table]
File: student-profile-attendance-tab.png
```

### 5. Modal - Payment Track Tab
```
[SCREENSHOT: Financial stats and payment history]
File: student-profile-payments-tab.png
```

### 6. Empty State Example
```
[SCREENSHOT: Empty state with icon and message]
File: student-profile-empty-state.png
```

### 7. Loading State
```
[SCREENSHOT: Modal with loading spinner]
File: student-profile-loading.png
```

### 8. Mobile View
```
[SCREENSHOT: Modal on mobile device]
File: student-profile-mobile.png
```

---

## 13. 🎨 Figma/Design Assets

If you're creating design documentation:

1. **Modal Header Component**
   - Purple-indigo gradient background
   - Student info layout
   - Close button

2. **Tab Navigation Component**
   - Three tabs with active state
   - Underline animation

3. **Statistics Card Component**
   - Gradient background variants
   - Number display
   - Label text

4. **Data Table Component**
   - Header row styling
   - Data row layout
   - Status badge variants

5. **Empty State Component**
   - Icon placeholder
   - Message text
   - Hint text

---

## 🎓 Conclusion

This visual guide provides a comprehensive overview of the Student Profile Modal's appearance and behavior. Use this document alongside the technical documentation for complete understanding of the feature.

**For Designers**: Use this as a reference for maintaining visual consistency
**For Developers**: Use this to understand the intended user experience
**For Testers**: Use this to verify the implementation matches the design

---

**Need the actual screenshots?** Run the application and capture them following the placeholders above! 📸
