/**
 * COMPREHENSIVE REPORT CARD DIAGNOSTIC SCRIPT
 * 
 * Run this in the browser console while logged in as ADMIN to diagnose
 * why report cards are not showing for students.
 * 
 * Usage:
 * 1. Open browser console (F12)
 * 2. Copy and paste this entire script
 * 3. Press Enter
 * 4. Review the detailed output
 */

(async function diagnoseReportCards() {
  console.log('🔍 ========================================');
  console.log('🔍 REPORT CARD DIAGNOSTIC STARTING...');
  console.log('🔍 ========================================\n');

  try {
    // Import Firebase instances from the app
    // This works with modular Firebase SDK (v9+)
    const { auth, db } = await import('/src/config/firebase.ts');
    
    if (!db || !auth) {
      console.error('❌ Firebase not initialized properly');
      console.log('💡 Make sure you are running this on the app page, not the browser console directly');
      return;
    }

    const currentUser = auth.currentUser;
    if (!currentUser) {
      console.error('❌ No user logged in');
      console.log('💡 Please log in first, then run this script');
      return;
    }

    console.log('👤 Current User:', currentUser.uid);
    console.log('📧 Email:', currentUser.email);

    // Get user document to find schoolId
    // Import Firestore methods
    const { doc, getDoc, collection, where, query, getDocs } = await import('firebase/firestore');
    
    const userDocRef = doc(db, 'users', currentUser.uid);
    const userDoc = await getDoc(userDocRef);
    const userData = userDoc.data();
    
    if (!userData) {
      console.error('❌ User document not found');
      return;
    }

    console.log('🏫 School ID:', userData.schoolId);
    console.log('👔 Role:', userData.role);
    console.log('\n');

    const schoolId = userData.schoolId;

    // ==========================================
    // 1. CHECK CLASSES
    // ==========================================
    console.log('📚 ========================================');
    console.log('📚 CHECKING CLASSES...');
    console.log('📚 ========================================\n');

    const classesQuery = query(
      collection(db, 'classes'),
      where('schoolId', '==', schoolId)
    );
    const classesSnapshot = await getDocs(classesQuery);

    console.log(`📊 Total classes found: ${classesSnapshot.size}\n`);

    const classesData = [];
    classesSnapshot.forEach(doc => {
      const data = doc.data();
      classesData.push({
        id: doc.id,
        name: data.name,
        grade: data.grade,
        gradeLevel: data.gradeLevel,
        className: data.className,
        assignedTemplateId: data.assignedTemplateId || 'NONE'
      });
      console.log(`  📗 Class: ${doc.id}`);
      console.log(`     Name: ${data.name}`);
      console.log(`     Grade: ${data.grade || data.gradeLevel}`);
      console.log(`     Template Assigned: ${data.assignedTemplateId || 'NONE'}`);
      console.log('');
    });

    // ==========================================
    // 2. CHECK STUDENTS
    // ==========================================
    console.log('\n👥 ========================================');
    console.log('👥 CHECKING STUDENTS...');
    console.log('👥 ========================================\n');

    const studentsQuery = query(
      collection(db, 'users'),
      where('schoolId', '==', schoolId),
      where('role', '==', 'student')
    );
    const studentsSnapshot = await getDocs(studentsQuery);

    console.log(`👨‍🎓 Total students found: ${studentsSnapshot.size}\n`);

    const studentsData = [];
    studentsSnapshot.forEach(doc => {
      const data = doc.data();
      studentsData.push({
        uid: doc.id,
        name: data.name,
        publicId: data.publicId,
        studentIdNumber: data.studentIdNumber,
        classId: data.classId,
        className: data.className,
        class: data.class,
        grade: data.grade,
        gradeLevel: data.gradeLevel
      });
      console.log(`  👤 Student: ${doc.id}`);
      console.log(`     Name: ${data.name}`);
      console.log(`     Public ID: ${data.publicId || 'NOT SET'}`);
      console.log(`     Student ID Number: ${data.studentIdNumber || 'NOT SET'}`);
      console.log(`     Class ID: ${data.classId || 'NOT SET'}`);
      console.log(`     Class Name: ${data.className || data.class || 'NOT SET'}`);
      console.log(`     Grade: ${data.grade || data.gradeLevel || 'NOT SET'}`);
      console.log('');
    });

    // ==========================================
    // 3. CHECK TEMPLATES
    // ==========================================
    console.log('\n📄 ========================================');
    console.log('📄 CHECKING REPORT CARD TEMPLATES...');
    console.log('📄 ========================================\n');

    const templatesQuery = query(
      collection(db, 'reportCardTemplates'),
      where('schoolId', '==', schoolId)
    );
    const templatesSnapshot = await getDocs(templatesQuery);

    console.log(`📋 Total templates found: ${templatesSnapshot.size}\n`);

    const templatesData = [];
    templatesSnapshot.forEach(doc => {
      const data = doc.data();
      templatesData.push({
        id: doc.id,
        name: data.name,
        assignedClasses: data.assignedClasses || [],
        elements: data.elements?.length || 0
      });
      console.log(`  📄 Template: ${doc.id}`);
      console.log(`     Name: ${data.name}`);
      console.log(`     Assigned Classes: ${JSON.stringify(data.assignedClasses || [])}`);
      console.log(`     Elements count: ${data.elements?.length || 0}`);
      console.log('');
    });

    // ==========================================
    // 4. CHECK STUDENT REPORT CARDS
    // ==========================================
    console.log('\n📊 ========================================');
    console.log('📊 CHECKING STUDENT REPORT CARDS...');
    console.log('📊 ========================================\n');

    const reportCardsQuery = query(
      collection(db, 'studentReportCards'),
      where('schoolId', '==', schoolId)
    );
    const reportCardsSnapshot = await getDocs(reportCardsQuery);

    console.log(`📈 Total report cards found: ${reportCardsSnapshot.size}\n`);

    const reportCardsData = [];
    reportCardsSnapshot.forEach(doc => {
      const data = doc.data();
      reportCardsData.push({
        docId: doc.id,
        studentId: data.studentId,
        studentName: data.studentName,
        publicId: data.publicId,
        templateId: data.templateId,
        templateName: data.templateName,
        className: data.className,
        hasElements: !!data.templateElements && data.templateElements.length > 0,
        elementsCount: data.templateElements?.length || 0,
        gradesCount: Object.keys(data.grades || {}).length
      });
      console.log(`  📊 Report Card: ${doc.id}`);
      console.log(`     Student ID (Firebase): ${data.studentId}`);
      console.log(`     Student Name: ${data.studentName}`);
      console.log(`     Public ID: ${data.publicId || 'NOT SET'}`);
      console.log(`     Template ID: ${data.templateId}`);
      console.log(`     Template Name: ${data.templateName}`);
      console.log(`     Class: ${data.className}`);
      console.log(`     Has Template Elements: ${!!data.templateElements && data.templateElements.length > 0}`);
      console.log(`     Elements Count: ${data.templateElements?.length || 0}`);
      console.log(`     Grades Count: ${Object.keys(data.grades || {}).length}`);
      console.log('');
    });

    // ==========================================
    // 5. CROSS-REFERENCE ANALYSIS
    // ==========================================
    console.log('\n🔗 ========================================');
    console.log('🔗 CROSS-REFERENCE ANALYSIS...');
    console.log('🔗 ========================================\n');

    // Check which students should have report cards but don't
    studentsData.forEach(student => {
      console.log(`🔍 Analyzing: ${student.name} (${student.uid})`);
      
      // Find their class
      const studentClass = classesData.find(c => 
        c.id === student.classId || 
        c.name === student.className ||
        c.grade === student.grade
      );
      
      if (!studentClass) {
        console.log(`  ⚠️ NO MATCHING CLASS FOUND`);
        console.log(`     Student classId: ${student.classId}`);
        console.log(`     Student className: ${student.className}`);
        console.log(`     Student grade: ${student.grade}`);
      } else {
        console.log(`  ✅ Class found: ${studentClass.name} (${studentClass.id})`);
        
        // Check if class has template
        if (!studentClass.assignedTemplateId || studentClass.assignedTemplateId === 'NONE') {
          console.log(`  ⚠️ CLASS HAS NO TEMPLATE ASSIGNED`);
        } else {
          console.log(`  ✅ Template assigned to class: ${studentClass.assignedTemplateId}`);
          
          // Check if report card exists for this student
          const reportCard = reportCardsData.find(rc => 
            rc.studentId === student.uid ||
            rc.docId === `${schoolId}_${student.uid}`
          );
          
          if (!reportCard) {
            console.log(`  ❌ NO REPORT CARD DOCUMENT FOUND FOR THIS STUDENT`);
            console.log(`     Expected document ID: ${schoolId}_${student.uid}`);
          } else {
            console.log(`  ✅ Report card exists: ${reportCard.docId}`);
            
            if (!reportCard.hasElements) {
              console.log(`  ⚠️ REPORT CARD HAS NO TEMPLATE ELEMENTS`);
            } else {
              console.log(`  ✅ Report card has ${reportCard.elementsCount} template elements`);
            }
            
            if (reportCard.gradesCount === 0) {
              console.log(`  ⚠️ REPORT CARD HAS NO GRADES`);
            } else {
              console.log(`  ✅ Report card has ${reportCard.gradesCount} grades`);
            }
          }
        }
      }
      
      console.log('');
    });

    // ==========================================
    // 6. SUMMARY AND RECOMMENDATIONS
    // ==========================================
    console.log('\n💡 ========================================');
    console.log('💡 SUMMARY AND RECOMMENDATIONS');
    console.log('💡 ========================================\n');

    const issues = [];

    // Check for students without matching classes
    const studentsWithoutClass = studentsData.filter(s => {
      return !classesData.find(c => 
        c.id === s.classId || 
        c.name === s.className ||
        c.grade === s.grade
      );
    });

    if (studentsWithoutClass.length > 0) {
      issues.push(`❌ ${studentsWithoutClass.length} student(s) have no matching class`);
      console.log(`❌ Students without matching class: ${studentsWithoutClass.map(s => s.name).join(', ')}`);
    }

    // Check for classes without templates
    const classesWithoutTemplates = classesData.filter(c => !c.assignedTemplateId || c.assignedTemplateId === 'NONE');
    if (classesWithoutTemplates.length > 0) {
      issues.push(`⚠️ ${classesWithoutTemplates.length} class(es) have no template assigned`);
      console.log(`⚠️ Classes without templates: ${classesWithoutTemplates.map(c => c.name).join(', ')}`);
    }

    // Check for students who should have report cards but don't
    const studentsWithClassAndTemplate = studentsData.filter(s => {
      const cls = classesData.find(c => 
        c.id === s.classId || 
        c.name === s.className ||
        c.grade === s.grade
      );
      return cls && cls.assignedTemplateId && cls.assignedTemplateId !== 'NONE';
    });

    const studentsWithoutReportCards = studentsWithClassAndTemplate.filter(s => {
      return !reportCardsData.find(rc => 
        rc.studentId === s.uid ||
        rc.docId === `${schoolId}_${s.uid}`
      );
    });

    if (studentsWithoutReportCards.length > 0) {
      issues.push(`❌ ${studentsWithoutReportCards.length} student(s) should have report cards but don't`);
      console.log(`❌ Students missing report cards: ${studentsWithoutReportCards.map(s => s.name).join(', ')}`);
    }

    // Check for report cards without elements
    const reportCardsWithoutElements = reportCardsData.filter(rc => !rc.hasElements);
    if (reportCardsWithoutElements.length > 0) {
      issues.push(`⚠️ ${reportCardsWithoutElements.length} report card(s) exist but have no template elements`);
      console.log(`⚠️ Report cards without elements: ${reportCardsWithoutElements.map(rc => rc.studentName).join(', ')}`);
    }

    console.log('\n');
    if (issues.length === 0) {
      console.log('✅ No major issues detected!');
      console.log('   If students still cannot see their report cards, check:');
      console.log('   1. Student login credentials');
      console.log('   2. Frontend code for report card viewer');
      console.log('   3. Browser console for JavaScript errors');
    } else {
      console.log('📋 Issues found:');
      issues.forEach(issue => console.log(`   ${issue}`));
      console.log('\n💡 Recommended actions:');
      
      if (studentsWithoutClass.length > 0) {
        console.log('   1. Update student profiles with correct classId matching the Firestore class document ID');
      }
      
      if (classesWithoutTemplates.length > 0) {
        console.log('   2. Assign templates to classes via Admin > Student Grade Sheets');
      }
      
      if (studentsWithoutReportCards.length > 0) {
        console.log('   3. Generate report cards by re-assigning templates to classes');
      }
      
      if (reportCardsWithoutElements.length > 0) {
        console.log('   4. Check template creation - ensure templates have elements defined');
      }
    }

    console.log('\n🔍 ========================================');
    console.log('🔍 DIAGNOSTIC COMPLETE');
    console.log('🔍 ========================================\n');

  } catch (error) {
    console.error('❌ Error running diagnostic:', error);
  }
})();
