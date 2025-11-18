import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { 
  initializeFirestore, 
  connectFirestoreEmulator,
  persistentLocalCache,
  persistentMultipleTabManager
} from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

// Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAxufDhO2SRElEurlyJtVRVvTvepYuVYEo",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "smartbase-68d40.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "smartbase-68d40",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "smartbase-68d40.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "244617536977",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:244617536977:web:750440ccd419e365626cf0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);

// Initialize Firestore WITHOUT persistence to avoid cache issues
import { getFirestore, clearIndexedDbPersistence, disableNetwork, enableNetwork } from 'firebase/firestore';
export const db = getFirestore(app);

// Force clear any cached permission errors
if (typeof window !== 'undefined') {
  // Clear IndexedDB cache on initialization
  clearIndexedDbPersistence(db)
    .then(() => {
      console.log('🧹 Cleared Firestore cache');
    })
    .catch((err) => {
      console.log('ℹ️ Cache already clear or in use:', err.code);
    });
}

export const storage = getStorage(app);
export const functions = getFunctions(app);

// Firestore initialized without persistence
if (typeof window !== 'undefined') {
  console.log('✅ Firestore initialized (cache cleared)');
  
  // Debug: Log custom claims on auth state change
  auth.onAuthStateChanged(async (user) => {
    if (user) {
      try {
        const tokenResult = await user.getIdTokenResult();
        console.log('🔐 Firebase Auth Custom Claims:', {
          role: tokenResult.claims.role,
          schoolId: tokenResult.claims.schoolId,
          superAdmin: tokenResult.claims.superAdmin
        });
      } catch (error) {
        console.error('❌ Error getting custom claims:', error);
      }
    }
  });
}

// Connect to emulators in development
if (import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') {
  connectAuthEmulator(auth, 'http://localhost:9099');
  connectFirestoreEmulator(db, 'localhost', 8080);
  connectStorageEmulator(storage, 'localhost', 9199);
  connectFunctionsEmulator(functions, 'localhost', 5001);
  console.log('🔥 Connected to Firebase Emulators');
}

export default app;
