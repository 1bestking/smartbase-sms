# AuthContext Firebase Sync Fix

## Problem
The NotificationsPage was showing `currentUser` as `null` because `localStorage.getItem('user')` was missing, even though the user was authenticated in Firebase Auth. This caused notifications to not load.

## Root Cause
The `AuthContext` was not properly synced with Firebase Auth state. It only checked localStorage on mount, but didn't listen to Firebase Auth state changes. This meant:

- When the page refreshed, if localStorage was cleared or missing, the user would appear as logged out
- Firebase Auth maintains its own persistence (separate from localStorage)
- The two auth systems (AuthContext and Firebase Auth) were not communicating

## Solution
Updated `AuthContext` to use Firebase's `onAuthStateChanged` listener to sync auth state:

1. **Listen to Firebase Auth state**: Set up a listener that triggers whenever Firebase Auth state changes
2. **Fast path with localStorage**: If user data exists in localStorage, use it immediately
3. **Firestore fallback**: If localStorage is missing, fetch user data from Firestore using the Firebase Auth UID
4. **Persist to localStorage**: Store the fetched user data to localStorage for future fast access
5. **Clear on logout**: Remove user data when Firebase Auth indicates no user

## Benefits
- ✅ User data is always available when authenticated
- ✅ Survives page refreshes even if localStorage is cleared
- ✅ Single source of truth (Firebase Auth state)
- ✅ Fast access via localStorage when available
- ✅ Automatic cleanup on logout
- ✅ Comprehensive logging for debugging

## Code Changes
File: `src/context/AuthContext.tsx`

### Added imports:
```typescript
import { auth as firebaseAuth } from '../config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
```

### Replaced initialization useEffect:
- Old: Checked localStorage only, no Firebase Auth sync
- New: Firebase `onAuthStateChanged` listener that fetches from Firestore if needed

## Testing
1. Log in to the application
2. Check browser console for logs:
   - `🔄 Setting up Firebase Auth listener...`
   - `✅ Firebase user detected: <uid>`
   - `📦 User data found in localStorage: <id>` (or `🔍 Fetching user data from Firestore...`)
3. Navigate to Notifications page
4. Verify that notifications load properly
5. Refresh the page
6. Verify user remains logged in and notifications still load

## Impact
This fix ensures that:
- `useAuth()` always returns the correct `currentUser` when authenticated
- `NotificationsPage` receives valid `userId` to fetch notifications
- All components using `useAuth()` get consistent user state
- The app properly handles page refreshes and browser tab restores

## Related Files
- `src/context/AuthContext.tsx` - Main fix
- `src/pages/NotificationsPage.tsx` - Consumer that was failing
- `src/hooks/useNotifications.ts` - Hook that depends on userId
- `src/config/firebase.ts` - Firebase configuration

## Next Steps
1. Test the notifications page after login
2. Verify that announcements sent to specific roles appear in user notifications
3. Confirm that page refreshes don't lose authentication state
4. Monitor console logs for any auth-related errors
