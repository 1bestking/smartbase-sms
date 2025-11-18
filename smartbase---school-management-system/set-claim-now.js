// This script calls the deployed Cloud Function to set superAdmin claim
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFunctions, httpsCallable } from 'firebase/functions';

const firebaseConfig = {
  apiKey: "AIzaSyDhb4G15xFRWbY2VVmFOinlPwI3Rk9b6x8",
  authDomain: "smartbase-68d40.firebaseapp.com",
  projectId: "smartbase-68d40",
  storageBucket: "smartbase-68d40.firebasestorage.app",
  messagingSenderId: "1069630881856",
  appId: "1:1069630881856:web:f13c7e4c3d39ef22a89c1c",
  measurementId: "G-CL9BT4B4H0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const functions = getFunctions(app);

// Get user email from command line or use default
const userEmail = process.argv[2];

if (!userEmail) {
  console.error('❌ Please provide user email as argument');
  console.log('Usage: node set-claim-now.js user@example.com');
  process.exit(1);
}

console.log(`\n🔧 Setting SuperAdmin claim for: ${userEmail}\n`);

// Call the Cloud Function
const setUserRole = httpsCallable(functions, 'setUserRole');

setUserRole({
  email: userEmail,
  role: 'superAdmin',
  schoolId: null,
  isFirstSuperAdmin: true
})
.then((result) => {
  console.log('✅ SUCCESS!\n');
  console.log('User:', result.data.message);
  console.log('UID:', result.data.uid);
  console.log('Custom Claims:', JSON.stringify(result.data.customClaims, null, 2));
  console.log('\n⚠️  IMPORTANT: User must sign out and sign back in for changes to take effect!\n');
  process.exit(0);
})
.catch((error) => {
  console.error('❌ ERROR:', error.message);
  console.error('\nFull error:', error);
  process.exit(1);
});
