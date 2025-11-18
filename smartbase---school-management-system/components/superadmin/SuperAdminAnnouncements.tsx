import React, { useState, useEffect } from 'react';
import {
  MegaphoneIcon,
  PlusIcon,
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
  BuildingOfficeIcon
} from '@heroicons/react/24/outline';
import { collection, addDoc, getDocs, query, where, Timestamp, orderBy as firestoreOrderBy } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import toast from 'react-hot-toast';

interface School {
  id: string;
  name: string;
  city?: string;
  state?: string;
}

interface SuperAdminAnnouncementsProps {
  currentUser: any;
}

type AnnouncementMode = 'instant' | 'scheduled';

const SuperAdminAnnouncements: React.FC<SuperAdminAnnouncementsProps> = ({ currentUser }) => {
  const [schools, setSchools] = useState<School[]>([]);
  const [selectedSchools, setSelectedSchools] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mode, setMode] = useState<AnnouncementMode>('instant');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  
  const [isPosting, setIsPosting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [announcements, setAnnouncements] = useState<any[]>([]);

  useEffect(() => {
    fetchSchools();
    fetchAnnouncements();
  }, []);

  const fetchSchools = async () => {
    try {
      const schoolsSnapshot = await getDocs(collection(db, 'schools'));
      const schoolsList = schoolsSnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name || 'Unnamed School',
        city: doc.data().city || '',
        state: doc.data().state || ''
      }));
      setSchools(schoolsList);
    } catch (error) {
      console.error('Error fetching schools:', error);
      toast.error('Failed to load schools');
    }
  };

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const announcementsRef = collection(db, 'superadmin_announcements');
      const q = query(announcementsRef, firestoreOrderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      
      const announcementsList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        scheduledFor: doc.data().scheduledFor?.toDate?.()?.toISOString()
      }));
      
      setAnnouncements(announcementsList);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    }
    setLoading(false);
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedSchools([]);
    } else {
      setSelectedSchools(schools.map(s => s.id));
    }
    setSelectAll(!selectAll);
  };

  const handleSchoolToggle = (schoolId: string) => {
    if (selectedSchools.includes(schoolId)) {
      setSelectedSchools(selectedSchools.filter(id => id !== schoolId));
    } else {
      setSelectedSchools([...selectedSchools, schoolId]);
    }
  };

  const handlePost = async () => {
    // Validation
    if (!title.trim()) {
      toast.error('Please enter an announcement title');
      return;
    }
    
    if (!content.trim()) {
      toast.error('Please enter announcement content');
      return;
    }

    if (selectedSchools.length === 0) {
      toast.error('Please select at least one school');
      return;
    }

    if (mode === 'scheduled' && (!scheduledDate || !scheduledTime)) {
      toast.error('Please select date and time for scheduled announcement');
      return;
    }

    setIsPosting(true);

    try {
      const announcementData: any = {
        title: title.trim(),
        content: content.trim(),
        targetSchools: selectedSchools,
        priority,
        createdBy: currentUser.id,
        createdByName: currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`,
        createdAt: Timestamp.now(),
        status: mode === 'instant' ? 'published' : 'scheduled',
        type: 'superadmin'
      };

      if (mode === 'scheduled') {
        const scheduledFor = new Date(`${scheduledDate}T${scheduledTime}`);
        announcementData.scheduledFor = Timestamp.fromDate(scheduledFor);
      }

      // Save to superadmin_announcements collection
      const announcementRef = await addDoc(collection(db, 'superadmin_announcements'), announcementData);

      if (mode === 'instant') {
        // Create notifications for all admins of selected schools
        for (const schoolId of selectedSchools) {
          // Get admin users for this school
          const usersQuery = query(
            collection(db, 'users'),
            where('schoolId', '==', schoolId),
            where('role', '==', 'admin')
          );
          const usersSnapshot = await getDocs(usersQuery);

          // Create notifications for each admin
          for (const userDoc of usersSnapshot.docs) {
            await addDoc(collection(db, 'notifications'), {
              userId: userDoc.id,
              schoolId: schoolId,
              type: 'superadmin_announcement',
              title: `Super Admin: ${title}`,
              message: content,
              priority,
              read: false,
              announcementId: announcementRef.id,
              createdAt: Timestamp.now(),
              createdBy: currentUser.id,
              metadata: {
                announcementTitle: title,
                fromSuperAdmin: true
              }
            });
          }
        }

        toast.success(`Announcement sent to ${selectedSchools.length} school(s)!`);
      } else {
        toast.success('Announcement scheduled successfully!');
      }

      // Reset form
      setTitle('');
      setContent('');
      setSelectedSchools([]);
      setSelectAll(false);
      setPriority('medium');
      setScheduledDate('');
      setScheduledTime('');

      // Refresh announcements list
      fetchAnnouncements();

    } catch (error) {
      console.error('Error posting announcement:', error);
      toast.error('Failed to post announcement');
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
        <div className="flex items-center space-x-3 mb-2">
          <MegaphoneIcon className="w-8 h-8" />
          <h1 className="text-3xl font-bold">Super Admin Announcements</h1>
        </div>
        <p className="text-indigo-100">Send announcements to school administrators</p>
      </div>

      {/* Create Announcement Form */}
      <div className="bg-white rounded-xl shadow-lg p-6 border">
        <h2 className="text-xl font-bold mb-4">Create New Announcement</h2>

        {/* Mode Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Mode</label>
          <div className="flex space-x-4">
            <button
              onClick={() => setMode('instant')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                mode === 'instant'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Instant
            </button>
            <button
              onClick={() => setMode('scheduled')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                mode === 'scheduled'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Scheduled
            </button>
          </div>
        </div>

        {/* Title */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter announcement title..."
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Content */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Enter announcement content..."
            rows={6}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Priority */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as any)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        {/* Scheduling */}
        {mode === 'scheduled' && (
          <div className="mb-4 grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <CalendarIcon className="w-4 h-4 inline mr-1" />
                Date
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <ClockIcon className="w-4 h-4 inline mr-1" />
                Time
              </label>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        )}

        {/* School Selection */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">Target Schools</label>
            <button
              onClick={handleSelectAll}
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              {selectAll ? 'Deselect All' : 'Select All'}
            </button>
          </div>
          
          <div className="max-h-60 overflow-y-auto border rounded-lg p-4 space-y-2">
            {schools.map((school) => (
              <label
                key={school.id}
                className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedSchools.includes(school.id)}
                  onChange={() => handleSchoolToggle(school.id)}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <BuildingOfficeIcon className="w-5 h-5 text-gray-400" />
                <div className="flex-1">
                  <p className="font-medium">{school.name}</p>
                  <p className="text-xs text-gray-500">{school.city}, {school.state}</p>
                </div>
              </label>
            ))}
          </div>
          
          <p className="text-sm text-gray-600 mt-2">
            {selectedSchools.length} school(s) selected
          </p>
        </div>

        {/* Submit Button */}
        <button
          onClick={handlePost}
          disabled={isPosting}
          className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 flex items-center justify-center space-x-2"
        >
          {isPosting ? (
            <>
              <ArrowPathIcon className="w-5 h-5 animate-spin" />
              <span>Posting...</span>
            </>
          ) : (
            <>
              <PlusIcon className="w-5 h-5" />
              <span>{mode === 'instant' ? 'Send Now' : 'Schedule Announcement'}</span>
            </>
          )}
        </button>
      </div>

      {/* Announcements History */}
      <div className="bg-white rounded-xl shadow-lg p-6 border">
        <h2 className="text-xl font-bold mb-4">Announcement History</h2>
        
        {loading ? (
          <div className="text-center py-12">
            <ArrowPathIcon className="w-12 h-12 animate-spin mx-auto text-indigo-600" />
          </div>
        ) : announcements.length === 0 ? (
          <p className="text-center text-gray-500 py-12">No announcements yet</p>
        ) : (
          <div className="space-y-4">
            {announcements.map((announcement) => (
              <div
                key={announcement.id}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{announcement.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{announcement.content}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      announcement.status === 'published'
                        ? 'bg-green-100 text-green-700'
                        : announcement.status === 'scheduled'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {announcement.status}
                  </span>
                </div>
                
                <div className="flex items-center space-x-4 text-sm text-gray-500 mt-3">
                  <span>
                    {announcement.targetSchools?.length || 0} school(s)
                  </span>
                  <span>•</span>
                  <span className="capitalize">
                    {announcement.priority} priority
                  </span>
                  <span>•</span>
                  <span>
                    {announcement.scheduledFor
                      ? `Scheduled: ${new Date(announcement.scheduledFor).toLocaleString()}`
                      : `Sent: ${new Date(announcement.createdAt).toLocaleString()}`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SuperAdminAnnouncements;
