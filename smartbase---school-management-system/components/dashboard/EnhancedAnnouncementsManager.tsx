import React, { useState, useEffect } from 'react';
import { Announcement } from '../../types';
import NotificationService, { UserRole } from '../../services/notificationService';
import {
  createScheduledAnnouncement,
  getScheduledAnnouncements,
  publishScheduledAnnouncement,
  cancelScheduledAnnouncement,
  deleteScheduledAnnouncement,
  processScheduledAnnouncements,
  subscribeToScheduledAnnouncements
} from '../../services/scheduledAnnouncementService';
import {
  getFeesWithOutstandingPayments,
  getStudentIdsOwingFee,
  getStudentsOwingFee,
  StudentFeeInfo
} from '../../services/feeTargetingService';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { MegaphoneIcon } from '../icons/MegaphoneIcon';
import toast from 'react-hot-toast';

interface EnhancedAnnouncementsManagerProps {
  announcements: Announcement[];
  setAnnouncements: React.Dispatch<React.SetStateAction<Announcement[]>>;
  currentUser: any;
}

type AnnouncementMode = 'instant' | 'scheduled' | 'fee-based';
type ViewMode = 'create' | 'scheduled' | 'history';

const EnhancedAnnouncementsManager: React.FC<EnhancedAnnouncementsManagerProps> = ({ 
  announcements, 
  setAnnouncements, 
  currentUser 
}) => {
  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  
  // Mode and targeting
  const [announcementMode, setAnnouncementMode] = useState<AnnouncementMode>('instant');
  const [viewMode, setViewMode] = useState<ViewMode>('create');
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>(['student', 'parent', 'teacher', 'staff']);
  const [studentGradeFilter, setStudentGradeFilter] = useState<'all' | number[]>('all');
  const [tempSelectedGrades, setTempSelectedGrades] = useState<number[]>([]);
  
  // Scheduling
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  
  // Fee-based targeting
  const [availableFees, setAvailableFees] = useState<Array<{ feeDefinitionId?: string; feeName: string; studentCount: number; totalOwed: number }>>([]);
  const [selectedFeeId, setSelectedFeeId] = useState('');
  const [selectedFeeName, setSelectedFeeName] = useState('');
  const [feeStudents, setFeeStudents] = useState<StudentFeeInfo[]>([]);
  const [loadingFees, setLoadingFees] = useState(false);
  
  // Scheduled announcements
  const [scheduledAnnouncements, setScheduledAnnouncements] = useState<Announcement[]>([]);
  const [loadingScheduled, setLoadingScheduled] = useState(false);

  // Load available fees with outstanding payments
  useEffect(() => {
    if (announcementMode === 'fee-based' && currentUser?.schoolId) {
      loadAvailableFees();
    }
  }, [announcementMode, currentUser?.schoolId]);

  // Subscribe to scheduled announcements
  useEffect(() => {
    if (currentUser?.schoolId) {
      const unsubscribe = subscribeToScheduledAnnouncements(
        currentUser.schoolId,
        (announcements) => {
          setScheduledAnnouncements(announcements.filter(a => a.status === 'scheduled'));
        }
      );
      return () => unsubscribe();
    }
  }, [currentUser?.schoolId]);

  // Process scheduled announcements periodically
  useEffect(() => {
    if (currentUser?.schoolId) {
      const interval = setInterval(() => {
        processScheduledAnnouncements(currentUser.schoolId).catch(console.error);
      }, 60000); // Check every minute

      return () => clearInterval(interval);
    }
  }, [currentUser?.schoolId]);

  const loadAvailableFees = async () => {
    setLoadingFees(true);
    try {
      const fees = await getFeesWithOutstandingPayments(currentUser.schoolId);
      setAvailableFees(fees);
    } catch (error) {
      console.error('Error loading fees:', error);
      toast.error('Failed to load fee information');
    } finally {
      setLoadingFees(false);
    }
  };

  const handleFeeSelection = async (feeId: string, feeName: string) => {
    setSelectedFeeId(feeId);
    setSelectedFeeName(feeName);
    setLoadingFees(true);
    
    try {
      const students = await getStudentsOwingFee(currentUser.schoolId, feeId || undefined, feeName);
      setFeeStudents(students);
      toast.success(`Found ${students.length} students owing ${feeName}`);
    } catch (error) {
      console.error('Error loading fee students:', error);
      toast.error('Failed to load students');
    } finally {
      setLoadingFees(false);
    }
  };

  const handlePost = async () => {
    try {
      // Validation
      const trimmedTitle = String(title || '').trim();
      const trimmedContent = String(content || '').trim();
      
      if (!trimmedTitle) {
        toast.error('Please enter an announcement title');
        return;
      }
      
      if (!trimmedContent) {
        toast.error('Please enter announcement content');
        return;
      }

      const schoolId = currentUser?.schoolId || currentUser?.school?.id || currentUser?.id;
      if (!schoolId) {
        toast.error('Unable to determine school information');
        return;
      }

      setIsPosting(true);

      // Handle different announcement modes
      if (announcementMode === 'instant') {
        // Instant announcement
        if (!Array.isArray(selectedRoles) || selectedRoles.length === 0) {
          toast.error('Please select at least one recipient role');
          return;
        }

        const result = await NotificationService.sendAnnouncement({
          schoolId: schoolId,
          title: trimmedTitle,
          content: trimmedContent,
          createdBy: currentUser.id,
          targetRoles: selectedRoles,
          studentGrades: selectedRoles.includes('student') ? studentGradeFilter : undefined,
          priority: 'medium'
        });

        if (result.notificationCount === 0) {
          toast.warning('Announcement saved, but no users found matching the selected criteria');
        } else {
          toast.success(`Announcement posted to ${result.notificationCount} users!`);
        }

        // Add to local announcements
        const newAnnouncement: Announcement = {
          id: result.announcementId || `anno-${Date.now()}`,
          title: trimmedTitle,
          content: trimmedContent,
          date: new Date().toISOString(),
          status: 'published'
        };
        setAnnouncements(prev => [newAnnouncement, ...prev]);
        
      } else if (announcementMode === 'scheduled') {
        // Scheduled announcement
        if (!scheduledDate || !scheduledTime) {
          toast.error('Please select a date and time for the scheduled announcement');
          return;
        }

        if (!Array.isArray(selectedRoles) || selectedRoles.length === 0) {
          toast.error('Please select at least one recipient role');
          return;
        }

        const scheduledFor = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();
        
        const announcementId = await createScheduledAnnouncement({
          title: trimmedTitle,
          content: trimmedContent,
          scheduledFor: scheduledFor,
          targetType: 'roles',
          targetRoles: selectedRoles,
          targetGrades: selectedRoles.includes('student') ? studentGradeFilter : undefined,
          schoolId: schoolId,
          createdBy: currentUser.id,
          createdByName: currentUser.name || currentUser.email,
        });

        toast.success(`Announcement scheduled for ${new Date(scheduledFor).toLocaleString()}`);
        
      } else if (announcementMode === 'fee-based') {
        // Fee-based announcement
        if (!selectedFeeId && !selectedFeeName) {
          toast.error('Please select a fee type');
          return;
        }

        if (feeStudents.length === 0) {
          toast.error('No students found owing this fee');
          return;
        }

        const studentIds = feeStudents.map(s => s.studentId);

        if (scheduledDate && scheduledTime) {
          // Scheduled fee-based announcement
          const scheduledFor = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();
          
          await createScheduledAnnouncement({
            title: trimmedTitle,
            content: trimmedContent,
            scheduledFor: scheduledFor,
            targetType: 'fee-based',
            targetFeeId: selectedFeeId,
            targetFeeName: selectedFeeName,
            targetStudentIds: studentIds,
            schoolId: schoolId,
            createdBy: currentUser.id,
            createdByName: currentUser.name || currentUser.email,
          });

          toast.success(`Fee reminder scheduled for ${new Date(scheduledFor).toLocaleString()} to ${studentIds.length} students`);
        } else {
          // Instant fee-based announcement
          const result = await NotificationService.sendAnnouncement({
            schoolId: schoolId,
            title: trimmedTitle,
            content: trimmedContent,
            createdBy: currentUser.id,
            targetRoles: ['student'],
            targetStudentIds: studentIds,
            priority: 'medium'
          });

          toast.success(`Fee reminder sent to ${result.notificationCount} students!`);
          
          // Add to local announcements
          const newAnnouncement: Announcement = {
            id: result.announcementId || `anno-${Date.now()}`,
            title: trimmedTitle,
            content: trimmedContent,
            date: new Date().toISOString(),
            targetType: 'fee-based',
            targetFeeName: selectedFeeName,
            status: 'published'
          };
          setAnnouncements(prev => [newAnnouncement, ...prev]);
        }
      }

      // Clear form
      setTitle('');
      setContent('');
      setSelectedRoles(['student', 'parent', 'teacher', 'staff']);
      setStudentGradeFilter('all');
      setTempSelectedGrades([]);
      setScheduledDate('');
      setScheduledTime('');
      setSelectedFeeId('');
      setSelectedFeeName('');
      setFeeStudents([]);
    } catch (error) {
      console.error('Error posting announcement:', error);
      toast.error('Failed to post announcement');
    } finally {
      setIsPosting(false);
    }
  };

  const handlePublishNow = async (announcement: Announcement) => {
    try {
      const result = await publishScheduledAnnouncement(announcement.id, announcement);
      toast.success(`Announcement published to ${result.notificationCount} users!`);
    } catch (error) {
      console.error('Error publishing announcement:', error);
      toast.error('Failed to publish announcement');
    }
  };

  const handleCancelScheduled = async (announcementId: string) => {
    try {
      await cancelScheduledAnnouncement(announcementId);
      toast.success('Scheduled announcement cancelled');
    } catch (error) {
      console.error('Error cancelling announcement:', error);
      toast.error('Failed to cancel announcement');
    }
  };

  const handleDeleteScheduled = async (announcementId: string) => {
    if (!confirm('Are you sure you want to delete this scheduled announcement?')) return;
    
    try {
      await deleteScheduledAnnouncement(announcementId);
      toast.success('Scheduled announcement deleted');
    } catch (error) {
      console.error('Error deleting announcement:', error);
      toast.error('Failed to delete announcement');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* View Mode Tabs */}
      <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-sm border border-slate-200 dark:border-neutral-700">
        <div className="flex items-center gap-2 p-2">
          <button
            onClick={() => setViewMode('create')}
            className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors ${
              viewMode === 'create'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-neutral-700 text-slate-700 dark:text-neutral-300 hover:bg-slate-200'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create Announcement
            </div>
          </button>
          <button
            onClick={() => setViewMode('scheduled')}
            className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors relative ${
              viewMode === 'scheduled'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-neutral-700 text-slate-700 dark:text-neutral-300 hover:bg-slate-200'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Scheduled ({scheduledAnnouncements.length})
            </div>
          </button>
          <button
            onClick={() => setViewMode('history')}
            className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors ${
              viewMode === 'history'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-neutral-700 text-slate-700 dark:text-neutral-300 hover:bg-slate-200'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              History ({announcements.length})
            </div>
          </button>
        </div>
      </div>

      {/* Create View */}
      {viewMode === 'create' && (
        <Card className="p-6 md:p-8">
          {/* Header */}
          <div className="flex items-start mb-8">
            <div className="bg-primary-100 dark:bg-primary-900/50 p-3 rounded-lg mr-4">
              <MegaphoneIcon className="w-8 h-8 text-primary-500" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">Post Announcement</h2>
              <p className="text-neutral-500 dark:text-neutral-400 mt-1">
                Create instant, scheduled, or fee-based announcements
              </p>
            </div>
          </div>

          {/* Announcement Mode Selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
              Announcement Type
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <button
                onClick={() => setAnnouncementMode('instant')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  announcementMode === 'instant'
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-slate-200 dark:border-neutral-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <div className="text-left">
                    <div className="font-semibold text-neutral-800 dark:text-neutral-100">Instant</div>
                    <div className="text-xs text-neutral-500">Post immediately</div>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setAnnouncementMode('scheduled')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  announcementMode === 'scheduled'
                    ? 'border-purple-600 bg-purple-50 dark:bg-purple-900/20'
                    : 'border-slate-200 dark:border-neutral-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <div className="text-left">
                    <div className="font-semibold text-neutral-800 dark:text-neutral-100">Scheduled</div>
                    <div className="text-xs text-neutral-500">Post at specific time</div>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setAnnouncementMode('fee-based')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  announcementMode === 'fee-based'
                    ? 'border-green-600 bg-green-50 dark:bg-green-900/20'
                    : 'border-slate-200 dark:border-neutral-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="text-left">
                    <div className="font-semibold text-neutral-800 dark:text-neutral-100">Fee-Based</div>
                    <div className="text-xs text-neutral-500">Target students with fees</div>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Announcement Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Important School Update"
                className="block w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Announcement Content *
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={8}
                placeholder="Write your announcement here..."
                className="block w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Scheduling for scheduled or fee-based modes */}
            {(announcementMode === 'scheduled' || announcementMode === 'fee-based') && (
              <div className="p-4 bg-slate-50 dark:bg-neutral-800/30 rounded-lg border border-slate-200 dark:border-neutral-700">
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                  {announcementMode === 'fee-based' ? 'Schedule (Optional)' : 'Schedule Date & Time *'}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-neutral-600 dark:text-neutral-400 mb-1">Date</label>
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="block w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-600 dark:text-neutral-400 mb-1">Time</label>
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="block w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Fee Selection */}
            {announcementMode === 'fee-based' && (
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                  Select Fee Type *
                </label>
                {loadingFees ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
                    <p className="text-sm text-neutral-600 mt-2">Loading fees...</p>
                  </div>
                ) : availableFees.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-sm text-neutral-600">No outstanding fees found</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {availableFees.map((fee) => (
                      <label
                        key={fee.feeDefinitionId || fee.feeName}
                        className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedFeeName === fee.feeName
                            ? 'bg-green-100 dark:bg-green-900/40 border-2 border-green-600'
                            : 'bg-white dark:bg-neutral-800 border-2 border-slate-200 dark:border-neutral-700 hover:border-green-300'
                        }`}
                        onClick={() => handleFeeSelection(fee.feeDefinitionId || '', fee.feeName)}
                      >
                        <div>
                          <div className="font-medium text-neutral-800 dark:text-neutral-100">{fee.feeName}</div>
                          <div className="text-xs text-neutral-500">
                            {fee.studentCount} students · ${fee.totalOwed.toLocaleString()} total owed
                          </div>
                        </div>
                        <input
                          type="radio"
                          name="fee"
                          checked={selectedFeeName === fee.feeName}
                          onChange={() => {}}
                          className="w-4 h-4 text-green-600"
                        />
                      </label>
                    ))}
                  </div>
                )}

                {feeStudents.length > 0 && (
                  <div className="mt-4 p-3 bg-white dark:bg-neutral-800 rounded-lg">
                    <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                      Target Students ({feeStudents.length})
                    </p>
                    <div className="max-h-40 overflow-y-auto space-y-1">
                      {feeStudents.slice(0, 10).map((student) => (
                        <div key={student.studentId} className="text-xs text-neutral-600 dark:text-neutral-400">
                          {student.studentName} - Owes: ${student.remainingAmount.toFixed(2)}
                        </div>
                      ))}
                      {feeStudents.length > 10 && (
                        <div className="text-xs text-neutral-500 italic">
                          ...and {feeStudents.length - 10} more students
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Role Selector (for instant and scheduled non-fee modes) */}
            {announcementMode !== 'fee-based' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Send to (Select Recipients) *
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    {(['student', 'parent', 'teacher', 'staff', 'regOperator'] as UserRole[]).map((role) => (
                      <label key={role} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedRoles.includes(role)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedRoles([...selectedRoles, role]);
                            } else {
                              setSelectedRoles(selectedRoles.filter(r => r !== role));
                              if (role === 'student') {
                                setStudentGradeFilter('all');
                                setTempSelectedGrades([]);
                              }
                            }
                          }}
                          className="w-4 h-4 text-primary-600 rounded"
                        />
                        <span className="text-sm text-neutral-700 dark:text-neutral-300 capitalize">
                          {role === 'regOperator' ? 'Reg Ops' : `${role}s`}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Grade Filter */}
                {selectedRoles.includes('student') && (
                  <div className="p-4 bg-neutral-50 dark:bg-neutral-800/30 rounded-lg border border-neutral-200 dark:border-neutral-700">
                    <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                      Student Grade Filter
                    </label>
                    <div className="space-y-3">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          checked={studentGradeFilter === 'all'}
                          onChange={() => {
                            setStudentGradeFilter('all');
                            setTempSelectedGrades([]);
                          }}
                          className="w-4 h-4 text-primary-600"
                        />
                        <span className="text-sm text-neutral-700 dark:text-neutral-300 font-medium">
                          All Students
                        </span>
                      </label>
                      
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          checked={studentGradeFilter !== 'all'}
                          onChange={() => {
                            setStudentGradeFilter(tempSelectedGrades.length > 0 ? tempSelectedGrades : [6]);
                            if (tempSelectedGrades.length === 0) setTempSelectedGrades([6]);
                          }}
                          className="w-4 h-4 text-primary-600"
                        />
                        <span className="text-sm text-neutral-700 dark:text-neutral-300 font-medium">
                          Specific Grades
                        </span>
                      </label>

                      {studentGradeFilter !== 'all' && (
                        <div className="ml-6 grid grid-cols-3 md:grid-cols-7 gap-2">
                          {[6, 7, 8, 9, 10, 11, 12].map((grade) => (
                            <label key={grade} className="flex items-center space-x-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Array.isArray(studentGradeFilter) && studentGradeFilter.includes(grade)}
                                onChange={(e) => {
                                  const currentGrades = Array.isArray(studentGradeFilter) ? studentGradeFilter : [];
                                  let newGrades: number[];
                                  
                                  if (e.target.checked) {
                                    newGrades = [...currentGrades, grade];
                                  } else {
                                    newGrades = currentGrades.filter(g => g !== grade);
                                  }
                                  
                                  setStudentGradeFilter(newGrades.length > 0 ? newGrades : 'all');
                                  setTempSelectedGrades(newGrades);
                                }}
                                className="w-4 h-4 text-primary-600 rounded"
                              />
                              <span className="text-sm text-neutral-700 dark:text-neutral-300">
                                {grade}
                              </span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Action Button */}
            <div className="pt-4">
              <Button 
                onClick={handlePost} 
                disabled={isPosting}
                className="w-full"
              >
                {isPosting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {announcementMode === 'instant' ? 'Posting...' : 'Scheduling...'}
                  </>
                ) : (
                  <>
                    {announcementMode === 'instant' && 'Post Announcement'}
                    {announcementMode === 'scheduled' && 'Schedule Announcement'}
                    {announcementMode === 'fee-based' && (scheduledDate && scheduledTime ? 'Schedule Fee Reminder' : 'Send Fee Reminder Now')}
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Scheduled View */}
      {viewMode === 'scheduled' && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">Scheduled Announcements</h3>
            <div className="text-sm text-neutral-500">
              {scheduledAnnouncements.length} pending
            </div>
          </div>

          {scheduledAnnouncements.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 mx-auto text-neutral-300 dark:text-neutral-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-neutral-500 dark:text-neutral-400">No scheduled announcements</p>
            </div>
          ) : (
            <div className="space-y-4">
              {scheduledAnnouncements.map((announcement) => (
                <div
                  key={announcement.id}
                  className="p-5 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg border border-purple-200 dark:border-purple-800"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg text-neutral-800 dark:text-neutral-100">
                        {announcement.title}
                      </h4>
                      <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-1">
                        {announcement.content.substring(0, 150)}
                        {announcement.content.length > 150 && '...'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-neutral-600 dark:text-neutral-400">
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {announcement.scheduledFor && new Date(announcement.scheduledFor).toLocaleString()}
                      </div>
                      {announcement.targetType === 'fee-based' && (
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                          Fee: {announcement.targetFeeName}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handlePublishNow(announcement)}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
                      >
                        Publish Now
                      </button>
                      <button
                        onClick={() => handleCancelScheduled(announcement.id)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleDeleteScheduled(announcement.id)}
                        className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 text-sm rounded-lg transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* History View */}
      {viewMode === 'history' && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">Published Announcements</h3>
          </div>

          {announcements.length === 0 ? (
            <div className="text-center py-12">
              <MegaphoneIcon className="w-16 h-16 mx-auto text-neutral-300 dark:text-neutral-600 mb-4" />
              <p className="text-neutral-500 dark:text-neutral-400">No announcements posted yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {announcements.map((anno) => (
                <div 
                  key={anno.id} 
                  className="p-5 bg-neutral-50 dark:bg-neutral-700/50 rounded-lg border border-neutral-200 dark:border-neutral-600"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-lg text-neutral-800 dark:text-neutral-100 flex-1">
                      {anno.title}
                    </h4>
                    <div className="flex items-center gap-2">
                      {anno.targetType === 'fee-based' && (
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium whitespace-nowrap">
                          Fee: {anno.targetFeeName}
                        </span>
                      )}
                      <span className="text-xs text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                        {new Date(anno.date).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-neutral-600 dark:text-neutral-300 whitespace-pre-wrap">
                    {anno.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

export default EnhancedAnnouncementsManager;
