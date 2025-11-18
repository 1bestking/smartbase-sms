import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { PaymentRecord, FeeDefinition, User } from '../../types';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { usePayments } from '../../src/hooks/usePayments';
import { showToast } from '../../src/utils/toast';
import { useFeeThresholds } from '../../src/hooks/useFeeThresholds';
import { FeeCategoryThreshold } from '../../src/types/feeThreshold';

interface CreatePaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPayment?: (record: PaymentRecord) => void;
  feeDefinitions: FeeDefinition[];
  currentUser: User;
}

const CreatePaymentModal: React.FC<CreatePaymentModalProps> = ({ isOpen, onClose, onAddPayment, feeDefinitions, currentUser }) => {
  const [studentSearch, setStudentSearch] = useState('');
  const [students, setStudents] = useState<User[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
  const [selectedFee, setSelectedFee] = useState<FeeDefinition | null>(feeDefinitions[0] || null);
  const [selectedThreshold, setSelectedThreshold] = useState<FeeCategoryThreshold | null>(null);
  const [useThresholds, setUseThresholds] = useState(true);
  const [amountPaying, setAmountPaying] = useState<number | ''>('');
  const [method, setMethod] = useState<'cash' | 'card' | 'bank_transfer'>('cash');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<User[]>([]);

  const { createPayment } = usePayments({ schoolId: currentUser.schoolId || '', realtime: false });
  const { thresholds, loading: thresholdsLoading } = useFeeThresholds({
    schoolId: currentUser.schoolId || '',
    realtime: true,
  });

  // Load students from Firebase
  useEffect(() => {
    if (!currentUser.schoolId || !isOpen) return;

    const fetchStudents = async () => {
      try {
        const studentsRef = collection(db, 'users');
        const q = query(
          studentsRef,
          where('schoolId', '==', currentUser.schoolId),
          where('role', '==', 'student')
        );
        const snapshot = await getDocs(q);
        const studentsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as User[];
        setStudents(studentsData);
      } catch (error) {
        console.error('Error loading students:', error);
      }
    };

    fetchStudents();
  }, [currentUser.schoolId, isOpen]);

  // Search students
  useEffect(() => {
    if (!studentSearch.trim()) {
      setSearchResults([]);
      return;
    }

    const searchLower = studentSearch.toLowerCase();
    const results = students.filter(
      (student) =>
        student.name?.toLowerCase().includes(searchLower) ||
        student.id.toLowerCase().includes(searchLower) ||
        student.email?.toLowerCase().includes(searchLower)
    );
    setSearchResults(results.slice(0, 5));
  }, [studentSearch, students]);

  const handleSelectStudent = (student: User) => {
    setSelectedStudent(student);
    setStudentSearch('');
    setSearchResults([]);
  };

  // Auto-select first threshold when available
  useEffect(() => {
    if (thresholds.length > 0 && !selectedThreshold && useThresholds) {
      setSelectedThreshold(thresholds[0]);
      setAmountPaying(thresholds[0].maximumAmount);
    }
  }, [thresholds, selectedThreshold, useThresholds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    if (useThresholds && !selectedThreshold) return;
    if (!useThresholds && !selectedFee) return;
    if (amountPaying === '') return;

    try {
      setLoading(true);

      const totalAmount = useThresholds && selectedThreshold 
        ? selectedThreshold.maximumAmount 
        : selectedFee?.amount || 0;
      const feeName = useThresholds && selectedThreshold 
        ? selectedThreshold.categoryLabel 
        : selectedFee?.title || '';

      const paymentData = {
        schoolId: currentUser.schoolId || '',
        studentId: selectedStudent.id,
        studentName: selectedStudent.name || `${selectedStudent.firstName || ''} ${selectedStudent.lastName || ''}`.trim() || 'Unknown Student',
        grade: selectedStudent.grade,
        feeDefinitionId: useThresholds ? selectedThreshold?.id : selectedFee?.id,
        feeName,
        amount: totalAmount,
        paidAmount: Number(amountPaying),
        remainingAmount: totalAmount - Number(amountPaying),
        currency: useThresholds && selectedThreshold ? selectedThreshold.currency : 'USD',
        status: Number(amountPaying) >= totalAmount ? 'completed' as const : 'partial' as const,
        method,
        referenceNumber: referenceNumber || undefined,
        processedBy: currentUser.id,
        processedByName: currentUser.name,
        notes: notes || undefined,
        dueDate: new Date().toISOString().split('T')[0],
        paidDate: new Date().toISOString().split('T')[0],
      };

      await createPayment(paymentData);
      showToast.success(`Payment of $${amountPaying} recorded for ${selectedStudent.name}`);

      // Call optional callback
      if (onAddPayment) {
        onAddPayment({
          id: Date.now().toString(),
          studentId: selectedStudent.id,
          payerId: currentUser.id,
          payerName: currentUser.name,
          time: new Date().toLocaleString(),
          title: selectedFee.title,
          amount: Number(amountPaying),
          method: method as 'Cash' | 'Card' | 'Transfer',
        });
      }

      // Reset form
      setSelectedStudent(null);
      setStudentSearch('');
      setSelectedFee(feeDefinitions[0] || null);
      setAmountPaying('');
      setMethod('cash');
      setReferenceNumber('');
      setNotes('');
      onClose();
    } catch (error) {
      console.error('Error recording payment:', error);
      showToast.error('Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Record Student Payment">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Student Search */}
        <div className="relative">
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Search Student
          </label>
          {!selectedStudent ? (
            <>
              <Input
                placeholder="Search by name, ID, or email..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                required
              />
              {searchResults.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-lg max-h-60 overflow-auto">
                  {searchResults.map((student) => (
                    <button
                      key={student.id}
                      type="button"
                      onClick={() => handleSelectStudent(student)}
                      className="w-full text-left px-4 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-700 flex items-center gap-3"
                    >
                      <img
                        src={student.avatar}
                        alt={student.name}
                        className="w-8 h-8 rounded-full"
                      />
                      <div className="flex-1">
                        <p className="font-medium">{student.name}</p>
                        <p className="text-xs text-neutral-500">
                          {student.email} • Grade {student.grade} • {student.id}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center gap-3 p-3 bg-neutral-100 dark:bg-neutral-700 rounded-md">
              <img
                src={selectedStudent.avatar}
                alt={selectedStudent.name}
                className="w-10 h-10 rounded-full"
              />
              <div className="flex-1">
                <p className="font-medium">{selectedStudent.name}</p>
                <p className="text-xs text-neutral-500">
                  Grade {selectedStudent.grade} • {selectedStudent.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="text-sm text-error-500 hover:text-error-600"
              >
                Change
              </button>
            </div>
          )}
        </div>

        {/* Fee Type Source Toggle */}
        {thresholds.length > 0 && (
          <div className="flex gap-4 p-3 bg-gray-50 dark:bg-neutral-700 rounded-md">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={useThresholds}
                onChange={() => setUseThresholds(true)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-sm font-medium">Fee Categories ({thresholds.length})</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={!useThresholds}
                onChange={() => setUseThresholds(false)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-sm font-medium">Standard Fees ({feeDefinitions.length})</span>
            </label>
          </div>
        )}

        {/* Fee Selection */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            {useThresholds ? 'Fee Category' : 'Fee Type'}
          </label>
          {useThresholds ? (
            <select
              value={selectedThreshold?.id || ''}
              onChange={(e) => {
                const threshold = thresholds.find((t) => t.id === e.target.value);
                setSelectedThreshold(threshold || null);
                setAmountPaying(threshold?.maximumAmount || '');
              }}
              className="block w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              required
              disabled={thresholdsLoading}
            >
              {thresholdsLoading ? (
                <option>Loading categories...</option>
              ) : (
                thresholds.map((threshold) => (
                  <option key={threshold.id} value={threshold.id}>
                    {threshold.categoryLabel} - {threshold.currency} {threshold.maximumAmount}
                  </option>
                ))
              )}
            </select>
          ) : (
            <select
              value={selectedFee?.id || ''}
              onChange={(e) => {
                const fee = feeDefinitions.find((f) => f.id === e.target.value);
                setSelectedFee(fee || null);
                setAmountPaying(fee?.amount || '');
              }}
              className="block w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              required
            >
              {feeDefinitions.map((fee) => (
                <option key={fee.id} value={fee.id}>
                  {fee.title} - ${fee.amount}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Amount Paying ($)
          </label>
          <Input
            type="number"
            value={amountPaying}
            onChange={(e) => setAmountPaying(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder={selectedFee ? `Full amount: $${selectedFee.amount}` : ''}
            required
            min="0"
            step="0.01"
          />
          {selectedFee && amountPaying !== '' && Number(amountPaying) < selectedFee.amount && (
            <p className="text-sm text-warning-600 dark:text-warning-400 mt-1">
              ⚠️ Partial payment: ${selectedFee.amount - Number(amountPaying)} remaining
            </p>
          )}
        </div>

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Payment Method
          </label>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as 'cash' | 'card' | 'bank_transfer')}
            className="block w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="bank_transfer">Bank Transfer</option>
          </select>
        </div>

        {/* Reference Number */}
        <Input
          label="Reference Number (Optional)"
          value={referenceNumber}
          onChange={(e) => setReferenceNumber(e.target.value)}
          placeholder="Transaction ID, Receipt #, etc."
        />

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Notes (Optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="block w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            rows={2}
            placeholder="Any additional information..."
          />
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t dark:border-neutral-700">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading || !selectedStudent || !selectedFee}>
            {loading ? 'Recording...' : 'Record Payment'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreatePaymentModal;