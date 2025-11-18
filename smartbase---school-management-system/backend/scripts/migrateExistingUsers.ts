import { db } from '../src/config/firebase';
import admin from 'firebase-admin';

/**
 * Migrate existing Firestore users to Firebase Authentication
 * and set custom claims
 * 
 * Run this script to fix existing users:
 * npx ts-node scripts/migrateExistingUsers.ts
 */

const migrateUsers = async () => {
  try {
    console.log('🔄 Starting user migration...\n');

    // Get all users from Firestore
    const usersSnapshot = await db.collection('users').get();

    if (usersSnapshot.empty) {
      console.log('❌ No users found in Firestore');
      return;
    }

    console.log(`📊 Found ${usersSnapshot.size} users to migrate\n`);

    let successCount = 0;
    let errorCount = 0;
    const errors: Array<{ email: string; error: string }> = [];

    for (const doc of usersSnapshot.docs) {
      const userData = doc.data();
      const userId = doc.id;

      try {
        console.log(`Processing: ${userData.email}...`);

        // Check if user already exists in Firebase Auth
        try {
          await admin.auth().getUser(userId);
          console.log(`  ✓ User already exists in Firebase Auth`);
        } catch (error: any) {
          if (error.code === 'auth/user-not-found') {
            // User doesn't exist in Firebase Auth, create them
            console.log(`  → Creating in Firebase Auth...`);
            
            // Generate a temporary password (user will need to reset)
            const tempPassword = `Temp${Math.random().toString(36).slice(-8)}!`;
            
            await admin.auth().createUser({
              uid: userId,
              email: userData.email,
              password: tempPassword,
              emailVerified: userData.emailVerified || false,
              disabled: userData.status === 'blocked',
            });

            console.log(`  ✓ Created in Firebase Auth`);
            console.log(`  ⚠️  Temp password: ${tempPassword} (user should reset)`);
            
            // Update Firestore to mark that password needs reset
            await db.collection('users').doc(userId).update({
              passwordChangeRequired: true,
            });
          } else {
            throw error;
          }
        }

        // Set custom claims
        const claims: any = {
          role: userData.role,
        };

        // Add schoolId if not super admin
        if (userData.role !== 'super-admin') {
          claims.schoolId = userData.schoolId;
        } else {
          claims.superAdmin = true;
        }

        await admin.auth().setCustomUserClaims(userId, claims);
        console.log(`  ✓ Custom claims set: role=${userData.role}, schoolId=${userData.schoolId || 'none'}`);

        successCount++;
        console.log(`  ✅ Success!\n`);

      } catch (error: any) {
        errorCount++;
        const errorMsg = error.message || String(error);
        errors.push({ email: userData.email, error: errorMsg });
        console.error(`  ❌ Error: ${errorMsg}\n`);
      }
    }

    console.log('\n' + '═'.repeat(60));
    console.log('📊 Migration Summary');
    console.log('═'.repeat(60));
    console.log(`✅ Successful: ${successCount}`);
    console.log(`❌ Failed:     ${errorCount}`);
    console.log('═'.repeat(60));

    if (errors.length > 0) {
      console.log('\n❌ Errors encountered:');
      errors.forEach(({ email, error }) => {
        console.log(`  - ${email}: ${error}`);
      });
    }

    if (successCount > 0) {
      console.log('\n✨ Migration completed!');
      console.log('\n⚠️  IMPORTANT:');
      console.log('Users created during migration have temporary passwords.');
      console.log('They will need to reset their passwords on first login.');
    }

    process.exit(errorCount > 0 ? 1 : 0);
  } catch (error) {
    console.error('❌ Fatal error during migration:', error);
    process.exit(1);
  }
};

// Run the script
console.log('🚀 Firebase Auth Migration Tool\n');
migrateUsers();
