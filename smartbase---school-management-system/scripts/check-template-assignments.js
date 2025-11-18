/**
 * Diagnostic script to check templateAssignments in Firebase
 * Run with: node scripts/check-template-assignments.js
 */

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, query, where } = require('firebase/firestore');

// Your Firebase config - update with actual values
const firebaseConfig = {
  // Add your config here
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkTemplateAssignments() {
  console.log('🔍 Checking templateAssignments collection...\n');
  
  try {
    // Get all template assignments
    const assignmentsRef = collection(db, 'templateAssignments');
    const snapshot = await getDocs(assignmentsRef);
    
    console.log(`📊 Total assignments found: ${snapshot.docs.length}\n`);
    
    if (snapshot.empty) {
      console.log('❌ No template assignments found in Firebase!');
      console.log('This explains why templates are not displaying.');
      return;
    }
    
    snapshot.docs.forEach((doc, index) => {
      const data = doc.data();
      console.log(`\n--- Assignment ${index + 1} ---`);
      console.log('Document ID:', doc.id);
      console.log('Template ID:', data.templateId);
      console.log('Template Name:', data.templateName);
      console.log('Teacher ID (instructorId):', data.instructorId);
      console.log('Teacher Name:', data.teacherName || data.instructorName);
      console.log('Class ID:', data.classId);
      console.log('Class Name:', data.className);
      console.log('Subject:', data.subject);
      console.log('Grade:', data.grade);
      console.log('School ID:', data.schoolId);
      console.log('Has elements:', !!data.elements);
      console.log('Has templateElements:', !!data.templateElements);
      console.log('Elements count:', data.elements?.length || 0);
      console.log('TemplateElements count:', data.templateElements?.length || 0);
      console.log('Created at:', data.createdAt?.toDate?.() || data.createdAt);
      console.log('---\n');
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkTemplateAssignments();
