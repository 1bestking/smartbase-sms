import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { getStorage } from 'firebase-admin/storage';

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  // Check if service account credentials are provided
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    // Use service account JSON
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "smartbase-68d40.firebasestorage.app"
    });
  } else {
    // Use default credentials or project ID
    admin.initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID || "smartbase-68d40",
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "smartbase-68d40.firebasestorage.app"
    });
  }
}

// Get Firebase Admin services
const db = getFirestore();
const auth = getAuth();
const storage = getStorage();

// Configure Firestore settings
db.settings({
  ignoreUndefinedProperties: true,
});

export { admin, auth, db, storage };
