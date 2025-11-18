import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Input from '../ui/Input';
import { User } from '../../types';
import { usePayments } from '../../src/hooks/usePayments';
import { CurrencyDollarIcon } from '../icons/CurrencyDollarIcon';
import { ChartBarIcon } from '../icons/ChartBarIcon';
import { UserGroupIcon } from '../icons/UserGroupIcon';
import { CalendarIcon } from '../icons/CalendarIcon';
import { MagnifyingGlassIcon } from '../icons/MagnifyingGlassIcon';
import { ArrowTrendingUpIcon } from '../icons/ArrowTrendingUpIcon';
import CreatePaymentModal from './CreatePaymentModal';
import { FeeDefinition } from '../../types';

interface FinancialDashboardProps {
  currentUser: User;
  feeDefinitions: FeeDefinition[];
}

const FinancialDashboard: React.FC<FinancialDashboardProps> = ({ currentUser, feeDefinitions }) => {
  const [selectedGrade, setSelectedGrade] = useState<number | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Fetch all payments with grade filter
  const { payments, loading, getPaymentSummary } = usePayments({
    schoolId: currentUser.schoolId || '',
    grade: selectedGrade === 'all' ? undefined : selectedGrade,
    realtime: true,
  });

  // Get unique grades from payments
  const availableGrades = useMemo(() => {
    const grades = new Set(payments.map((p) => p.grade).filter((g) => g !== undefined));
    return Array.from(grades).sort((a, b) => a! - b!);
  }, [payments]);

  // Filter payments by date
  const filteredPayments = useMemo(() => {
    let filtered = payments;

    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      
      filtered = filtered.filter((p) => {
        const paymentDate = p.paidDate || p.createdAt?.toDate?.()?.toISOString().split('T')[0];
        if (!paymentDate) return false;

        if (dateFilter === 'today') {
          return paymentDate === today;
        } else if (dateFilter === 'week') {
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
          return paymentDate >= weekAgo;
        } else if (dateFilter === 'month') {
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
          return paymentDate >= monthAgo;
        }
        return true;
      });
    }

    // Search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.studentName?.toLowerCase().includes(search) ||
          p.studentId.toLowerCase().includes(search) ||
          p.feeName?.toLowerCase().includes(search) ||
          p.receiptNumber?.toLowerCase().includes(search)
      );
    }

    return filtered;
  }, [payments, dateFilter, searchTerm]);

  // Calculate statistics
  const summary = useMemo(() => {
    return getPaymentSummary();
  }, [payments, getPaymentSummary]);

  // Group payments by grade
  const paymentsByGrade = useMemo(() => {
    const grouped: Record<number, typeof payments> = {};
    filteredPayments.forEach((payment) => {
      if (payment.grade) {
        if (!grouped[payment.grade]) {
          grouped[payment.grade] = [];
        }
        grouped[payment.grade].push(payment);
      }
    });
    return grouped;
  }, [filteredPayments]);

  // Calculate grade statistics
  const gradeStats = useMemo(() => {
    return Object.entries(paymentsByGrade).map(([grade, gradePayments]) => {
      const total = gradePayments.reduce((sum, p) => sum + p.amount, 0);
      const paid = gradePayments
        .filter((p) => p.status === 'completed')
        .reduce((sum, p) => sum + (p.paidAmount || p.amount), 0);
      const pending = gradePayments
        .filter((p) => p.status === 'pending' || p.status === 'partial')
        .reduce((sum, p) => sum + (p.remainingAmount || p.amount), 0);

      return {
        grade: Number(grade),
        total,
        paid,
        pending,
        studentCount: new Set(gradePayments.map((p) => p.studentId)).size,
      };
    }).sort((a, b) => a.grade - b.grade);
  }, [paymentsByGrade]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string | any) => {
    if (!dateString) return 'N/A';
    try {
      if (dateString.toDate) {
        return dateString.toDate().toLocaleDateString();
      }
      return new Date(dateString).toLocaleDateString();
    } catch {
      return 'Invalid Date';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'partial':
        return 'warning';
      case 'pending':
        return 'secondary';
      case 'failed':
      case 'refunded':
        return 'error';
      default:
        return 'secondary';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-neutral-600 dark:text-neutral-400">Loading financial data...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <CreatePaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        feeDefinitions={feeDefinitions}
        currentUser={currentUser}
      />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-3">
              <CurrencyDollarIcon className="w-8 h-8 text-primary-500" />
              Financial Dashboard
            </h1>
            <p className="text-neutral-500 dark:text-neutral-400 mt-1">
              Track all school payments and financial statistics
            </p>
          </div>
          {currentUser.role === 'regOperator' && (
            <Button onClick={() => setShowPaymentModal(true)} size="lg">
              + Record Payment
            </Button>
          )}
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">Total Collected</p>
                <p className="text-3xl font-bold text-success-600 dark:text-success-400 mt-1">
                  {formatCurrency(summary.paid)}
                </p>
              </div>
              <div className="p-3 bg-success-100 dark:bg-success-900/30 rounded-full">
                <ArrowTrendingUpIcon className="w-6 h-6 text-success-600" />
              </div>
            </div>
            <p className="text-xs text-neutral-500 mt-2">
              {summary.completionRate.toFixed(1)}% completion rate
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">Pending</p>
                <p className="text-3xl font-bold text-warning-600 dark:text-warning-400 mt-1">
                  {formatCurrency(summary.pending)}
                </p>
              </div>
              <div className="p-3 bg-warning-100 dark:bg-warning-900/30 rounded-full">
                <CalendarIcon className="w-6 h-6 text-warning-600" />
              </div>
            </div>
            <p className="text-xs text-neutral-500 mt-2">
              {payments.filter((p) => p.status === 'pending' || p.status === 'partial').length} payments
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">Overdue</p>
                <p className="text-3xl font-bold text-error-600 dark:text-error-400 mt-1">
                  {formatCurrency(summary.overdue)}
                </p>
              </div>
              <div className="p-3 bg-error-100 dark:bg-error-900/30 rounded-full">
                <ChartBarIcon className="w-6 h-6 text-error-600" />
              </div>
            </div>
            <p className="text-xs text-neutral-500 mt-2">Requires attention</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">Total Expected</p>
                <p className="text-3xl font-bold text-neutral-800 dark:text-neutral-100 mt-1">
                  {formatCurrency(summary.total)}
                </p>
              </div>
              <div className="p-3 bg-neutral-100 dark:bg-neutral-700 rounded-full">
                <UserGroupIcon className="w-6 h-6 text-neutral-600" />
              </div>
            </div>
            <p className="text-xs text-neutral-500 mt-2">
              {new Set(payments.map((p) => p.studentId)).size} students
            </p>
          </Card>
        </div>

        {/* Grade Statistics */}
        {gradeStats.length > 0 && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 mb-4">
              Payment Statistics by Grade
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {gradeStats.map((stat) => (
                <div
                  key={stat.grade}
                  className="p-4 border-2 border-neutral-200 dark:border-neutral-700 rounded-lg hover:border-primary-500 transition-colors cursor-pointer"
                  onClick={() => setSelectedGrade(stat.grade)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-neutral-800 dark:text-neutral-100">
                      Grade {stat.grade}
                    </h4>
                    <span className="text-xs text-neutral-500">{stat.studentCount} students</span>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-neutral-600 dark:text-neutral-400">Collected:</span>
                      <span className="font-semibold text-success-600">{formatCurrency(stat.paid)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600 dark:text-neutral-400">Pending:</span>
                      <span className="font-semibold text-warning-600">{formatCurrency(stat.pending)}</span>
                    </div>
                    <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2 mt-2">
                      <div
                        className="bg-success-500 h-2 rounded-full"
                        style={{ width: `${stat.total > 0 ? (stat.paid / stat.total) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Filters */}
        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Grade Filter */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Filter by Grade
              </label>
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-800"
              >
                <option value="all">All Grades</option>
                {availableGrades.map((grade) => (
                  <option key={grade} value={grade}>
                    Grade {grade}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Filter */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Date Range
              </label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as any)}
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-800"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
              </select>
            </div>

            {/* Search */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Search Payments
              </label>
              <div className="relative">
                <Input
                  placeholder="Search by student name, ID, or receipt..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <MagnifyingGlassIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
              </div>
            </div>
          </div>
        </Card>

        {/* Payment Records Table */}
        <Card className="p-0 overflow-hidden">
          <div className="p-6 border-b dark:border-neutral-700">
            <h3 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100">
              Payment Records
            </h3>
            <p className="text-sm text-neutral-500 mt-1">
              {filteredPayments.length} payment{filteredPayments.length !== 1 ? 's' : ''} found
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-neutral-700 uppercase bg-neutral-50 dark:bg-neutral-700 dark:text-neutral-300">
                <tr>
                  <th className="px-6 py-3 text-left">Student</th>
                  <th className="px-6 py-3 text-left">Grade</th>
                  <th className="px-6 py-3 text-left">Fee Type</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                  <th className="px-6 py-3 text-right">Paid</th>
                  <th className="px-6 py-3 text-center">Status</th>
                  <th className="px-6 py-3 text-left">Date</th>
                  <th className="px-6 py-3 text-left">Method</th>
                  <th className="px-6 py-3 text-left">Receipt</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-neutral-500">
                      No payment records found
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((payment) => (
                    <tr
                      key={payment.id}
                      className="border-b dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-neutral-800 dark:text-neutral-100">
                            {payment.studentName}
                          </p>
                          <p className="text-xs text-neutral-500">{payment.studentId}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-neutral-600 dark:text-neutral-400">
                        {payment.grade ? `Grade ${payment.grade}` : 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-neutral-600 dark:text-neutral-400">
                        {payment.feeName || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-neutral-800 dark:text-neutral-100">
                        {formatCurrency(payment.amount)}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-success-600">
                        {formatCurrency(payment.paidAmount || 0)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge color={getStatusColor(payment.status) as any}>
                          {payment.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-neutral-600 dark:text-neutral-400">
                        {formatDate(payment.paidDate || payment.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-neutral-600 dark:text-neutral-400 capitalize">
                        {payment.method?.replace('_', ' ') || 'N/A'}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono text-neutral-500">
                          {payment.receiptNumber || 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
};

export default FinancialDashboard;
