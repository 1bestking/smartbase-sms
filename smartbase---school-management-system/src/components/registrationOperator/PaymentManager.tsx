import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  getPayments,
  createPayment,
  completePayment,
  refundPayment,
  getPaymentSummary,
  Payment,
  getFeeDefinitions,
  FeeDefinition,
} from '../../services/feeService';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useFeeThresholds } from '../../hooks/useFeeThresholds';
import { FeeCategoryThreshold } from '../../types/feeThreshold';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  grade?: number;
}

export const PaymentManager: React.FC = () => {
  const { user } = useAuth();
  const { thresholds } = useFeeThresholds({
    schoolId: user?.schoolId || '',
    realtime: true,
  });
  const [payments, setPayments] = useState<Payment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [fees, setFees] = useState<FeeDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [selectedThreshold, setSelectedThreshold] = useState<FeeCategoryThreshold | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed' | 'refunded'>('all');
  
  const [summary, setSummary] = useState({
    total: 0,
    paid: 0,
    pending: 0,
    overdue: 0,
    completionRate: 0,
  });

  const [formData, setFormData] = useState({
    studentId: '',
    feeDefinitionId: '',
    amount: '',
    dueDate: '',
    description: '',
  });

  const [paymentFormData, setPaymentFormData] = useState({
    method: 'cash' as Payment['method'],
    referenceNumber: '',
    transactionId: '',
    paidAmount: '',
    notes: '',
  });

  useEffect(() => {
    if (user?.schoolId) {
      loadData();
    }
  }, [user?.schoolId, filter]);

  const loadData = async () => {
    if (!user?.schoolId) return;

    try {
      setLoading(true);
      
      // Load payments
      const filterStatus = filter === 'all' ? undefined : filter;
      const fetchedPayments = await getPayments(user.schoolId, { status: filterStatus });
      setPayments(fetchedPayments);

      // Load students
      const studentsRef = collection(db, 'users');
      const studentsQuery = query(
        studentsRef,
        where('schoolId', '==', user.schoolId),
        where('role', '==', 'student')
      );
      const studentsSnapshot = await getDocs(studentsQuery);
      const studentsData = studentsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Student[];
      setStudents(studentsData);

      // Load fees
      const fetchedFees = await getFeeDefinitions(user.schoolId, 'active');
      setFees(fetchedFees);

      // Load summary
      const summaryData = await getPaymentSummary(user.schoolId);
      setSummary(summaryData);
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Failed to load payment data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.schoolId) return;

    try {
      const student = students.find((s) => s.id === formData.studentId);
      const fee = fees.find((f) => f.id === formData.feeDefinitionId);

      if (!student || !fee) {
        alert('Please select valid student and fee');
        return;
      }

      await createPayment({
        schoolId: user.schoolId,
        studentId: student.id,
        studentName: `${student.firstName} ${student.lastName}`,
        grade: student.grade,
        feeDefinitionId: fee.id,
        feeName: fee.name,
        amount: parseFloat(formData.amount) || fee.amount,
        currency: fee.currency,
        status: 'pending',
        dueDate: formData.dueDate,
        description: formData.description,
        processedBy: user.uid,
        processedByName: `${user.firstName} ${user.lastName}`,
      });

      alert('Payment record created successfully');
      setShowModal(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error creating payment:', error);
      alert('Failed to create payment record');
    }
  };

  const handleCompletePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayment || !user) return;

    try {
      await completePayment(selectedPayment.id!, {
        method: paymentFormData.method,
        referenceNumber: paymentFormData.referenceNumber,
        transactionId: paymentFormData.transactionId,
        paidAmount: parseFloat(paymentFormData.paidAmount),
        processedBy: user.uid,
        processedByName: `${user.firstName} ${user.lastName}`,
        notes: paymentFormData.notes,
      });

      alert('Payment completed successfully');
      setShowPaymentModal(false);
      setSelectedPayment(null);
      resetPaymentForm();
      loadData();
    } catch (error) {
      console.error('Error completing payment:', error);
      alert('Failed to complete payment');
    }
  };

  const handleRefund = async (payment: Payment) => {
    const reason = prompt('Enter refund reason:');
    if (!reason || !user) return;

    try {
      await refundPayment(payment.id!, {
        reason,
        processedBy: user.uid,
        processedByName: `${user.firstName} ${user.lastName}`,
      });

      alert('Payment refunded successfully');
      loadData();
    } catch (error) {
      console.error('Error refunding payment:', error);
      alert('Failed to refund payment');
    }
  };

  const openPaymentModal = (payment: Payment) => {
    setSelectedPayment(payment);
    setPaymentFormData({
      method: 'cash',
      referenceNumber: '',
      transactionId: '',
      paidAmount: payment.amount.toString(),
      notes: '',
    });
    setShowPaymentModal(true);
  };

  const resetForm = () => {
    setFormData({
      studentId: '',
      feeDefinitionId: '',
      amount: '',
      dueDate: '',
      description: '',
    });
  };

  const resetPaymentForm = () => {
    setPaymentFormData({
      method: 'cash',
      referenceNumber: '',
      transactionId: '',
      paidAmount: '',
      notes: '',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading payments...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Payment Manager</h2>
          <p className="text-gray-600 mt-1">Record and manage student payments</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Record New Payment
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600">Total Amount</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            ${summary.total.toFixed(2)}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600">Paid</div>
          <div className="text-2xl font-bold text-green-600 mt-1">
            ${summary.paid.toFixed(2)}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600">Pending</div>
          <div className="text-2xl font-bold text-orange-600 mt-1">
            ${summary.pending.toFixed(2)}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600">Completion Rate</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">
            {summary.completionRate.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex gap-2">
          {['all', 'pending', 'completed', 'refunded'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status as any)}
              className={`px-4 py-2 rounded-lg transition-colors capitalize ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Receipt</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No payments found. Click "Record New Payment" to add one.
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{payment.studentName}</div>
                      {payment.grade && (
                        <div className="text-sm text-gray-500">Grade {payment.grade}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{payment.feeName}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {payment.currency} {payment.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{payment.dueDate || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          payment.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : payment.status === 'pending'
                            ? 'bg-orange-100 text-orange-800'
                            : payment.status === 'refunded'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 font-mono">
                      {payment.receiptNumber || '-'}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {payment.status === 'pending' && (
                        <button
                          onClick={() => openPaymentModal(payment)}
                          className="text-green-600 hover:text-green-800 text-sm font-medium"
                        >
                          Complete
                        </button>
                      )}
                      {payment.status === 'completed' && (
                        <button
                          onClick={() => handleRefund(payment)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                          Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Payment Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-xl font-bold mb-4">Record New Payment</h3>
              <form onSubmit={handleCreatePayment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Student *</label>
                  <select
                    required
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select a student</option>
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.firstName} {student.lastName} {student.grade ? `(Grade ${student.grade})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fee Type *</label>
                  <select
                    required
                    value={formData.feeDefinitionId}
                    onChange={(e) => {
                      const selectedFee = fees.find((f) => f.id === e.target.value);
                      // Find matching threshold by fee name
                      const matchingThreshold = thresholds.find(
                        (t) => t.categoryLabel === selectedFee?.name || t.category === selectedFee?.type
                      );
                      setSelectedThreshold(matchingThreshold || null);
                      setFormData({
                        ...formData,
                        feeDefinitionId: e.target.value,
                        amount: matchingThreshold 
                          ? matchingThreshold.maximumAmount.toString() 
                          : selectedFee?.amount.toString() || '',
                      });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select a fee</option>
                    {fees.map((fee) => (
                      <option key={fee.id} value={fee.id}>
                        {fee.name} - {fee.currency} {fee.amount.toFixed(2)}
                      </option>
                    ))}
                  </select>
                  {selectedThreshold && (
                    <p className="text-xs text-blue-600 mt-1">
                      💡 Threshold: Maximum {selectedThreshold.currency} {selectedThreshold.maximumAmount.toFixed(2)}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Amount Paying *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      max={selectedThreshold ? selectedThreshold.maximumAmount : undefined}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    {selectedThreshold && (
                      <div className="text-xs mt-1">
                        {parseFloat(formData.amount) >= selectedThreshold.maximumAmount ? (
                          <p className="text-green-600">✓ Full payment</p>
                        ) : parseFloat(formData.amount) > 0 ? (
                          <>
                            <p className="text-orange-600">⚠️ Partial payment</p>
                            <p className="text-gray-600">
                              Remaining: {selectedThreshold.currency} {(selectedThreshold.maximumAmount - parseFloat(formData.amount || '0')).toFixed(2)}
                            </p>
                          </>
                        ) : null}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                    <input
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Create Payment Record
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Complete Payment Modal */}
      {showPaymentModal && selectedPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-lg w-full">
            <div className="p-6">
              <h3 className="text-xl font-bold mb-4">Complete Payment</h3>
              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <div className="text-sm text-gray-600">Student: <span className="font-medium text-gray-900">{selectedPayment.studentName}</span></div>
                <div className="text-sm text-gray-600">Fee: <span className="font-medium text-gray-900">{selectedPayment.feeName}</span></div>
                <div className="text-sm text-gray-600">Amount: <span className="font-medium text-gray-900">{selectedPayment.currency} {selectedPayment.amount.toFixed(2)}</span></div>
              </div>
              <form onSubmit={handleCompletePayment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method *</label>
                  <select
                    required
                    value={paymentFormData.method}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, method: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="mobile_money">Mobile Money</option>
                    <option value="cheque">Cheque</option>
                    <option value="online">Online</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount Paid *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={paymentFormData.paidAmount}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, paidAmount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reference Number</label>
                  <input
                    type="text"
                    value={paymentFormData.referenceNumber}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, referenceNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Transaction ID</label>
                  <input
                    type="text"
                    value={paymentFormData.transactionId}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, transactionId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                  <textarea
                    value={paymentFormData.notes}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, notes: e.target.value })}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPaymentModal(false);
                      setSelectedPayment(null);
                      resetPaymentForm();
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Complete Payment
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentManager;
