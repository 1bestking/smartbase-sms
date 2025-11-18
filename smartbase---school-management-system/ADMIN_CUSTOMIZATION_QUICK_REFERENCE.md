# 📋 Admin Grade Sheet Customization - Quick Reference

## 🚀 Quick Start

### Access the Feature
```
Admin Dashboard → Grade Sheet Setup → Advanced Customization Tab
```

---

## 🎨 Customization Areas

### 1. Visual (Colors, Fonts, Images)
| Setting | Options | Default |
|---------|---------|---------|
| **Primary Color** | Any hex color | #6366f1 |
| **Secondary Color** | Any hex color | #8b5cf6 |
| **Header Font** | Arial, Times New Roman, Helvetica, Georgia, Verdana | Arial |
| **Body Font** | Arial, Times New Roman, Helvetica, Georgia, Verdana | Arial |
| **Logo Position** | Left, Center, Right, Custom | Left |
| **Logo Size** | 20-200px | 80x80px |
| **Watermark** | Text + Opacity (0-1) + Rotation (-90 to 90) | None |

### 2. Layout (Page Structure)
| Setting | Options | Default |
|---------|---------|---------|
| **Page Size** | A4, Letter, Legal | A4 |
| **Orientation** | Portrait, Landscape | Portrait |
| **Margins** | 0-50mm each side | 20mm all sides |
| **Table Style** | Bordered, Striped, Minimal, Modern | Bordered |
| **Row Height** | 20-60px | 30px |
| **QR Position** | Left, Center, Right | Right |

### 3. Grading (Calculation Logic)
| Setting | Options | Default |
|---------|---------|---------|
| **Calculation Method** | Weighted, Average, Custom Formula | Weighted |
| **Rounding** | Up, Down, Nearest | Nearest |
| **Decimal Places** | 0-4 | 2 |
| **Passing Score** | 0-100 | 50 |
| **Honor Roll** | 0-100 | 85 |
| **Grade Scale** | Custom A-F mapping | Standard A-F |

### 4. Branding (School Identity)
| Setting | Options | Default |
|---------|---------|---------|
| **School Name** | Any text + styling | "Your School Name" |
| **Motto** | Any text + styling | "Excellence in Education" |
| **Security Strip** | Enable/Disable + text | Enabled ("OFFICIAL") |
| **Hologram** | Enable/Disable | Disabled |

---

## 💡 Common Configurations

### Traditional School
```yaml
Visual:
  Primary: Navy (#1e3a8a)
  Logo: Left
  Fonts: Times New Roman
  
Layout:
  Page: A4 Portrait
  Style: Bordered
  
Grading:
  Method: Weighted Average
  Scale: 90-100=A, 80-89=B, 70-79=C, 60-69=D, 0-59=F
```

### Modern School
```yaml
Visual:
  Primary: Teal (#14b8a6)
  Logo: Center
  Fonts: Helvetica
  
Layout:
  Page: Letter Portrait
  Style: Modern
  
Grading:
  Method: Simple Average
  Scale: Custom 7-point
```

### International School
```yaml
Visual:
  Primary: Purple (#8b5cf6)
  Logo: Custom position
  Additional Images: Flag, emblem
  
Layout:
  Page: A4 Landscape
  Style: Striped
  
Grading:
  Method: Custom Formula (IB)
  Scale: 1-7 (IB standard)
```

---

## 🔢 Custom Formula Examples

### Basic Weighted
```
(period1 * 0.2) + (period2 * 0.3) + (exam * 0.5)
```

### Three Periods Equal
```
(period1 + period2 + period3) / 3
```

### Drop Lowest
```
// Note: Not supported yet, use Weighted or Average
```

### IB-Style Calculation
```
(period1 * 0.15) + (period2 * 0.15) + (period3 * 0.20) + (finalExam * 0.50)
```

---

## ⚙️ Display Options Checklist

- [ ] Show Numeric Grade (e.g., 85)
- [ ] Show Letter Grade (e.g., B)
- [ ] Show GPA (e.g., 3.0)
- [ ] Show Percentage (e.g., 85%)
- [ ] Show Rank (e.g., 5th/100)

---

## 🎯 Grade Scale Builder

### Standard A-F Scale
| Range | Letter | GPA | Description |
|-------|--------|-----|-------------|
| 90-100 | A | 4.0 | Excellent |
| 80-89 | B | 3.0 | Very Good |
| 70-79 | C | 2.0 | Good |
| 60-69 | D | 1.0 | Fair |
| 0-59 | F | 0.0 | Fail |

### Plus/Minus Scale
| Range | Letter | GPA |
|-------|--------|-----|
| 97-100 | A+ | 4.3 |
| 93-96 | A | 4.0 |
| 90-92 | A- | 3.7 |
| 87-89 | B+ | 3.3 |
| ... | ... | ... |

### IB Scale (1-7)
| Range | Grade | Description |
|-------|-------|-------------|
| 90-100 | 7 | Excellent |
| 80-89 | 6 | Very Good |
| 70-79 | 5 | Good |
| 60-69 | 4 | Satisfactory |
| 50-59 | 3 | Mediocre |
| 40-49 | 2 | Poor |
| 0-39 | 1 | Very Poor |

---

## 🖼️ Image Positioning Guide

### Logo Position Presets
- **Left**: X=20, Y=20
- **Center**: X=center, Y=20
- **Right**: X=width-100, Y=20
- **Custom**: You choose X, Y

### Additional Images
1. Click "Add Image"
2. Enter image URL
3. Set position (X, Y coordinates)
4. Set size (Width x Height)
5. Adjust z-index if overlapping

---

## 🔐 Security Features Setup

### Watermark
```
Text: "CONFIDENTIAL"
Opacity: 0.1 (10%)
Rotation: -45°
Font Size: 72pt
```

### Security Strip
```
Enabled: ✓
Text: "GENUINE DOCUMENT"
Position: Footer
```

### QR Code
```
Enabled: ✓
Position: Right Footer
Links to: Verification Portal
```

---

## ✅ Pre-Flight Checklist

Before publishing grade sheets:

**Visual**
- [ ] Logo uploaded and positioned correctly
- [ ] Colors match school branding
- [ ] Fonts are readable
- [ ] Watermark opacity is appropriate

**Layout**
- [ ] Page size matches printer
- [ ] Margins are adequate (15-20mm minimum)
- [ ] Table style suits school's aesthetic
- [ ] QR code position is visible

**Grading**
- [ ] Calculation method tested
- [ ] Custom formula validated (if used)
- [ ] Grade scale ranges don't overlap
- [ ] Passing score is appropriate
- [ ] Rounding method is correct

**Branding**
- [ ] School name spelling correct
- [ ] Motto text accurate
- [ ] Security features enabled
- [ ] Additional text positioned properly

**Testing**
- [ ] Preview mode checked
- [ ] Sample PDF generated
- [ ] Test print completed
- [ ] All stakeholders reviewed

---

## 🆘 Troubleshooting

### Issue: Custom formula not working
**Solution:** Ensure you're using correct period IDs from Basic Setup tab

### Issue: Logo not showing
**Solution:** Check file format (PNG, JPG supported) and upload again

### Issue: Colors not applying
**Solution:** Save customization first, then save template

### Issue: PDF looks different
**Solution:** Check printer settings match page size/orientation

### Issue: Grade calculation wrong
**Solution:** Verify period weights add up to 100%

---

## 📞 Quick Help

**Need help?**
1. Check main documentation: `ADMIN_GRADE_CUSTOMIZATION.md`
2. Test in Preview Mode
3. Contact IT administrator
4. Review example configurations

**Keyboard Shortcuts**
- Save Customization: `Ctrl + S` (in customization panel)
- Preview Mode: Click "Preview Mode" button
- Switch Tabs: Click tab names

---

## 🎨 Color Palette Suggestions

### Professional
- Navy: `#1e3a8a`
- Gold: `#f59e0b`
- Gray: `#6b7280`

### Modern
- Teal: `#14b8a6`
- Purple: `#8b5cf6`
- Orange: `#f97316`

### Traditional
- Burgundy: `#991b1b`
- Forest Green: `#065f46`
- Royal Blue: `#1e40af`

---

**Last Updated:** 2024  
**Version:** 1.0  
**For:** School Management System - Admin Grade Sheet Customization
