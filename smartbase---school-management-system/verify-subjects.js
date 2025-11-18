/**
 * Verify Subject Names in Teacher Templates
 * 
 * This script checks if the subject names were successfully updated in Firestore.
 * Run this after manually updating in Firebase Console to verify the changes.
 */

const admin = require('firebase-admin');

// Check if we have a service account key
let serviceAccountPath = './serviceAccountKey.json';
if (!require('fs').existsSync(serviceAccountPath)) {
  serviceAccountPath = './functions/serviceAccountKey.json';
  if (!require('fs').existsSync(serviceAccountPath)) {
    console.log('⚠️  No service account key found. Using Firebase CLI instead...\n');
    console.log('Run this command to verify:');
    console.log('firebase firestore:get templateAssignments --pretty');
    process.exit(0);
  }
}

const serviceAccount = require(serviceAccountPath);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function verifySubjects() {
  console.log('\n' + '='.repeat(80));
  console.log('🔍 VERIFYING TEACHER TEMPLATE SUBJECT NAMES');
  console.log('='.repeat(80));
  
  try {
    console.log('\n📋 Loading template assignments from Firestore...\n');
    
    const snapshot = await db.collection('templateAssignments').get();
    
    if (snapshot.empty) {
      console.log('❌ No template assignments found.');
      process.exit(1);
    }
    
    console.log(`✅ Found ${snapshot.size} template assignment(s)\n`);
    console.log('='.repeat(80));
    
    let allGood = true;
    let fixedCount = 0;
    let needsFixCount = 0;
    
    snapshot.forEach((doc, index) => {
      const data = doc.data();
      const subjectName = data.subjectName || data.subject || '';
      const needsFix = !subjectName || subjectName === 'Unknown Subject' || subjectName.trim() === '';
      
      console.log(`\n${index + 1}. Template ID: ${doc.id}`);
      console.log(`   Subject Name: ${subjectName || '❌ NOT SET'}`);
      console.log(`   Class: ${data.className || data.classId || 'N/A'}`);
      console.log(`   Teacher: ${data.teacherName || data.teacherId || 'N/A'}`);
      
      if (needsFix) {
        console.log(`   Status: ⚠️  NEEDS FIX`);
        needsFixCount++;
        allGood = false;
      } else {
        console.log(`   Status: ✅ GOOD`);
        fixedCount++;
      }
      console.log('-'.repeat(80));
    });
    
    console.log('\n' + '='.repeat(80));
    console.log('📊 SUMMARY');
    console.log('='.repeat(80));
    console.log(`✅ Templates with subject names: ${fixedCount}`);
    console.log(`⚠️  Templates needing subjects: ${needsFixCount}`);
    console.log('='.repeat(80));
    
    if (allGood) {
      console.log('\n🎉 SUCCESS! All templates have subject names!');
      console.log('\n💡 Next steps:');
      console.log('   1. Refresh your application');
      console.log('   2. Try publishing grades again');
      console.log('   3. Check console for proper subject names\n');
    } else {
      console.log('\n⚠️  Some templates still need subject names.');
      console.log('\n💡 To fix:');
      console.log('   1. Go to Firebase Console');
      console.log('   2. Update the templates listed above');
      console.log('   3. Run this script again to verify\n');
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
  } finally {
    process.exit(0);
  }
}

verifySubjects();
