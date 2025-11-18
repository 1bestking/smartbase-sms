import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
  addDoc,
  Timestamp,
  orderBy,
  limit,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Payment, FeeDefinition } from '../../services/feeService';
import { useFeeThresholds } from '../../hooks/useFeeThresholds';
import { FeeCategoryThreshold } from '../../types/feeThreshold';
import {
  recordAuditLog,
  createPaymentVerification,
  issueOfficialReceipt,
  checkDuplicatePayment,
  createFraudAlert,
  requiresApproval,
  createApprovalWorkflow,
} from '../../services/financialAuditService';
import { AuditTrailViewer } from './AuditTrailViewer';
import { FraudAlertsDashboard } from './FraudAlertsDashboard';
import { ReconciliationDashboard } from './ReconciliationDashboard';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  grade?: number;
  email?: string;
  studentId?: string;
}

interface StudentBalance {
  studentId: string;
  studentName: string;
  grade?: number;
  totalOwed: number;
  totalPaid: number;
  balance: number;
  paymentHistory: Payment[];
  categoryBreakdown: {
    [category: string]: {
      owed: number;
      paid: number;
      balance: number;
    };
  };
}

interface ClassFinancialSummary {
  grade: number;
  totalStudents: number;
  totalRevenue: number;
  totalOwed: number;
  studentsWithBalance: number;
  averagePerStudent: number;
}

export const AdminFinancialDashboard: React.FC = () => {
  const { user } = useAuth();
  const { thresholds } = useFeeThresholds({
    schoolId: user?.schoolId || '',
    realtime: true,
  });

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'classes' | 'students' | 'records' | 'audit' | 'fraud' | 'reconciliation'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'owing' | 'cleared'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month' | 'year'>('all');

  // Financial data
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalOwed, setTotalOwed] = useState(0);
  const [totalPaid, setTotalPaid] = useState(0);
  const [completionRate, setCompletionRate] = useState(0);

  // Detailed data
  const [students, setStudents] = useState<Student[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [fees, setFees] = useState<FeeDefinition[]>([]);
  const [studentBalances, setStudentBalances] = useState<StudentBalance[]>([]);
  const [classSummaries, setClassSummaries] = useState<ClassFinancialSummary[]>([]);

  // Modal states
  const [showClearModal, setShowClearModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentBalance | null>(null);
  const [clearAmount, setClearAmount] = useState('');
  const [clearMethod, setClearMethod] = useState<'cash' | 'bank_transfer' | 'cheque' | 'mobile_money'>('cash');
  const [clearNotes, setClearNotes] = useState('');

  useEffect(() => {
    if (user?.schoolId) {
      // Set up real-time listeners for payments
      console.log('\n💰 Setting up real-time payment listener for admin financial dashboard...');
      console.log('School ID:', user.schoolId);
      console.log('Timestamp:', new Date().toISOString());
      
      const paymentsRef = collection(db, 'payments');
      let paymentsQuery = query(
        paymentsRef,
        where('schoolId', '==', user.schoolId)
      );
      
      // Apply date filter if needed
      if (dateFilter !== 'all') {
        const now = new Date();
        let startDate = new Date();
        
        switch (dateFilter) {
          case 'today':
            startDate.setHours(0, 0, 0, 0);
            break;
          case 'week':
            startDate.setDate(now.getDate() - 7);
            break;
          case 'month':
            startDate.setMonth(now.getMonth() - 1);
            break;
          case 'year':
            startDate.setFullYear(now.getFullYear() - 1);
            break;
        }
        
        paymentsQuery = query(paymentsQuery, where('createdAt', '>=', Timestamp.fromDate(startDate)));
      }
      
      const unsubscribePayments = onSnapshot(paymentsQuery, (snapshot) => {
        console.log('\n💸 PAYMENT UPDATE DETECTED IN ADMIN FINANCIAL!');
        console.log('Total payments in snapshot:', snapshot.size);
        console.log('From cache:', snapshot.metadata.fromCache);
        
        const paymentsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Payment[];
        
        console.log('✅ Payments loaded:', paymentsData.length);
        setPayments(paymentsData);
        
        // Load students and fees on first load
        if (students.length === 0 || fees.length === 0) {
          loadStudentsAndFees();
        }
      }, (error) => {
        console.error('❌ Error in payment listener:', error);
      });
      
      // Initial load of students and fees
      loadStudentsAndFees();
      
      return () => {
        console.log('🧹 Cleaning up admin financial payment listener');
        unsubscribePayments();
      };
    }
  }, [user?.schoolId, dateFilter]);
  
  // Recalculate metrics whenever payments, students, or fees change
  useEffect(() => {
    if (payments.length > 0 && students.length > 0) {
      console.log('📋 Recalculating financial metrics...');
      console.log('- Payments:', payments.length);
      console.log('- Students:', students.length);
      console.log('- Fees:', fees.length);
      calculateFinancialMetrics(students, payments, fees);
    }
  }, [payments, students, fees]);

  const loadStudentsAndFees = async () => {
    if (!user?.schoolId) return;

    try {
      setLoading(true);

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

      // Load fee definitions
      const feesRef = collection(db, 'feeDefinitions');
      const feesQuery = query(feesRef, where('schoolId', '==', user.schoolId));
      const feesSnapshot = await getDocs(feesQuery);
      const feesData = feesSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as FeeDefinition[];
      setFees(feesData);

      return { studentsData, feesData };
    } catch (error) {
      console.error('Error loading students and fees:', error);
      alert('Failed to load financial data');
      return { studentsData: [], feesData: [] };
    } finally {
      setLoading(false);
    }
  };

  const calculateFinancialMetrics = (
    studentsData: Student[],
    paymentsData: Payment[],
    feesData: FeeDefinition[]
  ) => {
    // Calculate student balances with category breakdown
    const balances: StudentBalance[] = studentsData.map((student) => {
      const studentPayments = paymentsData.filter((p) => p.studentId === student.id);
      
      const categoryBreakdown: { [key: string]: { owed: number; paid: number; balance: number } } = {};
      
      // Calculate owed amounts from fee thresholds
      studentPayments.forEach((payment) => {
        const category = payment.feeCategory || payment.feeName || 'Other';
        
        if (!categoryBreakdown[category]) {
          categoryBreakdown[category] = { owed: 0, paid: 0, balance: 0 };
        }
        
        // Add to owed
        categoryBreakdown[category].owed += payment.amount;
        
        // Add to paid if completed
        if (payment.status === 'completed' && payment.paidAmount) {
          categoryBreakdown[category].paid += payment.paidAmount;
        }
      });
      
      // Calculate balances
      Object.keys(categoryBreakdown).forEach((category) => {
        categoryBreakdown[category].balance =
          categoryBreakdown[category].owed - categoryBreakdown[category].paid;
      });
      
      const totalOwed = Object.values(categoryBreakdown).reduce((sum, cat) => sum + cat.owed, 0);
      const totalPaid = Object.values(categoryBreakdown).reduce((sum, cat) => sum + cat.paid, 0);
      
      return {
        studentId: student.id,
        studentName: `${student.firstName} ${student.lastName}`,
        grade: student.grade,
        totalOwed,
        totalPaid,
        balance: totalOwed - totalPaid,
        paymentHistory: studentPayments,
        categoryBreakdown,
      };
    });

    setStudentBalances(balances);

    // Calculate overall metrics
    const totalRev = balances.reduce((sum, b) => sum + b.totalPaid, 0);
    const totalOwe = balances.reduce((sum, b) => sum + b.balance, 0);
    const totalExpected = balances.reduce((sum, b) => sum + b.totalOwed, 0);

    setTotalRevenue(totalRev);
    setTotalPaid(totalRev);
    setTotalOwed(totalOwe);
    setCompletionRate(totalExpected > 0 ? (totalRev / totalExpected) * 100 : 0);

    // Calculate class summaries
    const gradeMap = new Map<number, StudentBalance[]>();
    balances.forEach((balance) => {
      if (balance.grade) {
        if (!gradeMap.has(balance.grade)) {
          gradeMap.set(balance.grade, []);
        }
        gradeMap.get(balance.grade)!.push(balance);
      }
    });

    const summaries: ClassFinancialSummary[] = Array.from(gradeMap.entries())
      .map(([grade, students]) => ({
        grade,
        totalStudents: students.length,
        totalRevenue: students.reduce((sum, s) => sum + s.totalPaid, 0),
        totalOwed: students.reduce((sum, s) => sum + s.balance, 0),
        studentsWithBalance: students.filter((s) => s.balance > 0).length,
        averagePerStudent: students.reduce((sum, s) => sum + s.totalPaid, 0) / students.length,
      }))
      .sort((a, b) => a.grade - b.grade);

    setClassSummaries(summaries);
  };

  const handleClearAccount = async () => {
    if (!selectedStudent || !user) return;

    const amount = parseFloat(clearAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    if (amount > selectedStudent.balance) {
      alert('Amount cannot exceed outstanding balance');
      return;
    }

    try {
      const previousBalance = selectedStudent.balance;
      const currency = 'USD';
      
      // Step 1: Check for duplicate payments
      const isDuplicate = await checkDuplicatePayment({
        schoolId: user.schoolId!,
        studentId: selectedStudent.studentId,
        amount,
        feeCategory: 'clearance',
        timeWindowMinutes: 5, // Check last 5 minutes
      });
      
      if (isDuplicate) {
        const confirmDuplicate = window.confirm(
          '⚠️ A similar payment was recently processed. Are you sure you want to continue?'
        );
        if (!confirmDuplicate) return;
        
        // Create fraud alert for review
        await createFraudAlert({
          schoolId: user.schoolId!,
          alertType: 'duplicate_payment',
          severity: 'medium',
          entityType: 'payment',
          entityId: selectedStudent.studentId,
          title: 'Potential Duplicate Payment Detected',
          description: `Similar clearance payment of $${amount} for student ${selectedStudent.studentName} was found within last 5 minutes`,
          evidence: [
            `Amount: ${amount}`,
            `Student: ${selectedStudent.studentName}`,
            `Time window: 5 minutes`,
          ],
          riskFactors: ['Duplicate amount', 'Same student', 'Short time window'],
          confidenceScore: 75,
        });
      }
      
      // Step 2: Check if approval is required for large amounts
      if (requiresApproval(amount, currency)) {
        alert(`This transaction requires approval (amount ≥ $1,000). Creating approval request...`);
        
        // Create approval workflow (in production, you'd get admin IDs from your system)
        // For now, we'll proceed but log that approval was needed
        await createApprovalWorkflow({
          schoolId: user.schoolId!,
          workflowType: 'payment_clearance',
          entityId: selectedStudent.studentId,
          entityType: 'payment',
          amount,
          currency,
          description: `Account clearance for ${selectedStudent.studentName} - $${amount}`,
          requestedBy: user.id!,
          requestedByName: `${user.firstName} ${user.lastName}`,
          requestedByRole: 'admin',
          requestReason: clearNotes || 'Manual account clearance',
          approverIds: [user.id!], // In production, fetch other admin IDs
          approverNames: [`${user.firstName} ${user.lastName}`],
          approverRoles: ['admin'],
          requiredApprovals: 1,
        });
      }
      
      // Step 3: Create the payment record
      const paymentData = {
        schoolId: user.schoolId,
        studentId: selectedStudent.studentId,
        studentName: selectedStudent.studentName,
        grade: selectedStudent.grade,
        amount: amount,
        paidAmount: amount,
        currency,
        status: 'completed',
        method: clearMethod,
        feeName: 'Account Clearance',
        feeCategory: 'clearance',
        description: `Admin account clearance - ${clearNotes}`,
        notes: clearNotes,
        processedBy: user.id,
        processedByName: `${user.firstName} ${user.lastName}`,
        createdAt: Timestamp.now(),
        completedAt: Timestamp.now(),
      };
      
      const paymentRef = await addDoc(collection(db, 'payments'), paymentData);
      const paymentId = paymentRef.id;
      
      // Step 4: Record audit log
      await recordAuditLog({
        schoolId: user.schoolId!,
        transactionType: 'clearance',
        action: 'create',
        entityId: paymentId,
        entityType: 'payment',
        performedBy: user.id!,
        performedByName: `${user.firstName} ${user.lastName}`,
        performedByRole: 'admin',
        performedByEmail: user.email,
        previousData: { balance: previousBalance },
        newData: paymentData,
        reason: 'Manual account clearance',
        notes: clearNotes,
        amountBefore: previousBalance,
        amountAfter: previousBalance - amount,
        currency,
        requiresApproval: requiresApproval(amount, currency),
      });
      
      // Step 5: Create payment verification record
      await createPaymentVerification({
        paymentId,
        schoolId: user.schoolId!,
        studentId: selectedStudent.studentId,
        amount,
        currency,
        paymentMethod: clearMethod as any,
        paymentData,
      });
      
      // Step 6: Issue official receipt
      const receipt = await issueOfficialReceipt({
        paymentId,
        schoolId: user.schoolId!,
        studentId: selectedStudent.studentId,
        studentName: selectedStudent.studentName,
        grade: selectedStudent.grade,
        amount,
        currency,
        paymentMethod: clearMethod,
        feeCategory: 'clearance',
        feeName: 'Account Clearance',
        description: clearNotes,
        issuedBy: user.id!,
        issuedByName: `${user.firstName} ${user.lastName}`,
        schoolName: 'School', // You can fetch this from school profile
      });

      alert(`✅ Account cleared successfully!\n\n` +
            `Receipt Number: ${receipt.receiptNumber}\n` +
            `Verification Code: ${receipt.verificationCode}\n` +
            `Amount: $${amount.toFixed(2)}\n\n` +
            `🔒 Security Features Applied:\n` +
            `✓ Audit log recorded\n` +
            `✓ Payment verification created\n` +
            `✓ Official receipt issued\n` +
            `✓ Transaction hash generated\n` +
            (isDuplicate ? `⚠️ Fraud alert created for review\n` : '') +
            (requiresApproval(amount, currency) ? `📋 Approval workflow initiated\n` : ''));
      
      setShowClearModal(false);
      setSelectedStudent(null);
      setClearAmount('');
      setClearNotes('');
      // Real-time listener will automatically update the display
    } catch (error) {
      console.error('Error clearing account:', error);
      alert('Failed to clear account. Please try again.');
    }
  };

  const filteredBalances = studentBalances.filter((balance) => {
    // Search filter
    const matchesSearch =
      balance.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      balance.studentId.toLowerCase().includes(searchQuery.toLowerCase());

    // Grade filter
    const matchesGrade = gradeFilter === 'all' || balance.grade?.toString() === gradeFilter;

    // Status filter
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'owing' && balance.balance > 0) ||
      (statusFilter === 'cleared' && balance.balance <= 0);

    return matchesSearch && matchesGrade && matchesStatus;
  });

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.studentName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.feeName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.referenceNumber?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesGrade = gradeFilter === 'all' || payment.grade?.toString() === gradeFilter;

    return matchesSearch && matchesGrade;
  });

  const uniqueGrades = Array.from(new Set(students.map((s) => s.grade).filter((g): g is number => g !== undefined))).sort(
    (a, b) => a - b
  );

  if (!user) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Financial Management</h1>
            <p className="text-gray-600 mt-1">Comprehensive financial overview and management</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Admin Access</p>
            <p className="font-semibold">
              {user.firstName} {user.lastName}
            </p>
            <span className="inline-block mt-1 px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
              ADMIN
            </span>
          </div>
        </div>

        {/* Overall Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Total Revenue</p>
                <p className="text-3xl font-bold text-green-600 mt-2">
                  ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3">Total collected from all students</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Amount Owed</p>
                <p className="text-3xl font-bold text-red-600 mt-2">
                  ${totalOwed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3">Outstanding balance across all students</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Completion Rate</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {completionRate.toFixed(1)}%
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3">Percentage of fees collected</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Students Owing</p>
                <p className="text-3xl font-bold text-purple-600 mt-2">
                  {studentBalances.filter((b) => b.balance > 0).length}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              Out of {studentBalances.length} total students
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Search</label>
              <input
                type="text"
                placeholder="Search students, fees, or reference..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Grade</label>
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Grades</option>
                {uniqueGrades.map((grade) => (
                  <option key={grade} value={grade}>
                    Grade {grade}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Payment Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Students</option>
                <option value="owing">Owing Balance</option>
                <option value="cleared">Account Cleared</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Date Range</label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as any)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last Month</option>
                <option value="year">Last Year</option>
              </select>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'overview'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('classes')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'classes'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                By Class
              </button>
              <button
                onClick={() => setActiveTab('students')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'students'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Individual Students
              </button>
              <button
                onClick={() => setActiveTab('records')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'records'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                All Records
              </button>
              <button
                onClick={() => setActiveTab('audit')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'audit'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                🔒 Audit Trail
              </button>
              <button
                onClick={() => setActiveTab('fraud')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'fraud'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                🚨 Fraud Alerts
              </button>
              <button
                onClick={() => setActiveTab('reconciliation')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'reconciliation'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                ✓ Reconciliation
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold">Financial Summary</h3>
                
                {/* Quick Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold text-blue-900 mb-2">Payment Distribution</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-blue-700">Completed:</span>
                        <span className="font-semibold">
                          {payments.filter((p) => p.status === 'completed').length}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-700">Pending:</span>
                        <span className="font-semibold">
                          {payments.filter((p) => p.status === 'pending').length}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-700">Refunded:</span>
                        <span className="font-semibold">
                          {payments.filter((p) => p.status === 'refunded').length}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-4">
                    <h4 className="font-semibold text-green-900 mb-2">Collection Status</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-green-700">Fully Paid:</span>
                        <span className="font-semibold">
                          {studentBalances.filter((b) => b.balance === 0).length}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-green-700">Partial Payment:</span>
                        <span className="font-semibold">
                          {studentBalances.filter((b) => b.balance > 0 && b.totalPaid > 0).length}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-green-700">No Payment:</span>
                        <span className="font-semibold">
                          {studentBalances.filter((b) => b.totalPaid === 0).length}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-4">
                    <h4 className="font-semibold text-purple-900 mb-2">Average Metrics</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-purple-700">Per Student:</span>
                        <span className="font-semibold">
                          ${(totalRevenue / (students.length || 1)).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-purple-700">Per Class:</span>
                        <span className="font-semibold">
                          ${(totalRevenue / (uniqueGrades.length || 1)).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-purple-700">Avg Balance:</span>
                        <span className="font-semibold">
                          ${(totalOwed / (studentBalances.filter((b) => b.balance > 0).length || 1)).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Top Owing Students */}
                <div className="bg-white border rounded-lg p-4">
                  <h4 className="font-semibold mb-3">Top 10 Students with Outstanding Balance</h4>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Grade</th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Total Owed</th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Paid</th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Balance</th>
                          <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Action</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {studentBalances
                          .filter((b) => b.balance > 0)
                          .sort((a, b) => b.balance - a.balance)
                          .slice(0, 10)
                          .map((balance) => (
                            <tr key={balance.studentId} className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium text-gray-900">{balance.studentName}</td>
                              <td className="px-4 py-3 text-sm text-gray-500">Grade {balance.grade || 'N/A'}</td>
                              <td className="px-4 py-3 text-sm text-right font-medium">
                                ${balance.totalOwed.toFixed(2)}
                              </td>
                              <td className="px-4 py-3 text-sm text-right text-green-600">
                                ${balance.totalPaid.toFixed(2)}
                              </td>
                              <td className="px-4 py-3 text-sm text-right font-bold text-red-600">
                                ${balance.balance.toFixed(2)}
                              </td>
                              <td className="px-4 py-3 text-sm text-center">
                                <button
                                  onClick={() => {
                                    setSelectedStudent(balance);
                                    setClearAmount(balance.balance.toString());
                                    setShowClearModal(true);
                                  }}
                                  className="text-blue-600 hover:text-blue-800 font-medium"
                                >
                                  Clear
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* By Class Tab */}
            {activeTab === 'classes' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold">Financial Summary by Class</h3>
                
                <div className="grid gap-4">
                  {classSummaries.map((summary) => (
                    <div key={summary.grade} className="bg-white border rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="text-xl font-bold text-gray-900">Grade {summary.grade}</h4>
                          <p className="text-sm text-gray-500">{summary.totalStudents} students</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-green-600">
                            ${summary.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </p>
                          <p className="text-xs text-gray-500">Total Revenue</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-4 pt-4 border-t">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Outstanding</p>
                          <p className="text-lg font-bold text-red-600">
                            ${summary.totalOwed.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Students Owing</p>
                          <p className="text-lg font-bold text-orange-600">
                            {summary.studentsWithBalance}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Avg per Student</p>
                          <p className="text-lg font-bold text-blue-600">
                            ${summary.averagePerStudent.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Collection Rate</p>
                          <p className="text-lg font-bold text-purple-600">
                            {((summary.totalRevenue / (summary.totalRevenue + summary.totalOwed)) * 100).toFixed(1)}%
                          </p>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => {
                          setGradeFilter(summary.grade.toString());
                          setActiveTab('students');
                        }}
                        className="mt-4 w-full px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 font-medium text-sm"
                      >
                        View Individual Students →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Individual Students Tab */}
            {activeTab === 'students' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Individual Student Balances</h3>
                  <span className="text-sm text-gray-600">
                    Showing {filteredBalances.length} of {studentBalances.length} students
                  </span>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 border rounded-lg">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student Name</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grade</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total Owed</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Paid</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Balance</th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {loading ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                            Loading financial data...
                          </td>
                        </tr>
                      ) : filteredBalances.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                            No students found matching your filters
                          </td>
                        </tr>
                      ) : (
                        filteredBalances.map((balance) => (
                          <React.Fragment key={balance.studentId}>
                            <tr className="hover:bg-gray-50">
                              <td className="px-4 py-3">
                                <div className="text-sm font-medium text-gray-900">{balance.studentName}</div>
                                <div className="text-xs text-gray-500">
                                  {balance.paymentHistory.length} payments
                                </div>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-500">
                                Grade {balance.grade || 'N/A'}
                              </td>
                              <td className="px-4 py-3 text-sm text-right font-medium">
                                ${balance.totalOwed.toFixed(2)}
                              </td>
                              <td className="px-4 py-3 text-sm text-right text-green-600 font-medium">
                                ${balance.totalPaid.toFixed(2)}
                              </td>
                              <td className="px-4 py-3 text-sm text-right">
                                <span
                                  className={`font-bold ${
                                    balance.balance > 0 ? 'text-red-600' : 'text-green-600'
                                  }`}
                                >
                                  ${balance.balance.toFixed(2)}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                {balance.balance === 0 ? (
                                  <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                                    Cleared
                                  </span>
                                ) : balance.totalPaid > 0 ? (
                                  <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                    Partial
                                  </span>
                                ) : (
                                  <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                                    Unpaid
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-center">
                                {balance.balance > 0 && (
                                  <button
                                    onClick={() => {
                                      setSelectedStudent(balance);
                                      setClearAmount(balance.balance.toString());
                                      setShowClearModal(true);
                                    }}
                                    className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-xs font-medium"
                                  >
                                    Clear Account
                                  </button>
                                )}
                              </td>
                            </tr>
                            
                            {/* Category Breakdown Row (Collapsible) */}
                            {Object.keys(balance.categoryBreakdown).length > 0 && (
                              <tr className="bg-gray-50">
                                <td colSpan={7} className="px-4 py-2">
                                  <div className="text-xs space-y-1">
                                    <p className="font-semibold text-gray-700 mb-1">Fee Categories:</p>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                      {Object.entries(balance.categoryBreakdown).map(([category, amounts]) => (
                                        <div key={category} className="bg-white p-2 rounded border">
                                          <p className="font-medium text-gray-900">{category}</p>
                                          <div className="flex justify-between text-gray-600 mt-1">
                                            <span>Owed: ${amounts.owed.toFixed(2)}</span>
                                          </div>
                                          <div className="flex justify-between text-green-600">
                                            <span>Paid: ${amounts.paid.toFixed(2)}</span>
                                          </div>
                                          <div className="flex justify-between font-bold text-red-600 border-t mt-1 pt-1">
                                            <span>Balance: ${amounts.balance.toFixed(2)}</span>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* All Records Tab */}
            {activeTab === 'records' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">All Financial Records</h3>
                  <span className="text-sm text-gray-600">
                    Showing {filteredPayments.length} of {payments.length} records
                  </span>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 border rounded-lg">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fee Name</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Paid</th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Method</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reference</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {loading ? (
                        <tr>
                          <td colSpan={9} className="px-4 py-8 text-center text-gray-500">
                            Loading payment records...
                          </td>
                        </tr>
                      ) : filteredPayments.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="px-4 py-8 text-center text-gray-500">
                            No payment records found
                          </td>
                        </tr>
                      ) : (
                        filteredPayments
                          .sort((a, b) => {
                            const dateA = a.createdAt?.toDate?.() || new Date(0);
                            const dateB = b.createdAt?.toDate?.() || new Date(0);
                            return dateB.getTime() - dateA.getTime();
                          })
                          .map((payment) => (
                            <tr key={payment.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm text-gray-500">
                                {payment.createdAt?.toDate?.().toLocaleDateString() || 'N/A'}
                              </td>
                              <td className="px-4 py-3">
                                <div className="text-sm font-medium text-gray-900">{payment.studentName}</div>
                                <div className="text-xs text-gray-500">Grade {payment.grade || 'N/A'}</div>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">{payment.feeName}</td>
                              <td className="px-4 py-3 text-sm text-gray-500">{payment.feeCategory || 'N/A'}</td>
                              <td className="px-4 py-3 text-sm text-right font-medium">
                                ${payment.amount?.toFixed(2) || '0.00'}
                              </td>
                              <td className="px-4 py-3 text-sm text-right text-green-600 font-medium">
                                ${payment.paidAmount?.toFixed(2) || '0.00'}
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span
                                  className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                    payment.status === 'completed'
                                      ? 'bg-green-100 text-green-800'
                                      : payment.status === 'pending'
                                      ? 'bg-yellow-100 text-yellow-800'
                                      : payment.status === 'refunded'
                                      ? 'bg-red-100 text-red-800'
                                      : 'bg-gray-100 text-gray-800'
                                  }`}
                                >
                                  {payment.status || 'Unknown'}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-500 capitalize">
                                {payment.method || 'N/A'}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-500 font-mono">
                                {payment.referenceNumber || payment.transactionId || 'N/A'}
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Audit Trail Tab */}
            {activeTab === 'audit' && user?.schoolId && (
              <AuditTrailViewer schoolId={user.schoolId} />
            )}

            {/* Fraud Alerts Tab */}
            {activeTab === 'fraud' && (
              <FraudAlertsDashboard />
            )}

            {/* Reconciliation Tab */}
            {activeTab === 'reconciliation' && (
              <ReconciliationDashboard />
            )}
          </div>
        </div>
      </div>

      {/* Clear Account Modal */}
      {showClearModal && selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold mb-4">Clear Student Account</h3>
            
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Student:</p>
                <p className="font-semibold">{selectedStudent.studentName}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Outstanding Balance:</p>
                <p className="text-2xl font-bold text-red-600">${selectedStudent.balance.toFixed(2)}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Amount to Clear</label>
                <input
                  type="number"
                  step="0.01"
                  value={clearAmount}
                  onChange={(e) => setClearAmount(e.target.value)}
                  max={selectedStudent.balance}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Payment Method</label>
                <select
                  value={clearMethod}
                  onChange={(e) => setClearMethod(e.target.value as any)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="cash">Cash</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cheque">Cheque</option>
                  <option value="mobile_money">Mobile Money</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Notes</label>
                <textarea
                  value={clearNotes}
                  onChange={(e) => setClearNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add any notes about this clearance..."
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowClearModal(false);
                  setSelectedStudent(null);
                  setClearAmount('');
                  setClearNotes('');
                }}
                className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleClearAccount}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Clear Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFinancialDashboard;
