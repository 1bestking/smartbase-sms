import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Connect from '../Connect/Connect';
import { MessageCircle } from 'lucide-react';

export const StaffDashboard: React.FC = () => {
  const { user } = useAuth();
  const [showConnect, setShowConnect] = useState(false);

  if (!user) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  if (showConnect) {
    return <Connect />;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Staff Dashboard</h2>
      </div>

      {/* Staff Profile Card */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Your Profile</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Name</p>
            <p className="font-medium text-lg">{user.firstName} {user.lastName}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Email</p>
            <p className="font-medium">{user.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Role</p>
            <p className="font-medium capitalize">{user.role}</p>
          </div>
          {user.phoneNumber && (
            <div>
              <p className="text-sm text-gray-600">Phone Number</p>
              <p className="font-medium">{user.phoneNumber}</p>
            </div>
          )}
        </div>
      </div>

      {/* Job Information Card */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Job Information</h3>
        
        {!user.jobTitle && !user.credentials ? (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-800">
              Job title and credentials have not been assigned yet. Please contact your administrator.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {user.jobTitle && (
              <div>
                <p className="text-sm text-gray-600 mb-1">Job Title</p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="font-semibold text-lg text-blue-900">{user.jobTitle}</p>
                </div>
              </div>
            )}
            
            {user.credentials && user.credentials.length > 0 && (
              <div>
                <p className="text-sm text-gray-600 mb-2">Credentials & Certifications</p>
                <div className="space-y-2">
                  {user.credentials.map((credential, index) => (
                    <div 
                      key={index} 
                      className="bg-green-50 border border-green-200 rounded-lg p-3"
                    >
                      <p className="font-medium text-green-900">{credential}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <button 
            onClick={() => setShowConnect(true)}
            className="p-4 border-2 border-blue-500 rounded-lg hover:bg-blue-50 text-left transition-all group"
          >
            <div className="flex items-center gap-2 text-blue-600 font-semibold mb-1">
              <MessageCircle className="w-5 h-5" />
              <span>Connect</span>
            </div>
            <div className="text-sm text-gray-600">Chat with staff and teachers</div>
          </button>
          <button className="p-4 border rounded-lg hover:bg-gray-50 text-left">
            <div className="text-blue-600 font-semibold mb-1">My Tasks</div>
            <div className="text-sm text-gray-600">View and manage assigned tasks</div>
          </button>
          <button className="p-4 border rounded-lg hover:bg-gray-50 text-left">
            <div className="text-blue-600 font-semibold mb-1">Schedule</div>
            <div className="text-sm text-gray-600">Check your work schedule</div>
          </button>
          <button className="p-4 border rounded-lg hover:bg-gray-50 text-left">
            <div className="text-blue-600 font-semibold mb-1">Announcements</div>
            <div className="text-sm text-gray-600">View school announcements</div>
          </button>
        </div>
      </div>

      {/* Additional Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Additional Information</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-gray-700">Account Status</span>
            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
              Active
            </span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-gray-700">School ID</span>
            <span className="font-mono text-sm text-gray-600">{user.schoolId}</span>
          </div>
          {user.uid && (
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-700">User ID</span>
              <span className="font-mono text-sm text-gray-600">{user.uid.substring(0, 12)}...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;
