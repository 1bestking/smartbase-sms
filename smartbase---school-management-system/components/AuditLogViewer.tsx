import React, { useState, useMemo } from 'react';
import { AuditLogEntry, AuditAction } from '../types/paymentSecurity';
import { Search, Filter, Download, Eye, User, Clock, Activity } from 'lucide-react';

interface AuditLogViewerProps {
  logs: AuditLogEntry[];
  onClose?: () => void;
}

export default function AuditLogViewer({ logs, onClose }: AuditLogViewerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState<AuditAction | 'all'>('all');
  const [filterEntityType, setFilterEntityType] = useState<string>('all');
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);

  const actions: AuditAction[] = [
    'create',
    'update',
    'delete',
    'approve',
    'reject',
    'void',
    'refund',
    'login',
    'logout',
  ];

  const entityTypes = ['payment', 'refund', 'session', 'approval'];

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = 
        searchTerm === '' ||
        log.details.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.performedBy.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.entityId.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesAction = filterAction === 'all' || log.action === filterAction;
      const matchesEntityType = filterEntityType === 'all' || log.entityType === filterEntityType;

      return matchesSearch && matchesAction && matchesEntityType;
    });
  }, [logs, searchTerm, filterAction, filterEntityType]);

  const exportToCSV = () => {
    const headers = ['Timestamp', 'Action', 'Entity Type', 'Entity ID', 'User', 'Description'];
    const rows = filteredLogs.map(log => [
      new Date(log.timestamp).toLocaleString(),
      log.action,
      log.entityType,
      log.entityId,
      log.performedBy.userName,
      log.details.description,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-log-${new Date().toISOString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getActionColor = (action: AuditAction) => {
    switch (action) {
      case 'create':
        return 'bg-green-100 text-green-700';
      case 'update':
        return 'bg-blue-100 text-blue-700';
      case 'delete':
      case 'void':
        return 'bg-red-100 text-red-700';
      case 'approve':
        return 'bg-green-100 text-green-700';
      case 'reject':
        return 'bg-red-100 text-red-700';
      case 'refund':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-7xl w-full max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b bg-gray-50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <Activity className="w-6 h-6" />
                Audit Log
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Complete history of all actions ({filteredLogs.length} entries)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={exportToCSV}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
              {onClose && (
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Close
                </button>
              )}
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value as AuditAction | 'all')}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Actions</option>
              {actions.map(action => (
                <option key={action} value={action}>{action.charAt(0).toUpperCase() + action.slice(1)}</option>
              ))}
            </select>
            <select
              value={filterEntityType}
              onChange={(e) => setFilterEntityType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Types</option>
              {entityTypes.map(type => (
                <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Log Entries */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No audit logs found matching your filters.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => setSelectedLog(log)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2 py-1 rounded text-xs font-semibold uppercase ${getActionColor(log.action)}`}>
                          {log.action}
                        </span>
                        <span className="px-2 py-1 rounded text-xs font-semibold bg-gray-100 text-gray-700 capitalize">
                          {log.entityType}
                        </span>
                        <span className="text-xs text-gray-500 font-mono">{log.entityId}</span>
                      </div>
                      <div className="text-gray-800 mb-1">{log.details.description}</div>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {log.performedBy.userName}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(log.timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedLog(log);
                      }}
                      className="text-blue-600 hover:text-blue-700 p-2"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedLog && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b bg-gray-50">
              <h3 className="text-xl font-bold text-gray-800">Audit Log Details</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Action</div>
                  <div className={`inline-block px-3 py-1 rounded text-sm font-semibold uppercase ${getActionColor(selectedLog.action)}`}>
                    {selectedLog.action}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Entity Type</div>
                  <div className="font-semibold capitalize">{selectedLog.entityType}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Entity ID</div>
                  <div className="font-mono text-sm">{selectedLog.entityId}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Timestamp</div>
                  <div className="font-semibold">{new Date(selectedLog.timestamp).toLocaleString()}</div>
                </div>
              </div>

              <div>
                <div className="text-sm text-gray-600 mb-1">Performed By</div>
                <div className="font-semibold">{selectedLog.performedBy.userName}</div>
                <div className="text-sm text-gray-500 capitalize">{selectedLog.performedBy.userRole}</div>
              </div>

              <div>
                <div className="text-sm text-gray-600 mb-1">Description</div>
                <div className="p-3 bg-gray-50 rounded border border-gray-200">
                  {selectedLog.details.description}
                </div>
              </div>

              {selectedLog.details.oldValue !== undefined && (
                <div>
                  <div className="text-sm text-gray-600 mb-1">Old Value</div>
                  <pre className="p-3 bg-red-50 rounded border border-red-200 text-sm overflow-x-auto">
                    {JSON.stringify(selectedLog.details.oldValue, null, 2)}
                  </pre>
                </div>
              )}

              {selectedLog.details.newValue !== undefined && (
                <div>
                  <div className="text-sm text-gray-600 mb-1">New Value</div>
                  <pre className="p-3 bg-green-50 rounded border border-green-200 text-sm overflow-x-auto">
                    {JSON.stringify(selectedLog.details.newValue, null, 2)}
                  </pre>
                </div>
              )}

              {selectedLog.details.reason && (
                <div>
                  <div className="text-sm text-gray-600 mb-1">Reason</div>
                  <div className="p-3 bg-yellow-50 rounded border border-yellow-200">
                    {selectedLog.details.reason}
                  </div>
                </div>
              )}

              {selectedLog.metadata && (
                <div>
                  <div className="text-sm text-gray-600 mb-1">Additional Metadata</div>
                  <pre className="p-3 bg-gray-50 rounded border border-gray-200 text-sm overflow-x-auto">
                    {JSON.stringify(selectedLog.metadata, null, 2)}
                  </pre>
                </div>
              )}
            </div>
            <div className="p-6 bg-gray-50 border-t flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
