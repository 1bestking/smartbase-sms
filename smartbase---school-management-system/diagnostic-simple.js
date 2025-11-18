/**
 * SIMPLE REPORT CARD DIAGNOSTIC
 * 
 * Copy and paste this into the browser console while logged in as ADMIN
 * on your app (localhost or deployed URL).
 */

(async function() {
  console.log('🔍 STARTING DIAGNOSTIC...\n');
  
  try {
    // Use the React context to get Firebase instances
    // They should be available in window scope after app loads
    const firebaseModule = await import('/src/config/firebase.ts');
    const firestoreModule = await import('firebase/firestore');
    
    const { auth, db } = firebaseModule;
    const { doc, getDoc, collection, where, query, getDocs } = firestoreModule;
    
    const currentUser = auth.currentUser;
    if (!currentUser) {
      console.error('❌ No user logged in');
      return;
    }
    
    console.log('👤 Logged in as:', currentUser.email);
    
    // Get user data
    const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
    const userData = userDoc.data();
    const schoolId = userData.schoolId;
    
    console.log('🏫 School ID:', schoolId);
    console.log('👔 Role:', userData.role);
    console.log('\n');
    
    // Get all students
    const studentsQuery = query(
      collection(db, 'users'),
      where('schoolId', '==', schoolId),
      where('role', '==', 'student')
    );
    const studentsSnap = await getDocs(studentsQuery);
    
    console.log(`👥 STUDENTS (${studentsSnap.size}):`);
    const students = [];
    studentsSnap.forEach(doc => {
      const data = doc.data();
      students.push({
        uid: doc.id,
        name: data.name,
        publicId: data.publicId,
        classId: data.classId,
        className: data.className,
        class: data.class
      });
      console.log(`  - ${data.name}`);
      console.log(`    UID: ${doc.id}`);
      console.log(`    Public ID: ${data.publicId || 'NOT SET'}`);
      console.log(`    Class ID: ${data.classId || 'NOT SET'}`);
      console.log(`    Class Name: ${data.className || data.class || 'NOT SET'}`);
    });
    console.log('\n');
    
    // Get all classes
    const classesQuery = query(
      collection(db, 'classes'),
      where('schoolId', '==', schoolId)
    );
    const classesSnap = await getDocs(classesQuery);
    
    console.log(`📚 CLASSES (${classesSnap.size}):`);
    const classes = [];
    classesSnap.forEach(doc => {
      const data = doc.data();
      classes.push({
        id: doc.id,
        name: data.name,
        templateId: data.assignedTemplateId
      });
      console.log(`  - ${data.name} (${doc.id})`);
      console.log(`    Template: ${data.assignedTemplateId || 'NONE'}`);
    });
    console.log('\n');
    
    // Get report cards
    const reportCardsQuery = query(
      collection(db, 'studentReportCards'),
      where('schoolId', '==', schoolId)
    );
    const reportCardsSnap = await getDocs(reportCardsQuery);
    
    console.log(`📊 REPORT CARDS (${reportCardsSnap.size}):`);
    const reportCards = [];
    reportCardsSnap.forEach(doc => {
      const data = doc.data();
      reportCards.push({
        docId: doc.id,
        studentId: data.studentId,
        studentName: data.studentName,
        hasElements: !!(data.templateElements?.length > 0)
      });
      console.log(`  - ${doc.id}`);
      console.log(`    Student: ${data.studentName}`);
      console.log(`    Has Elements: ${data.templateElements?.length > 0 ? 'YES' : 'NO'}`);
      console.log(`    Elements Count: ${data.templateElements?.length || 0}`);
    });
    console.log('\n');
    
    // Analysis
    console.log('🔍 ANALYSIS:');
    students.forEach(student => {
      console.log(`\n👤 ${student.name}:`);
      
      // Check if class exists
      const studentClass = classes.find(c => 
        c.id === student.classId || 
        c.name === student.className
      );
      
      if (!studentClass) {
        console.log('  ❌ NO MATCHING CLASS FOUND');
        console.log(`     Student classId: ${student.classId}`);
        console.log(`     Student className: ${student.className}`);
      } else {
        console.log(`  ✅ Class: ${studentClass.name}`);
        
        if (!studentClass.templateId) {
          console.log('  ⚠️  Class has NO TEMPLATE assigned');
        } else {
          console.log(`  ✅ Template assigned: ${studentClass.templateId}`);
          
          // Check if report card exists
          const expectedDocId = `${schoolId}_${student.uid}`;
          const reportCard = reportCards.find(rc => 
            rc.docId === expectedDocId || rc.studentId === student.uid
          );
          
          if (!reportCard) {
            console.log(`  ❌ NO REPORT CARD EXISTS`);
            console.log(`     Expected: ${expectedDocId}`);
          } else {
            console.log(`  ✅ Report card exists: ${reportCard.docId}`);
            
            if (!reportCard.hasElements) {
              console.log('  ⚠️  Report card has NO ELEMENTS');
            } else {
              console.log('  ✅ Report card has elements');
            }
          }
        }
      }
    });
    
    console.log('\n\n✅ DIAGNOSTIC COMPLETE');
    
  } catch (error) {
    console.error('❌ Error:', error);
    console.log('\n💡 Make sure you:');
    console.log('   1. Are logged in as an admin');
    console.log('   2. Are on the app page (not a blank tab)');
    console.log('   3. Have the app fully loaded');
  }
})();
