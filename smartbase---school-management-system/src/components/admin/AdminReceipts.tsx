import React, { useState, useEffect } from 'react';
import ReceiptsDashboard from './ReceiptsDashboard';
import Academics from '../../../components/dashboard/Academics';
import { useAuth } from '../../context/AuthContext';
import { updateSelectedTemplate, getReceiptSettings } from '../../services/receiptSettingsService';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import toast from 'react-hot-toast';

/**
 * AdminReceipts - Simplified receipt management integrated with Designer Template Library
 * 
 * This component provides:
 * - Receipt Management Dashboard (view, search, void receipts)
 * - Integration with Designer Template Library for receipt templates
 * 
 * Template Selection Flow:
 * 1. User clicks "Select Template" button
 * 2. Navigates to Designer Template Library (full-screen overlay)
 * 3. User selects a receipt template
 * 4. Returns to Receipts Dashboard with selected template
 */
const AdminReceipts: React.FC = () => {
  const { user } = useAuth();
  const [templateSelectionMode, setTemplateSelectionMode] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<{ id: string; name: string; elements: any[] } | null>(null);
  const [loading, setLoading] = useState(true);

  // Load saved template on mount
  useEffect(() => {
    const loadSavedTemplate = async () => {
      if (!user?.schoolId) {
        setLoading(false);
        return;
      }
      
      try {
        console.log('💾 Loading saved receipt template...');
        
        // Load receipt settings to get selected template ID
        const settings = await getReceiptSettings(user.schoolId);
        
        if (settings?.selectedTemplateId && settings?.selectedTemplateName) {
          console.log('✅ Found saved template:', settings.selectedTemplateName);
          
          // Load the full template from spreadsheetTemplates
          const templateDoc = await getDoc(doc(db, 'spreadsheetTemplates', settings.selectedTemplateId));
          
          if (templateDoc.exists()) {
            const templateData = templateDoc.data();
            setSelectedTemplate({
              id: templateDoc.id,
              name: settings.selectedTemplateName,
              elements: templateData.elements || [],
            });
            console.log('🎯 Template loaded successfully:', settings.selectedTemplateName);
          } else {
            console.warn('⚠️ Template not found in database:', settings.selectedTemplateId);
          }
        } else {
          console.log('ℹ️ No template selected yet');
        }
      } catch (error) {
        console.error('❌ Error loading saved template:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadSavedTemplate();
  }, [user?.schoolId]);

  const handleSelectTemplate = () => {
    setTemplateSelectionMode(true);
  };

  const handleTemplateSelected = async (template: { id: string; name: string; elements: any[] }) => {
    try {
      const schoolId = user?.schoolId;
      if (!schoolId || !user?.id) {
        toast.error('Unable to save template: Missing school or user information');
        return;
      }

      console.log('💾 Saving template selection to database...');
      console.log('Template ID:', template.id);
      console.log('Template Name:', template.name);
      
      // Save template selection to receipt settings
      await updateSelectedTemplate(schoolId, template.id, template.name, user.id);
      
      console.log('✅ Template saved successfully!');
      
      setSelectedTemplate(template);
      setTemplateSelectionMode(false);
      toast.success(`Template "${template.name}" selected and saved successfully! \ud83c\udf89`, { duration: 4000 });
    } catch (error) {
      console.error('Error saving template selection:', error);
      toast.error('Failed to save template selection');
    }
  };

  const handleCancelTemplateSelection = () => {
    setTemplateSelectionMode(false);
  };

  const handleClearSelectedTemplate = async () => {
    // Also clear from database
    if (user?.schoolId && user?.id) {
      try {
        await updateSelectedTemplate(user.schoolId, '', '', user.id);
        toast.success('Template selection cleared');
      } catch (error) {
        console.error('Error clearing template:', error);
      }
    }
    setSelectedTemplate(null);
  };

  // Show Designer Template Library overlay when in selection mode
  if (templateSelectionMode) {
    return (
      <div className="fixed inset-0 bg-white dark:bg-gray-900 z-50 overflow-auto">
        <Academics 
          currentUser={user}
          templateSelectionMode={true}
          onTemplateSelected={handleTemplateSelected}
          onCancelTemplateSelection={handleCancelTemplateSelection}
          initialView="designer"
        />
      </div>
    );
  }

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading receipt template...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ReceiptsDashboard 
        onSelectTemplate={handleSelectTemplate}
        selectedTemplate={selectedTemplate}
        onClearSelectedTemplate={handleClearSelectedTemplate}
      />
    </div>
  );
};

export default AdminReceipts;
