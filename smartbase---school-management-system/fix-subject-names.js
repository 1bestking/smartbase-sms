/**
 * Fix Subject Names in Teacher Templates
 * 
 * This script updates all teacher templates in the templateAssignments collection
 * that have "Unknown Subject" or no subject name, and prompts you to assign the correct subject.
 */

const admin = require('firebase-admin');
const readline = require('readline');

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => {
    rl.question(query, resolve);
  });
}

async function fixSubjectNames() {
  console.log('\n' + '='.repeat(80));
  console.log('🔧 FIXING TEACHER TEMPLATE SUBJECT NAMES');
  console.log('='.repeat(80));
  
  try {
    // Get all template assignments
    console.log('\n📋 Loading template assignments...');
    const snapshot = await db.collection('templateAssignments').get();
    
    if (snapshot.empty) {
      console.log('❌ No template assignments found.');
      rl.close();
      process.exit(0);
    }
    
    console.log(`✅ Found ${snapshot.size} template assignment(s)\n`);
    
    // Filter templates that need fixing
    const templatesNeedingFix = [];
    
    snapshot.forEach(doc => {
      const data = doc.data();
      const subjectName = data.subjectName || data.subject || '';
      
      if (!subjectName || subjectName === 'Unknown Subject' || subjectName.trim() === '') {
        templatesNeedingFix.push({
          id: doc.id,
          data: data,
          currentSubject: subjectName || 'NOT SET'
        });
      }
    });
    
    if (templatesNeedingFix.length === 0) {
      console.log('✅ All templates already have subject names assigned!');
      rl.close();
      process.exit(0);
    }
    
    console.log(`⚠️  Found ${templatesNeedingFix.length} template(s) without proper subject names:\n`);
    
    // Show templates that need fixing
    templatesNeedingFix.forEach((template, index) => {
      console.log(`${index + 1}. Template ID: ${template.id}`);
      console.log(`   Current Subject: ${template.currentSubject}`);
      console.log(`   Class: ${template.data.className || template.data.classId || 'N/A'}`);
      console.log(`   Teacher: ${template.data.teacherName || template.data.teacherId || 'N/A'}`);
      console.log(`   Created: ${template.data.createdAt || 'N/A'}`);
      console.log('');
    });
    
    // Ask for confirmation
    const proceed = await question('Do you want to fix these templates? (yes/no): ');
    
    if (proceed.toLowerCase() !== 'yes' && proceed.toLowerCase() !== 'y') {
      console.log('❌ Operation cancelled.');
      rl.close();
      process.exit(0);
    }
    
    console.log('\n📝 Common subjects: Mathematics, English, Science, History, Geography, etc.');
    console.log('💡 You can also use: Math, Science, Social Studies, Language Arts, etc.\n');
    
    // Update each template
    const batch = db.batch();
    let updateCount = 0;
    
    for (const template of templatesNeedingFix) {
      console.log(`\n📋 Template: ${template.id}`);
      console.log(`   Class: ${template.data.className || template.data.classId}`);
      console.log(`   Teacher: ${template.data.teacherName || template.data.teacherId}`);
      
      const subjectName = await question('   Enter subject name: ');
      
      if (subjectName.trim()) {
        const templateRef = db.collection('templateAssignments').doc(template.id);
        batch.update(templateRef, {
          subjectName: subjectName.trim(),
          subject: subjectName.trim(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        
        updateCount++;
        console.log(`   ✅ Will update to: "${subjectName.trim()}"`);
      } else {
        console.log(`   ⏭️  Skipped (no subject entered)`);
      }
    }
    
    if (updateCount === 0) {
      console.log('\n⚠️  No updates to perform.');
      rl.close();
      process.exit(0);
    }
    
    // Confirm batch update
    const confirm = await question(`\n⚠️  Ready to update ${updateCount} template(s). Proceed? (yes/no): `);
    
    if (confirm.toLowerCase() !== 'yes' && confirm.toLowerCase() !== 'y') {
      console.log('❌ Operation cancelled.');
      rl.close();
      process.exit(0);
    }
    
    // Commit batch
    console.log('\n💾 Updating Firestore...');
    await batch.commit();
    
    console.log('\n' + '='.repeat(80));
    console.log('✅ SUCCESS!');
    console.log(`   Updated ${updateCount} template(s) with subject names`);
    console.log('='.repeat(80));
    console.log('\n💡 Next steps:');
    console.log('   1. Refresh your application');
    console.log('   2. Try publishing grades again');
    console.log('   3. Check console logs for "Subject: [Your Subject Name]"');
    console.log('');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error);
  } finally {
    rl.close();
    process.exit(0);
  }
}

// Run the script
fixSubjectNames();
