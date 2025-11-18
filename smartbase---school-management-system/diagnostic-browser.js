/**
 * BROWSER-COMPATIBLE DIAGNOSTIC
 * 
 * Run this in the browser console while on the app page as ADMIN
 */

(async function() {
  console.log('🔍 STARTING DIAGNOSTIC...\n');
  
  try {
    // Access React app state from window
    // Find the root React component
    const reactRoot = document.querySelector('#root')?._reactRootContainer?._internalRoot?.current;
    
    // Try to get Firebase from window or React internals
    let auth, db, firestoreModule;
    
    // Method 1: Check if already loaded in window
    if (window.auth && window.db) {
      auth = window.auth;
      db = window.db;
      console.log('✅ Using Firebase from window');
    } else {
      // Method 2: Try dynamic import with full path
      try {
        const firebase = await import('/src/config/firebase.ts');
        auth = firebase.auth;
        db = firebase.db;
        console.log('✅ Firebase loaded via import');
      } catch (e) {
        console.error('❌ Cannot load Firebase:', e.message);
        console.log('\n💡 Alternative: Use Firestore Console to check data manually');
        console.log('   Or run this script in the app code itself');
        return;
      }
    }
    
    // Load Firestore functions
    if (!window.firebase_firestore) {
      const firestoreImport = await import('firebase/firestore');
      window.firebase_firestore = firestoreImport;
    }
    const { doc, getDoc, collection, where, query, getDocs } = window.firebase_firestore;
    
    const currentUser = auth.currentUser;
    if (!currentUser) {
      console.error('❌ No user logged in');
      return;
    }
    
    console.log('👤 Logged in as:', currentUser.email);
    console.log('🆔 UID:', currentUser.uid);
    
    // Get user data
    const userDocRef = doc(db, 'users', currentUser.uid);
    const userDoc = await getDoc(userDocRef);
    const userData = userDoc.data();
    const schoolId = userData.schoolId;
    
    console.log('🏫 School ID:', schoolId);
    console.log('👔 Role:', userData.role);
    console.log('\n================================\n');
    
    // Get all students
    const studentsQuery = query(
      collection(db, 'users'),
      where('schoolId', '==', schoolId),
      where('role', '==', 'student')
    );
    const studentsSnap = await getDocs(studentsQuery);
    
    console.log(`👥 STUDENTS (Total: ${studentsSnap.size})`);
    console.log('================================');
    const students = [];
    studentsSnap.forEach(docSnap => {
      const data = docSnap.data();
      students.push({
        uid: docSnap.id,
        name: data.name,
        publicId: data.publicId,
        classId: data.classId,
        className: data.className,
        class: data.class
      });
      console.log(`\n📝 ${data.name}`);
      console.log(`   UID: ${docSnap.id}`);
      console.log(`   Public ID: ${data.publicId || '❌ NOT SET'}`);
      console.log(`   Class ID: ${data.classId || '❌ NOT SET'}`);
      console.log(`   Class Name: ${data.className || data.class || '❌ NOT SET'}`);
    });
    console.log('\n================================\n');
    
    // Get all classes
    const classesQuery = query(
      collection(db, 'classes'),
      where('schoolId', '==', schoolId)
    );
    const classesSnap = await getDocs(classesQuery);
    
    console.log(`📚 CLASSES (Total: ${classesSnap.size})`);
    console.log('================================');
    const classes = [];
    classesSnap.forEach(docSnap => {
      const data = docSnap.data();
      classes.push({
        id: docSnap.id,
        name: data.name,
        grade: data.grade,
        templateId: data.assignedTemplateId
      });
      console.log(`\n📗 ${data.name}`);
      console.log(`   ID: ${docSnap.id}`);
      console.log(`   Grade: ${data.grade || 'N/A'}`);
      console.log(`   Template: ${data.assignedTemplateId || '❌ NONE'}`);
    });
    console.log('\n================================\n');
    
    // Get report cards
    const reportCardsQuery = query(
      collection(db, 'studentReportCards'),
      where('schoolId', '==', schoolId)
    );
    const reportCardsSnap = await getDocs(reportCardsQuery);
    
    console.log(`📊 REPORT CARDS (Total: ${reportCardsSnap.size})`);
    console.log('================================');
    const reportCards = [];
    reportCardsSnap.forEach(docSnap => {
      const data = docSnap.data();
      const hasElements = !!(data.templateElements?.length > 0);
      reportCards.push({
        docId: docSnap.id,
        studentId: data.studentId,
        studentName: data.studentName,
        publicId: data.publicId,
        templateId: data.templateId,
        hasElements: hasElements,
        elementsCount: data.templateElements?.length || 0
      });
      console.log(`\n📄 ${docSnap.id}`);
      console.log(`   Student: ${data.studentName}`);
      console.log(`   Student ID (Firebase): ${data.studentId}`);
      console.log(`   Public ID: ${data.publicId || 'N/A'}`);
      console.log(`   Template ID: ${data.templateId}`);
      console.log(`   Has Elements: ${hasElements ? '✅ YES' : '❌ NO'}`);
      console.log(`   Elements Count: ${data.templateElements?.length || 0}`);
    });
    console.log('\n================================\n');
    
    // Analysis
    console.log('🔍 DETAILED ANALYSIS');
    console.log('================================\n');
    
    let issueCount = 0;
    
    students.forEach(student => {
      console.log(`\n👤 STUDENT: ${student.name}`);
      console.log(`   UID: ${student.uid}`);
      
      // Check if class exists
      const studentClass = classes.find(c => 
        c.id === student.classId || 
        c.name === student.className ||
        c.name === student.class
      );
      
      if (!studentClass) {
        issueCount++;
        console.log('   ❌ ISSUE: NO MATCHING CLASS FOUND');
        console.log(`      Student classId: ${student.classId || 'not set'}`);
        console.log(`      Student className: ${student.className || student.class || 'not set'}`);
        console.log(`      Available classes: ${classes.map(c => c.id).join(', ')}`);
      } else {
        console.log(`   ✅ Class Found: ${studentClass.name} (${studentClass.id})`);
        
        if (!studentClass.templateId) {
          issueCount++;
          console.log('   ⚠️  WARNING: Class has NO TEMPLATE assigned');
        } else {
          console.log(`   ✅ Template Assigned to Class: ${studentClass.templateId}`);
          
          // Check if report card exists
          const expectedDocId = `${schoolId}_${student.uid}`;
          const reportCard = reportCards.find(rc => 
            rc.docId === expectedDocId || 
            rc.studentId === student.uid
          );
          
          if (!reportCard) {
            issueCount++;
            console.log(`   ❌ ISSUE: NO REPORT CARD DOCUMENT EXISTS`);
            console.log(`      Expected Document ID: ${expectedDocId}`);
            console.log(`      This means generateStudentReportCards() did not create it`);
          } else {
            console.log(`   ✅ Report Card Exists: ${reportCard.docId}`);
            
            if (!reportCard.hasElements) {
              issueCount++;
              console.log('   ❌ ISSUE: Report card has NO TEMPLATE ELEMENTS');
              console.log('      The template was not properly copied to the report card');
            } else {
              console.log(`   ✅ Report card has ${reportCard.elementsCount} template elements`);
            }
          }
        }
      }
    });
    
    console.log('\n================================');
    console.log('📋 SUMMARY');
    console.log('================================\n');
    
    if (issueCount === 0) {
      console.log('✅ No issues detected!');
      console.log('\nIf students still cannot see report cards:');
      console.log('  1. Check frontend StudentReportCardViewer.tsx');
      console.log('  2. Hard refresh browser (Ctrl+Shift+R)');
      console.log('  3. Check console for JavaScript errors');
    } else {
      console.log(`❌ Found ${issueCount} issue(s)\n`);
      
      const studentsWithoutClass = students.filter(s => {
        return !classes.find(c => 
          c.id === s.classId || 
          c.name === s.className ||
          c.name === s.class
        );
      });
      
      const classesWithoutTemplate = classes.filter(c => !c.templateId);
      
      const studentsWithClassAndTemplate = students.filter(s => {
        const cls = classes.find(c => 
          c.id === s.classId || 
          c.name === s.className ||
          c.name === s.class
        );
        return cls && cls.templateId;
      });
      
      const studentsWithoutReportCard = studentsWithClassAndTemplate.filter(s => {
        const expectedDocId = `${schoolId}_${s.uid}`;
        return !reportCards.find(rc => 
          rc.docId === expectedDocId || 
          rc.studentId === s.uid
        );
      });
      
      console.log('🔧 RECOMMENDED FIXES:\n');
      
      if (studentsWithoutClass.length > 0) {
        console.log(`1. Fix ${studentsWithoutClass.length} student(s) with mismatched classId:`);
        studentsWithoutClass.forEach(s => {
          console.log(`   - ${s.name}: Update classId to match a class document ID`);
          console.log(`     Available classes: ${classes.map(c => `${c.name} (${c.id})`).join(', ')}`);
        });
        console.log('');
      }
      
      if (classesWithoutTemplate.length > 0) {
        console.log(`2. Assign templates to ${classesWithoutTemplate.length} class(es):`);
        classesWithoutTemplate.forEach(c => {
          console.log(`   - ${c.name}: Go to Admin > Student Grade Sheets > Assign Template`);
        });
        console.log('');
      }
      
      if (studentsWithoutReportCard.length > 0) {
        console.log(`3. Generate report cards for ${studentsWithoutReportCard.length} student(s):`);
        studentsWithoutReportCard.forEach(s => {
          console.log(`   - ${s.name}: Re-assign template to their class to trigger generation`);
        });
        console.log('');
      }
    }
    
    console.log('\n✅ DIAGNOSTIC COMPLETE\n');
    
    // Return data for manual inspection
    return {
      students,
      classes,
      reportCards,
      schoolId
    };
    
  } catch (error) {
    console.error('❌ Error:', error);
    console.log('\n💡 Troubleshooting:');
    console.log('   1. Make sure you are logged in as admin');
    console.log('   2. Make sure you are on the app page');
    console.log('   3. Wait for app to fully load');
    console.log('   4. Try refreshing and running again');
  }
})();
