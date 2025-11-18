import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, Timestamp, addDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { Payment } from '../../services/feeService';
import { recordAuditLog } from '../../services/financialAuditService';

interface ReconciliationResult {
  period: { start: Date; end: Date };
  totalExpected: number;
  totalReceived: number;
  difference: number;
  paymentCount: number;
  completedCount: number;
  pendingCount: number;
  failedCount: number;
  discrepancies: {
    paymentId: string;
    studentName: string;
    expected: number;
    actual: number;
    difference: number;
    status: string;
    reason: string;
  }[];
}

export const ReconciliationDashboard: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReconciliationResult | null>(null);
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(1); // First day of month
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const runReconciliation = async () => {
    if (!user?.schoolId) return;

    try {
      setLoading(true);

      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      // Fetch all payments in the period
      const paymentsRef = collection(db, 'payments');
      const q = query(
        paymentsRef,
        where('schoolId', '==', user.schoolId),
        where('createdAt', '>=', Timestamp.fromDate(start)),
        where('createdAt', '<=', Timestamp.fromDate(end))
      );

      const snapshot = await getDocs(q);
      const payments = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Payment[];

      // Calculate totals
      const totalExpected = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
      const totalReceived = payments
        .filter(p => p.status === 'completed')
        .reduce((sum, p) => sum + (p.paidAmount || p.amount || 0), 0);

      const completedCount = payments.filter(p => p.status === 'completed').length;
      const pendingCount = payments.filter(p => p.status === 'pending').length;
      const failedCount = payments.filter(p => p.status === 'failed').length;

      // Identify discrepancies
      const discrepancies = payments
        .filter(p => {
          // Discrepancy if payment is not completed or amounts don't match
          if (p.status !== 'completed') return true;
          if (p.paidAmount && p.amount && Math.abs(p.paidAmount - p.amount) > 0.01) return true;
          return false;
        })
        .map(p => ({
          paymentId: p.id,
          studentName: p.studentName || 'Unknown',
          expected: p.amount || 0,
          actual: p.status === 'completed' ? (p.paidAmount || p.amount || 0) : 0,
          difference: (p.amount || 0) - (p.status === 'completed' ? (p.paidAmount || p.amount || 0) : 0),
          status: p.status || 'unknown',
          reason: p.status === 'pending' 
            ? 'Payment pending completion'
            : p.status === 'failed'
            ? 'Payment failed'
            : p.paidAmount && p.amount && Math.abs(p.paidAmount - p.amount) > 0.01
            ? 'Amount mismatch'
            : 'Unknown issue'
        }));

      const reconciliationResult: ReconciliationResult = {
        period: { start, end },
        totalExpected,
        totalReceived,
        difference: totalExpected - totalReceived,
        paymentCount: payments.length,
        completedCount,
        pendingCount,
        failedCount,
        discrepancies
      };

      setResult(reconciliationResult);

      // Save reconciliation record
      await addDoc(collection(db, 'reconciliations'), {
        schoolId: user.schoolId,
        performedBy: user.id,
        performedByName: `${user.firstName} ${user.lastName}`,
        performedAt: Timestamp.now(),
        period: {
          start: Timestamp.fromDate(start),
          end: Timestamp.fromDate(end)
        },
        ...reconciliationResult,
        status: discrepancies.length === 0 ? 'balanced' : 'discrepancy'
      });

      // Record audit log
      await recordAuditLog({
        schoolId: user.schoolId,
        transactionType: 'reconciliation' as any,
        action: 'create',
        entityId: `reconciliation-${Date.now()}`,
        entityType: 'reconciliation',
        performedBy: user.id!,
        performedByName: `${user.firstName} ${user.lastName}`,
        performedByRole: user.role || 'admin',
        performedByEmail: user.email,
        newData: reconciliationResult,
        reason: 'Manual reconciliation',
        notes: `Reconciled payments from ${start.toLocaleDateString()} to ${end.toLocaleDateString()}`,
      });

    } catch (error) {
      console.error('Reconciliation error:', error);
      alert('Failed to run reconciliation');
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    if (!result) return;

    const headers = ['Payment ID', 'Student', 'Expected', 'Actual', 'Difference', 'Status', 'Reason'];
    const rows = result.discrepancies.map(d => [
      d.paymentId,
      d.studentName,
      d.expected.toFixed(2),
      d.actual.toFixed(2),
      d.difference.toFixed(2),
      d.status,
      d.reason
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reconciliation-${startDate}-to-${endDate}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Payment Reconciliation</h2>
        <p className="text-sm text-gray-600 mt-1">
          Match expected payments with actual receipts and identify discrepancies
        </p>
      </div>

      {/* Period Selection */}
      <div className="bg-blue-50 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={runReconciliation}
              disabled={loading}
              className="w-full px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium"
            >
              {loading ? 'Processing...' : 'Run Reconciliation'}
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-4">
              <div className="text-sm text-blue-700 mb-1">Total Expected</div>
              <div className="text-2xl font-bold text-blue-900">
                ${result.totalExpected.toFixed(2)}
              </div>
              <div className="text-xs text-blue-600 mt-1">
                {result.paymentCount} payments
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-4">
              <div className="text-sm text-green-700 mb-1">Total Received</div>
              <div className="text-2xl font-bold text-green-900">
                ${result.totalReceived.toFixed(2)}
              </div>
              <div className="text-xs text-green-600 mt-1">
                {result.completedCount} completed
              </div>
            </div>

            <div className={`bg-gradient-to-br rounded-lg p-4 border ${
              Math.abs(result.difference) < 0.01
                ? 'from-green-50 to-green-100 border-green-200'
                : 'from-red-50 to-red-100 border-red-200'
            }`}>
              <div className={`text-sm mb-1 ${
                Math.abs(result.difference) < 0.01 ? 'text-green-700' : 'text-red-700'
              }`}>
                Difference
              </div>
              <div className={`text-2xl font-bold ${
                Math.abs(result.difference) < 0.01 ? 'text-green-900' : 'text-red-900'
              }`}>
                ${Math.abs(result.difference).toFixed(2)}
              </div>
              <div className={`text-xs mt-1 ${
                Math.abs(result.difference) < 0.01 ? 'text-green-600' : 'text-red-600'
              }`}>
                {Math.abs(result.difference) < 0.01 ? '✓ Balanced' : '⚠ Discrepancy'}
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-4">
              <div className="text-sm text-purple-700 mb-1">Status Breakdown</div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-purple-700">Completed:</span>
                  <span className="font-bold">{result.completedCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-700">Pending:</span>
                  <span className="font-bold">{result.pendingCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-700">Failed:</span>
                  <span className="font-bold">{result.failedCount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Discrepancies Table */}
          {result.discrepancies.length > 0 ? (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Discrepancies Found ({result.discrepancies.length})
                </h3>
                <button
                  onClick={exportToCSV}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                >
                  Export to CSV
                </button>
              </div>

              <div className="overflow-x-auto border rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Student
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        Expected
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        Actual
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        Difference
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Reason
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {result.discrepancies.map((disc, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          {disc.studentName}
                        </td>
                        <td className="px-4 py-3 text-sm text-right">
                          ${disc.expected.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-sm text-right">
                          ${disc.actual.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-sm text-right font-bold text-red-600">
                          ${disc.difference.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            disc.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : disc.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {disc.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {disc.reason}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
              <div className="text-4xl mb-2">✓</div>
              <h3 className="text-lg font-semibold text-green-900 mb-1">
                Perfect Match!
              </h3>
              <p className="text-sm text-green-700">
                All payments in this period are reconciled with no discrepancies.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReconciliationDashboard;
