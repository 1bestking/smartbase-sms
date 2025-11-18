import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { useAuth } from '../../src/context/AuthContext';
import Card from '../ui/Card';

interface DiagnosticResult {
  userInfo: {
    id: string | undefined;
    role: string | undefined;
    schoolId: string | undefined;
  };
  notificationCount: number;
  announcementCount: number;
  sampleNotifications: any[];
  sampleAnnouncements: any[];
  errors: string[];
}

const NotificationDiagnostics: React.FC = () => {
  const { currentUser } = useAuth();
  const [results, setResults] = useState<DiagnosticResult | null>(null);
  const [loading, setLoading] = useState(false);

  const runDiagnostics = async () => {
    setLoading(true);
    const errors: string[] = [];
    const result: DiagnosticResult = {
      userInfo: {
        id: currentUser?.id,
        role: currentUser?.role,
        schoolId: currentUser?.schoolId,
      },
      notificationCount: 0,
      announcementCount: 0,
      sampleNotifications: [],
      sampleAnnouncements: [],
      errors: [],
    };

    try {
      // Check user info
      if (!currentUser?.id) {
        errors.push('User ID is undefined - user may not be properly authenticated');
      }

      // Check notifications
      if (currentUser?.id) {
        try {
          const notificationsRef = collection(db, 'notifications');
          const notifQuery = query(
            notificationsRef,
            where('userId', '==', currentUser.id),
            orderBy('createdAt', 'desc'),
            limit(5)
          );

          const notifSnapshot = await getDocs(notifQuery);
          result.notificationCount = notifSnapshot.size;
          result.sampleNotifications = notifSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || 'N/A'
          }));

          if (notifSnapshot.size === 0) {
            errors.push('No notifications found for this user');
          }
        } catch (err: any) {
          errors.push(`Error querying notifications: ${err.message}`);
        }
      }

      // Check announcements
      try {
        const announcementsRef = collection(db, 'announcements');
        let announcementQuery = query(
          announcementsRef,
          orderBy('createdAt', 'desc'),
          limit(5)
        );

        if (currentUser?.schoolId) {
          announcementQuery = query(
            announcementsRef,
            where('schoolId', '==', currentUser.schoolId),
            orderBy('createdAt', 'desc'),
            limit(5)
          );
        }

        const announcementSnapshot = await getDocs(announcementQuery);
        result.announcementCount = announcementSnapshot.size;
        result.sampleAnnouncements = announcementSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || 'N/A'
        }));

        if (announcementSnapshot.size === 0) {
          errors.push('No announcements found in the system');
        }
      } catch (err: any) {
        errors.push(`Error querying announcements: ${err.message}`);
      }

      result.errors = errors;
      setResults(result);
    } catch (err: any) {
      setResults({
        ...result,
        errors: [...errors, `Fatal error: ${err.message}`]
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runDiagnostics();
  }, [currentUser?.id]);

  if (!results) {
    return <div className="p-4">Loading diagnostics...</div>;
  }

  return (
    <Card className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">
          🔍 Notification System Diagnostics
        </h2>
        <button
          onClick={runDiagnostics}
          disabled={loading}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          {loading ? 'Running...' : 'Refresh'}
        </button>
      </div>

      {/* User Info */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-neutral-700 dark:text-neutral-300">User Information</h3>
        <div className="bg-neutral-50 dark:bg-neutral-800 p-4 rounded-lg space-y-1 font-mono text-sm">
          <div className="flex justify-between">
            <span className="text-neutral-600 dark:text-neutral-400">User ID:</span>
            <span className={`font-medium ${results.userInfo.id ? 'text-green-600' : 'text-red-600'}`}>
              {results.userInfo.id || '❌ UNDEFINED'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-600 dark:text-neutral-400">Role:</span>
            <span className="font-medium text-neutral-800 dark:text-neutral-100">
              {results.userInfo.role || 'N/A'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-600 dark:text-neutral-400">School ID:</span>
            <span className="font-medium text-neutral-800 dark:text-neutral-100">
              {results.userInfo.schoolId || 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {results.notificationCount}
          </div>
          <div className="text-sm text-blue-800 dark:text-blue-300">
            Notifications Found
          </div>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {results.announcementCount}
          </div>
          <div className="text-sm text-purple-800 dark:text-purple-300">
            Announcements in System
          </div>
        </div>
      </div>

      {/* Errors */}
      {results.errors.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-red-600 dark:text-red-400">⚠️ Issues Found</h3>
          <ul className="space-y-1">
            {results.errors.map((error, index) => (
              <li key={index} className="bg-red-50 dark:bg-red-900/20 p-3 rounded text-sm text-red-800 dark:text-red-300">
                {error}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Sample Notifications */}
      {results.sampleNotifications.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-neutral-700 dark:text-neutral-300">
            Sample Notifications (Latest 5)
          </h3>
          <div className="space-y-2">
            {results.sampleNotifications.map((notif: any) => (
              <div key={notif.id} className="bg-neutral-50 dark:bg-neutral-800 p-3 rounded text-sm">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-medium text-neutral-800 dark:text-neutral-100">
                      [{notif.type}] {notif.title}
                    </div>
                    <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                      {notif.message}
                    </div>
                    <div className="text-xs text-neutral-500 mt-1">
                      Created: {notif.createdAt}
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${
                    notif.isRead 
                      ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300' 
                      : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  }`}>
                    {notif.isRead ? 'Read' : 'Unread'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sample Announcements */}
      {results.sampleAnnouncements.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-neutral-700 dark:text-neutral-300">
            Sample Announcements (Latest 5)
          </h3>
          <div className="space-y-2">
            {results.sampleAnnouncements.map((announcement: any) => (
              <div key={announcement.id} className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded text-sm">
                <div className="font-medium text-purple-800 dark:text-purple-300">
                  {announcement.title}
                </div>
                <div className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                  Target: {announcement.targetAudience?.join(', ') || 'N/A'}
                </div>
                <div className="text-xs text-purple-600 dark:text-purple-400">
                  School: {announcement.schoolId || 'N/A'}
                </div>
                <div className="text-xs text-neutral-500 mt-1">
                  Created: {announcement.createdAt}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
        <h3 className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-2">
          💡 Troubleshooting Tips
        </h3>
        <ul className="text-xs text-blue-700 dark:text-blue-400 space-y-1 list-disc list-inside">
          <li>If User ID is undefined, try logging out and back in</li>
          <li>If announcements exist but no notifications, check NotificationService</li>
          <li>If notifications exist but don't show, verify userId matches in Firestore</li>
          <li>Check browser console for detailed logs with [NotificationsPage] prefix</li>
          <li>Verify Firestore security rules allow reading notifications</li>
        </ul>
      </div>
    </Card>
  );
};

export default NotificationDiagnostics;
