import React, { useState } from 'react';
import { DocumentExpiryAlert, Document } from '../types/documentManagement';
import { AlertTriangle, Calendar, X, Eye, Bell, BellOff, CheckCircle } from 'lucide-react';
import { getDocumentTypeLabel } from '../utils/documentManagement';

interface DocumentExpiryAlertsDashboardProps {
  alerts: DocumentExpiryAlert[];
  onDismissAlert: (alertId: string) => void;
  onViewDocument: (document: Document) => void;
  onRenewDocument: (document: Document) => void;
}

export default function DocumentExpiryAlertsDashboard({
  alerts,
  onDismissAlert,
  onViewDocument,
  onRenewDocument,
}: DocumentExpiryAlertsDashboardProps) {
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [showDismissed, setShowDismissed] = useState(false);

  const filteredAlerts = alerts.filter(alert => {
    if (!showDismissed && alert.dismissed) return false;
    if (filter === 'all') return true;
    return alert.alertLevel === filter;
  });

  const criticalCount = alerts.filter(a => !a.dismissed && a.alertLevel === 'critical').length;
  const warningCount = alerts.filter(a => !a.dismissed && a.alertLevel === 'warning').length;
  const infoCount = alerts.filter(a => !a.dismissed && a.alertLevel === 'info').length;

  const getAlertColor = (level: DocumentExpiryAlert['alertLevel']) => {
    switch (level) {
      case 'critical':
        return {
          bg: 'bg-red-50',
          border: 'border-red-300',
          text: 'text-red-700',
          badge: 'bg-red-500 text-white',
          icon: 'text-red-600',
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-300',
          text: 'text-yellow-700',
          badge: 'bg-yellow-500 text-white',
          icon: 'text-yellow-600',
        };
      case 'info':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-300',
          text: 'text-blue-700',
          badge: 'bg-blue-500 text-white',
          icon: 'text-blue-600',
        };
    }
  };

  const getExpiryMessage = (daysUntilExpiry: number) => {
    if (daysUntilExpiry < 0) {
      return `Expired ${Math.abs(daysUntilExpiry)} days ago`;
    } else if (daysUntilExpiry === 0) {
      return 'Expires today';
    } else if (daysUntilExpiry === 1) {
      return 'Expires tomorrow';
    } else {
      return `Expires in ${daysUntilExpiry} days`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Bell className="w-7 h-7 text-orange-600" />
              Document Expiry Alerts
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Monitor and manage document expiration dates
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowDismissed(!showDismissed)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                showDismissed
                  ? 'bg-gray-200 text-gray-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {showDismissed ? <BellOff className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
              {showDismissed ? 'Hide' : 'Show'} Dismissed
            </button>
          </div>
        </div>

        {/* Alert Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-red-700">Critical</span>
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div className="text-3xl font-bold text-red-700">{criticalCount}</div>
            <div className="text-xs text-red-600 mt-1">Expired or expiring ≤ 7 days</div>
          </div>

          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-yellow-700">Warning</span>
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
            </div>
            <div className="text-3xl font-bold text-yellow-700">{warningCount}</div>
            <div className="text-xs text-yellow-600 mt-1">Expiring in 8-30 days</div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-700">Info</span>
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-blue-700">{infoCount}</div>
            <div className="text-xs text-blue-600 mt-1">Expiring in 31-60 days</div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-green-700">Total Active</span>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-700">
              {criticalCount + warningCount + infoCount}
            </div>
            <div className="text-xs text-green-600 mt-1">Non-dismissed alerts</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white border border-gray-200 rounded-lg p-2 shadow-sm">
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All ({filteredAlerts.length})
          </button>
          <button
            onClick={() => setFilter('critical')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'critical'
                ? 'bg-red-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Critical ({alerts.filter(a => !a.dismissed && a.alertLevel === 'critical').length})
          </button>
          <button
            onClick={() => setFilter('warning')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'warning'
                ? 'bg-yellow-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Warning ({alerts.filter(a => !a.dismissed && a.alertLevel === 'warning').length})
          </button>
          <button
            onClick={() => setFilter('info')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'info'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Info ({alerts.filter(a => !a.dismissed && a.alertLevel === 'info').length})
          </button>
        </div>
      </div>

      {/* Alert List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Alerts</h3>
            <p className="text-gray-600">
              {filter === 'all'
                ? 'There are no document expiry alerts at this time.'
                : `No ${filter} alerts found.`}
            </p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const colors = getAlertColor(alert.alertLevel);

            return (
              <div
                key={alert.id}
                className={`border rounded-lg p-4 shadow-sm ${colors.bg} ${colors.border} ${
                  alert.dismissed ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-3">
                      <AlertTriangle className={`w-6 h-6 ${colors.icon} flex-shrink-0 mt-0.5`} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className={`font-bold ${colors.text}`}>
                            {getDocumentTypeLabel(alert.document.type)}
                          </h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase ${colors.badge}`}>
                            {alert.alertLevel}
                          </span>
                          {alert.dismissed && (
                            <span className="px-2 py-0.5 bg-gray-400 text-white rounded-full text-xs font-bold">
                              DISMISSED
                            </span>
                          )}
                        </div>
                        <div className={`text-sm ${colors.text} mb-2`}>
                          <span className="font-semibold">{alert.document.name}</span>
                          {' • '}
                          Student: {alert.studentName || alert.studentId}
                        </div>
                        <div className="flex items-center gap-4 text-xs">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>
                              Expiry: {alert.document.expiryDate && new Date(alert.document.expiryDate).toLocaleDateString()}
                            </span>
                          </div>
                          <div className={`font-bold ${colors.text}`}>
                            {getExpiryMessage(alert.daysUntilExpiry)}
                          </div>
                        </div>
                        {alert.dismissed && alert.dismissedAt && (
                          <div className="text-xs text-gray-500 mt-2">
                            Dismissed on {new Date(alert.dismissedAt).toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => onViewDocument(alert.document)}
                      className={`p-2 bg-white rounded-lg hover:bg-gray-100 transition-colors ${colors.text}`}
                      title="View document"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onRenewDocument(alert.document)}
                      className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                      title="Renew document"
                    >
                      Renew
                    </button>
                    {!alert.dismissed && (
                      <button
                        onClick={() => onDismissAlert(alert.id)}
                        className={`p-2 bg-white rounded-lg hover:bg-gray-100 transition-colors ${colors.text}`}
                        title="Dismiss alert"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Action Tips */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <h3 className="font-semibold text-gray-800 mb-3">💡 Tips for Managing Document Expiry</h3>
        <ul className="text-sm text-gray-700 space-y-2">
          <li className="flex items-start gap-2">
            <span className="text-purple-600">•</span>
            <span>Set up automatic reminders to notify students/parents before documents expire</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600">•</span>
            <span>Request document renewal at least 30 days before expiry to allow processing time</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600">•</span>
            <span>Keep a log of all renewal requests and follow up on pending submissions</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600">•</span>
            <span>Dismiss alerts only after taking appropriate action or confirming renewal is in progress</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
