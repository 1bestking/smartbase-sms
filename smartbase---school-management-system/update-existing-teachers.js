/**
 * Script to update all existing teachers with subjects and gradesAssigned fields
 * Run this once to fix all existing teacher accounts
 */

import admin from 'firebase-admin';
import { readFileSync } from 'fs';

const serviceAccount = JSON.parse(
  readFileSync('./serviceAccountKey.json', 'utf8')
);

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function updateAllTeachers() {
  console.log('🔍 Searching for teachers without subjects/grades...\n');

  try {
    // Get all users with role = 'teacher'
    const teachersSnapshot = await db.collection('users')
      .where('role', '==', 'teacher')
      .get();

    if (teachersSnapshot.empty) {
      console.log('❌ No teachers found in database');
      process.exit(0);
    }

    console.log(`✅ Found ${teachersSnapshot.size} teacher(s)\n`);

    let updatedCount = 0;
    let alreadyHasDataCount = 0;

    // Default values to assign if missing
    const defaultSubjects = ['Mathematics', 'English', 'Science'];
    const defaultGrades = [10, 11, 12];

    // Process each teacher
    for (const doc of teachersSnapshot.docs) {
      const teacherData = doc.data();
      const teacherId = doc.id;
      const teacherName = `${teacherData.firstName} ${teacherData.lastName}`;

      console.log(`📋 Teacher: ${teacherName} (${teacherId})`);

      // Check if teacher already has subjects and grades
      const hasSubjects = Array.isArray(teacherData.subjects) && teacherData.subjects.length > 0;
      const hasGrades = Array.isArray(teacherData.gradesAssigned) && teacherData.gradesAssigned.length > 0;

      if (hasSubjects && hasGrades) {
        console.log(`   ✓ Already has data:`);
        console.log(`     - Subjects: ${teacherData.subjects.join(', ')}`);
        console.log(`     - Grades: ${teacherData.gradesAssigned.join(', ')}`);
        alreadyHasDataCount++;
      } else {
        // Update with default values
        const updates = {};
        
        if (!hasSubjects) {
          updates.subjects = defaultSubjects;
          console.log(`   + Adding subjects: ${defaultSubjects.join(', ')}`);
        }
        
        if (!hasGrades) {
          updates.gradesAssigned = defaultGrades;
          console.log(`   + Adding grades: ${defaultGrades.join(', ')}`);
        }

        // Apply the update
        await db.collection('users').doc(teacherId).update(updates);
        console.log(`   ✅ Updated successfully!`);
        updatedCount++;
      }

      console.log(''); // Blank line
    }

    // Summary
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 SUMMARY');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Total teachers: ${teachersSnapshot.size}`);
    console.log(`Already had data: ${alreadyHasDataCount}`);
    console.log(`Updated: ${updatedCount}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    if (updatedCount > 0) {
      console.log('✅ All teachers updated successfully!');
      console.log('🎉 You can now use the Assign Template feature!');
    } else {
      console.log('ℹ️  All teachers already have the required data.');
    }

    process.exit(0);

  } catch (error) {
    console.error('❌ Error updating teachers:', error);
    process.exit(1);
  }
}

// Run the update
updateAllTeachers();
