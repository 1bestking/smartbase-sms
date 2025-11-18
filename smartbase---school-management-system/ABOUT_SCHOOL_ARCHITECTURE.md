# About School - Real-Time Architecture

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          FIREBASE FIRESTORE                         │
│                                                                     │
│   schools/{schoolId}/aboutSchool/{sectionId}                       │
│   ├── Section 1 (School Profile, order: 0, isVisible: true)        │
│   ├── Section 2 (Fees, order: 1, isVisible: true)                  │
│   ├── Section 3 (Sports, order: 2, isVisible: false)               │
│   └── Section 4 (Academics, order: 3, isVisible: true)             │
│                                                                     │
└────────────────┬────────────────────────────────┬──────────────────┘
                 │                                │
                 │ Real-Time Listener             │ Real-Time Listener
                 │ (onSnapshot)                   │ (onSnapshot)
                 ▼                                ▼
┌────────────────────────────┐    ┌─────────────────────────────────┐
│   useAboutSchool Hook      │    │   useAboutSchool Hook           │
│   (Admin Instance)         │    │   (User Instance)               │
├────────────────────────────┤    ├─────────────────────────────────┤
│ - sections (state)         │    │ - sections (state)              │
│ - loading (state)          │    │ - loading (state)               │
│ - error (state)            │    │ - error (state)                 │
│                            │    │                                 │
│ Functions:                 │    │ Functions:                      │
│ ✓ createSection()          │    │ (not used - view only)          │
│ ✓ updateSection()          │    │                                 │
│ ✓ deleteSection()          │    │                                 │
│ ✓ addFile()                │    │                                 │
│ ✓ removeFile()             │    │                                 │
│ ✓ toggleFileDownload()     │    │                                 │
└────────────┬───────────────┘    └──────────────┬──────────────────┘
             │                                   │
             │ Provides data                     │ Provides data
             ▼                                   ▼
┌────────────────────────────┐    ┌─────────────────────────────────┐
│ AboutSchoolManagement.tsx  │    │      AboutSchool.tsx            │
│ (Admin Only)               │    │ (All Users: Students, Teachers, │
├────────────────────────────┤    │  Parents, Staff, Reg. Ops)      │
│                            │    ├─────────────────────────────────┤
│ Admin Actions:             │    │                                 │
│ ┌────────────────────┐     │    │ View Features:                  │
│ │ Create Section     │─────┼────┼─> Real-time section updates    │
│ └────────────────────┘     │    │                                 │
│ ┌────────────────────┐     │    │ ┌─────────────────────┐        │
│ │ Edit Content       │─────┼────┼─> │ Section Navigation  │        │
│ └────────────────────┘     │    │ └─────────────────────┘        │
│ ┌────────────────────┐     │    │ ┌─────────────────────┐        │
│ │ Upload Files       │─────┼────┼─> │ Content Display     │        │
│ └────────────────────┘     │    │ └─────────────────────┘        │
│ ┌────────────────────┐     │    │ ┌─────────────────────┐        │
│ │ Toggle Visibility  │─────┼────┼─> │ File Downloads      │        │
│ └────────────────────┘     │    │ └─────────────────────┘        │
│ ┌────────────────────┐     │    │ ┌─────────────────────┐        │
│ │ Reorder Sections   │─────┼────┼─> │ School Profile      │        │
│ └────────────────────┘     │    │ └─────────────────────┘        │
│ ┌────────────────────┐     │    │                                 │
│ │ Delete Section     │     │    │ Filters:                        │
│ └────────────────────┘     │    │ - Only visible sections         │
│                            │    │ - Sorted by order               │
│ All changes → Firebase     │    │ - Auto-updates on changes       │
└────────────────────────────┘    └─────────────────────────────────┘
```

## Data Flow Sequence

### Admin Creates a New Section

```
1. Admin clicks "New Section" button
   └─> handleCreateSection() called
       └─> createSection({ name, order, isVisible, ... })
           └─> Firebase: doc().set() to Firestore
               └─> onSnapshot listener detects change
                   ├─> Admin's useAboutSchool updates sections state
                   │   └─> AboutSchoolManagement re-renders
                   │
                   └─> All Users' useAboutSchool updates sections state
                       └─> AboutSchool re-renders with new section
```

### Admin Edits Section Content

```
1. Admin clicks "Edit Content" button
   └─> Opens edit modal with current content
       └─> Admin edits text and clicks "Save Changes"
           └─> handleSaveSection() called
               └─> updateSection(id, { content, name, ... })
                   └─> Firebase: doc().update() in Firestore
                       └─> onSnapshot listener detects change
                           ├─> Admin's useAboutSchool updates
                           │   └─> Modal closes, new content shown
                           │
                           └─> All Users' useAboutSchool updates
                               └─> New content instantly visible
```

### Admin Toggles Section Visibility

```
1. Admin clicks eye/eye-slash icon
   └─> handleToggleVisibility() called
       └─> updateSection(id, { isVisible: !current })
           └─> Firebase: doc().update() in Firestore
               └─> onSnapshot listener detects change
                   ├─> Admin sees icon change
                   │
                   └─> Users see section appear/disappear instantly
                       (filtered out if isVisible = false)
```

### Admin Uploads File

```
1. Admin selects file via file input
   └─> handleAddFile(file) called
       └─> Creates AboutSchoolFile object
           └─> addFile(sectionId, fileObject)
               └─> Firebase: doc().update({ files: arrayUnion() })
                   └─> onSnapshot listener detects change
                       ├─> Admin sees new file in list
                       │
                       └─> Users see new file in downloads section
```

## Component Hierarchy

```
App
 └─> DashboardLayout (based on user role)
      ├─> Admin Dashboard
      │    └─> AboutSchoolManagement
      │         ├─> useAboutSchool(schoolId)
      │         ├─> Section List (cards)
      │         ├─> Section Editor
      │         ├─> File Uploader
      │         ├─> Edit Content Modal
      │         └─> School Profile Edit Modal
      │
      └─> User Dashboard (Student/Teacher/Parent/Staff/RegOp)
           └─> AboutSchool
                ├─> useAboutSchool(schoolId)
                ├─> Section Navigation (tabs)
                ├─> School Profile Display (special layout)
                ├─> Regular Content Display
                └─> Files Grid (downloadable/view-only)
```

## State Management Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    useAboutSchool Hook                       │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  const [sections, setSections] = useState<...>([]);         │
│  const [loading, setLoading] = useState(true);              │
│  const [error, setError] = useState<Error | null>(null);    │
│                                                              │
│  useEffect(() => {                                           │
│    const unsubscribe = onSnapshot(                           │
│      query(aboutSchoolCollection),                           │
│      (snapshot) => {                                         │
│        const data = snapshot.docs.map(doc => doc.data());    │
│        setSections(data);  // ← Triggers re-render           │
│        setLoading(false);                                    │
│      },                                                      │
│      (err) => setError(err)                                  │
│    );                                                        │
│    return unsubscribe;                                       │
│  }, [schoolId]);                                             │
│                                                              │
│  return { sections, loading, error, ...CRUD functions };    │
└──────────────────────────────────────────────────────────────┘
         │
         │ sections state updates
         ▼
┌──────────────────────────────────────────────────────────────┐
│              Component (Management or Viewer)                │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  const { sections, loading, error, ... } = useAboutSchool(); │
│                                                              │
│  if (loading) return <Spinner />;                           │
│  if (error) return <ErrorDisplay />;                        │
│                                                              │
│  return sections.map(section => <SectionCard />);           │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## Real-Time Sync Example

**Scenario**: Admin edits "Fees" section content at 10:00:01 AM

```
Timeline:
10:00:01.000 - Admin saves "Fees" content
              └─> updateSection() → Firestore.update()
              
10:00:01.050 - Firestore processes write
              └─> Document updated in database
              
10:00:01.100 - onSnapshot triggers for all listeners
              ├─> Admin's hook: setSections(newData)
              │   └─> AboutSchoolManagement re-renders
              │       └─> Admin sees "Updated!" feedback
              │
              ├─> Teacher A's hook: setSections(newData)
              │   └─> AboutSchool re-renders
              │       └─> Teacher A sees new content
              │
              ├─> Student B's hook: setSections(newData)
              │   └─> AboutSchool re-renders
              │       └─> Student B sees new content
              │
              └─> Parent C's hook: setSections(newData)
                  └─> AboutSchool re-renders
                      └─> Parent C sees new content

Total propagation time: ~100ms
No page reload required!
```

## Security & Permissions

```
Firestore Security Rules (Recommended):

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /schools/{schoolId}/aboutSchool/{sectionId} {
      
      // Anyone in the school can read
      allow read: if request.auth != null 
                  && request.auth.token.schoolId == schoolId;
      
      // Only admins can write
      allow create, update, delete: if request.auth != null 
                                    && request.auth.token.schoolId == schoolId
                                    && request.auth.token.role == 'admin';
    }
  }
}
```

This ensures:
- ✅ All authenticated school users can view sections
- ✅ Only admins can create/edit/delete
- ✅ Users from other schools cannot access
- ✅ Firebase enforces these rules at the database level

---

## Key Benefits

1. **Real-Time Collaboration**: Multiple admins can edit simultaneously
2. **Instant Updates**: Changes appear immediately for all users
3. **No Polling**: Efficient WebSocket connection, not HTTP polling
4. **Offline Support**: Firebase caches data locally
5. **Scalable**: Handles hundreds of concurrent users
6. **Maintainable**: Single source of truth in Firebase
7. **Type-Safe**: Full TypeScript support throughout
