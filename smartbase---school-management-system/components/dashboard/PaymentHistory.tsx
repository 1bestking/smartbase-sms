import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import Card from '../ui/Card';
import Spinner from '../ui/Spinner';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../../src/config/firebase';

interface PaymentTransaction {
  id: string;
  date: string;
  amount: number;
  description: string;
  paymentMethod: string;
  receiptId?: string;
}

interface ArchivedPayment {
  id: string;
  studentId: string;
  academicYear: string;
  grade: number;
  totalPaid: number;
  balance: number;
  transactions: PaymentTransaction[];
  archivedAt: string;
}

interface PaymentHistoryProps {
  currentUser: User;
}

export const PaymentHistory: React.FC<PaymentHistoryProps> = ({ currentUser }) => {
  const [paymentHistory, setPaymentHistory] = useState<ArchivedPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    loadPaymentHistory();
  }, [currentUser.schoolId, currentUser.id]);

  const loadPaymentHistory = async () => {
    if (!currentUser.schoolId) return;

    setLoading(true);
    try {
      const historyRef = collection(db, 'schools', currentUser.schoolId, 'paymentHistory');
      const q = query(
        historyRef,
        where('studentId', '==', currentUser.id),
        orderBy('archivedAt', 'desc')
      );

      const snapshot = await getDocs(q);
      const history: ArchivedPayment[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as ArchivedPayment));

      setPaymentHistory(history);
    } catch (error) {
      console.error('Error loading payment history:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get unique years for filtering
  const years = Array.from(new Set(paymentHistory.map(p => p.academicYear))).sort().reverse();

  // Filter payment history
  const filteredHistory = paymentHistory.filter(payment => {
    if (selectedYear !== 'all' && payment.academicYear !== selectedYear) return false;
    return true;
  });

  // Calculate totals
  const totalPaidAllYears = paymentHistory.reduce((sum, p) => sum + (p.totalPaid || 0), 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (paymentHistory.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="text-6xl mb-4">💳</div>
        <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          No Payment History
        </h3>
        <p style={{ color: 'var(--text-secondary)' }}>
          Your payment history from previous academic years will appear here.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Payment History
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            View your archived payment records from previous academic years
          </p>
        </div>

        {/* Total Summary */}
        <Card className="p-4 w-full md:w-auto">
          <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
            Total Paid (All Years)
          </p>
          <p className="text-2xl font-bold text-green-600">
            ${totalPaidAllYears.toFixed(2)}
          </p>
        </Card>
      </div>

      {/* Filter */}
      <Card className="p-4">
        <div className="max-w-xs">
          <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
            Academic Year
          </label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border"
            style={{ 
              borderColor: 'var(--border-color)', 
              backgroundColor: 'var(--surface-color)',
              color: 'var(--text-primary)'
            }}
          >
            <option value="all">All Years</option>
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Payment History List */}
      {filteredHistory.length === 0 ? (
        <Card className="p-12 text-center">
          <p style={{ color: 'var(--text-secondary)' }}>
            No payment records found for the selected year.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredHistory.map(payment => (
            <Card key={payment.id} className="p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                {/* Left: Year and Grade Info */}
                <div className="flex items-center gap-4">
                  <div className="text-4xl">💳</div>
                  <div>
                    <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                      {payment.academicYear}
                    </h3>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      Grade {payment.grade}
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                      Archived on {new Date(payment.archivedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>

                {/* Right: Payment Summary */}
                <div className="flex items-center gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div 
                      className="p-3 rounded-lg text-center"
                      style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}
                    >
                      <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                        Total Paid
                      </p>
                      <p className="text-lg font-bold text-green-600">
                        ${payment.totalPaid.toFixed(2)}
                      </p>
                    </div>
                    <div 
                      className="p-3 rounded-lg text-center"
                      style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}
                    >
                      <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                        Final Balance
                      </p>
                      <p className={`text-lg font-bold ${
                        payment.balance > 0 ? 'text-orange-600' : 'text-green-600'
                      }`}>
                        ${payment.balance.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Expand/Collapse Button */}
                  <button
                    onClick={() => setExpandedId(expandedId === payment.id ? null : payment.id)}
                    className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <svg 
                      className={`w-5 h-5 transition-transform ${expandedId === payment.id ? 'rotate-180' : ''}`}
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Expandable Transaction Details */}
              {expandedId === payment.id && payment.transactions && payment.transactions.length > 0 && (
                <div className="mt-6 pt-6 border-t" style={{ borderColor: 'var(--border-color)' }}>
                  <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                    Transaction History ({payment.transactions.length} payments)
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b" style={{ borderColor: 'var(--border-color)' }}>
                        <tr>
                          <th className="text-left p-2 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Date</th>
                          <th className="text-left p-2 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Description</th>
                          <th className="text-left p-2 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Method</th>
                          <th className="text-right p-2 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payment.transactions.map((transaction, idx) => (
                          <tr 
                            key={transaction.id || idx}
                            className="border-b hover:bg-neutral-50 dark:hover:bg-neutral-800"
                            style={{ borderColor: 'var(--border-color)' }}
                          >
                            <td className="p-2 text-sm" style={{ color: 'var(--text-primary)' }}>
                              {new Date(transaction.date).toLocaleDateString()}
                            </td>
                            <td className="p-2 text-sm" style={{ color: 'var(--text-primary)' }}>
                              {transaction.description}
                            </td>
                            <td className="p-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                              {transaction.paymentMethod}
                            </td>
                            <td className="p-2 text-sm text-right font-semibold text-green-600">
                              ${transaction.amount.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* No transactions message */}
              {expandedId === payment.id && (!payment.transactions || payment.transactions.length === 0) && (
                <div className="mt-6 pt-6 border-t text-center" style={{ borderColor: 'var(--border-color)' }}>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    No transaction details available for this period.
                  </p>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default PaymentHistory;
