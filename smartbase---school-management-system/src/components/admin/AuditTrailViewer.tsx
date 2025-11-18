import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { FinancialAuditLog } from '../../types/financialAudit';

interface AuditTrailViewerProps {
  schoolId: string;
  entityId?: string;
  entityType?: string;
  limit?: number;
}

export const AuditTrailViewer: React.FC<AuditTrailViewerProps> = ({
  schoolId,
  entityId,
  entityType,
  limit: limitCount = 50,
}) => {
  const [auditLogs, setAuditLogs] = useState<FinancialAuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'payment' | 'receipt' | 'refund'>('all');
  const [expandedLog, setExpandedLog] = useState<string | null>(null);

  useEffect(() => {
    loadAuditLogs();
  }, [schoolId, entityId, entityType, filter]);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      const logsRef = collection(db, 'financialAuditLogs');
      
      let q = query(
        logsRef,
        where('schoolId', '==', schoolId),
        orderBy('timestamp', 'desc')
      );

      if (entityId) {
        q = query(q, where('entityId', '==', entityId));
      }

      if (entityType) {
        q = query(q, where('entityType', '==', entityType));
      }

      if (filter !== 'all') {
        q = query(q, where('transactionType', '==', filter));
      }

      const snapshot = await getDocs(q);
      const logs = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as FinancialAuditLog))
        .slice(0, limitCount);

      setAuditLogs(logs);
    } catch (error) {
      console.error('Error loading audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActionBadgeColor = (action: string) => {
    const colors: Record<string, string> = {
      create: 'bg-green-100 text-green-800',
      update: 'bg-blue-100 text-blue-800',
      delete: 'bg-red-100 text-red-800',
      verify: 'bg-purple-100 text-purple-800',
      approve: 'bg-teal-100 text-teal-800',
      reject: 'bg-orange-100 text-orange-800',
      clear: 'bg-cyan-100 text-cyan-800',
      refund: 'bg-pink-100 text-pink-800',
    };
    return colors[action] || 'bg-gray-100 text-gray-800';
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Audit Trail</h2>
          <p className="text-sm text-gray-600 mt-1">
            Immutable record of all financial transactions
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Transactions</option>
            <option value="payment">Payments</option>
            <option value="receipt">Receipts</option>
            <option value="refund">Refunds</option>
          </select>
          
          <button
            onClick={loadAuditLogs}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading audit logs...</p>
        </div>
      ) : auditLogs.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No audit logs found
        </div>
      ) : (
        <div className="space-y-3">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="border rounded-lg hover:shadow-md transition-shadow"
            >
              <div
                className="p-4 cursor-pointer"
                onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getActionBadgeColor(log.action)}`}>
                        {log.action.toUpperCase()}
                      </span>
                      <span className="text-sm font-medium text-gray-900">
                        {log.transactionType}
                      </span>
                      {log.immutable && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                          🔒 IMMUTABLE
                        </span>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Performed by:</span>
                        <span className="ml-2 font-medium">{log.performedByName}</span>
                        <span className="ml-1 text-gray-500">({log.performedByRole})</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Timestamp:</span>
                        <span className="ml-2 font-medium">{formatTimestamp(log.timestamp)}</span>
                      </div>
                      {log.amountChanged !== undefined && (
                        <div>
                          <span className="text-gray-600">Amount Changed:</span>
                          <span className={`ml-2 font-bold ${log.amountChanged >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {log.amountChanged >= 0 ? '+' : ''}{log.currency} {log.amountChanged.toFixed(2)}
                          </span>
                        </div>
                      )}
                      {log.requiresApproval && (
                        <div>
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded font-semibold">
                            REQUIRES APPROVAL
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <button className="text-gray-400 hover:text-gray-600">
                    <svg
                      className={`w-5 h-5 transition-transform ${expandedLog === log.id ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              </div>

              {expandedLog === log.id && (
                <div className="border-t bg-gray-50 p-4 space-y-4">
                  {/* Transaction Hash */}
                  <div>
                    <h4 className="text-xs font-semibold text-gray-700 mb-1">Transaction Hash</h4>
                    <div className="bg-white p-2 rounded border font-mono text-xs break-all">
                      {log.transactionHash}
                    </div>
                    {log.previousHash && (
                      <>
                        <h4 className="text-xs font-semibold text-gray-700 mt-2 mb-1">Previous Hash (Blockchain Link)</h4>
                        <div className="bg-white p-2 rounded border font-mono text-xs break-all">
                          {log.previousHash}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Changes */}
                  {log.changes && log.changes.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-gray-700 mb-2">Changes Made</h4>
                      <div className="space-y-1">
                        {log.changes.map((change, idx) => (
                          <div key={idx} className="bg-white p-2 rounded border text-xs">
                            <span className="font-semibold">{change.field}:</span>
                            <div className="mt-1 grid grid-cols-2 gap-2">
                              <div>
                                <span className="text-gray-600">Old:</span>
                                <span className="ml-1 text-red-600">{JSON.stringify(change.oldValue)}</span>
                              </div>
                              <div>
                                <span className="text-gray-600">New:</span>
                                <span className="ml-1 text-green-600">{JSON.stringify(change.newValue)}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Reason & Notes */}
                  {(log.reason || log.notes) && (
                    <div>
                      {log.reason && (
                        <>
                          <h4 className="text-xs font-semibold text-gray-700 mb-1">Reason</h4>
                          <p className="text-sm text-gray-900 bg-white p-2 rounded border mb-2">
                            {log.reason}
                          </p>
                        </>
                      )}
                      {log.notes && (
                        <>
                          <h4 className="text-xs font-semibold text-gray-700 mb-1">Notes</h4>
                          <p className="text-sm text-gray-600 bg-white p-2 rounded border">
                            {log.notes}
                          </p>
                        </>
                      )}
                    </div>
                  )}

                  {/* Metadata */}
                  <div className="grid grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="text-gray-600">Entity ID:</span>
                      <div className="font-mono mt-1 break-all">{log.entityId}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Verification Status:</span>
                      <div className="mt-1">
                        <span className={`px-2 py-1 rounded ${log.verified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {log.verificationStatus}
                        </span>
                      </div>
                    </div>
                    {log.ipAddress && (
                      <div>
                        <span className="text-gray-600">IP Address:</span>
                        <div className="font-mono mt-1">{log.ipAddress}</div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Summary */}
      <div className="mt-6 pt-6 border-t">
        <div className="flex justify-between items-center text-sm text-gray-600">
          <span>Showing {auditLogs.length} records</span>
          <span>🔐 All records are cryptographically verified and immutable</span>
        </div>
      </div>
    </div>
  );
};

export default AuditTrailViewer;
