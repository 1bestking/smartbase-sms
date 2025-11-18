// Script to add professional receipt templates to Designer Template Library
// Run this script to populate the template library with receipt templates

import { collection, addDoc } from 'firebase/firestore';
import { db } from '../src/config/firebase';
import { professionalReceiptTemplates, createReceiptTemplateForFirestore } from '../data/receiptTemplates';

/**
 * Add receipt templates to the Firestore database
 * @param schoolId - The school ID to add templates for
 * @param createdBy - User ID of the admin creating the templates
 * @param createdByName - Name of the admin creating the templates
 */
export async function addReceiptTemplates(
  schoolId: string,
  createdBy: string,
  createdByName: string
): Promise<void> {
  console.log('🚀 Starting receipt template import...');
  console.log(`   School ID: ${schoolId}`);
  console.log(`   Created by: ${createdByName} (${createdBy})`);
  console.log(`   Templates to add: ${professionalReceiptTemplates.length}`);
  console.log('');

  const templatesRef = collection(db, 'spreadsheetTemplates');
  let successCount = 0;
  let errorCount = 0;

  for (const template of professionalReceiptTemplates) {
    try {
      console.log(`📄 Adding template: ${template.name}...`);
      
      const templateData = createReceiptTemplateForFirestore(
        template,
        schoolId,
        createdBy,
        createdByName
      );

      const docRef = await addDoc(templatesRef, templateData);
      
      console.log(`   ✅ Success! Template ID: ${docRef.id}`);
      console.log(`   Description: ${template.description}`);
      console.log(`   Elements: ${template.elements.length}`);
      console.log('');
      
      successCount++;
    } catch (error) {
      console.error(`   ❌ Error adding template "${template.name}":`, error);
      errorCount++;
    }
  }

  console.log('');
  console.log('═══════════════════════════════════════════');
  console.log('📊 RECEIPT TEMPLATES IMPORT SUMMARY');
  console.log('═══════════════════════════════════════════');
  console.log(`✅ Successfully added: ${successCount} templates`);
  if (errorCount > 0) {
    console.log(`❌ Failed: ${errorCount} templates`);
  }
  console.log('');
  console.log('🎉 Receipt templates are now available in:');
  console.log('   Academics → Designer → Template Library');
  console.log('');
  console.log('Next steps:');
  console.log('1. Admins can select these templates from the library');
  console.log('2. Customize keywords with school information');
  console.log('3. Save and use for payment receipts');
  console.log('═══════════════════════════════════════════');
}

// Example usage (uncomment and modify with your actual values)
/*
const SCHOOL_ID = 'your-school-id-here';
const ADMIN_ID = 'your-admin-uid-here';
const ADMIN_NAME = 'Admin Name';

addReceiptTemplates(SCHOOL_ID, ADMIN_ID, ADMIN_NAME)
  .then(() => {
    console.log('✅ All templates added successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error adding templates:', error);
    process.exit(1);
  });
*/

export default addReceiptTemplates;
