import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

// Initialize Firebase Admin
initializeApp();

const auth = getAuth();

const UID = 'snTPoBTNsogO6iKvl9ahLd10zby2'; // kings@school.com
const NEW_PASSWORD = process.argv[2] || 'Admin123!';

async function resetPassword() {
  console.log('🔧 Resetting password for kings@school.com...\n');
  
  try {
    await auth.updateUser(UID, {
      password: NEW_PASSWORD
    });
    
    console.log('✅ Password reset successfully!');
    console.log(`\nEmail: kings@school.com`);
    console.log(`New Password: ${NEW_PASSWORD}`);
    console.log('\n⚠️  SAVE THIS PASSWORD! Use it to log in.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

resetPassword();
