/**
 * Migration Script: Fix Malformed ClassIds in teacherClassSubjects Collection
 * 
 * This script fixes teacher-class assignments that have malformed classIds
 * containing "undefined" instead of the actual schoolId.
 * 
 * USAGE:
 * 1. Run this in Firebase Console (Firestore tab > "Run query" section)
 * 2. Or deploy as a Cloud Function and trigger once
 * 3. Or run locally with Firebase Admin SDK
 */

const admin = require('firebase-admin');
const db = admin.firestore();

async function fixMalformedClassIds() {
  console.log('🔍 Starting migration: Fix malformed classIds...');
  
  try {
    // Query all teacherClassSubjects with classIds starting with "undefined_"
    const malformedDocs = await db.collection('teacherClassSubjects')
      .where('classId', '>=', 'undefined_')
      .where('classId', '<', 'undefined_\uf8ff')
      .get();

    console.log(`📊 Found ${malformedDocs.size} documents with malformed classIds`);

    if (malformedDocs.empty) {
      console.log('✅ No malformed records found. Migration not needed.');
      return;
    }

    // Process in batches (Firestore batch limit is 500)
    const batchSize = 500;
    let batch = db.batch();
    let batchCount = 0;
    let totalFixed = 0;
    let errors = [];

    for (const doc of malformedDocs.docs) {
      const data = doc.data();
      const schoolId = data.schoolId;

      console.log(`\n📝 Processing: ${doc.id}`);
      console.log(`   Old classId: ${data.classId}`);
      console.log(`   SchoolId: ${schoolId}`);

      if (!schoolId) {
        console.error(`   ❌ ERROR: Document ${doc.id} has no schoolId. Skipping.`);
        errors.push({
          docId: doc.id,
          error: 'Missing schoolId',
          data: data
        });
        continue;
      }

      if (!data.classId.startsWith('undefined_')) {
        console.log(`   ⏭️  Skipping: classId doesn't start with 'undefined_'`);
        continue;
      }

      // Reconstruct correct classId
      // Remove "undefined_" prefix and add proper schoolId
      const classPart = data.classId.replace('undefined_', '');
      const newClassId = `${schoolId}_${classPart}`;
      const newSubjectId = `${newClassId}-${data.subjectName}`;

      console.log(`   ✨ New classId: ${newClassId}`);
      console.log(`   ✨ New subjectId: ${newSubjectId}`);

      // Update document
      batch.update(doc.ref, {
        classId: newClassId,
        subjectId: newSubjectId,
        migratedAt: admin.firestore.FieldValue.serverTimestamp(),
        migration: 'fix-undefined-classid'
      });

      batchCount++;
      totalFixed++;

      // Commit batch when reaching limit
      if (batchCount >= batchSize) {
        console.log(`\n💾 Committing batch of ${batchCount} updates...`);
        await batch.commit();
        console.log(`✅ Batch committed successfully`);
        
        // Start new batch
        batch = db.batch();
        batchCount = 0;
      }
    }

    // Commit remaining batch
    if (batchCount > 0) {
      console.log(`\n💾 Committing final batch of ${batchCount} updates...`);
      await batch.commit();
      console.log(`✅ Final batch committed successfully`);
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 MIGRATION SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total documents found: ${malformedDocs.size}`);
    console.log(`Successfully fixed: ${totalFixed}`);
    console.log(`Errors: ${errors.length}`);
    
    if (errors.length > 0) {
      console.log('\n❌ Documents with errors:');
      errors.forEach(err => {
        console.log(`  - ${err.docId}: ${err.error}`);
      });
    }

    console.log('\n✅ Migration completed successfully!');
    
    // Return summary
    return {
      success: true,
      totalFound: malformedDocs.size,
      totalFixed: totalFixed,
      errors: errors
    };

  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    throw error;
  }
}

// For Cloud Functions deployment
exports.fixMalformedClassIds = async (req, res) => {
  try {
    const result = await fixMalformedClassIds();
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// For local execution
if (require.main === module) {
  // Initialize Firebase Admin (adjust path to your service account key)
  // admin.initializeApp({
  //   credential: admin.credential.cert('./serviceAccountKey.json')
  // });
  
  fixMalformedClassIds()
    .then(() => {
      console.log('Script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Script failed:', error);
      process.exit(1);
    });
}

module.exports = { fixMalformedClassIds };
