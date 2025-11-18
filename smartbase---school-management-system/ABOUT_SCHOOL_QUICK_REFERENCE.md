# About School - Quick Reference Guide

## For Developers

### Import the Hook

```typescript
import { useAboutSchool } from '../../hooks/useAboutSchool';
```

### Basic Usage in Any Component

```typescript
const MyComponent: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const { 
    sections,      // Array of AboutSchoolSection
    loading,       // boolean
    error,         // Error | null
    updateSection, // Function to update section
    createSection, // Function to create section
    deleteSection, // Function to delete section
    addFile,       // Function to add file
    removeFile,    // Function to remove file
    toggleFileDownload // Function to toggle file download
  } = useAboutSchool({ schoolId: currentUser.schoolId });

  if (loading) return <Spinner />;
  if (error) return <div>Error: {error.message}</div>;
  
  return <div>{sections.map(s => <div key={s.id}>{s.name}</div>)}</div>;
};
```

---

## API Reference

### Hook: `useAboutSchool({ schoolId })`

#### Returns:
```typescript
{
  sections: AboutSchoolSection[];
  loading: boolean;
  error: Error | null;
  createSection: (data: Partial<AboutSchoolSection>) => Promise<void>;
  updateSection: (id: string, data: Partial<AboutSchoolSection>) => Promise<void>;
  deleteSection: (id: string) => Promise<void>;
  addFile: (sectionId: string, file: AboutSchoolFile) => Promise<void>;
  removeFile: (sectionId: string, fileId: string) => Promise<void>;
  toggleFileDownload: (sectionId: string, fileId: string) => Promise<void>;
}
```

---

## Common Operations

### 1. Create a New Section

```typescript
const handleCreate = async () => {
  await createSection({
    name: 'New Section',
    order: sections.length,
    isVisible: true,
    content: '',
    files: [],
    createdBy: currentUser.id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastEditedBy: currentUser.id
  });
};
```

### 2. Update Section Content

```typescript
const handleUpdate = async (sectionId: string) => {
  await updateSection(sectionId, {
    content: 'Updated content here',
    lastEditedBy: currentUser.id,
    updatedAt: new Date().toISOString()
  });
};
```

### 3. Toggle Section Visibility

```typescript
const handleToggleVisibility = async (section: AboutSchoolSection) => {
  await updateSection(section.id, {
    isVisible: !section.isVisible,
    lastEditedBy: currentUser.id,
    updatedAt: new Date().toISOString()
  });
};
```

### 4. Delete a Section

```typescript
const handleDelete = async (sectionId: string) => {
  if (window.confirm('Are you sure?')) {
    await deleteSection(sectionId);
  }
};
```

### 5. Add a File

```typescript
const handleFileUpload = async (sectionId: string, file: File) => {
  const newFile: AboutSchoolFile = {
    id: Date.now().toString(),
    name: file.name,
    url: 'https://storage.example.com/' + file.name, // Replace with real upload
    type: file.name.split('.').pop() as any,
    size: file.size,
    allowDownload: true,
    uploadedAt: new Date().toISOString(),
    uploadedBy: currentUser.id
  };
  
  await addFile(sectionId, newFile);
};
```

### 6. Remove a File

```typescript
const handleFileRemove = async (sectionId: string, fileId: string) => {
  if (window.confirm('Delete this file?')) {
    await removeFile(sectionId, fileId);
  }
};
```

### 7. Toggle File Download Permission

```typescript
const handleToggleDownload = async (sectionId: string, fileId: string) => {
  await toggleFileDownload(sectionId, fileId);
};
```

### 8. Reorder Sections (Swap Two)

```typescript
const handleReorder = async (section1: AboutSchoolSection, section2: AboutSchoolSection) => {
  await Promise.all([
    updateSection(section1.id, { 
      order: section2.order,
      updatedAt: new Date().toISOString() 
    }),
    updateSection(section2.id, { 
      order: section1.order,
      updatedAt: new Date().toISOString() 
    })
  ]);
};
```

### 9. Update School Profile

```typescript
const handleUpdateProfile = async (sectionId: string) => {
  await updateSection(sectionId, {
    schoolName: 'New School Name',
    schoolMotto: 'New Motto',
    schoolAddress: '123 Main St',
    schoolContactNumber: '555-1234',
    schoolEmail: 'info@school.com',
    schoolWebsite: 'https://school.com',
    schoolMission: 'Our mission...',
    schoolVision: 'Our vision...',
    schoolHistory: 'Our history...',
    principalName: 'John Doe',
    principalAvatar: 'https://avatar.url',
    principalMessage: 'Welcome message...',
    lastEditedBy: currentUser.id,
    updatedAt: new Date().toISOString()
  });
};
```

---

## Types Reference

### AboutSchoolSection

```typescript
interface AboutSchoolSection {
  id: string;
  name: string;
  order: number;
  isVisible: boolean;
  content: string;
  files: AboutSchoolFile[];
  
  // School Profile specific (optional)
  isSchoolProfile?: boolean;
  schoolName?: string;
  schoolMotto?: string;
  schoolAddress?: string;
  schoolContactNumber?: string;
  schoolEmail?: string;
  schoolWebsite?: string;
  schoolMission?: string;
  schoolVision?: string;
  schoolHistory?: string;
  principalName?: string;
  principalAvatar?: string;
  principalMessage?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  lastEditedBy: string;
}
```

### AboutSchoolFile

```typescript
interface AboutSchoolFile {
  id: string;
  name: string;
  url: string;
  type: 'pdf' | 'csv' | 'doc' | 'docx' | 'xls' | 'xlsx' | 'other';
  size: number;
  allowDownload: boolean;
  uploadedAt: string;
  uploadedBy: string;
}
```

---

## Best Practices

### ✅ DO:
- Always handle loading and error states
- Use async/await with try/catch for all Firebase operations
- Update `updatedAt` and `lastEditedBy` when modifying sections
- Provide user feedback (success/error messages)
- Validate user input before saving
- Use proper TypeScript types

### ❌ DON'T:
- Don't mutate sections array directly
- Don't forget to check `if (!section)` before operations
- Don't skip error handling
- Don't use `setSections()` - use the hook functions instead
- Don't store sensitive data in plain text

---

## Error Handling Pattern

```typescript
const handleOperation = async () => {
  try {
    await someFirebaseOperation();
    // Success feedback
    alert('Operation successful!');
  } catch (err) {
    console.error('Error:', err);
    alert('Operation failed. Please try again.');
  }
};
```

---

## Display Patterns

### Admin View (Management)
```typescript
// Show all sections (visible and hidden)
sections.map(section => (
  <SectionCard 
    key={section.id}
    section={section}
    onEdit={handleEdit}
    onDelete={handleDelete}
  />
))
```

### User View (Viewer)
```typescript
// Show only visible sections, sorted by order
sections
  .filter(s => s.isVisible)
  .sort((a, b) => a.order - b.order)
  .map(section => (
    <SectionDisplay key={section.id} section={section} />
  ))
```

---

## Testing Checklist

### Admin Functions
- [ ] Create new section
- [ ] Edit section content
- [ ] Edit section name
- [ ] Toggle section visibility
- [ ] Delete section
- [ ] Reorder sections (move up/down)
- [ ] Upload file
- [ ] Toggle file download permission
- [ ] Delete file
- [ ] Edit School Profile

### User Functions
- [ ] View visible sections only
- [ ] See sections in correct order
- [ ] Download allowed files
- [ ] See "View Only" for restricted files
- [ ] View School Profile
- [ ] See real-time updates from admin

### Real-Time Behavior
- [ ] Admin edits appear instantly for users
- [ ] Multiple admins can edit simultaneously
- [ ] Visibility toggle updates immediately
- [ ] File uploads appear in real-time
- [ ] Section reordering reflects instantly

---

## Troubleshooting

### Sections not updating?
- Check if `useAboutSchool` hook is called with correct schoolId
- Verify Firebase listener is active (check console)
- Ensure Firestore rules allow read access

### Can't save changes?
- Verify user has admin role
- Check Firestore security rules
- Look for errors in browser console
- Ensure all required fields are provided

### Files not displaying?
- Check `file.url` is valid
- Verify `files` array structure
- Ensure file type is supported

---

## Performance Tips

1. **Pagination**: For large numbers of sections, consider pagination
2. **Lazy Loading**: Load file contents only when needed
3. **Debouncing**: Debounce text input updates
4. **Optimistic Updates**: Show changes immediately, sync later
5. **Caching**: Firebase automatically caches data

---

## Security Checklist

- [ ] Firestore security rules configured
- [ ] Only admins can write
- [ ] All users can read (within school)
- [ ] File URLs use secure storage
- [ ] User tokens include role claims
- [ ] Sensitive data encrypted

---

## Quick Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Support

For issues or questions:
1. Check the summary document: `ABOUT_SCHOOL_INTEGRATION_SUMMARY.md`
2. Review architecture: `ABOUT_SCHOOL_ARCHITECTURE.md`
3. Examine the hook implementation: `hooks/useAboutSchool.ts`
4. Test in development environment first

---

**Last Updated**: Session completed
**Status**: ✅ Production Ready
