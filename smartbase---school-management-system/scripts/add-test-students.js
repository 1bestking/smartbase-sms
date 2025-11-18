/**
 * Firebase Script: Add Test Students to Grade 4
 * 
 * Run this script using Firebase CLI to add sample students for testing
 * 
 * Usage:
 *   node scripts/add-test-students.js
 */

const admin = require('firebase-admin');
const serviceAccount = require('../serviceAccountKey.json'); // You'll need to add this

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Your school ID (from the logs)
const SCHOOL_ID = 'wEuNSEqRVFRWUxamD7iM';
const GRADE = 4;

// Sample students to add
const students = [
  {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@student.school.com',
    rollNumber: '001',
    dateOfBirth: '2014-05-15',
    gender: 'male'
  },
  {
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@student.school.com',
    rollNumber: '002',
    dateOfBirth: '2014-03-20',
    gender: 'female'
  },
  {
    firstName: 'Michael',
    lastName: 'Johnson',
    email: 'michael.j@student.school.com',
    rollNumber: '003',
    dateOfBirth: '2014-07-10',
    gender: 'male'
  },
  {
    firstName: 'Emily',
    lastName: 'Williams',
    email: 'emily.w@student.school.com',
    rollNumber: '004',
    dateOfBirth: '2014-02-28',
    gender: 'female'
  },
  {
    firstName: 'David',
    lastName: 'Brown',
    email: 'david.brown@student.school.com',
    rollNumber: '005',
    dateOfBirth: '2014-09-05',
    gender: 'male'
  }
];

async function addStudents() {
  console.log('🚀 Starting to add test students...');
  console.log(`📚 School ID: ${SCHOOL_ID}`);
  console.log(`🎓 Grade: ${GRADE}`);
  console.log(`👥 Number of students: ${students.length}\n`);

  try {
    for (let i = 0; i < students.length; i++) {
      const student = students[i];
      
      console.log(`➕ Adding student ${i + 1}/${students.length}: ${student.firstName} ${student.lastName}...`);
      
      // Check if student already exists
      const existingQuery = await db.collection('users')
        .where('email', '==', student.email)
        .where('schoolId', '==', SCHOOL_ID)
        .get();
      
      if (!existingQuery.empty) {
        console.log(`   ⚠️  Student already exists, skipping...`);
        continue;
      }
      
      // Create student document
      const studentData = {
        ...student,
        role: 'student',
        schoolId: SCHOOL_ID,
        grade: GRADE,
        section: 'A',
        status: 'active',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        parentEmail: `parent.${student.email}`,
        address: '123 Main Street',
        phone: `+1234567890${i}`
      };
      
      const docRef = await db.collection('users').add(studentData);
      console.log(`   ✅ Student added with ID: ${docRef.id}`);
    }
    
    console.log('\n✅ All students added successfully!');
    console.log('\n📊 Summary:');
    
    // Query to verify
    const verifyQuery = await db.collection('users')
      .where('schoolId', '==', SCHOOL_ID)
      .where('role', '==', 'student')
      .where('grade', '==', GRADE)
      .get();
    
    console.log(`   Total students in Grade ${GRADE}: ${verifyQuery.size}`);
    
    console.log('\n🎉 Done! You can now test the gradebook with these students.');
    
  } catch (error) {
    console.error('❌ Error adding students:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

// Run the script
addStudents();
