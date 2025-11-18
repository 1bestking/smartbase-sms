import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFunctions, httpsCallable } from 'firebase/functions';

const firebaseConfig = {
  apiKey: "AIzaSyAxufDhO2SRElEurlyJtVRVvTvepYuVYEo",
  authDomain: "smartbase-68d40.firebaseapp.com",
  projectId: "smartbase-68d40",
  storageBucket: "smartbase-68d40.firebasestorage.app",
  messagingSenderId: "244617536977",
  appId: "1:244617536977:web:750440ccd419e365626cf0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const functions = getFunctions(app);

const EMAIL = process.argv[2] || 'kings@school.com';
const PASSWORD = process.argv[3] || 'your-password-here';

async function fixClaims() {
  console.log('🔧 Fixing custom claims...\n');
  
  try {
    // Sign in
    console.log(`Signing in as: ${EMAIL}`);
    const userCredential = await signInWithEmailAndPassword(auth, EMAIL, PASSWORD);
    console.log('✅ Signed in successfully\n');
    
    // Call ensureCustomClaims function
    console.log('Calling ensureCustomClaims function...');
    const ensureCustomClaims = httpsCallable(functions, 'ensureCustomClaims');
    const result = await ensureCustomClaims({});
    console.log('✅ Function called successfully');
    console.log('Result:', result.data);
    
    // Force token refresh
    console.log('\nRefreshing ID token...');
    await userCredential.user.getIdToken(true);
    console.log('✅ Token refreshed');
    
    // Get and display claims
    console.log('\nVerifying custom claims...');
    const tokenResult = await userCredential.user.getIdTokenResult();
    console.log('✅ Custom Claims:');
    console.log('   Role:', tokenResult.claims.role);
    console.log('   School ID:', tokenResult.claims.schoolId);
    console.log('   Super Admin:', tokenResult.claims.superAdmin || false);
    
    console.log('\n✅ SUCCESS! Custom claims have been set.');
    console.log('\n⚠️  IMPORTANT: Log out and log back in to your app!');
    console.log('   Or run: localStorage.clear(); sessionStorage.clear(); location.reload();');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.code) {
      console.error('Error code:', error.code);
    }
    process.exit(1);
  }
}

fixClaims();
