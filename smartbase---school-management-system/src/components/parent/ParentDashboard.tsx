import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';
import Connect from '../Connect/Connect';
import { MessageCircle } from 'lucide-react';

interface Student {
  uid: string;
  firstName: string;
  lastName: string;
  email: string;
  grade?: number;
  section?: string;
  rollNumber?: string;
}

export const ParentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [children, setChildren] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showConnect, setShowConnect] = useState(false);

  useEffect(() => {
    const fetchChildren = async () => {
      if (!user?.childrenIds || user.childrenIds.length === 0) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const usersRef = collection(db, 'users');
        
        // Fetch all linked children
        const childrenData: Student[] = [];
        for (const childId of user.childrenIds) {
          const q = query(usersRef, where('uid', '==', childId));
          const querySnapshot = await getDocs(q);
          
          querySnapshot.forEach((doc) => {
            const data = doc.data();
            childrenData.push({
              uid: data.uid,
              firstName: data.firstName,
              lastName: data.lastName,
              email: data.email,
              grade: data.grade,
              section: data.section,
              rollNumber: data.rollNumber,
            });
          });
        }
        
        setChildren(childrenData);
      } catch (err: any) {
        console.error('Error fetching children:', err);
        setError(err.message || 'Failed to load children data');
      } finally {
        setLoading(false);
      }
    };

    fetchChildren();
  }, [user?.childrenIds]);

  if (showConnect) {
    return <Connect />;
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!user?.childrenIds || user.childrenIds.length === 0) {
    return (
      <div className="p-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">
            No children are linked to your account. Please contact your school administrator.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Parent Dashboard</h2>
      </div>

      {/* Parent Info Card */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Your Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Name</p>
            <p className="font-medium">{user?.firstName} {user?.lastName}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Email</p>
            <p className="font-medium">{user?.email}</p>
          </div>
          {user?.occupation && (
            <div>
              <p className="text-sm text-gray-600">Occupation</p>
              <p className="font-medium">{user.occupation}</p>
            </div>
          )}
          {user?.workplace && (
            <div>
              <p className="text-sm text-gray-600">Workplace</p>
              <p className="font-medium">{user.workplace}</p>
            </div>
          )}
        </div>
      </div>

      {/* Linked Children */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Your Children</h3>
        
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {children.length === 0 ? (
          <p className="text-gray-600">Loading children information...</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {children.map((child) => (
              <div key={child.uid} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold text-lg">
                      {child.firstName} {child.lastName}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">{child.email}</p>
                    
                    <div className="mt-3 space-y-1">
                      {child.grade && (
                        <p className="text-sm">
                          <span className="text-gray-600">Grade:</span>{' '}
                          <span className="font-medium">{child.grade}</span>
                        </p>
                      )}
                      {child.section && (
                        <p className="text-sm">
                          <span className="text-gray-600">Section:</span>{' '}
                          <span className="font-medium">{child.section}</span>
                        </p>
                      )}
                      {child.rollNumber && (
                        <p className="text-sm">
                          <span className="text-gray-600">Roll Number:</span>{' '}
                          <span className="font-medium">{child.rollNumber}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="ml-4">
                    <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <button 
            onClick={() => setShowConnect(true)}
            className="p-4 border-2 border-blue-500 rounded-lg hover:bg-blue-50 text-left transition-all"
          >
            <div className="flex items-center gap-2 text-blue-600 font-semibold mb-1">
              <MessageCircle className="w-5 h-5" />
              <span>Connect</span>
            </div>
            <div className="text-sm text-gray-600">Chat with teachers and staff</div>
          </button>
          <button className="p-4 border rounded-lg hover:bg-gray-50 text-left">
            <div className="text-blue-600 font-semibold mb-1">View Attendance</div>
            <div className="text-sm text-gray-600">Check your children's attendance records</div>
          </button>
          <button className="p-4 border rounded-lg hover:bg-gray-50 text-left">
            <div className="text-blue-600 font-semibold mb-1">View Grades</div>
            <div className="text-sm text-gray-600">See academic performance</div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;
