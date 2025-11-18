import React, { useState, useEffect } from 'react';
import {
  ShieldExclamationIcon,
  LockClosedIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  BellAlertIcon,
  DocumentTextIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';

interface EmergencyAccessProtocolProps {
  superAdminId: string;
  superAdminEmail: string;
}

export const EmergencyAccessProtocol: React.FC<EmergencyAccessProtocolProps> = ({ superAdminId, superAdminEmail }) => {
  const [activeRequests, setActiveRequests] = useState<any[]>([]);
  const [accessHistory, setAccessHistory] = useState<any[]>([]);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmergencyAccess();
  }, []);

  const fetchEmergencyAccess = async () => {
    try {
      // Fetch all emergency access requests
      const response = await fetch('http://localhost:5000/api/superadmin/emergency-access/list');
      const data = await response.json();
      if (data.success) {
        setActiveRequests(data.data.active || []);
        setAccessHistory(data.data.history || []);
      }
    } catch (error) {
      console.error('Failed to fetch emergency access:', error);
    }
    setLoading(false);
  };

  const handleRequestAccess = async (requestData: any) => {
    try {
      const response = await fetch('http://localhost:5000/api/superadmin/emergency-access/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...requestData,
          superAdminId,
          superAdminEmail
        })
      });

      const data = await response.json();
      if (data.success) {
        alert('Emergency access request submitted. Requires 2FA approval.');
        setSelectedRequest(data.data);
        setShowRequestModal(false);
        setShow2FAModal(true);
        fetchEmergencyAccess();
      }
    } catch (error) {
      alert('Failed to request emergency access');
    }
  };

  const handleApprove2FA = async (twoFactorCode: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/superadmin/emergency-access/${selectedRequest._id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          superAdminId,
          twoFactorCode,
          timestamp: new Date().toISOString()
        })
      });

      const data = await response.json();
      if (data.success) {
        alert('Emergency access approved! Access expires in 1 hour. School admin has been notified.');
        setShow2FAModal(false);
        setSelectedRequest(null);
        fetchEmergencyAccess();
      }
    } catch (error) {
      alert('Failed to approve access. Invalid 2FA code.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Privacy Boundaries Notice */}
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-lg">
        <div className="flex items-start space-x-3">
          <ExclamationTriangleIcon className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h3 className="text-lg font-bold text-yellow-800 mb-2">Privacy & Security Boundaries</h3>
            <div className="text-sm text-yellow-700 space-y-2">
              <p><strong>WITHOUT Emergency Access, you CAN access:</strong></p>
              <ul className="list-disc ml-5 space-y-1">
                <li>School metadata (name, contact, subscription tier, user counts)</li>
                <li>Platform health metrics (uptime, errors, performance)</li>
                <li>Aggregated analytics (total users, average grades across all schools)</li>
                <li>Billing information (subscription status, payment history)</li>
                <li>Feature usage statistics</li>
              </ul>
              
              <p className="mt-3"><strong>WITHOUT Emergency Access, you CANNOT access:</strong></p>
              <ul className="list-disc ml-5 space-y-1">
                <li>Individual student names, grades, attendance records</li>
                <li>Teacher performance evaluations</li>
                <li>Parent payment details (amounts, methods, balances)</li>
                <li>Private messages between users within schools</li>
                <li>Uploaded documents (student records, teacher credentials)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-red-600">Emergency Access Protocol</h2>
          <p className="text-gray-600">Request time-limited access to sensitive school data</p>
        </div>
        <button
          onClick={() => setShowRequestModal(true)}
          className="flex items-center space-x-2 bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 font-semibold"
        >
          <ShieldExclamationIcon className="w-5 h-5" />
          <span>Request Emergency Access</span>
        </button>
      </div>

      {/* Emergency Access Protocol Steps */}
      <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-red-200">
        <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
          <LockClosedIcon className="w-6 h-6 text-red-600" />
          <span>5-Step Security Protocol</span>
        </h3>
        <div className="space-y-4">
          {[
            {
              step: 1,
              title: 'Justification Required',
              description: 'Provide ticket number, school admin request, or critical bug details'
            },
            {
              step: 2,
              title: '2FA Verification',
              description: 'Enter two-factor authentication code to approve access'
            },
            {
              step: 3,
              title: 'Time-Limited Access',
              description: 'Access automatically expires after 1 hour, requires re-authentication'
            },
            {
              step: 4,
              title: 'School Admin Notification',
              description: 'School admin immediately notified via email and in-app notification'
            },
            {
              step: 5,
              title: 'Post-Access Report',
              description: 'Summary of accessed resources sent to school admin after expiration'
            }
          ].map((step) => (
            <div key={step.step} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-center w-8 h-8 bg-red-600 text-white rounded-full font-bold flex-shrink-0">
                {step.step}
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900">{step.title}</h4>
                <p className="text-sm text-gray-600">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Requests */}
      {activeRequests.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold">Active Emergency Access</h3>
          {activeRequests.map((request) => (
            <div key={request._id} className="bg-white rounded-xl shadow-lg p-6 border-2 border-green-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <CheckCircleIcon className="w-6 h-6 text-green-600" />
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                      ACTIVE
                    </span>
                  </div>
                  <h4 className="text-lg font-bold mb-2">School: {request.schoolName}</h4>
                  <p className="text-sm text-gray-600"><strong>Reason:</strong> {request.reason}</p>
                  {request.justificationTicket && (
                    <p className="text-sm text-gray-600"><strong>Ticket:</strong> {request.justificationTicket}</p>
                  )}
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-2 text-orange-600 mb-2">
                    <ClockIcon className="w-5 h-5" />
                    <span className="font-semibold">
                      Expires: {new Date(request.expiresAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Approved: {new Date(request.approvedAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {request.accessedResources && request.accessedResources.length > 0 && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h5 className="font-semibold mb-2">Accessed Resources:</h5>
                  <ul className="space-y-1 text-sm">
                    {request.accessedResources.map((resource: any, idx: number) => (
                      <li key={idx} className="flex items-center space-x-2">
                        <EyeIcon className="w-4 h-4 text-gray-500" />
                        <span>{resource.resource} ({resource.action}) - {new Date(resource.timestamp).toLocaleTimeString()}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-4 p-4 bg-blue-50 border-l-4 border-blue-400 rounded">
                <div className="flex items-center space-x-2 text-blue-700">
                  <BellAlertIcon className="w-5 h-5" />
                  <span className="font-semibold">School Admin Notified</span>
                </div>
                <p className="text-sm text-blue-600 mt-1">
                  Email and in-app notification sent to school administrator
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Access History */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold">Emergency Access History</h3>
        {loading ? (
          <div className="text-center py-12">
            <ArrowPathIcon className="w-12 h-12 animate-spin mx-auto text-indigo-600" />
          </div>
        ) : accessHistory.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border">
            <DocumentTextIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No emergency access history</p>
          </div>
        ) : (
          accessHistory.map((record) => (
            <div key={record._id} className="bg-white rounded-xl shadow p-6 border">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      record.status === 'expired' ? 'bg-gray-100 text-gray-700' :
                      record.status === 'revoked' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {record.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="font-semibold mb-1">School: {record.schoolName}</p>
                  <p className="text-sm text-gray-600">{record.reason}</p>
                  {record.justificationTicket && (
                    <p className="text-sm text-gray-600 mt-1">Ticket: {record.justificationTicket}</p>
                  )}
                </div>
                <div className="text-right text-sm text-gray-500">
                  <p>Requested: {new Date(record.requestedAt).toLocaleString()}</p>
                  {record.approvedAt && (
                    <p>Approved: {new Date(record.approvedAt).toLocaleString()}</p>
                  )}
                  <p>Expired: {new Date(record.expiresAt).toLocaleString()}</p>
                  <p className="text-xs mt-2">
                    Resources Accessed: {record.accessedResources?.length || 0}
                  </p>
                </div>
              </div>

              {record.notificationSent && (
                <div className="mt-4 text-sm text-green-600 flex items-center space-x-2">
                  <CheckCircleIcon className="w-4 h-4" />
                  <span>Post-access report sent to school admin</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Request Modal */}
      {showRequestModal && (
        <EmergencyAccessRequestModal
          onSubmit={handleRequestAccess}
          onClose={() => setShowRequestModal(false)}
        />
      )}

      {/* 2FA Modal */}
      {show2FAModal && (
        <TwoFactorAuthModal
          onVerify={handleApprove2FA}
          onClose={() => setShow2FAModal(false)}
        />
      )}
    </div>
  );
};

const EmergencyAccessRequestModal: React.FC<{
  onSubmit: (data: any) => void;
  onClose: () => void;
}> = ({ onSubmit, onClose }) => {
  const [schools, setSchools] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    schoolId: '',
    schoolName: '',
    reason: '',
    justificationTicket: '',
    urgency: 'high'
  });

  useEffect(() => {
    fetchSchools();
  }, []);

  const fetchSchools = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/realtime-super-admin/schools');
      const data = await res.json();
      if (data.success) setSchools(data.data);
    } catch (error) {
      console.error('Failed to fetch schools:', error);
    }
  };

  const handleSchoolSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const school = schools.find(s => s.id === e.target.value);
    setFormData({
      ...formData,
      schoolId: e.target.value,
      schoolName: school?.name || ''
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6">
        <h2 className="text-2xl font-bold mb-6 text-red-600 flex items-center space-x-2">
          <ShieldExclamationIcon className="w-7 h-7" />
          <span>Request Emergency Access</span>
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Select School *</label>
            <select
              value={formData.schoolId}
              onChange={handleSchoolSelect}
              className="w-full px-4 py-2 border rounded-lg"
              required
            >
              <option value="">Select a school...</option>
              {schools.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.name} - {school.city}, {school.state}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Justification *</label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg"
              rows={4}
              placeholder="Detailed reason for emergency access (e.g., critical bug investigation, school admin request for support)"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Support Ticket Number (if applicable)</label>
            <input
              type="text"
              value={formData.justificationTicket}
              onChange={(e) => setFormData({ ...formData, justificationTicket: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg"
              placeholder="e.g., TICKET-123456"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Urgency Level</label>
            <select
              value={formData.urgency}
              onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg"
            >
              <option value="critical">Critical (Production down)</option>
              <option value="high">High (Urgent support needed)</option>
              <option value="medium">Medium (Investigation required)</option>
            </select>
          </div>

          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
            <p className="text-sm text-yellow-700">
              <strong>Important:</strong> This request will be logged and audited. School admin will be immediately notified upon approval. Access expires in 1 hour.
            </p>
          </div>
        </div>

        <div className="flex space-x-3 mt-6">
          <button
            onClick={() => onSubmit(formData)}
            disabled={!formData.schoolId || !formData.reason}
            className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Submit Request
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-200 rounded-lg font-semibold hover:bg-gray-300"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

const TwoFactorAuthModal: React.FC<{
  onVerify: (code: string) => void;
  onClose: () => void;
}> = ({ onVerify, onClose }) => {
  const [code, setCode] = useState('');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
          <LockClosedIcon className="w-7 h-7 text-indigo-600" />
          <span>Two-Factor Authentication</span>
        </h2>

        <p className="text-gray-600 mb-4">
          Enter your 6-digit authentication code to approve emergency access.
        </p>

        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').substring(0, 6))}
          className="w-full px-4 py-3 text-center text-2xl font-mono border-2 rounded-lg mb-4 tracking-widest"
          placeholder="000000"
          maxLength={6}
          autoFocus
        />

        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded mb-4">
          <p className="text-sm text-blue-700">
            Open your authenticator app (Google Authenticator, Authy, etc.) to get your code.
          </p>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={() => onVerify(code)}
            disabled={code.length !== 6}
            className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Verify & Approve
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-200 rounded-lg font-semibold hover:bg-gray-300"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmergencyAccessProtocol;
