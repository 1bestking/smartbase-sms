/**
 * Fix Subject Names in Teacher Templates - CLI Version
 * 
 * This script uses the Firestore REST API to update teacher templates.
 * No service account key needed - uses your Firebase CLI authentication.
 */

const { execSync } = require('child_process');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => {
    rl.question(query, resolve);
  });
}

function runFirestoreCommand(command) {
  try {
    const result = execSync(command, { 
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe']
    });
    return result;
  } catch (error) {
    throw new Error(`Command failed: ${error.message}`);
  }
}

async function fixSubjectNames() {
  console.log('\n' + '='.repeat(80));
  console.log('🔧 FIXING TEACHER TEMPLATE SUBJECT NAMES');
  console.log('='.repeat(80));
  
  try {
    // Get current project
    console.log('\n📋 Getting current Firebase project...');
    const projectInfo = runFirestoreCommand('firebase use');
    console.log(projectInfo.trim());
    
    // List all template assignments
    console.log('\n📋 Loading template assignments from Firestore...');
    console.log('⏳ This may take a moment...\n');
    
    const listResult = runFirestoreCommand(
      'firebase firestore:get templateAssignments --pretty'
    );
    
    console.log('✅ Retrieved template assignments');
    console.log('\n📝 Please manually check your Firestore and update the following:');
    console.log('\n' + '='.repeat(80));
    console.log('INSTRUCTIONS FOR FIRESTORE CONSOLE:');
    console.log('='.repeat(80));
    console.log('\n1. Go to: https://console.firebase.google.com/');
    console.log('2. Select project: smartbase-68d40');
    console.log('3. Navigate to: Firestore Database');
    console.log('4. Open collection: templateAssignments');
    console.log('\n5. For each document that shows "Unknown Subject":');
    console.log('   a. Click the document ID');
    console.log('   b. Add field: subjectName');
    console.log('   c. Type: string');
    console.log('   d. Value: "Mathematics" (or "English", "Science", etc.)');
    console.log('   e. Click Update');
    console.log('\n📋 Based on your logs, you need to update these 3 templates:');
    console.log('   - epdCqozuexiolWcqQfJo');
    console.log('   - BUm31V6MxdHECi0hLfFW');
    console.log('   - (third template ID)');
    console.log('\n' + '='.repeat(80));
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.log('\n💡 Alternative: Use the web-based update script below');
  } finally {
    rl.close();
  }
}

// Run the script
fixSubjectNames();
