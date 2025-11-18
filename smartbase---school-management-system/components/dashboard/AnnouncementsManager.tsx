import React, { useState } from 'react';
import { Announcement } from '../../types';
import { useAnnouncements } from '../../hooks/useAnnouncements';
import NotificationService, { UserRole } from '../../services/notificationService';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import { MegaphoneIcon } from '../icons/MegaphoneIcon';
import toast from 'react-hot-toast';

interface AnnouncementsManagerProps {
  announcements: Announcement[];
  setAnnouncements: React.Dispatch<React.SetStateAction<Announcement[]>>;
  currentUser: any; // User from props
}

const AnnouncementsManager: React.FC<AnnouncementsManagerProps> = ({ announcements, setAnnouncements, currentUser }) => {
  // Use currentUser from props instead of useAuth hook
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>(['student', 'parent', 'teacher', 'staff']);
  const [studentGradeFilter, setStudentGradeFilter] = useState<'all' | number[]>('all');
  const [tempSelectedGrades, setTempSelectedGrades] = useState<number[]>([]);
  const [showAnnouncementsModal, setShowAnnouncementsModal] = useState(false);

  const handlePost = async () => {
    try {
      // Debug logging
      console.log('=== Posting Announcement ===');
      console.log('Title:', title);
      console.log('Content:', content);
      console.log('Current User:', currentUser);
      console.log('Selected Roles:', selectedRoles);
      
      // Validation
      const trimmedTitle = String(title || '').trim();
      const trimmedContent = String(content || '').trim();
      
      if (trimmedTitle.length === 0) {
        toast.error('Please enter an announcement title');
        return;
      }
      
      if (trimmedContent.length === 0) {
        toast.error('Please enter announcement content');
        return;
      }

      if (!Array.isArray(selectedRoles) || selectedRoles.length === 0) {
        toast.error('Please select at least one recipient role');
        return;
      }
      
      // Get schoolId - try multiple fallbacks
      let schoolId = null;
      if (currentUser) {
        schoolId = currentUser.schoolId || currentUser.school?.id || currentUser.id || null;
      }
      
      console.log('Resolved schoolId:', schoolId);
      
      if (!schoolId) {
        console.error('No valid schoolId found in currentUser:', currentUser);
        toast.error('Unable to determine school information. Please refresh the page.');
        return;
      }
      
      if (!currentUser?.id) {
        console.error('No valid user ID found');
        toast.error('User authentication error. Please log in again.');
        return;
      }

      setIsPosting(true);

      console.log('Sending announcement with:', {
        schoolId: schoolId,
        title: trimmedTitle,
        targetRoles: selectedRoles,
        studentGrades: selectedRoles.includes('student') ? studentGradeFilter : undefined
      });

      // Send announcement as notification to selected roles
      const result = await NotificationService.sendAnnouncement({
        schoolId: schoolId,
        title: trimmedTitle,
        content: trimmedContent,
        createdBy: currentUser.id,
        targetRoles: selectedRoles,
        studentGrades: selectedRoles.includes('student') ? studentGradeFilter : undefined,
        priority: 'medium'
      });

      console.log('Announcement result:', result);
      console.log(`Created ${result.notificationCount} notifications for users`);

      if (result.notificationCount === 0) {
        toast.warning('Announcement saved, but no users found matching the selected roles and grades. Please check if users exist in your school.');
      } else {
        toast.success(`Announcement posted to ${result.notificationCount} users!`);
      }

      // Also add to local announcements list for display
      const newAnnouncement: Announcement = {
        id: result.announcementId || `anno-${Date.now()}`,
        title,
        content,
        date: new Date().toISOString()
      };
      setAnnouncements(prev => [newAnnouncement, ...prev]);

      // Clear form
      setTitle('');
      setContent('');
      setSelectedRoles(['student', 'parent', 'teacher', 'staff']);
      setStudentGradeFilter('all');
      setTempSelectedGrades([]);
    } catch (error) {
      console.error('Error posting announcement:', error);
      toast.error('Failed to post announcement. Please try again.');
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="p-6 md:p-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-start">
            <div className="bg-primary-100 dark:bg-primary-900/50 p-3 rounded-lg mr-4">
              <MegaphoneIcon className="w-8 h-8 text-primary-500" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">Post Announcement</h2>
              <p className="text-neutral-500 dark:text-neutral-400 mt-1">
                Create and send announcements to specific users in your school
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => setShowAnnouncementsModal(true)}
            className="flex items-center gap-2 whitespace-nowrap"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            View All
          </Button>
        </div>

        {/* Form */}
        <div className="space-y-6">
          <div>
            <label htmlFor="announcement-title" className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Announcement Title *
            </label>
            <input
              id="announcement-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Important School Update"
              className="block w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-sm placeholder-neutral-400 dark:placeholder-neutral-500 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-colors duration-200"
              required
            />
          </div>
          
          <div>
            <label htmlFor="announcement-content" className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Announcement Content *
            </label>
            <textarea
              id="announcement-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              placeholder="Write your announcement here...&#10;&#10;Be clear and concise. Include all important details such as dates, times, locations, and any actions required from recipients."
              className="block w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-sm placeholder-neutral-400 dark:placeholder-neutral-500 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-colors duration-200"
              required
            />
          </div>
          {/* Role Selector */}
          <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Send to (Select Recipients)
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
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
                              // Reset grade filter if student role is unchecked
                              if (role === 'student') {
                                setStudentGradeFilter('all');
                                setTempSelectedGrades([]);
                              }
                            }
                          }}
                          className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                        />
                        <span className="text-sm text-neutral-700 dark:text-neutral-300 capitalize">
                          {role === 'regOperator' ? 'Reg Operators' : `${role}s`}
                        </span>
                      </label>
                    ))}
            </div>
          </div>

          {/* Grade Filter for Students */}
          {selectedRoles.includes('student') && (
            <div className="p-4 bg-neutral-50 dark:bg-neutral-800/30 rounded-lg border border-neutral-200 dark:border-neutral-700">
                    <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                      Student Grade Filter
                    </label>
                    <div className="space-y-3">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          name="gradeFilter"
                          checked={studentGradeFilter === 'all'}
                          onChange={() => {
                            setStudentGradeFilter('all');
                            setTempSelectedGrades([]);
                          }}
                          className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-sm text-neutral-700 dark:text-neutral-300 font-medium">
                          All Students
                        </span>
                      </label>
                      
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          name="gradeFilter"
                          checked={studentGradeFilter !== 'all'}
                          onChange={() => {
                            setStudentGradeFilter(tempSelectedGrades.length > 0 ? tempSelectedGrades : [6]);
                            if (tempSelectedGrades.length === 0) {
                              setTempSelectedGrades([6]);
                            }
                          }}
                          className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-sm text-neutral-700 dark:text-neutral-300 font-medium">
                          Specific Grades
                        </span>
                      </label>

                      {studentGradeFilter !== 'all' && (
                        <div className="ml-6 mt-2 grid grid-cols-3 md:grid-cols-5 gap-2">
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
                                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                              />
                              <span className="text-sm text-neutral-700 dark:text-neutral-300">
                                Grade {grade}
                              </span>
                            </label>
                          ))}
                        </div>
                      )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button 
              onClick={handlePost} 
              disabled={isPosting}
              className="flex-1"
            >
              {isPosting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Posting...
                </>
              ) : (
                'Post Announcement'
              )}
            </Button>
          </div>

          {/* Info */}
          <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div className="text-sm text-blue-800 dark:text-blue-300">
              <p className="font-medium mb-1">How it works:</p>
              <ul className="list-disc list-inside space-y-1 text-blue-700 dark:text-blue-400">
                <li>Select recipient roles and grades (if applicable)</li>
                <li>Write your announcement with all necessary details</li>
                <li>Click "Post Announcement" to send notifications to all selected users</li>
                <li>Recipients will see it in their notification box in real-time</li>
              </ul>
            </div>
          </div>
        </div>
      </Card>

      {/* Announcements History Modal */}
      {showAnnouncementsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-neutral-800 rounded-xl max-w-4xl w-full max-h-[80vh] overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-neutral-200 dark:border-neutral-700">
              <div className="flex items-center gap-3">
                <MegaphoneIcon className="w-6 h-6 text-primary-500" />
                <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">
                  Posted Announcements
                </h3>
              </div>
              <button
                onClick={() => setShowAnnouncementsModal(false)}
                className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(80vh-120px)]">
              {announcements.length === 0 ? (
                <div className="text-center py-12">
                  <MegaphoneIcon className="w-16 h-16 mx-auto text-neutral-300 dark:text-neutral-600 mb-4" />
                  <p className="text-neutral-500 dark:text-neutral-400">No announcements posted yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {announcements.map((anno, index) => (
                    <div 
                      key={anno.id} 
                      className="p-5 bg-neutral-50 dark:bg-neutral-700/50 rounded-lg border border-neutral-200 dark:border-neutral-600 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-lg text-neutral-800 dark:text-neutral-100">
                          {anno.title}
                        </h4>
                        <span className="text-xs text-neutral-500 dark:text-neutral-400 whitespace-nowrap ml-4">
                          {new Date(anno.date).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric', 
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-neutral-600 dark:text-neutral-300 whitespace-pre-wrap">
                        {anno.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnnouncementsManager;