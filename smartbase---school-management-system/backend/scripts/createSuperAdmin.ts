import { db } from '../src/config/firebase';
import bcrypt from 'bcryptjs';
import admin from 'firebase-admin';

/**
 * Create initial Super Admin account
 * 
 * Run this script ONCE to set up your first super admin:
 * npx ts-node scripts/createSuperAdmin.ts
 */

const createSuperAdmin = async () => {
  try {
    const email = 'superadmin@smartbase.com';
    const password = 'SuperSecurePass123!'; // Change this to a strong password

    // Check if super admin already exists
    const existingUser = await db
      .collection('users')
      .where('email', '==', email)
      .get();

    if (!existingUser.empty) {
      console.log('❌ Super admin already exists with email:', email);
      console.log('If you need to reset the password, use the Firebase console.');
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create super admin in Firebase Authentication
    const authUser = await admin.auth().createUser({
      email,
      password,
      emailVerified: true,
      disabled: false,
    });

    const userId = authUser.uid;

    // Set custom claims for Firebase Auth
    await admin.auth().setCustomUserClaims(userId, {
      role: 'super-admin',
      superAdmin: true,
    });

    // Create super admin user document in Firestore
    const userRef = db.collection('users').doc(userId);

    await userRef.set({
      uid: userId,
      email,
      password: hashedPassword,
      firstName: 'Super',
      lastName: 'Admin',
      role: 'super-admin',
      schoolId: null, // Super admin doesn't belong to a specific school
      status: 'active',
      emailVerified: true,
      passwordChangeRequired: false, // Super admin sets their own secure password
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastLogin: null,
      refreshTokens: [],
    });

    console.log('✅ Super admin created successfully!');
    console.log('\n📋 Super Admin Credentials:');
    console.log('━'.repeat(50));
    console.log(`Email:    ${email}`);
    console.log(`Password: ${password}`);
    console.log('━'.repeat(50));
    console.log('\n⚠️  IMPORTANT:');
    console.log('1. Save these credentials in a secure location');
    console.log('2. Change the password after first login');
    console.log('3. Never share these credentials');
    console.log('\n🚀 You can now login at: http://localhost:5000/api/auth/login');
    console.log('\nTest login with:');
    console.log(`curl -X POST http://localhost:5000/api/auth/login \\`);
    console.log(`  -H "Content-Type: application/json" \\`);
    console.log(`  -d '{"email":"${email}","password":"${password}"}'`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating super admin:', error);
    process.exit(1);
  }
};

// Run the script
console.log('🔄 Creating super admin account...\n');
createSuperAdmin();
