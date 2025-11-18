/**
 * API Service Layer
 * 
 * This file provides a centralized API service layer for all backend calls.
 * Currently uses mock data, but can easily be replaced with real API calls.
 */

import { 
  MasterGradeSheet, 
  StudentGradeEntry, 
  AttendanceRecord,
  ClassAttendanceSession 
} from '../types';
import { 
  GradeSheetTemplate, 
  TemplateAssignment 
} from '../types/gradeSheetTypes';
import { 
  PublishedStudentGrade,
  PublicationOptions,
  extractStudentGrades,
  batchPublishGrades,
  validateForPublication
} from '../utils/gradePublicationService';

// Base URL for API (can be configured via environment variables)
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || '/api';

// ============================================================================
// Grade API
// ============================================================================

class GradeAPI {
  /**
   * Get published grades for a student
   */
  async getPublishedGrades(
    studentId: string,
    options?: {
      academicYear?: string;
      academicTerm?: string;
      subject?: string;
    }
  ): Promise<PublishedStudentGrade[]> {
    // TODO: Replace with real API call
    // const response = await fetch(`${API_BASE_URL}/students/${studentId}/grades?${new URLSearchParams(options as any)}`);
    // return response.json();
    
    // Mock implementation
    const mockPublishedGrades = this.getMockPublishedGrades(studentId);
    
    // Apply filters
    let filtered = mockPublishedGrades;
    if (options?.academicYear) {
      filtered = filtered.filter(g => g.academicYear === options.academicYear);
    }
    if (options?.academicTerm) {
      filtered = filtered.filter(g => g.academicTerm === options.academicTerm);
    }
    if (options?.subject) {
      filtered = filtered.filter(g => g.subjectName === options.subject);
    }
    
    return Promise.resolve(filtered);
  }

  /**
   * Publish grades to students
   */
  async publishGrades(
    masterGradeSheetId: string,
    template: GradeSheetTemplate,
    masterSheet: MasterGradeSheet,
    options: PublicationOptions
  ): Promise<{ success: boolean; published: number; failed: number; errors: string[] }> {
    // Validate before publishing
    const validation = validateForPublication(masterSheet);
    if (!validation.isValid) {
      return {
        success: false,
        published: 0,
        failed: masterSheet.grades.length,
        errors: validation.errors,
      };
    }
    
    // Extract grades for all students
    const publishedGrades = extractStudentGrades(masterSheet, template, options);
    
    // Batch publish (in real implementation, this would save to database)
    const result = await batchPublishGrades(publishedGrades, options.notifyParents);
    
    return result;
  }

  /**
   * Verify grade authenticity using PIN
   */
  async verifyGrade(
    verificationPin: string,
    studentId?: string
  ): Promise<{ isValid: boolean; grade?: PublishedStudentGrade; message: string }> {
    // TODO: Replace with real API call
    // const response = await fetch(`${API_BASE_URL}/grades/verify`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ verificationPin, studentId }),
    // });
    // return response.json();
    
    // Mock implementation
    const allGrades = this.getAllMockPublishedGrades();
    const grade = allGrades.find(g => g.verificationPin === verificationPin);
    
    if (!grade) {
      return {
        isValid: false,
        message: 'Invalid verification PIN. Grade record not found.',
      };
    }
    
    if (studentId && grade.studentId !== studentId) {
      return {
        isValid: false,
        message: 'Student ID does not match the grade record.',
      };
    }
    
    return {
      isValid: true,
      grade,
      message: 'Grade verified successfully. This is an authentic grade record.',
    };
  }

  // Mock data helper methods
  private getMockPublishedGrades(studentId: string): PublishedStudentGrade[] {
    return this.getAllMockPublishedGrades().filter(g => g.studentId === studentId);
  }

  private getAllMockPublishedGrades(): PublishedStudentGrade[] {
    // This would normally come from localStorage or a cache
    const stored = localStorage.getItem('publishedGrades');
    if (stored) {
      return JSON.parse(stored);
    }
    return [];
  }
}

// ============================================================================
// Template API
// ============================================================================

class TemplateAPI {
  /**
   * Get all templates
   */
  async getAllTemplates(): Promise<GradeSheetTemplate[]> {
    // TODO: Replace with real API call
    // const response = await fetch(`${API_BASE_URL}/templates`);
    // return response.json();
    
    const stored = localStorage.getItem('gradeSheetTemplates');
    return Promise.resolve(stored ? JSON.parse(stored) : []);
  }

  /**
   * Get assigned templates for a teacher
   */
  async getAssignedTemplates(teacherId: string): Promise<TemplateAssignment[]> {
    // TODO: Replace with real API call
    // const response = await fetch(`${API_BASE_URL}/teacher/${teacherId}/templates/assigned`);
    // return response.json();
    
    const stored = localStorage.getItem('templateAssignments');
    const all = stored ? JSON.parse(stored) : [];
    return Promise.resolve(all.filter((a: TemplateAssignment) => a.teacherId === teacherId && a.isActive));
  }

  /**
   * Create a new template
   */
  async createTemplate(template: GradeSheetTemplate): Promise<GradeSheetTemplate> {
    // TODO: Replace with real API call
    // const response = await fetch(`${API_BASE_URL}/templates`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(template),
    // });
    // return response.json();
    
    const stored = localStorage.getItem('gradeSheetTemplates');
    const templates = stored ? JSON.parse(stored) : [];
    templates.push(template);
    localStorage.setItem('gradeSheetTemplates', JSON.stringify(templates));
    return Promise.resolve(template);
  }

  /**
   * Assign template to teacher
   */
  async assignTemplate(assignment: TemplateAssignment): Promise<TemplateAssignment> {
    // TODO: Replace with real API call
    
    const stored = localStorage.getItem('templateAssignments');
    const assignments = stored ? JSON.parse(stored) : [];
    assignments.push(assignment);
    localStorage.setItem('templateAssignments', JSON.stringify(assignments));
    return Promise.resolve(assignment);
  }
}

// ============================================================================
// Master Grade Sheet API
// ============================================================================

class MasterGradeSheetAPI {
  /**
   * Get all master grade sheets
   */
  async getAllSheets(): Promise<MasterGradeSheet[]> {
    const stored = localStorage.getItem('masterGradeSheets');
    return Promise.resolve(stored ? JSON.parse(stored) : []);
  }

  /**
   * Get assigned grade sheets for a teacher
   */
  async getAssignedSheets(teacherId: string): Promise<MasterGradeSheet[]> {
    const all = await this.getAllSheets();
    return all.filter(sheet => sheet.teacherId === teacherId);
  }

  /**
   * Get a specific grade sheet by ID
   */
  async getSheetById(sheetId: string): Promise<MasterGradeSheet | null> {
    const all = await this.getAllSheets();
    return all.find(sheet => sheet.id === sheetId) || null;
  }

  /**
   * Create a new master grade sheet
   */
  async createSheet(sheet: MasterGradeSheet): Promise<MasterGradeSheet> {
    const all = await this.getAllSheets();
    all.push(sheet);
    localStorage.setItem('masterGradeSheets', JSON.stringify(all));
    return sheet;
  }

  /**
   * Update a master grade sheet (for teacher filling grades)
   */
  async updateSheet(sheetId: string, updates: Partial<MasterGradeSheet>): Promise<MasterGradeSheet> {
    const all = await this.getAllSheets();
    const index = all.findIndex(sheet => sheet.id === sheetId);
    
    if (index === -1) {
      throw new Error(`Grade sheet not found: ${sheetId}`);
    }
    
    all[index] = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
    localStorage.setItem('masterGradeSheets', JSON.stringify(all));
    return all[index];
  }

  /**
   * Submit grade sheet for review
   */
  async submitForReview(sheetId: string): Promise<MasterGradeSheet> {
    return this.updateSheet(sheetId, {
      status: 'submitted',
      submittedAt: new Date().toISOString(),
    });
  }

  /**
   * Approve grade sheet (admin)
   */
  async approveSheet(sheetId: string, notes?: string): Promise<MasterGradeSheet> {
    return this.updateSheet(sheetId, {
      status: 'approved',
      reviewedAt: new Date().toISOString(),
      reviewNotes: notes,
    });
  }

  /**
   * Reject grade sheet (admin)
   */
  async rejectSheet(sheetId: string, notes: string): Promise<MasterGradeSheet> {
    return this.updateSheet(sheetId, {
      status: 'rejected',
      reviewedAt: new Date().toISOString(),
      reviewNotes: notes,
    });
  }

  /**
   * Save draft grades (auto-save for teachers)
   */
  async saveDraft(sheetId: string, grades: StudentGradeEntry[]): Promise<void> {
    const draftKey = `gradesheet-draft-${sheetId}`;
    localStorage.setItem(draftKey, JSON.stringify({
      grades,
      savedAt: new Date().toISOString(),
    }));
  }

  /**
   * Load draft grades
   */
  async loadDraft(sheetId: string): Promise<{ grades: StudentGradeEntry[]; savedAt: string } | null> {
    const draftKey = `gradesheet-draft-${sheetId}`;
    const stored = localStorage.getItem(draftKey);
    return stored ? JSON.parse(stored) : null;
  }

  /**
   * Clear draft after submission
   */
  async clearDraft(sheetId: string): Promise<void> {
    const draftKey = `gradesheet-draft-${sheetId}`;
    localStorage.removeItem(draftKey);
  }
}

// ============================================================================
// Attendance API
// ============================================================================

class AttendanceAPI {
  /**
   * Submit attendance session
   */
  async submitAttendance(session: ClassAttendanceSession): Promise<{ success: boolean; id: string }> {
    // TODO: Replace with real API call
    
    const stored = localStorage.getItem('attendanceSessions');
    const sessions = stored ? JSON.parse(stored) : [];
    sessions.push(session);
    localStorage.setItem('attendanceSessions', JSON.stringify(sessions));
    
    return Promise.resolve({ success: true, id: session.id });
  }

  /**
   * Get attendance records
   */
  async getRecords(options?: {
    startDate?: string;
    endDate?: string;
    classId?: string;
    subjectId?: string;
    studentId?: string;
  }): Promise<AttendanceRecord[]> {
    // TODO: Replace with real API call
    
    // Mock implementation - would normally fetch from database
    return Promise.resolve([]);
  }

  /**
   * Get attendance report for a student
   */
  async getStudentReport(
    studentId: string,
    startDate?: string,
    endDate?: string
  ): Promise<any> {
    // TODO: Replace with real API call
    return Promise.resolve(null);
  }
}

// ============================================================================
// Export singleton instances
// ============================================================================

export const gradeAPI = new GradeAPI();
export const templateAPI = new TemplateAPI();
export const masterGradeSheetAPI = new MasterGradeSheetAPI();
export const attendanceAPI = new AttendanceAPI();

// Export default object with all APIs
export default {
  grade: gradeAPI,
  template: templateAPI,
  masterGradeSheet: masterGradeSheetAPI,
  attendance: attendanceAPI,
};
