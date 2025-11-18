/**
 * Update Subject Names - Firebase REST API
 * This uses Firebase REST API and your CLI authentication
 */

const { execSync } = require('child_process');
const https = require('https');

const PROJECT_ID = 'smartbase-68d40';

// Templates to update based on your logs
const UPDATES = [
  {
    id: 'epdCqozuexiolWcqQfJo',
    subjectName: 'Mathematics'
  },
  {
    id: 'BUm31V6MxdHECi0hLfFW', 
    subjectName: 'English'
  }
];

async function getAccessToken() {
  try {
    const token = execSync('firebase login:ci --no-localhost', { 
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe']
    }).trim();
    return token;
  } catch (error) {
    // Try alternative method
    try {
      const token = execSync('gcloud auth print-access-token', {
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe']
      }).trim();
      return token;
    } catch (e) {
      throw new Error('Could not get access token. Please ensure you are logged in with: firebase login');
    }
  }
}

function updateDocument(templateId, subjectName, accessToken) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      fields: {
        subjectName: { stringValue: subjectName },
        subject: { stringValue: subjectName }
      }
    });

    const options = {
      hostname: 'firestore.googleapis.com',
      port: 443,
      path: `/v1/projects/${PROJECT_ID}/databases/(default)/documents/templateAssignments/${templateId}?updateMask.fieldPaths=subjectName&updateMask.fieldPaths=subject`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
        'Content-Length': data.length
      }
    };

    const req = https.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve({ success: true, data: responseData });
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${responseData}`));
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(data);
    req.end();
  });
}

async function main() {
  console.log('\n' + '='.repeat(80));
  console.log('🔧 UPDATING TEACHER TEMPLATE SUBJECT NAMES');
  console.log('='.repeat(80));
  
  console.log('\n📋 Will update these templates:');
  UPDATES.forEach((update, i) => {
    console.log(`   ${i + 1}. ${update.id} → "${update.subjectName}"`);
  });
  
  console.log('\n⏳ Getting access token...');
  
  try {
    const accessToken = await getAccessToken();
    console.log('✅ Access token obtained');
    
    console.log('\n💾 Updating Firestore...\n');
    
    let successCount = 0;
    let errorCount = 0;
    
    for (const update of UPDATES) {
      try {
        console.log(`   Updating ${update.id}...`);
        await updateDocument(update.id, update.subjectName, accessToken);
        console.log(`   ✅ Success: ${update.id} → "${update.subjectName}"`);
        successCount++;
      } catch (error) {
        console.log(`   ❌ Failed: ${update.id} - ${error.message}`);
        errorCount++;
      }
    }
    
    console.log('\n' + '='.repeat(80));
    console.log('📊 RESULTS');
    console.log('='.repeat(80));
    console.log(`✅ Successfully updated: ${successCount}`);
    console.log(`❌ Failed: ${errorCount}`);
    console.log('='.repeat(80));
    
    if (successCount > 0) {
      console.log('\n🎉 Done! Next steps:');
      console.log('   1. Refresh your application');
      console.log('   2. Click "Publish Grades" again');
      console.log('   3. Check console for proper subject names\n');
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.log('\n💡 Alternative: Please update manually in Firebase Console');
    console.log('   Or open fix-subjects.html in your browser\n');
  }
}

main();
