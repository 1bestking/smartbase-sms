#!/usr/bin/env node

/**
 * Fix Custom Claims for All Users
 * Run with: node fix-all-users-claims.js
 */

const admin = require('firebase-admin');
const { initializeApp } = require('firebase-admin/app');

// Initialize without service account (uses Application Default Credentials)
initializeApp();

const db = admin.firestore();
const auth = admin.auth();

async function fixAllUserClaims() {
  console.log('🔧 Fixing custom claims for all users...\n');

  try {
    // Get all users from Firestore
    const usersSnapshot = await db.collection('users').get();

    if (usersSnapshot.empty) {
      console.log('❌ No users found in Firestore');
      process.exit(1);
    }

    console.log(`📊 Found ${usersSnapshot.size} users in Firestore\n`);

    let successCount = 0;
    let errorCount = 0;
    const errors = [];

    for (const userDoc of usersSnapshot.docs) {
      const userData = userDoc.data();
      const userId = userDoc.id;

      try {
        console.log(`Processing: ${userData.email || userId}`);
        console.log(`  Role: ${userData.role}`);
        console.log(`  School ID: ${userData.schoolId}`);

        // Verify user exists in Firebase Auth
        try {
          await auth.getUser(userId);
        } catch (authError) {
          console.log(`  ⚠️  User doesn't exist in Firebase Auth, skipping...`);
          errorCount++;
          continue;
        }

        // Prepare custom claims
        const customClaims = {
          role: userData.role,
          schoolId: userData.schoolId || null
        };

        // Add superAdmin flag if needed
        if (userData.role === 'superAdmin') {
          customClaims.superAdmin = true;
        }

        // Set custom claims
        await auth.setCustomUserClaims(userId, customClaims);

        console.log(`  ✅ Claims set successfully`);
        successCount++;

      } catch (error) {
        console.error(`  ❌ Error:`, error.message);
        errors.push({ email: userData.email, error: error.message });
        errorCount++;
      }

      console.log('');
    }

    // Print summary
    console.log('═══════════════════════════════════════════════');
    console.log('                  SUMMARY                      ');
    console.log('═══════════════════════════════════════════════');
    console.log(`✅ Successfully fixed: ${successCount} users`);
    console.log(`❌ Errors: ${errorCount} users`);
    console.log('═══════════════════════════════════════════════\n');

    if (errors.length > 0) {
      console.log('❌ Failed users:');
      errors.forEach(({ email, error }) => {
        console.log(`   - ${email}: ${error}`);
      });
      console.log('');
    }

    console.log('⚠️  IMPORTANT NEXT STEPS:');
    console.log('1. ALL USERS must log out and log back in');
    console.log('2. Or clear browser storage: localStorage.clear(); sessionStorage.clear();');
    console.log('3. Then refresh the page\n');

    console.log('✅ Done! Custom claims have been set for all users.\n');

    process.exit(0);

  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run the fix
fixAllUserClaims();
