import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useFeeThresholds } from '../../hooks/useFeeThresholds';
import { usePayments } from '../../hooks/usePayments';
import {
  FeeCategory,
  FEE_CATEGORY_INFO,
  StudentFeeBalance,
} from '../../types/feeThreshold';
import {
  DollarSign,
  Calendar,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  PieChart,
  Activity,
} from 'lucide-react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';

interface CategoryBalance {
  category: FeeCategory;
  categoryLabel: string;
  maximumAmount: number;
  paidAmount: number;
  balance: number;
  percentagePaid: number;
  status: 'paid' | 'partial' | 'pending' | 'overdue';
  dueDate?: string;
  mandatory: boolean;
  icon: string;
}

export const StudentFeeBalanceDashboard: React.FC = () => {
  const { user } = useAuth();
  const schoolId = user?.schoolId || '';
  const studentId = user?.id || '';

  const { thresholds, loading: thresholdsLoading } = useFeeThresholds({
    schoolId,
    realtime: true,
  });

  const { payments, loading: paymentsLoading } = usePayments({
    schoolId,
    studentId,
    realtime: true,
  });

  const [categoryBalances, setCategoryBalances] = useState<CategoryBalance[]>([]);
  const [studentBalance, setStudentBalance] = useState<StudentFeeBalance | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentBalance = async () => {
      if (!schoolId || !studentId) return;

      try {
        const balancesRef = collection(db, 'schools', schoolId, 'studentFeeBalances');
        const q = query(balancesRef, where('studentId', '==', studentId));
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
          const doc = snapshot.docs[0];
          setStudentBalance({
            id: doc.id,
            ...doc.data(),
          } as StudentFeeBalance);
        }
      } catch (error) {
        console.error('Error fetching student balance:', error);
      }
    };

    fetchStudentBalance();
  }, [schoolId, studentId]);

  useEffect(() => {
    if (thresholdsLoading || paymentsLoading || !studentBalance) {
      setLoading(true);
      return;
    }

    // Calculate balances per category
    const balances: CategoryBalance[] = thresholds
      .filter((t) => t.status === 'active')
      .map((threshold) => {
        const categoryBalance = studentBalance.categoryBalances.find(
          (cb) => cb.category === threshold.category
        );

        const paidAmount = categoryBalance?.paidAmount || 0;
        const balance = Math.max(0, threshold.maximumAmount - paidAmount);
        const percentagePaid = threshold.maximumAmount > 0
          ? (paidAmount / threshold.maximumAmount) * 100
          : 0;

        let status: 'paid' | 'partial' | 'pending' | 'overdue' = 'pending';
        if (percentagePaid >= 100) {
          status = 'paid';
        } else if (percentagePaid > 0) {
          status = 'partial';
        } else if (threshold.dueDate && new Date(threshold.dueDate) < new Date()) {
          status = 'overdue';
        }

        return {
          category: threshold.category,
          categoryLabel: threshold.categoryLabel,
          maximumAmount: threshold.maximumAmount,
          paidAmount,
          balance,
          percentagePaid,
          status,
          dueDate: threshold.dueDate,
          mandatory: threshold.mandatory,
          icon: FEE_CATEGORY_INFO[threshold.category].icon,
        };
      });

    setCategoryBalances(balances);
    setLoading(false);
  }, [thresholds, payments, studentBalance, thresholdsLoading, paymentsLoading]);

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800 border-green-500';
      case 'partial':
        return 'bg-yellow-100 text-yellow-800 border-yellow-500';
      case 'pending':
        return 'bg-blue-100 text-blue-800 border-blue-500';
      case 'overdue':
        return 'bg-red-100 text-red-800 border-red-500';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'partial':
        return <Activity className="w-5 h-5 text-yellow-500" />;
      case 'pending':
        return <DollarSign className="w-5 h-5 text-blue-500" />;
      case 'overdue':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <DollarSign className="w-5 h-5 text-gray-500" />;
    }
  };

  const totalMaximum = categoryBalances.reduce((sum, cb) => sum + cb.maximumAmount, 0);
  const totalPaid = categoryBalances.reduce((sum, cb) => sum + cb.paidAmount, 0);
  const totalBalance = categoryBalances.reduce((sum, cb) => sum + cb.balance, 0);
  const overallPercentage = totalMaximum > 0 ? (totalPaid / totalMaximum) * 100 : 0;

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Total Fees</h3>
            <DollarSign className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(totalMaximum)}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Paid</h3>
            <CheckCircle className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(totalPaid)}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {overallPercentage.toFixed(1)}% completed
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-orange-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Balance</h3>
            <TrendingUp className="w-5 h-5 text-orange-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(totalBalance)}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Categories</h3>
            <PieChart className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {categoryBalances.length}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {categoryBalances.filter((cb) => cb.mandatory).length} mandatory
          </p>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Overall Payment Progress</h3>
        <div className="relative">
          <div className="w-full bg-gray-200 rounded-full h-6">
            <div
              className="bg-gradient-to-r from-blue-500 to-green-500 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold transition-all duration-500"
              style={{ width: `${Math.min(overallPercentage, 100)}%` }}
            >
              {overallPercentage > 10 && `${overallPercentage.toFixed(1)}%`}
            </div>
          </div>
          {overallPercentage <= 10 && (
            <span className="absolute right-2 top-0 text-xs font-bold text-gray-600">
              {overallPercentage.toFixed(1)}%
            </span>
          )}
        </div>
      </div>

      {/* Category Balances */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categoryBalances.map((categoryBalance) => (
          <div
            key={categoryBalance.category}
            className={`bg-white rounded-xl shadow-md p-6 border-l-4 ${
              getStatusColor(categoryBalance.status).split(' ')[2]
            } hover:shadow-lg transition-shadow`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{categoryBalance.icon}</span>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {categoryBalance.categoryLabel}
                  </h3>
                  {categoryBalance.mandatory && (
                    <span className="inline-flex items-center gap-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3" />
                      Mandatory
                    </span>
                  )}
                </div>
              </div>
              {getStatusIcon(categoryBalance.status)}
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Maximum:</span>
                <span className="font-bold text-gray-900">
                  {formatCurrency(categoryBalance.maximumAmount)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Paid:</span>
                <span className="font-bold text-green-600">
                  {formatCurrency(categoryBalance.paidAmount)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Balance:</span>
                <span className="font-bold text-orange-600">
                  {formatCurrency(categoryBalance.balance)}
                </span>
              </div>

              {categoryBalance.dueDate && (
                <div className="flex items-center gap-2 text-xs text-gray-500 pt-2 border-t">
                  <Calendar className="w-4 h-4" />
                  Due: {new Date(categoryBalance.dueDate).toLocaleDateString()}
                </div>
              )}

              {/* Progress Bar */}
              <div className="pt-2">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      categoryBalance.status === 'paid'
                        ? 'bg-green-500'
                        : categoryBalance.status === 'partial'
                        ? 'bg-yellow-500'
                        : categoryBalance.status === 'overdue'
                        ? 'bg-red-500'
                        : 'bg-blue-500'
                    }`}
                    style={{
                      width: `${Math.min(categoryBalance.percentagePaid, 100)}%`,
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1 text-right">
                  {categoryBalance.percentagePaid.toFixed(1)}% paid
                </p>
              </div>

              {/* Status Badge */}
              <div className="pt-2">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    categoryBalance.status
                  )}`}
                >
                  {categoryBalance.status.charAt(0).toUpperCase() +
                    categoryBalance.status.slice(1)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {categoryBalances.length === 0 && (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Fee Categories</h3>
          <p className="text-gray-600">
            No active fee categories have been set up for your account yet.
          </p>
        </div>
      )}
    </div>
  );
};
