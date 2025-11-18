/**
 * Firebase CLI Script: Fix Broken Table in Template
 * 
 * This script fixes the corrupted table element in the "trying" template
 * 
 * Usage:
 *   node scripts/fix-template-table.js
 */

const admin = require('firebase-admin');
const serviceAccount = require('../serviceAccountKey.json');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Template ID from your logs
const TEMPLATE_ID = 'EUWtPl6ycXciPITzziDV';

async function fixTemplateTable() {
  console.log('🔧 Starting table fix...\n');
  
  try {
    // Get the template document
    const templateRef = db.collection('spreadsheetTemplates').doc(TEMPLATE_ID);
    const templateDoc = await templateRef.get();
    
    if (!templateDoc.exists) {
      console.error('❌ Template not found with ID:', TEMPLATE_ID);
      process.exit(1);
    }
    
    const templateData = templateDoc.data();
    console.log('✅ Template found:', templateData.name);
    console.log(`📄 Current elements: ${templateData.elements?.length || 0}\n`);
    
    // Find the table element (should be at position with y: 170)
    const elements = templateData.elements || [];
    const tableIndex = elements.findIndex(el => el.type === 'table');
    
    if (tableIndex === -1) {
      console.log('⚠️  No table element found in template');
      console.log('Creating new table element...\n');
      
      // Add new table element
      const newTable = {
        id: `table-${Date.now()}`,
        type: 'table',
        x: 50,
        y: 170,
        width: 694,
        height: 520,
        data: [
          // Header row
          [
            { content: 'Student Name' },
            { content: 'Test Score (70)' },
            { content: 'Assignment (15)' },
            { content: 'Participation (15)' },
            { content: 'Total (100)' }
          ],
          // Empty row for demo
          [
            { content: '' },
            { content: '' },
            { content: '' },
            { content: '' },
            { content: '' }
          ]
        ],
        colWidths: [200, 123, 123, 123, 125],
        rowHeights: [40, 40],
        fontSize: 12,
        headerColor: '#e2e8f0',
        headerTextColor: '#1e293b',
        borderColor: '#cbd5e1',
        locked: false,
        name: 'Grade Table'
      };
      
      elements.push(newTable);
    } else {
      console.log(`📍 Table element found at index ${tableIndex}`);
      console.log('Current table data:', JSON.stringify(elements[tableIndex].data, null, 2));
      console.log('\n🔧 Fixing table data...\n');
      
      // Fix the table element
      elements[tableIndex] = {
        ...elements[tableIndex],
        data: [
          // Header row
          [
            { content: 'Student Name' },
            { content: 'Test Score (70)' },
            { content: 'Assignment (15)' },
            { content: 'Participation (15)' },
            { content: 'Total (100)' }
          ],
          // Empty row for demo
          [
            { content: '' },
            { content: '' },
            { content: '' },
            { content: '' },
            { content: '' }
          ]
        ],
        colWidths: elements[tableIndex].colWidths || [200, 123, 123, 123, 125],
        rowHeights: elements[tableIndex].rowHeights || [40, 40],
        fontSize: elements[tableIndex].fontSize || 12,
        headerColor: elements[tableIndex].headerColor || '#e2e8f0',
        headerTextColor: elements[tableIndex].headerTextColor || '#1e293b',
        borderColor: elements[tableIndex].borderColor || '#cbd5e1'
      };
    }
    
    // Update the template
    await templateRef.update({
      elements: elements,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    console.log('✅ Table fixed successfully!');
    console.log('\n📊 New table structure:');
    console.log('   - 5 columns: Student Name, Test Score, Assignment, Participation, Total');
    console.log('   - Header row + 1 data row');
    console.log('   - Ready for grade entry\n');
    
    console.log('🎉 Done! Refresh your browser to see the fixed template.');
    
  } catch (error) {
    console.error('❌ Error fixing template:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

// Run the script
fixTemplateTable();
