import React, { useState } from 'react';
import { showToast } from '../../utils/toast';
import Connect from '../Connect/Connect';

type SubTab = 'grades' | 'billing' | 'api' | 'emergency' | 'collaboration';

export const AdvancedManagement: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('grades');

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">Advanced Management</h3>
        <p className="text-sm text-gray-600 mt-1">Grade verification, billing, API, emergency access, and collaboration tools</p>
      </div>

      {/* Sub Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex -mb-px space-x-8">
          {[
            { id: 'grades', label: '📝 Grade Verification' },
            { id: 'billing', label: '💳 Billing' },
            { id: 'api', label: '🔌 API Management' },
            { id: 'emergency', label: '🚨 Emergency Access' },
            { id: 'collaboration', label: '💬 Connect' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as SubTab)}
              className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeSubTab === tab.id
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Grade Verification */}
      {activeSubTab === 'grades' && <GradeVerification />}

      {/* Billing */}
      {activeSubTab === 'billing' && <BillingManagement />}

      {/* API Management */}
      {activeSubTab === 'api' && <APIManagement />}

      {/* Emergency Access */}
      {activeSubTab === 'emergency' && <EmergencyAccess />}

      {/* Connect Messaging */}
      {activeSubTab === 'collaboration' && <CollaborationHub />}
    </div>
  );
};

// Grade Verification Component
const GradeVerification: React.FC = () => {
  const pendingGrades = [
    { id: '1', school: 'Green Valley High', teacher: 'John Smith', course: 'Mathematics 101', students: 35, submittedDate: '2025-01-18' },
    { id: '2', school: 'Sunset Academy', teacher: 'Mary Johnson', course: 'Physics 201', students: 28, submittedDate: '2025-01-19' },
    { id: '3', school: 'Mountain View', teacher: 'Robert Brown', course: 'Chemistry 301', students: 32, submittedDate: '2025-01-20' },
  ];

  const handleApprove = (id: string) => {
    showToast.success('Grades approved successfully!');
  };

  const handleReject = (id: string) => {
    showToast.warning('Grades rejected');
  };

  const handleBulkApprove = () => {
    showToast.success('All pending grades approved!');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h4 className="text-lg font-semibold">Pending Grade Approvals</h4>
        <button
          onClick={handleBulkApprove}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          Approve All
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Pending Approvals</p>
          <p className="text-2xl font-bold text-orange-600 mt-1">{pendingGrades.length}</p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Approved Today</p>
          <p className="text-2xl font-bold text-green-600 mt-1">12</p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Rejected Today</p>
          <p className="text-2xl font-bold text-red-600 mt-1">2</p>
        </div>
      </div>

      <div className="bg-white border rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">School</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teacher</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Course</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Students</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Submitted</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {pendingGrades.map((grade) => (
              <tr key={grade.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{grade.school}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{grade.teacher}</td>
                <td className="px-6 py-4 text-sm text-gray-900">{grade.course}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{grade.students}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{grade.submittedDate}</td>
                <td className="px-6 py-4 text-right text-sm space-x-2">
                  <button
                    onClick={() => handleApprove(grade.id)}
                    className="text-green-600 hover:text-green-900 font-medium"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(grade.id)}
                    className="text-red-600 hover:text-red-900 font-medium"
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Billing Management Component
const BillingManagement: React.FC = () => {
  const subscriptions = [
    { school: 'Green Valley High', plan: 'Premium', amount: 500, status: 'Active', nextBilling: '2025-02-20', students: 520 },
    { school: 'Sunset Academy', plan: 'Basic', amount: 200, status: 'Active', nextBilling: '2025-02-15', students: 280 },
    { school: 'Mountain View', plan: 'Premium', amount: 500, status: 'Active', nextBilling: '2025-02-18', students: 450 },
  ];

  return (
    <div className="space-y-6">
      <h4 className="text-lg font-semibold">Billing & Subscriptions</h4>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-lg p-6 text-white">
          <p className="text-sm opacity-90">Monthly Revenue</p>
          <p className="text-3xl font-bold mt-1">$15,600</p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Active Subscriptions</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">31</p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Overdue Payments</p>
          <p className="text-2xl font-bold text-red-600 mt-1">2</p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Trial Accounts</p>
          <p className="text-2xl font-bold text-orange-600 mt-1">5</p>
        </div>
      </div>

      <div className="bg-white border rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">School</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Plan</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Next Billing</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {subscriptions.map((sub, idx) => (
              <tr key={idx} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{sub.school}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    sub.plan === 'Premium' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {sub.plan}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm font-semibold text-green-600">${sub.amount}/mo</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    {sub.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{sub.nextBilling}</td>
                <td className="px-6 py-4 text-right text-sm space-x-2">
                  <button className="text-purple-600 hover:text-purple-900 font-medium">Invoice</button>
                  <button className="text-blue-600 hover:text-blue-900 font-medium">History</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// API Management Component
const APIManagement: React.FC = () => {
  const apiKeys = [
    { name: 'Mobile App', key: 'sk_live_xxxxxxxxxxxxx', created: '2025-01-15', calls: 15420, status: 'Active' },
    { name: 'Integration Service', key: 'sk_live_yyyyyyyyyyyyy', created: '2025-01-10', calls: 8934, status: 'Active' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h4 className="text-lg font-semibold">API Management</h4>
        <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
          Generate New Key
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Total API Keys</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{apiKeys.length}</p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">API Calls Today</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">24,354</p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Avg Response Time</p>
          <p className="text-2xl font-bold text-green-600 mt-1">87ms</p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Error Rate</p>
          <p className="text-2xl font-bold text-red-600 mt-1">0.02%</p>
        </div>
      </div>

      <div className="bg-white border rounded-lg p-6">
        <h5 className="font-semibold mb-4">Active API Keys</h5>
        <div className="space-y-4">
          {apiKeys.map((api, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-gray-900">{api.name}</p>
                <p className="text-sm text-gray-600 font-mono mt-1">{api.key}</p>
                <p className="text-xs text-gray-500 mt-1">Created: {api.created} • {api.calls.toLocaleString()} calls</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                  {api.status}
                </span>
                <button className="px-3 py-1 text-sm text-red-600 hover:text-red-900">Revoke</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border rounded-lg p-6">
        <h5 className="font-semibold mb-4">Rate Limiting</h5>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Requests per minute</span>
            <span className="font-semibold">1000</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Requests per hour</span>
            <span className="font-semibold">50,000</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Requests per day</span>
            <span className="font-semibold">1,000,000</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Emergency Access Component
const EmergencyAccess: React.FC = () => {
  const emergencyAccess = [
    { user: 'Admin Support', school: 'Green Valley High', reason: 'Password reset assistance', granted: '2025-01-20 10:30', expires: '2025-01-20 11:30', status: 'Active' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h4 className="text-lg font-semibold">Emergency Access Control</h4>
        <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
          Grant Emergency Access
        </button>
      </div>

      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <h5 className="font-semibold text-red-900">Emergency Access Policy</h5>
            <p className="text-sm text-red-800 mt-1">
              Emergency access grants temporary admin privileges. All actions are logged and access automatically expires after 1 hour.
              Use only when absolutely necessary.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Active Sessions</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{emergencyAccess.length}</p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Today's Grants</p>
          <p className="text-2xl font-bold text-orange-600 mt-1">3</p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">This Month</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">12</p>
        </div>
      </div>

      <div className="bg-white border rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">School</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Granted</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Expires</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {emergencyAccess.map((access, idx) => (
              <tr key={idx} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{access.user}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{access.school}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{access.reason}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{access.granted}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{access.expires}</td>
                <td className="px-6 py-4 text-right">
                  <button className="text-red-600 hover:text-red-900 font-medium text-sm">Revoke</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Collaboration Hub Component - Now uses Connect messaging
const CollaborationHub: React.FC = () => {
  return <Connect />;
};
