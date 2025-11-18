/**
 * GRADE PUBLISHING DIAGNOSTIC SCRIPT
 * 
 * Run this in browser console (F12) to diagnose grade publishing issues
 * 
 * Usage:
 * 1. Open your school app
 * 2. Press F12 to open console
 * 3. Copy and paste this entire script
 * 4. Press Enter
 * 5. Run: await diagnoseGradePublishing('YOUR_SCHOOL_ID', 'YOUR_CLASS_ID', 'YOUR_STUDENT_ID')
 */

async function diagnoseGradePublishing(schoolId, classId, studentId) {
  console.log('\n' + '='.repeat(100));
  console.log('🔍 GRADE PUBLISHING DIAGNOSTIC TOOL');
  console.log('='.repeat(100));
  
  try {
    const { getFirestore, doc, getDoc, collection, query, where, getDocs } = window.firebase.firestore();
    const db = getFirestore();
    
    console.log('\n📋 STEP 1: Checking Grade Settings');
    console.log('-'.repeat(100));
    
    // Check grade settings
    const settingsRef = doc(db, 'schools', schoolId, 'gradeSettings', 'default');
    const settingsSnap = await getDoc(settingsRef);
    
    if (!settingsSnap.exists()) {
      console.error('❌ Grade settings not found!');
      console.log('💡 Solution: Configure grade settings in admin panel');
      return;
    }
    
    const settingsData = settingsSnap.data();
    const keywords = settingsData.keywords || [];
    const subjectKeywords = settingsData.subjectKeywords || [];
    const activeKeywords = keywords.filter(kw => kw.isActive);
    
    console.log(`✅ Found ${activeKeywords.length} active keywords:`);
    activeKeywords.forEach((kw, i) => {
      console.log(`   ${i + 1}. "${kw.keyword}" (${kw.description || 'no description'})`);
    });
    
    console.log(`\n✅ Found ${subjectKeywords.length} subject keywords:`);
    subjectKeywords.forEach((sk, i) => {
      console.log(`   ${i + 1}. "${sk.subjectName}" (${sk.keywords?.length || 0} periods)`);
    });
    
    if (activeKeywords.length === 0) {
      console.warn('⚠️ No active keywords configured!');
      console.log('💡 Solution: Add keywords like "1st period", "2nd period", "Midterm" in Grade Settings');
    }
    
    console.log('\n📋 STEP 2: Checking Student Report Card');
    console.log('-'.repeat(100));
    
    // Check student report card
    const reportCardId = `${schoolId}_${studentId}`;
    const reportCardRef = doc(db, 'studentReportCards', reportCardId);
    const reportCardSnap = await getDoc(reportCardRef);
    
    if (!reportCardSnap.exists()) {
      console.error('❌ Student report card not found!');
      console.log(`💡 Document ID: ${reportCardId}`);
      console.log('💡 Solution: Admin must assign a report card template to this student first');
      return;
    }
    
    const reportCardData = reportCardSnap.data();
    console.log('✅ Report card found!');
    console.log(`   Student: ${reportCardData.studentName || 'N/A'}`);
    console.log(`   Template: ${reportCardData.templateName || 'N/A'}`);
    console.log(`   Last updated: ${reportCardData.updatedAt || 'N/A'}`);
    console.log(`   Last published: ${reportCardData.lastPublishedAt || 'Never'}`);
    console.log(`   Published by: ${reportCardData.lastPublishedByName || 'N/A'}`);
    
    // Check grades object
    const grades = reportCardData.grades || {};
    const gradeSubjects = Object.keys(grades);
    
    console.log(`\n📊 Grades Object Structure:`);
    if (gradeSubjects.length === 0) {
      console.warn('⚠️ Grades object is EMPTY!');
      console.log('💡 This means no grades have been published yet, or extraction failed');
    } else {
      console.log(`✅ Found grades for ${gradeSubjects.length} subjects:`);
      gradeSubjects.forEach((subject, i) => {
        console.log(`\n   ${i + 1}. ${subject}:`);
        const subjectGrades = grades[subject];
        if (typeof subjectGrades === 'object' && subjectGrades !== null) {
          Object.entries(subjectGrades).forEach(([keyword, value]) => {
            console.log(`      - ${keyword}: ${value}`);
          });
        } else {
          console.log(`      - Value: ${subjectGrades}`);
        }
      });
    }
    
    // Check template elements
    const elements = reportCardData.templateElements || [];
    const tableElements = elements.filter(el => el.type === 'table');
    
    console.log(`\n📋 Template Elements:`);
    console.log(`   Total elements: ${elements.length}`);
    console.log(`   Table elements: ${tableElements.length}`);
    
    if (tableElements.length === 0) {
      console.warn('⚠️ No table elements found in report card!');
      console.log('💡 Grades need a table to display. Add a table to the report card template.');
    } else {
      tableElements.forEach((table, i) => {
        console.log(`\n   Table ${i + 1}:`);
        console.log(`      ID: ${table.id}`);
        console.log(`      Data type: ${typeof table.data}`);
        
        // Try to parse table data
        let tableData = table.data;
        if (typeof tableData === 'string') {
          try {
            tableData = JSON.parse(tableData);
          } catch (e) {
            console.error('      ❌ Failed to parse table data');
          }
        }
        
        if (Array.isArray(tableData)) {
          console.log(`      Rows: ${tableData.length}`);
          if (tableData.length > 0) {
            console.log(`      Columns: ${Array.isArray(tableData[0]) ? tableData[0].length : 'N/A'}`);
            
            // Show table headers
            if (Array.isArray(tableData[0])) {
              const headers = tableData[0].map(cell => cell?.content || '');
              console.log(`      Headers: [${headers.join(', ')}]`);
            }
            
            // Show subject names (first column, excluding header)
            const subjects = [];
            for (let rowIdx = 1; rowIdx < Math.min(tableData.length, 6); rowIdx++) {
              if (Array.isArray(tableData[rowIdx]) && tableData[rowIdx][0]) {
                subjects.push(tableData[rowIdx][0].content || '');
              }
            }
            if (subjects.length > 0) {
              console.log(`      Subjects in table: [${subjects.join(', ')}]`);
            }
          }
        } else if (table._rowCount) {
          console.log(`      Rows: ${table._rowCount} (flattened format)`);
          console.log(`      Cols: ${table._colCount} (flattened format)`);
        }
      });
    }
    
    console.log('\n📋 STEP 3: Checking Teacher Templates');
    console.log('-'.repeat(100));
    
    // Check teacher templates for this class
    const assignmentsRef = collection(db, 'templateAssignments');
    const q = query(
      assignmentsRef,
      where('schoolId', '==', schoolId),
      where('classId', '==', classId)
    );
    const assignmentsSnap = await getDocs(q);
    
    console.log(`✅ Found ${assignmentsSnap.docs.length} teacher template(s) for class`);
    
    if (assignmentsSnap.docs.length === 0) {
      console.warn('⚠️ No teacher templates assigned to this class!');
      console.log('💡 Teachers need to be assigned templates before grades can be published');
    } else {
      assignmentsSnap.docs.forEach((assignmentDoc, i) => {
        const assignmentData = assignmentDoc.data();
        console.log(`\n   Template ${i + 1}:`);
        console.log(`      ID: ${assignmentDoc.id}`);
        console.log(`      Subject: ${assignmentData.subjectName || 'Unknown'}`);
        console.log(`      Teacher: ${assignmentData.teacherName || assignmentData.teacherId}`);
        console.log(`      Class: ${assignmentData.className}`);
        
        // Check if template has table with student data
        const elements = assignmentData.elements || [];
        const tables = elements.filter(el => el.type === 'table');
        
        if (tables.length === 0) {
          console.warn('      ⚠️ No table found in teacher template');
        } else {
          console.log(`      ✅ Has ${tables.length} table(s) with student data`);
          
          // Analyze first table
          const firstTable = tables[0];
          let tableData = firstTable.data;
          
          if (typeof tableData === 'string') {
            try {
              tableData = JSON.parse(tableData);
            } catch (e) {
              // Ignore parse errors
            }
          }
          
          if (Array.isArray(tableData) && tableData.length > 0) {
            console.log(`      Rows: ${tableData.length} (including header)`);
            
            // Show headers
            if (Array.isArray(tableData[0])) {
              const headers = tableData[0].map(cell => cell?.content || '');
              console.log(`      Headers: [${headers.join(', ')}]`);
              
              // Check if headers match keywords
              console.log(`      Header-Keyword Matching:`);
              headers.forEach((header, idx) => {
                if (idx === 0) return; // Skip first column (student names)
                
                const matched = activeKeywords.find(kw => {
                  const normalizedHeader = header.toLowerCase().replace(/[^\\w\\s]/g, '');
                  const normalizedKeyword = kw.keyword.toLowerCase().replace(/[^\\w\\s]/g, '');
                  return normalizedHeader.includes(normalizedKeyword) || normalizedKeyword.includes(normalizedHeader);
                });
                
                if (matched) {
                  console.log(`         ✅ "${header}" matches keyword "${matched.keyword}"`);
                } else {
                  console.log(`         ❌ "${header}" does NOT match any keyword`);
                }
              });
            }
          }
        }
      });
    }
    
    console.log('\n' + '='.repeat(100));
    console.log('📊 DIAGNOSIS SUMMARY');
    console.log('='.repeat(100));
    
    const issues = [];
    const successes = [];
    
    if (activeKeywords.length === 0) {
      issues.push('❌ No active keywords configured');
    } else {
      successes.push(`✅ ${activeKeywords.length} keywords configured`);
    }
    
    if (gradeSubjects.length === 0) {
      issues.push('❌ No grades in report card (grades object is empty)');
    } else {
      successes.push(`✅ Grades exist for ${gradeSubjects.length} subjects`);
    }
    
    if (tableElements.length === 0) {
      issues.push('❌ No table in student report card to display grades');
    } else {
      successes.push(`✅ Report card has ${tableElements.length} table(s)`);
    }
    
    if (assignmentsSnap.docs.length === 0) {
      issues.push('❌ No teacher templates assigned to class');
    } else {
      successes.push(`✅ ${assignmentsSnap.docs.length} teacher template(s) assigned`);
    }
    
    console.log('\n✅ WORKING CORRECTLY:');
    successes.forEach(s => console.log('   ' + s));
    
    if (issues.length > 0) {
      console.log('\n❌ ISSUES FOUND:');
      issues.forEach(issue => console.log('   ' + issue));
    } else {
      console.log('\n🎉 No issues found! System should be working correctly.');
    }
    
    console.log('\n💡 RECOMMENDATIONS:');
    if (issues.length === 0 && gradeSubjects.length > 0) {
      console.log('   ✅ Everything looks good!');
      console.log('   📝 If grades still not showing:');
      console.log('      1. Refresh the page (Ctrl+F5)');
      console.log('      2. Check browser console for errors');
      console.log('      3. Verify subject names match between teacher template and report card table');
    } else {
      if (activeKeywords.length === 0) {
        console.log('   1. Configure grade keywords in Grade Settings');
      }
      if (gradeSubjects.length === 0) {
        console.log('   2. Publish grades from teacher templates');
      }
      if (tableElements.length === 0) {
        console.log('   3. Add a table to the report card template');
      }
      if (assignmentsSnap.docs.length === 0) {
        console.log('   4. Assign teacher templates to the class');
      }
    }
    
    console.log('\n' + '='.repeat(100));
    console.log('✅ Diagnostic complete!');
    console.log('='.repeat(100));
    
  } catch (error) {
    console.error('❌ Error running diagnostic:', error);
    console.log('\n💡 Make sure you are:');
    console.log('   1. Logged into the app');
    console.log('   2. Have valid schoolId, classId, and studentId');
    console.log('   3. Using correct Firebase configuration');
  }
}

// Export for global access
window.diagnoseGradePublishing = diagnoseGradePublishing;

console.log('✅ Diagnostic script loaded!');
console.log('📝 Usage: await diagnoseGradePublishing("schoolId", "classId", "studentId")');
console.log('💡 Replace schoolId, classId, and studentId with your actual IDs');
