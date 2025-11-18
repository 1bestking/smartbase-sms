import React, { useState, useEffect } from 'react';
import {
  FlagIcon, TicketIcon, ShieldExclamationIcon, UserGroupIcon,
  KeyIcon, BellAlertIcon, ChartBarIcon, CurrencyDollarIcon,
  GlobeAltIcon, ServerIcon, DocumentTextIcon, AcademicCapIcon,
  PlusIcon, PencilIcon, TrashIcon, CheckCircleIcon, XCircleIcon,
  ClockIcon, ArrowPathIcon, MagnifyingGlassIcon, FunnelIcon,
  ExclamationTriangleIcon, ArrowTrendingUpIcon, BanknotesIcon
} from '@heroicons/react/24/outline';

// ===== FEATURE FLAGS MANAGEMENT =====
export const FeatureFlagsManager: React.FC<{ superAdminId: string }> = ({ superAdminId }) => {
  const [flags, setFlags] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFlag, setEditingFlag] = useState<any>(null);

  useEffect(() => {
    fetchFlags();
  }, []);

  const fetchFlags = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/superadmin/feature-flags');
      const data = await res.json();
      if (data.success) setFlags(data.data);
    } catch (error) {
      console.error('Failed to fetch flags:', error);
    }
    setLoading(false);
  };

  const handleSaveFlag = async (flagData: any) => {
    try {
      const url = editingFlag
        ? `http://localhost:5000/api/superadmin/feature-flags/${editingFlag._id}`
        : 'http://localhost:5000/api/superadmin/feature-flags';
      
      const res = await fetch(url, {
        method: editingFlag ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...flagData, superAdminId })
      });

      if (res.ok) {
        alert('Feature flag saved!');
        fetchFlags();
        setShowModal(false);
        setEditingFlag(null);
      }
    } catch (error) {
      alert('Failed to save flag');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Feature Flags & Beta Management</h2>
          <p className="text-gray-600">Control feature rollout across schools</p>
        </div>
        <button
          onClick={() => { setEditingFlag(null); setShowModal(true); }}
          className="flex items-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700"
        >
          <PlusIcon className="w-5 h-5" />
          <span>Create Flag</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <ArrowPathIcon className="w-12 h-12 animate-spin mx-auto text-indigo-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {flags.map((flag) => (
            <div key={flag._id} className="bg-white rounded-xl shadow-lg p-6 border">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <FlagIcon className="w-6 h-6 text-indigo-600" />
                  <div>
                    <h3 className="text-xl font-bold">{flag.name}</h3>
                    <p className="text-sm text-gray-600">{flag.description}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  flag.enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {flag.enabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600">Type</p>
                  <p className="font-semibold capitalize">{flag.type.replace('_', ' ')}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Rollout</p>
                  <p className="font-semibold">{flag.rolloutPercentage}%</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Enabled Schools</p>
                  <p className="font-semibold">{flag.enabledSchools?.length || 0}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Disabled Schools</p>
                  <p className="font-semibold">{flag.disabledSchools?.length || 0}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => { setEditingFlag(flag); setShowModal(true); }}
                  className="flex-1 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-100"
                >
                  <PencilIcon className="w-4 h-4 inline mr-2" />
                  Edit
                </button>
                <button
                  onClick={async () => {
                    await handleSaveFlag({ ...flag, enabled: !flag.enabled });
                  }}
                  className="flex-1 bg-green-50 text-green-600 px-4 py-2 rounded-lg hover:bg-green-100"
                >
                  {flag.enabled ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <FeatureFlagModal
          flag={editingFlag}
          onSave={handleSaveFlag}
          onClose={() => { setShowModal(false); setEditingFlag(null); }}
        />
      )}
    </div>
  );
};

const FeatureFlagModal: React.FC<{ flag: any; onSave: (data: any) => void; onClose: () => void }> = ({ flag, onSave, onClose }) => {
  const [formData, setFormData] = useState(flag || {
    name: '',
    description: '',
    type: 'beta',
    enabled: false,
    rolloutPercentage: 0,
    enabledSchools: [],
    disabledSchools: []
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6">
        <h2 className="text-2xl font-bold mb-6">{flag ? 'Edit' : 'Create'} Feature Flag</h2>
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Feature Name (e.g., ai_grading_assistant)"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          />
          <textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
            rows={3}
          />
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          >
            <option value="beta">Beta (Testing)</option>
            <option value="general_availability">General Availability</option>
            <option value="experimental">Experimental</option>
            <option value="deprecated">Deprecated</option>
            <option value="regional">Regional</option>
          </select>
          <div>
            <label className="block text-sm font-medium mb-2">Rollout Percentage</label>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.rolloutPercentage}
              onChange={(e) => setFormData({ ...formData, rolloutPercentage: parseInt(e.target.value) })}
              className="w-full"
            />
            <p className="text-center text-sm text-gray-600">{formData.rolloutPercentage}%</p>
          </div>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.enabled}
              onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
              className="rounded"
            />
            <span>Enable this feature flag</span>
          </label>
        </div>
        <div className="flex space-x-3 mt-6">
          <button
            onClick={() => onSave(formData)}
            className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700"
          >
            Save Flag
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

// ===== SUPPORT TICKET SYSTEM =====
export const SupportTicketSystem: React.FC<{ superAdminId: string }> = ({ superAdminId }) => {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ status: 'all', priority: 'all' });

  useEffect(() => {
    fetchTickets();
  }, [filter]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter.status !== 'all') params.append('status', filter.status);
      if (filter.priority !== 'all') params.append('priority', filter.priority);

      const res = await fetch(`http://localhost:5000/api/superadmin/support/tickets?${params}`);
      const data = await res.json();
      if (data.success) setTickets(data.data);
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
    }
    setLoading(false);
  };

  const updateTicketStatus = async (ticketId: string, status: string) => {
    try {
      await fetch(`http://localhost:5000/api/superadmin/support/tickets/${ticketId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, superAdminId })
      });
      fetchTickets();
    } catch (error) {
      alert('Failed to update ticket');
    }
  };

  const priorityColors = {
    critical: 'bg-red-100 text-red-700',
    high: 'bg-orange-100 text-orange-700',
    medium: 'bg-yellow-100 text-yellow-700',
    low: 'bg-green-100 text-green-700'
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Support Ticket System</h2>
          <p className="text-gray-600">Manage school support requests</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={filter.status}
            onChange={(e) => setFilter({ ...filter, status: e.target.value })}
            className="px-4 py-2 border rounded-lg"
          >
            <option value="all">All Status</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="waiting_on_customer">Waiting on Customer</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
          <select
            value={filter.priority}
            onChange={(e) => setFilter({ ...filter, priority: e.target.value })}
            className="px-4 py-2 border rounded-lg"
          >
            <option value="all">All Priority</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <ArrowPathIcon className="w-12 h-12 animate-spin mx-auto text-indigo-600" />
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <div key={ticket._id} className="bg-white rounded-xl shadow-lg p-6 border">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="font-mono text-sm text-gray-500">{ticket.ticketId}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${priorityColors[ticket.priority as keyof typeof priorityColors]}`}>
                      {ticket.priority.toUpperCase()}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                      {ticket.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold mb-1">{ticket.subject}</h3>
                  <p className="text-sm text-gray-600 mb-2">{ticket.schoolName}</p>
                  <p className="text-gray-700">{ticket.description}</p>
                </div>
                <div className="text-right text-sm text-gray-500">
                  <p>Created: {new Date(ticket.createdAt).toLocaleDateString()}</p>
                  <p className="text-red-600 font-semibold mt-1">
                    SLA: {new Date(ticket.slaDeadline).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 mt-4">
                <select
                  value={ticket.status}
                  onChange={(e) => updateTicketStatus(ticket._id, e.target.value)}
                  className="px-4 py-2 border rounded-lg"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="waiting_on_customer">Waiting on Customer</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
                <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ===== SECURITY INCIDENT MANAGEMENT =====
export const SecurityIncidentManager: React.FC<{ superAdminId: string }> = ({ superAdminId }) => {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/superadmin/security/incidents');
      const data = await res.json();
      if (data.success) setIncidents(data.data);
    } catch (error) {
      console.error('Failed to fetch incidents:', error);
    }
    setLoading(false);
  };

  const createIncident = async (incidentData: any) => {
    try {
      await fetch('http://localhost:5000/api/superadmin/security/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...incidentData, superAdminId })
      });
      alert('Incident logged!');
      fetchIncidents();
      setShowModal(false);
    } catch (error) {
      alert('Failed to create incident');
    }
  };

  const severityColors = {
    critical: 'bg-red-100 text-red-700 border-red-300',
    high: 'bg-orange-100 text-orange-700 border-orange-300',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    low: 'bg-green-100 text-green-700 border-green-300'
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Security Incident Management</h2>
          <p className="text-gray-600">Track and respond to security threats</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700"
        >
          <ShieldExclamationIcon className="w-5 h-5" />
          <span>Log Incident</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <ArrowPathIcon className="w-12 h-12 animate-spin mx-auto text-indigo-600" />
        </div>
      ) : (
        <div className="space-y-4">
          {incidents.map((incident) => (
            <div key={incident._id} className={`rounded-xl shadow-lg p-6 border-2 ${severityColors[incident.severity as keyof typeof severityColors]}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <ShieldExclamationIcon className="w-6 h-6" />
                    <span className="font-mono text-sm">{incident.incidentId}</span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white">
                      {incident.type.toUpperCase().replace('_', ' ')}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">{incident.description}</h3>
                  <p className="text-sm">
                    <strong>Status:</strong> {incident.status.toUpperCase()} | 
                    <strong className="ml-2">Affected Schools:</strong> {incident.affectedSchools?.length || 0}
                  </p>
                </div>
                <div className="text-right text-sm">
                  <p>Detected: {new Date(incident.detectedAt).toLocaleString()}</p>
                  {incident.resolvedAt && (
                    <p className="text-green-600 font-semibold">
                      Resolved: {new Date(incident.resolvedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>

              {incident.actionsTaken && incident.actionsTaken.length > 0 && (
                <div className="mt-4 p-4 bg-white rounded-lg">
                  <h4 className="font-semibold mb-2">Actions Taken:</h4>
                  <ul className="space-y-1">
                    {incident.actionsTaken.map((action: any, idx: number) => (
                      <li key={idx} className="text-sm">
                        <CheckCircleIcon className="w-4 h-4 inline text-green-600 mr-2" />
                        {action.action} - <span className="text-gray-500">{new Date(action.timestamp).toLocaleString()}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <SecurityIncidentModal onSave={createIncident} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
};

const SecurityIncidentModal: React.FC<{ onSave: (data: any) => void; onClose: () => void }> = ({ onSave, onClose }) => {
  const [formData, setFormData] = useState({
    type: 'breach',
    severity: 'high',
    description: '',
    affectedSchools: []
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6">
        <h2 className="text-2xl font-bold mb-6 text-red-600">Log Security Incident</h2>
        <div className="space-y-4">
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          >
            <option value="breach">Data Breach</option>
            <option value="ddos">DDoS Attack</option>
            <option value="sql_injection">SQL Injection</option>
            <option value="brute_force">Brute Force</option>
            <option value="phishing">Phishing</option>
            <option value="malware">Malware</option>
            <option value="other">Other</option>
          </select>
          <select
            value={formData.severity}
            onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
          <textarea
            placeholder="Detailed description of the incident..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
            rows={6}
            required
          />
        </div>
        <div className="flex space-x-3 mt-6">
          <button
            onClick={() => onSave(formData)}
            className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700"
          >
            Log Incident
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

// ===== BILLING & REVENUE ANALYTICS =====
export const BillingRevenueAnalytics: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/superadmin/analytics/platform-metrics');
      const data = await res.json();
      if (data.success && data.data.length > 0) {
        setMetrics(data.data[0]);
      }
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <ArrowPathIcon className="w-12 h-12 animate-spin mx-auto text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Billing & Revenue Analytics</h2>
        <p className="text-gray-600">Financial metrics and subscription analytics</p>
      </div>

      {metrics && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
              <CurrencyDollarIcon className="w-8 h-8 mb-4" />
              <h3 className="text-sm font-medium opacity-90">Monthly Recurring Revenue</h3>
              <p className="text-3xl font-bold mt-2">${metrics.revenue.mrr.toLocaleString()}</p>
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
              <ArrowTrendingUpIcon className="w-8 h-8 mb-4" />
              <h3 className="text-sm font-medium opacity-90">Annual Recurring Revenue</h3>
              <p className="text-3xl font-bold mt-2">${metrics.revenue.arr.toLocaleString()}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
              <BanknotesIcon className="w-8 h-8 mb-4" />
              <h3 className="text-sm font-medium opacity-90">New Revenue</h3>
              <p className="text-3xl font-bold mt-2">${metrics.revenue.newRevenue.toLocaleString()}</p>
            </div>
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
              <ChartBarIcon className="w-8 h-8 mb-4" />
              <h3 className="text-sm font-medium opacity-90">Expansion Revenue</h3>
              <p className="text-3xl font-bold mt-2">${metrics.revenue.expansionRevenue.toLocaleString()}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-lg border">
              <h3 className="font-bold text-lg mb-4">School Distribution</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Active Schools</span>
                  <span className="font-bold text-green-600">{metrics.activeSchools}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Trial Schools</span>
                  <span className="font-bold text-blue-600">{metrics.trialSchools}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Suspended</span>
                  <span className="font-bold text-red-600">{metrics.suspendedSchools}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg border">
              <h3 className="font-bold text-lg mb-4">User Metrics</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Users</span>
                  <span className="font-bold">{metrics.totalUsers.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Students</span>
                  <span className="font-bold">{metrics.totalStudents.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Teachers</span>
                  <span className="font-bold">{metrics.totalTeachers.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg border">
              <h3 className="font-bold text-lg mb-4">Platform Health</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Uptime</span>
                  <span className="font-bold text-green-600">{metrics.uptime}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Storage Used</span>
                  <span className="font-bold">{metrics.totalStorageGB.toFixed(1)} GB</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Avg Response</span>
                  <span className="font-bold">{metrics.averageResponseTime}ms</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// ===== API KEY MANAGEMENT =====
export const APIKeyManagement: React.FC<{ superAdminId: string }> = ({ superAdminId }) => {
  const [keys, setKeys] = useState<any[]>([]);
  const [schools, setSchools] = useState<any[]>([]);
  const [selectedSchool, setSelectedSchool] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSchools();
  }, []);

  useEffect(() => {
    if (selectedSchool) {
      fetchKeys();
    }
  }, [selectedSchool]);

  const fetchSchools = async () => {
    setLoading(true);
    try {
      // Use Firestore directly
      const { collection, getDocs } = await import('firebase/firestore');
      const { db } = await import('../../src/config/firebase');
      
      const schoolsSnapshot = await getDocs(collection(db, 'schools'));
      const schoolsList = schoolsSnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name || 'Unnamed School',
        city: doc.data().city || '',
        state: doc.data().state || ''
      }));
      setSchools(schoolsList);
    } catch (error) {
      console.error('Failed to fetch schools:', error);
      alert('Failed to load schools');
    }
    setLoading(false);
  };

  const fetchKeys = async () => {
    setLoading(true);
    try {
      const { collection, getDocs, query, where } = await import('firebase/firestore');
      const { db } = await import('../../src/config/firebase');
      
      const keysQuery = query(
        collection(db, 'api_keys'),
        where('schoolId', '==', selectedSchool)
      );
      const keysSnapshot = await getDocs(keysQuery);
      const keysList = keysSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        lastUsedAt: doc.data().lastUsedAt?.toDate?.()?.toISOString()
      }));
      setKeys(keysList);
    } catch (error) {
      console.error('Failed to fetch API keys:', error);
    }
    setLoading(false);
  };

  const createKey = async (keyData: any) => {
    try {
      const { collection, addDoc, Timestamp } = await import('firebase/firestore');
      const { db } = await import('../../src/config/firebase');
      
      // Generate API key
      const apiKey = `sk_${selectedSchool.substring(0, 8)}_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
      
      await addDoc(collection(db, 'api_keys'), {
        schoolId: selectedSchool,
        keyName: keyData.keyName,
        keyHash: apiKey.substring(0, 30) + '...', // Store hash in production
        apiKey: apiKey, // In production, only show once and store hash
        permissions: keyData.permissions || ['read'],
        rateLimit: keyData.rateLimit || 1000,
        status: 'active',
        usageCount: 0,
        createdBy: superAdminId,
        createdAt: Timestamp.now(),
        lastUsedAt: null
      });
      
      alert(`API Key Created!\n\nKey: ${apiKey}\n\nSave this key - it won't be shown again!`);
      fetchKeys();
      setShowModal(false);
    } catch (error) {
      console.error('Error creating API key:', error);
      alert('Failed to create API key');
    }
  };

  const revokeKey = async (keyId: string) => {
    if (!confirm('Revoke this API key? This cannot be undone.')) return;
    
    try {
      const { doc, updateDoc, Timestamp } = await import('firebase/firestore');
      const { db } = await import('../../src/config/firebase');
      
      await updateDoc(doc(db, 'api_keys', keyId), {
        status: 'revoked',
        revokedBy: superAdminId,
        revokedAt: Timestamp.now()
      });
      
      fetchKeys();
      alert('API key revoked successfully');
    } catch (error) {
      console.error('Error revoking key:', error);
      alert('Failed to revoke key');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">API Key Management for AI Features</h2>
          <p className="text-gray-600">Assign API keys to schools for AI-powered features</p>
        </div>
        {selectedSchool && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700"
          >
            <KeyIcon className="w-5 h-5" />
            <span>Create API Key</span>
          </button>
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> API keys enable schools to use AI features like AI tutors, content generation, and smart grading.
          Each key can be configured with specific permissions and rate limits.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Select School</label>
        <select
          value={selectedSchool}
          onChange={(e) => setSelectedSchool(e.target.value)}
          className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">-- Select a school to manage API keys --</option>
          {schools.map((school) => (
            <option key={school.id} value={school.id}>
              {school.name} {school.city && `(${school.city}, ${school.state})`}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="text-center py-12">
          <ArrowPathIcon className="w-12 h-12 animate-spin mx-auto text-indigo-600" />
          <p className="mt-4 text-gray-600">Loading API keys...</p>
        </div>
      )}

      {selectedSchool && !loading && keys.length === 0 && (
        <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
          <KeyIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No API Keys Yet</h3>
          <p className="text-gray-600 mb-4">Create an API key to enable AI features for this school</p>
          <button
            onClick={() => setShowModal(true)}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
          >
            Create First API Key
          </button>
        </div>
      )}

      {selectedSchool && !loading && keys.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Active API Keys ({keys.length})</h3>
          {keys.map((key) => (
            <div key={key._id} className="bg-white rounded-xl shadow-lg p-6 border">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <KeyIcon className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-lg font-bold">{key.keyName}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      key.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {key.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 font-mono">
                    {key.keyHash.substring(0, 20)}...
                  </p>
                  <div className="mt-3 text-sm space-y-1">
                    <p><strong>Rate Limit:</strong> {key.rateLimit} req/hour</p>
                    <p><strong>Usage:</strong> {key.usageCount} requests</p>
                    <p><strong>Created:</strong> {new Date(key.createdAt).toLocaleDateString()}</p>
                    {key.lastUsedAt && (
                      <p><strong>Last Used:</strong> {new Date(key.lastUsedAt).toLocaleString()}</p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => revokeKey(key._id)}
                  className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                  disabled={key.status !== 'active'}
                >
                  Revoke
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <APIKeyModal onSave={createKey} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
};

const APIKeyModal: React.FC<{ onSave: (data: any) => void; onClose: () => void }> = ({ onSave, onClose }) => {
  const [formData, setFormData] = useState({
    keyName: '',
    permissions: ['read'],
    rateLimit: 1000
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <h2 className="text-2xl font-bold mb-6">Create API Key</h2>
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Key Name (e.g., Production Integration)"
            value={formData.keyName}
            onChange={(e) => setFormData({ ...formData, keyName: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
            required
          />
          <div>
            <label className="block text-sm font-medium mb-2">Rate Limit (requests/hour)</label>
            <input
              type="number"
              value={formData.rateLimit}
              onChange={(e) => setFormData({ ...formData, rateLimit: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border rounded-lg"
              min="100"
              max="10000"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Permissions</label>
            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span>Read Access</span>
              </label>
              <label className="flex items-center space-x-2">
                <input type="checkbox" className="rounded" />
                <span>Write Access</span>
              </label>
              <label className="flex items-center space-x-2">
                <input type="checkbox" className="rounded" />
                <span>Admin Access</span>
              </label>
            </div>
          </div>
        </div>
        <div className="flex space-x-3 mt-6">
          <button
            onClick={() => onSave(formData)}
            className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700"
          >
            Create Key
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

export default {
  FeatureFlagsManager,
  SupportTicketSystem,
  SecurityIncidentManager,
  BillingRevenueAnalytics,
  APIKeyManagement
};
