import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, updateDoc, doc, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { FraudAlert } from '../../types/financialAudit';

export const FraudAlertsDashboard: React.FC = () => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'new' | 'investigating' | 'resolved'>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | 'low' | 'medium' | 'high' | 'critical'>('all');
  const [selectedAlert, setSelectedAlert] = useState<FraudAlert | null>(null);

  useEffect(() => {
    if (user?.schoolId) {
      loadAlerts();
    }
  }, [user?.schoolId, filter, severityFilter]);

  const loadAlerts = async () => {
    if (!user?.schoolId) return;

    try {
      setLoading(true);
      const alertsRef = collection(db, 'fraudAlerts');
      
      let q = query(
        alertsRef,
        where('schoolId', '==', user.schoolId),
        orderBy('detectedAt', 'desc')
      );

      if (filter !== 'all') {
        q = query(q, where('status', '==', filter));
      }

      if (severityFilter !== 'all') {
        q = query(q, where('severity', '==', severityFilter));
      }

      const snapshot = await getDocs(q);
      const alertsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as FraudAlert[];

      setAlerts(alertsData);
    } catch (error) {
      console.error('Error loading fraud alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateAlertStatus = async (alertId: string, newStatus: FraudAlert['status']) => {
    try {
      const alertRef = doc(db, 'fraudAlerts', alertId);
      await updateDoc(alertRef, {
        status: newStatus,
        resolvedBy: newStatus === 'resolved' ? user?.id : undefined,
        resolvedAt: newStatus === 'resolved' ? new Date() : undefined,
        updatedAt: new Date()
      });
      
      await loadAlerts();
      setSelectedAlert(null);
      alert(`Alert status updated to: ${newStatus}`);
    } catch (error) {
      console.error('Error updating alert:', error);
      alert('Failed to update alert status');
    }
  };

  const getSeverityColor = (severity: string) => {
    const colors: Record<string, string> = {
      low: 'bg-blue-100 text-blue-800 border-blue-200',
      medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      high: 'bg-orange-100 text-orange-800 border-orange-200',
      critical: 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[severity] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getAlertTypeIcon = (alertType: string) => {
    const icons: Record<string, string> = {
      duplicate_payment: '🔄',
      large_amount: '💰',
      high_frequency: '⚡',
      unusual_pattern: '📊',
      velocity_check: '🚀',
      amount_spike: '📈',
      time_anomaly: '⏰',
      location_mismatch: '🌍'
    };
    return icons[alertType] || '⚠️';
  };

  const statsData = {
    total: alerts.length,
    new: alerts.filter(a => a.status === 'new').length,
    investigating: alerts.filter(a => a.status === 'investigating').length,
    resolved: alerts.filter(a => a.status === 'resolved').length,
    critical: alerts.filter(a => a.severity === 'critical').length
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Fraud Detection & Alerts</h2>
        <p className="text-sm text-gray-600 mt-1">
          Monitor and investigate suspicious financial activities
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-4">
          <div className="text-sm text-blue-700 mb-1">Total Alerts</div>
          <div className="text-3xl font-bold text-blue-900">{statsData.total}</div>
        </div>

        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200 rounded-lg p-4">
          <div className="text-sm text-yellow-700 mb-1">New</div>
          <div className="text-3xl font-bold text-yellow-900">{statsData.new}</div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-4">
          <div className="text-sm text-purple-700 mb-1">Investigating</div>
          <div className="text-3xl font-bold text-purple-900">{statsData.investigating}</div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-4">
          <div className="text-sm text-green-700 mb-1">Resolved</div>
          <div className="text-3xl font-bold text-green-900">{statsData.resolved}</div>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-lg p-4">
          <div className="text-sm text-red-700 mb-1">Critical</div>
          <div className="text-3xl font-bold text-red-900">{statsData.critical}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as any)}
          className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="investigating">Investigating</option>
          <option value="resolved">Resolved</option>
        </select>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value as any)}
          className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Severity</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>

        <button
          onClick={loadAlerts}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Refresh
        </button>
      </div>

      {/* Alerts List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading alerts...</p>
        </div>
      ) : alerts.length === 0 ? (
        <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
          <div className="text-4xl mb-2">✓</div>
          <h3 className="text-lg font-semibold text-green-900 mb-1">All Clear!</h3>
          <p className="text-sm text-green-700">No fraud alerts detected.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`border-l-4 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer ${
                alert.severity === 'critical'
                  ? 'border-red-500 bg-red-50'
                  : alert.severity === 'high'
                  ? 'border-orange-500 bg-orange-50'
                  : alert.severity === 'medium'
                  ? 'border-yellow-500 bg-yellow-50'
                  : 'border-blue-500 bg-blue-50'
              }`}
              onClick={() => setSelectedAlert(alert)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{getAlertTypeIcon(alert.alertType)}</span>
                    <div>
                      <h3 className="font-semibold text-gray-900">{alert.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{alert.description}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3 text-sm">
                    <div>
                      <span className="text-gray-600">Type:</span>
                      <span className="ml-2 font-medium">{alert.alertType.replace('_', ' ')}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Severity:</span>
                      <span className={`ml-2 px-2 py-1 rounded text-xs font-semibold ${getSeverityColor(alert.severity)}`}>
                        {alert.severity.toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Confidence:</span>
                      <span className="ml-2 font-bold">{alert.confidenceScore}%</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Detected:</span>
                      <span className="ml-2 font-medium">
                        {alert.detectedAt.toDate?.().toLocaleDateString() || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    alert.status === 'new'
                      ? 'bg-yellow-100 text-yellow-800'
                      : alert.status === 'investigating'
                      ? 'bg-purple-100 text-purple-800'
                      : alert.status === 'resolved'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {alert.status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Alert Detail Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{getAlertTypeIcon(selectedAlert.alertType)}</span>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedAlert.title}</h3>
                  <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${getSeverityColor(selectedAlert.severity)}`}>
                    {selectedAlert.severity.toUpperCase()}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedAlert(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              {/* Description */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Description</h4>
                <p className="text-gray-900 bg-gray-50 p-3 rounded">{selectedAlert.description}</p>
              </div>

              {/* Evidence */}
              {selectedAlert.evidence && selectedAlert.evidence.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Evidence</h4>
                  <ul className="space-y-1">
                    {selectedAlert.evidence.map((evidence, idx) => (
                      <li key={idx} className="text-sm text-gray-700 bg-gray-50 p-2 rounded flex items-start">
                        <span className="mr-2">•</span>
                        {evidence}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Risk Factors */}
              {selectedAlert.riskFactors && selectedAlert.riskFactors.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Risk Factors</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedAlert.riskFactors.map((factor, idx) => (
                      <span key={idx} className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                        {factor}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Confidence Score */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Confidence Score</h4>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-gray-200 rounded-full h-4">
                    <div
                      className={`h-4 rounded-full ${
                        selectedAlert.confidenceScore >= 80
                          ? 'bg-red-500'
                          : selectedAlert.confidenceScore >= 60
                          ? 'bg-orange-500'
                          : 'bg-yellow-500'
                      }`}
                      style={{ width: `${selectedAlert.confidenceScore}%` }}
                    />
                  </div>
                  <span className="font-bold text-lg">{selectedAlert.confidenceScore}%</span>
                </div>
              </div>

              {/* Actions Taken */}
              {selectedAlert.actionsTaken && selectedAlert.actionsTaken.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Actions Taken</h4>
                  <ul className="space-y-1">
                    {selectedAlert.actionsTaken.map((action, idx) => (
                      <li key={idx} className="text-sm text-gray-700 bg-blue-50 p-2 rounded">
                        ✓ {action}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Update Status Actions */}
              <div className="pt-4 border-t">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Update Status</h4>
                <div className="flex gap-3">
                  {selectedAlert.status !== 'investigating' && (
                    <button
                      onClick={() => updateAlertStatus(selectedAlert.id, 'investigating')}
                      className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                    >
                      Mark as Investigating
                    </button>
                  )}
                  {selectedAlert.status !== 'resolved' && (
                    <button
                      onClick={() => updateAlertStatus(selectedAlert.id, 'resolved')}
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      Mark as Resolved
                    </button>
                  )}
                  {selectedAlert.status !== 'false_positive' && (
                    <button
                      onClick={() => updateAlertStatus(selectedAlert.id, 'false_positive')}
                      className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                    >
                      False Positive
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FraudAlertsDashboard;
