/**
 * FIREBASE FIX SCRIPT: Add visibility field to existing templates
 * 
 * Run this in browser console on the admin page to fix existing templates
 * This adds the 'visibility' field to templates that don't have it
 */

// Copy this entire script and paste it into browser console (F12) while logged in as admin

async function fixTemplateVisibility() {
  console.log('🔧 Starting template visibility fix...');
  
  // Import Firebase functions
  const { collection, getDocs, doc, updateDoc, query, where } = await import('firebase/firestore');
  const { db } = await import('./src/config/firebase');
  
  try {
    // Get current user's schoolId
    const userSchoolId = localStorage.getItem('userSchoolId') || 'YOUR_SCHOOL_ID';
    console.log('📍 School ID:', userSchoolId);
    
    // Query all templates for this school
    const templatesRef = collection(db, 'spreadsheetTemplates');
    const q = query(templatesRef, where('schoolId', '==', userSchoolId));
    const snapshot = await getDocs(q);
    
    console.log(`📊 Found ${snapshot.size} templates in Firebase`);
    
    let fixed = 0;
    let alreadyOk = 0;
    
    for (const docSnap of snapshot.docs) {
      const data = docSnap.data();
      
      // Check if visibility field exists
      if (!data.visibility) {
        // Add visibility field (default to 'visible' so teachers can see immediately)
        const templateRef = doc(db, 'spreadsheetTemplates', docSnap.id);
        await updateDoc(templateRef, {
          visibility: 'visible', // Make visible by default
          updatedAt: new Date()
        });
        
        console.log(`✅ Fixed: ${data.name} (${docSnap.id}) → visibility: 'visible'`);
        fixed++;
      } else {
        console.log(`✓ OK: ${data.name} already has visibility: ${data.visibility}`);
        alreadyOk++;
      }
    }
    
    console.log('\n📈 Summary:');
    console.log(`✅ Fixed: ${fixed} templates`);
    console.log(`✓ Already OK: ${alreadyOk} templates`);
    console.log(`📊 Total: ${snapshot.size} templates`);
    console.log('\n🎉 Done! Teachers can now see all templates.');
    
    return { fixed, alreadyOk, total: snapshot.size };
    
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  }
}

// USAGE INSTRUCTIONS:
console.log(`
╔════════════════════════════════════════════════════════════╗
║  TEMPLATE VISIBILITY FIX SCRIPT                            ║
╠════════════════════════════════════════════════════════════╣
║                                                            ║
║  This script adds the 'visibility' field to templates     ║
║  that don't have it, making them visible to teachers.     ║
║                                                            ║
║  TO RUN:                                                   ║
║  1. Open browser console (F12)                            ║
║  2. Make sure you're logged in as ADMIN                   ║
║  3. Paste this entire script                              ║
║  4. Run: fixTemplateVisibility()                          ║
║                                                            ║
║  ALTERNATIVE (Simpler):                                   ║
║  Just copy the code below and run it in console:         ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
`);

// SIMPLIFIED VERSION - Just copy and run this in console:
console.log(`
// PASTE AND RUN THIS IN BROWSER CONSOLE:

import('firebase/firestore').then(({ collection, getDocs, doc, updateDoc, query, where }) => {
  import('./src/config/firebase').then(({ db }) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const schoolId = user.schoolId;
    
    const templatesRef = collection(db, 'spreadsheetTemplates');
    const q = query(templatesRef, where('schoolId', '==', schoolId));
    
    getDocs(q).then(snapshot => {
      console.log('Found templates:', snapshot.size);
      
      snapshot.docs.forEach(async (docSnap) => {
        const data = docSnap.data();
        if (!data.visibility) {
          const templateRef = doc(db, 'spreadsheetTemplates', docSnap.id);
          await updateDoc(templateRef, { visibility: 'visible' });
          console.log('Fixed:', data.name);
        }
      });
      
      console.log('✅ All templates updated!');
    });
  });
});
`);

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { fixTemplateVisibility };
}
