import React, { useEffect, useState } from 'react';
import { useAuth } from '../../src/context/AuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import Card from '../ui/Card';

const NotificationDiagnostics: React.FC = () => {
  const { currentUser } = useAuth();
  const [diagnostics, setDiagnostics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const runDiagnostics = async () => {
      if (!currentUser?.id) {
        setDiagnostics({ error: 'No currentUser.id found' });
        setLoading(false);
        return;
      }

      try {
        console.log('Running diagnostics for userId:', currentUser.id);
        
        // Query notifications without orderBy to avoid index issues
        const notificationsRef = collection(db, 'notifications');
        const q = query(
          notificationsRef,
          where('userId', '==', currentUser.id)
        );

        const snapshot = await getDocs(q);
        
        const notifications = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        console.log('Found notifications:', notifications);

        setDiagnostics({
          currentUserId: currentUser.id,
          currentUserEmail: currentUser.email,
          totalNotifications: notifications.length,
          notifications: notifications.map(n => ({
            id: n.id,
            userId: n.userId,
            type: n.type,
            title: n.title,
            isRead: n.isRead,
            createdAt: n.createdAt?.toDate?.()?.toISOString() || n.createdAt,
            message: n.message?.substring(0, 100)
          }))
        });
      } catch (err: any) {
        console.error('Diagnostics error:', err);
        setDiagnostics({
          error: err.message,
          stack: err.stack
        });
      } finally {
        setLoading(false);
      }
    };

    runDiagnostics();
  }, [currentUser]);

  if (loading) {
    return <div className="p-6">Loading diagnostics...</div>;
  }

  return (
    <Card className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Notification Diagnostics</h2>
      
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-lg mb-2">Current User</h3>
          <pre className="bg-neutral-100 dark:bg-neutral-800 p-4 rounded overflow-x-auto text-sm">
            {JSON.stringify({
              id: currentUser?.id,
              email: currentUser?.email,
              role: currentUser?.role,
              name: currentUser?.name
            }, null, 2)}
          </pre>
        </div>

        <div>
          <h3 className="font-semibold text-lg mb-2">Diagnostics Result</h3>
          <pre className="bg-neutral-100 dark:bg-neutral-800 p-4 rounded overflow-x-auto text-sm">
            {JSON.stringify(diagnostics, null, 2)}
          </pre>
        </div>

        {diagnostics?.error && (
          <div className="p-4 bg-red-100 dark:bg-red-900/20 border border-red-500 rounded">
            <p className="text-red-700 dark:text-red-400 font-semibold">Error:</p>
            <p className="text-red-600 dark:text-red-300">{diagnostics.error}</p>
          </div>
        )}

        {diagnostics?.totalNotifications === 0 && !diagnostics?.error && (
          <div className="p-4 bg-yellow-100 dark:bg-yellow-900/20 border border-yellow-500 rounded">
            <p className="text-yellow-700 dark:text-yellow-400">
              No notifications found for userId: {diagnostics.currentUserId}
            </p>
            <p className="text-sm text-yellow-600 dark:text-yellow-300 mt-2">
              This means either:
              <ul className="list-disc ml-5 mt-1">
                <li>Notifications in Firebase have a different userId value</li>
                <li>The userId field name is different (e.g. "userid" vs "userId")</li>
                <li>No notifications have been created yet</li>
              </ul>
            </p>
          </div>
        )}

        {diagnostics?.totalNotifications > 0 && (
          <div className="p-4 bg-green-100 dark:bg-green-900/20 border border-green-500 rounded">
            <p className="text-green-700 dark:text-green-400">
              ✅ Found {diagnostics.totalNotifications} notification(s)!
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default NotificationDiagnostics;
