import React, { useState, useEffect } from 'react';
import { View } from './academics/SideNav';
import { AcademicsDashboard } from './academics/AcademicsDashboard';
import { DesignerPage } from './academics/DesignerPage';
import { DedicatedDesigner } from './academics/DedicatedDesigner';
import { TemplateStartPage } from './academics/TemplateStartPage';
import { TemplateLibrary } from './academics/TemplateLibrary';
import { SpreadsheetTemplates } from './academics/SpreadsheetTemplates';
import { GradeSubmissions } from './academics/GradeSubmissions';
import { PublishedGradeSheets } from './academics/PublishedGradeSheets';
import { EnhancedPublishedGradeSheets } from './academics/EnhancedPublishedGradeSheets';
import { BulkOperations } from './academics/BulkOperations';
import { DarkModeToggle, KeyboardShortcuts } from './academics/AccessibilityFeatures';
import { OnboardingTour } from './academics/OnboardingTour';
import { GradeSheetSelectorModal } from './academics/GradeSheetSelectorModal';
import { SavedTemplate, Assignment, Student, Instructor, SchoolClass, PublishedGradeSheet } from '../../types/academics';
import { GradeSubmission } from '../../hooks/useGradeSubmissions';
import toast, { Toaster } from 'react-hot-toast';
import { useGradeSubmissions } from '../../hooks/useGradeSubmissions';
import { useUsers } from '../../src/hooks/useUsers'; // Fixed: Using the correct useUsers hook that actually fetches from Firebase
import { useSpreadsheetTemplates } from '../../hooks/useSpreadsheetTemplates';
import { useTemplateAssignments } from '../../hooks/useTemplateAssignments';
import { collection, addDoc, serverTimestamp, deleteDoc, doc, getDocs, query, where, writeBatch, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { serializeElementsForFirestore } from '../../utils/firestoreElementSerializer';

interface AcademicsProps {
  currentUser: any;
  templateSelectionMode?: boolean;
  onTemplateSelected?: (template: { id: string; name: string; elements: any[] }) => void;
  onCancelTemplateSelection?: () => void;
  initialView?: View;
}

export default function Academics({ 
  currentUser,
  templateSelectionMode = false,
  onTemplateSelected,
  onCancelTemplateSelection,
  initialView = 'dashboard'
}: AcademicsProps) {
  const schoolId = currentUser?.schoolId || null;
  const userId = currentUser?.id || null;
  const userName = currentUser ? `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() : '';
  
  // Firestore hooks
  const { submissions, loading: submissionsLoading, confirmSubmission, rejectSubmission, updateSubmission } = useGradeSubmissions({ 
    schoolId, 
    realtime: true 
  });
  const { users, loading: usersLoading } = useUsers({ schoolId, realtime: true });
  // Load ALL templates including drafts (isActive: false) and published (isActive: true)
  const { templates, loading: templatesLoading, createTemplate, updateTemplate: updateTemplateHook } = useSpreadsheetTemplates({ 
    schoolId, 
    // Don't filter by isActive - show both drafts and published templates
    realtime: true 
  });
  const { assignments, loading: assignmentsLoading, createAssignment } = useTemplateAssignments({ 
    schoolId, 
    realtime: true 
  });
  
  const [activeView, setActiveView] = useState<View>(initialView);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [showDedicatedDesigner, setShowDedicatedDesigner] = useState(false);
  const [templateToEdit, setTemplateToEdit] = useState<SavedTemplate | null>(null);
  const [showGradeSheetSelector, setShowGradeSheetSelector] = useState(false);
  const [selectedClassesForGradeSheet, setSelectedClassesForGradeSheet] = useState<Array<{ id: string; name: string; gradeLevel?: number }>>([]);

  const keyboardShortcuts = [
    { key: 'D', description: 'Go to Dashboard' },
    { key: 'T', description: 'View Templates' },
    { key: 'N', description: 'Open Designer' },
    { key: 'S', description: 'View Submissions' },
    { key: 'U', description: 'Bulk Upload' },
  ];

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      switch (e.key.toLowerCase()) {
        case 'd':
          setActiveView('dashboard');
          break;
        case 't':
          setActiveView('templates');
          break;
        case 'n':
          setActiveView('designer');
          break;
        case 's':
          setActiveView('submissions');
          break;
        case 'u':
          setShowBulkUpload(true);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  // Derive real data from Firebase users instead of using mock data
  // Debug: Log users to see what we're working with
  useEffect(() => {
    console.log('=== ACADEMICS DEBUG ===');
    console.log('Total users loaded:', users.length);
    console.log('schoolId:', schoolId);
    
    if (users.length > 0) {
      console.log('Sample user:', users[0]);
      
      // Check for teachers with exact role match
      const exactTeachers = users.filter((u: any) => u.role === 'teacher');
      console.log('Teachers with exact role="teacher":', exactTeachers.length, exactTeachers);
      
      // Check for case-insensitive match
      const caseInsensitiveTeachers = users.filter((u: any) => u.role?.toLowerCase() === 'teacher');
      console.log('Teachers (case-insensitive):', caseInsensitiveTeachers.length);
      
      // Show all unique roles in the database
      const allRoles = [...new Set(users.map((u: any) => u.role))];
      console.log('All unique roles in database:', allRoles);
      
      // Show all users with their roles and names
      console.log('All users:', users.map((u: any) => ({
        id: u.id,
        role: u.role,
        name: u.name || `${u.firstName} ${u.lastName}`,
        email: u.email
      })));
    } else {
      console.log('No users loaded yet - still fetching from Firebase');
    }
    console.log('======================');
  }, [users, schoolId]);

  const students: Student[] = users
    .filter((u: any) => u.role === 'student')
    .map((u: any) => ({
      id: u.id,
      name: u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'Unknown Student',
      classId: u.classId || u.grade || 'unassigned',
    }));

  // Filter for teachers - handle multiple possible role values
  const instructors: Instructor[] = users
    .filter((u: any) => {
      const role = u.role?.toLowerCase();
      return role === 'teacher' || role === 'teachers' || role === 'instructor';
    })
    .map((u: any) => {
      // Handle both name formats: single 'name' field or 'firstName'/'lastName'
      let displayName = u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim();
      if (!displayName || displayName.length === 0) {
        displayName = u.email?.split('@')[0] || 'Unknown Teacher';
      }
      
      // Extract assigned classes from various possible field names
      let assignedClasses: (string | number)[] = [];
      if (u.gradesAssigned && Array.isArray(u.gradesAssigned)) {
        assignedClasses = u.gradesAssigned;
      } else if (u.assignedGrades && Array.isArray(u.assignedGrades)) {
        assignedClasses = u.assignedGrades;
      } else if (u.classes && Array.isArray(u.classes)) {
        assignedClasses = u.classes;
      } else if (u.grade) {
        assignedClasses = [u.grade];
      }
      
      return {
        id: u.id || u.uid,
        name: displayName,
        assignedClasses: assignedClasses,
      };
    });

  // Extract unique classes from multiple sources
  const classesFromTeachers = users
    .filter((u: any) => {
      const role = u.role?.toLowerCase();
      return role === 'teacher' || role === 'teachers' || role === 'instructor';
    })
    .flatMap((u: any) => {
      // Handle different possible fields for assigned classes
      if (u.gradesAssigned && Array.isArray(u.gradesAssigned)) {
        return u.gradesAssigned;
      }
      if (u.assignedGrades && Array.isArray(u.assignedGrades)) {
        return u.assignedGrades;
      }
      if (u.classes && Array.isArray(u.classes)) {
        return u.classes;
      }
      if (u.classId) {
        return [u.classId];
      }
      if (u.grade) {
        return [u.grade];
      }
      return [];
    });
  
  const classesFromStudents = users
    .filter((u: any) => u.role === 'student')
    .map((u: any) => u.classId || u.grade)
    .filter(Boolean);
  
  // Combine and get unique class IDs
  const allClassIds = [...classesFromTeachers, ...classesFromStudents];
  const uniqueClassIds = Array.from(new Set(allClassIds.filter(Boolean)));
  
  const classes: SchoolClass[] = uniqueClassIds.map(classId => {
    const classIdNum = Number(classId);
    const grade = !isNaN(classIdNum) ? classIdNum : undefined;
    
    return {
      id: String(classId),
      name: String(classId).includes('Grade') || String(classId).includes('Class') 
        ? String(classId) 
        : `Grade ${classId}`,
      grade,
    };
  });

  // Debug: Log the extracted data
  useEffect(() => {
    console.log('Instructors for dropdown:', instructors);
    console.log('Classes for dropdown:', classes);
  }, [instructors.length, classes.length]);

  const handleSaveTemplate = async (name: string, type: 'student' | 'master', elements: any[], canvasState?: any) => {
    try {
      console.log('[handleSaveTemplate] Saving template with canvas state:', canvasState);
      
      const templateData: any = {
        schoolId: schoolId!,
        name,
        type,
        elements,
        previewImage: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjEwIiBoZWlnaHQ9IjI5NyIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZTFhYmFmIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjIwcHgiIGZpbGw9IiNmZmYiPlByZXZpZXc8L3RleHQ+PC9zdmc+',
        createdBy: userId,
        createdByName: userName,
        isActive: true,
      };
      
      // Include canvas state if provided
      if (canvasState) {
        templateData.canvasSettings = {
          paperSize: canvasState.paperSize,
          backgroundColor: canvasState.backgroundColor,
          watermarkText: canvasState.watermarkText,
          showGrid: canvasState.showGrid,
          gridSize: canvasState.gridSize,
          zoom: canvasState.zoom,
        };
      }
      
      await createTemplate(templateData);
      toast.success('Template saved successfully!');
      setActiveView('templates');
    } catch (error) {
      console.error('Error saving template:', error);
      toast.error('Failed to save template');
    }
  };

  // Handler for DedicatedDesigner save - saves to spreadsheetTemplates and updates assignments
  const handleSaveMasterTemplate = async (name: string, type: 'student' | 'master', elements: any[], canvasState?: any) => {
    try {
      console.log('=== SAVING TEMPLATE TO LIBRARY ===');
      console.log('Template Name:', name);
      console.log('Template Type:', type);
      console.log('Elements Count:', elements?.length || 0);
      console.log('Template ID (if editing):', templateToEdit?.id);
      console.log('Canvas State:', canvasState);
      console.log('============================');

      // Validate elements before saving
      if (!elements || elements.length === 0) {
        toast.error('Cannot save empty template! Please add some design elements first.');
        console.error('⚠️ ATTEMPTED TO SAVE TEMPLATE WITH NO ELEMENTS!');
        return;
      }
      
      // Serialize elements for Firestore - converts nested arrays in table elements to JSON strings
      const serializedElements = serializeElementsForFirestore(elements);
      
      console.log('📦 Serialized elements for storage:', serializedElements);
      
      const templateData: any = {
        schoolId: schoolId!,
        name,
        type,
        elements: serializedElements,
        elementsCount: serializedElements.length,
        previewImage: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjEwIiBoZWlnaHQ9IjI5NyIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZTFhYmFmIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjIwcHgiIGZpbGw9IiNmZmYiPlByZXZpZXc8L3RleHQ+PC9zdmc+',
        createdBy: userId,
        createdByName: userName,
        lastModified: serverTimestamp(),
        isActive: true,
        visibility: templateToEdit?.visibility || 'blocked',
        isDraft: false,
        updatedAt: serverTimestamp(),
      };
      
      // Include canvas settings if provided
      if (canvasState) {
        templateData.canvasSettings = {
          paperSize: canvasState.paperSize,
          backgroundColor: canvasState.backgroundColor,
          watermarkText: canvasState.watermarkText,
          showGrid: canvasState.showGrid,
          gridSize: canvasState.gridSize,
          zoom: canvasState.zoom,
        };
        console.log('📐 Saving canvas settings:', templateData.canvasSettings);
      }
      
      // Check if we're editing an existing template
      if (templateToEdit?.id) {
        // UPDATE existing template
        const templateRef = doc(db, 'spreadsheetTemplates', templateToEdit.id);
        await updateDoc(templateRef, templateData);
        
        console.log('✅ Template UPDATED in library:', templateToEdit.id);
        
        // PROPAGATE CHANGES to all assignments using this template
        await updateTemplateAssignments(templateToEdit.id, serializedElements, name);
        
        toast.success(`Template "${name}" updated! All teacher assignments have been updated.`);
      } else {
        // CREATE new template
        const templatesRef = collection(db, 'spreadsheetTemplates');
        const docRef = await addDoc(templatesRef, {
          ...templateData,
          createdAt: serverTimestamp(),
        });
        
        console.log('✅ New template saved to library with ID:', docRef.id);
        toast.success(`Template "${name}" created successfully!`);
      }
      
      console.log('📚 Template is now available in the Templates tab');
      setShowDedicatedDesigner(false);
      setTemplateToEdit(null);
      setActiveView('templates');
    } catch (error) {
      console.error('Error saving template to library:', error);
      toast.error('Failed to save template');
    }
  };

  // Update all assignments when template is edited
  const updateTemplateAssignments = async (templateId: string, updatedElements: any[], updatedName: string) => {
    try {
      console.log('🔄 Updating all assignments for template:', templateId);
      
      // Query all assignments for this template
      const assignmentsRef = collection(db, 'templateAssignments');
      const q = query(assignmentsRef, where('templateId', '==', templateId));
      const assignmentSnapshot = await getDocs(q);
      
      console.log(`Found ${assignmentSnapshot.size} assignments to update`);
      
      if (assignmentSnapshot.empty) {
        console.log('ℹ️ No assignments found for this template');
        return;
      }
      
      // Batch update all assignments
      const batch = writeBatch(db);
      
      assignmentSnapshot.docs.forEach((assignmentDoc) => {
        const assignmentRef = doc(db, 'templateAssignments', assignmentDoc.id);
        batch.update(assignmentRef, {
          templateElements: updatedElements,
          templateName: updatedName,
          updatedAt: serverTimestamp(),
        });
      });
      
      await batch.commit();
      console.log(`✅ Successfully updated ${assignmentSnapshot.size} assignments`);
    } catch (error) {
      console.error('❌ Error updating template assignments:', error);
      throw error;
    }
  };
  
  // Delete template and all its assignments
  const handleDeleteTemplate = async (templateId: string, templateName: string) => {
    // Confirm deletion
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${templateName}"?\n\n` +
      `This will:\n` +
      `• Permanently delete the template from Firebase\n` +
      `• Remove all teacher assignments using this template\n` +
      `• This action CANNOT be undone!`
    );
    
    if (!confirmDelete) return;
    
    try {
      console.log('🗑️ Deleting template:', templateId, templateName);
      console.log('📋 Current user:', { userId, schoolId, role: currentUser?.role });
      
      // Find the template to see its data
      const template = templates.find(t => t.id === templateId);
      console.log('📋 Template data:', template);
      console.log('📋 Template schoolId:', template?.schoolId);
      console.log('📋 User schoolId:', schoolId);
      console.log('📋 SchoolIds match:', template?.schoolId === schoolId);
      
      // First, delete all assignments using this template
      const assignmentsRef = collection(db, 'templateAssignments');
      const q = query(assignmentsRef, where('templateId', '==', templateId));
      const assignmentSnapshot = await getDocs(q);
      
      console.log(`Found ${assignmentSnapshot.size} assignments to delete`);
      
      // Delete assignments in batch
      if (!assignmentSnapshot.empty) {
        const batch = writeBatch(db);
        assignmentSnapshot.docs.forEach((assignmentDoc) => {
          batch.delete(doc(db, 'templateAssignments', assignmentDoc.id));
        });
        await batch.commit();
        console.log(`✅ Deleted ${assignmentSnapshot.size} assignments`);
      }
      
      // Then delete the template itself
      console.log('🗑️ Attempting to delete template document...');
      console.log('🗑️ Collection: spreadsheetTemplates');
      console.log('🗑️ Document ID:', templateId);
      console.log('🗑️ Full path:', `spreadsheetTemplates/${templateId}`);
      
      const templateRef = doc(db, 'spreadsheetTemplates', templateId);
      console.log('🗑️ Document reference created:', templateRef.path);
      
      // Try to read the document first to see if it exists
      try {
        const docSnap = await getDoc(templateRef);
        console.log('📄 Document exists:', docSnap.exists());
        if (docSnap.exists()) {
          console.log('📄 Document data:', docSnap.data());
        }
      } catch (readError) {
        console.error('❌ Error reading document:', readError);
      }
      
      await deleteDoc(templateRef);
      
      console.log('✅ Template deleted from Firebase');
      toast.success(`Template "${templateName}" and all its assignments have been deleted.`);
    } catch (error) {
      console.error('❌ Error deleting template:', error);
      console.error('❌ Error details:', { 
        message: error.message, 
        code: error.code,
        userId,
        schoolId,
        userRole: currentUser?.role
      });
      toast.error('Failed to delete template');
    }
  };

  const handleAssignTemplate = async (templateId: string, instructorId: string, classId: string, academicYear: string, subject?: string) => {
    try {
      const template = templates.find(t => t.id === templateId);
      const instructor = users.find((u: any) => u.id === instructorId);
      const classData = classes.find(c => c.id === classId);
      
      if (!template) {
        toast.error('Template not found');
        return;
      }
      
      console.log('📋 Assigning template with full canvas design:', {
        templateId,
        templateName: template.name,
        elementsCount: template.elements?.length || 0,
      });
      
      // Build assignment data, only including optional fields if they have values
      const assignmentData: any = {
        schoolId: schoolId!,
        templateId,
        templateName: template?.name,
        templateType: template?.type,
        templateElements: template?.elements || [], // Include full canvas elements
        instructorId,
        classId,
        className: classData?.name,
        academicYear,
        status: 'assigned',
        assignedBy: userId,
        assignedByName: userName,
      };
      
      // Only include optional fields if they have actual values
      if (instructor) {
        const instructorName = `${instructor.firstName || ''} ${instructor.lastName || ''}`.trim();
        if (instructorName) {
          assignmentData.instructorName = instructorName;
        }
      }
      
      if (subject && subject.trim()) {
        assignmentData.subject = subject.trim();
      }
      
      await createAssignment(assignmentData);
      console.log('✅ Template assigned with complete canvas design to teacher');
      toast.success('Template assigned successfully!');
    } catch (error) {
      console.error('Error assigning template:', error);
      toast.error('Failed to assign template');
    }
  };

  const handleConfirmSubmission = async (submissionId: string) => {
    try {
      await confirmSubmission(submissionId);
      toast.success('Submission confirmed successfully!');
    } catch (error) {
      console.error('Error confirming submission:', error);
      toast.error('Failed to confirm submission');
    }
  };


  const handleBulkUpload = (data: any[]) => {
    console.log('Bulk upload data:', data);
    toast.success(`Successfully uploaded ${data.length} grade records!`);
    // Process the uploaded data here
  };

  useEffect(() => {
    // Replace feather icons when view changes
    // @ts-ignore
    if (window.feather) {
      // @ts-ignore
      window.feather.replace();
    }
  }, [activeView]);

  // If in template selection mode, directly show designer template library
  useEffect(() => {
    if (templateSelectionMode) {
      setActiveView('designer'); // Show designer template library instead of templates list
    }
  }, [templateSelectionMode]);

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return submissionsLoading || templatesLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            <AcademicsDashboard 
              students={students} 
              submissions={submissions} 
              templates={templates} 
              instructors={instructors} 
              classes={classes}
              publishedSheets={[]}
              onViewSheet={() => {}}
            />
            {/* Quick Action: Open Full Screen Designer */}
            <button
              onClick={() => setShowDedicatedDesigner(true)}
              className="fixed bottom-20 right-4 md:bottom-24 md:right-8 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full shadow-2xl hover:shadow-indigo-500/50 hover:scale-110 transition-all duration-300 z-30 flex items-center gap-2 font-semibold"
              title="Open Full Screen Designer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
              <span className="hidden md:inline">Design Template</span>
            </button>
          </>
        );
      case 'templates':
        return <SpreadsheetTemplates 
                  templates={templates} 
                  instructors={instructors} 
                  classes={classes} 
                  onAssign={handleAssignTemplate}
                  schoolId={schoolId!}
                  adminId={userId!}
                  adminName={userName}
                  onTemplatesUpdate={() => {
                    // Templates will auto-reload via realtime listener
                    console.log('Templates updated - realtime listener will refresh');
                  }}
                  onEditTemplate={(template) => {
                    // Open template in designer for editing
                    console.log('=== OPENING TEMPLATE FOR EDITING ===');
                    console.log('Template ID:', template.id);
                    console.log('Template Name:', template.name);
                    console.log('Elements in template:', template.elements?.length || 0);
                    console.log('Elements data:', JSON.stringify(template.elements, null, 2));
                    console.log('==================================');
                    setTemplateToEdit(template as any);
                    setShowDedicatedDesigner(true);
                  }}
                  onDeleteTemplate={handleDeleteTemplate}
                  templateSelectionMode={templateSelectionMode}
                  onTemplateSelected={onTemplateSelected}
                  onCancelTemplateSelection={onCancelTemplateSelection}
                />;
      case 'designer':
        return <TemplateLibrary 
                  schoolId={schoolId!}
                  instructors={instructors}
                  classes={classes}
                  selectedClassesForGradeSheet={selectedClassesForGradeSheet}
                  currentUserName={userName}
                  currentUserId={userId!}
                  templateSelectionMode={templateSelectionMode}
                  onTemplateSelected={onTemplateSelected}
                  onCancelTemplateSelection={onCancelTemplateSelection}
                  onCreateNew={() => {
                    setTemplateToEdit(null);
                    setShowDedicatedDesigner(true);
                  }}
                  onOpenTemplate={(templateId) => {
                    // Find the template and open it in designer
                    const template = templates.find(t => t.id === templateId);
                    if (template) {
                      setTemplateToEdit(template);
                      setShowDedicatedDesigner(true);
                    }
                  }}
                />;
      case 'submissions':
        return <GradeSubmissions 
                  submissions={submissions} 
                  templates={templates} 
                  instructors={instructors} 
                  classes={classes}
                  students={students}
                  onConfirm={handleConfirmSubmission}
                  schoolId={schoolId}
                />;
      case 'published':
        return <EnhancedPublishedGradeSheets 
                  currentUser={currentUser}
                />;
      default:
        return null;
    }
  };

  // Render DedicatedDesigner as full-screen overlay
  if (showDedicatedDesigner) {
    const initialData = templateToEdit ? {
      id: templateToEdit.id,
      name: templateToEdit.name,
      type: templateToEdit.type as 'student' | 'master',
      elements: templateToEdit.elements || [],
      canvasSettings: templateToEdit.canvasSettings || undefined,
    } : null;
    
    console.log('=== PASSING TO DEDICATED DESIGNER ===');
    console.log('Has template to edit:', !!templateToEdit);
    if (initialData) {
      console.log('Initial template ID:', initialData.id);
      console.log('Initial template name:', initialData.name);
      console.log('Initial elements count:', initialData.elements?.length || 0);
      console.log('Initial elements:', JSON.stringify(initialData.elements, null, 2));
    }
    console.log('=====================================');
    
    return (
      <DedicatedDesigner
        onSave={handleSaveMasterTemplate}
        onBack={() => {
          setShowDedicatedDesigner(false);
          setTemplateToEdit(null);
        }}
        initialTemplate={initialData}
        schoolId={schoolId!}
        userId={userId!}
        userName={userName}
      />
    );
  }

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '12px',
            fontWeight: 600,
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      {!templateSelectionMode && (
        <>
          <OnboardingTour />
          <DarkModeToggle />
          <KeyboardShortcuts shortcuts={keyboardShortcuts} />
        </>
      )}
      
      <div className="h-full flex flex-col relative bg-slate-50 dark:bg-neutral-900">
        {renderView()}
      </div>

      {/* Grade Sheet Selector Modal */}
      <GradeSheetSelectorModal
        isOpen={showGradeSheetSelector}
        onClose={() => setShowGradeSheetSelector(false)}
        schoolId={schoolId!}
        onSelectClasses={(selectedClasses) => {
          setSelectedClassesForGradeSheet(selectedClasses);
          setShowGradeSheetSelector(false);
          setActiveView('designer'); // Navigate to template library
          toast.success(`${selectedClasses.length} classes selected. Choose a template to assign.`);
        }}
      />

      {/* Floating Action Button for Grade Sheet Selector */}
      {!templateSelectionMode && activeView === 'dashboard' && (
        <button
          onClick={() => setShowGradeSheetSelector(true)}
          className="fixed bottom-8 right-8 px-5 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full shadow-2xl hover:shadow-purple-500/50 hover:scale-110 transition-all duration-300 z-40 flex items-center gap-2 font-semibold"
          title="Assign Grade Sheets to Students"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span className="hidden md:inline">Student Grade Sheets</span>
        </button>
      )}
    </>
  );
}
