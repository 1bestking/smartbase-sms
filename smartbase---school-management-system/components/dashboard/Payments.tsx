



import React, { useState, useMemo, useEffect } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { User } from '../../types';
import { usePayments } from '../../src/hooks/usePayments';
import { CreditCardIcon } from '../icons/CreditCardIcon';
import { BellAlertIcon } from '../icons/BellAlertIcon';
import { CheckCircleIcon } from '../icons/CheckCircleIcon';
import { ClockIcon } from '../icons/ClockIcon';
import { db } from '../../src/config/firebase';
import { doc, getDoc } from 'firebase/firestore';
import PaymentHistory from './PaymentHistory';

interface PaymentsProps {
    currentUser: User;
}

const Payments: React.FC<PaymentsProps> = ({ currentUser }) => {
    const [showHistory, setShowHistory] = useState(false);
    const [promotionInfo, setPromotionInfo] = useState<{
        lastPromotedAt?: string;
        promotedFrom?: number;
        hasHistory: boolean;
    } | null>(null);
    
    // Fetch student's payments
    const { payments, loading, getPaymentSummary } = usePayments({
        schoolId: currentUser.schoolId || '',
        studentId: currentUser.id,
        realtime: true,
    });

    // Calculate summary
    const summary = useMemo(() => {
        return getPaymentSummary(currentUser.id);
    }, [payments, currentUser.id, getPaymentSummary]);
    
    // Check for promotion info and payment history
    useEffect(() => {
        const checkPromotionStatus = async () => {
            if (!currentUser.schoolId || !currentUser.id) return;
            
            try {
                // Check user profile for promotion info
                const userRef = doc(db, 'users', currentUser.id);
                const userSnap = await getDoc(userRef);
                
                if (userSnap.exists()) {
                    const userData = userSnap.data();
                    setPromotionInfo({
                        lastPromotedAt: userData.promotedAt,
                        promotedFrom: userData.promotedFrom,
                        hasHistory: !!userData.promotedAt
                    });
                }
            } catch (error) {
                console.error('Error checking promotion status:', error);
            }
        };
        
        checkPromotionStatus();
    }, [currentUser.schoolId, currentUser.id]);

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
            default:
                return 'error';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-neutral-600 dark:text-neutral-400">Loading payment information...</p>
                </div>
            </div>
        );
    }
    
    // Show payment history view
    if (showHistory) {
        return (
            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Button variant="secondary" onClick={() => setShowHistory(false)}>
                        ← Back to Current Payments
                    </Button>
                </div>
                <PaymentHistory currentUser={currentUser} />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-800 dark:text-neutral-100">My Payments</h1>
                    <p className="text-neutral-500 dark:text-neutral-400 mt-1">
                        View your fee statement and payment history
                    </p>
                </div>
                
                {/* View Payment History Button */}
                {promotionInfo?.hasHistory && (
                    <Button onClick={() => setShowHistory(true)} variant="secondary">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        View Payment History
                    </Button>
                )}
            </div>

            {/* Promotion Notification */}
            {promotionInfo?.hasHistory && promotionInfo?.lastPromotedAt && (
                <Card className="p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                    <div className="flex items-center gap-3">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                        </svg>
                        <div className="flex-1">
                            <p className="font-semibold text-blue-800 dark:text-blue-300">
                                Payment Dashboard Reset - Promoted from Grade {promotionInfo.promotedFrom}
                            </p>
                            <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
                                Your payment records from previous academic years have been archived and are available in Payment History. This dashboard shows your current year fees.
                            </p>
                            <button 
                                onClick={() => setShowHistory(true)}
                                className="text-sm text-blue-600 dark:text-blue-400 hover:underline mt-2 font-medium"
                            >
                                View Previous Payment Records →
                            </button>
                        </div>
                    </div>
                </Card>
            )}
            
            {/* Payment Notifications */}
            {payments.filter((p) => p.status === 'completed' && p.paidDate).length > 0 && (
                <Card className="p-4 bg-success-50 dark:bg-success-900/20 border-success-200 dark:border-success-800">
                    <div className="flex items-center gap-3">
                        <BellAlertIcon className="w-6 h-6 text-success-600" />
                        <div>
                            <p className="font-semibold text-success-800 dark:text-success-300">
                                Recent Payment Recorded!
                            </p>
                            <p className="text-sm text-success-700 dark:text-success-400 mt-1">
                                Your latest payment of {formatCurrency(payments[0]?.paidAmount || 0)} for {payments[0]?.feeName} has been successfully processed.
                            </p>
                        </div>
                    </div>
                </Card>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-full">
                            <CreditCardIcon className="w-6 h-6 text-primary-600" />
                        </div>
                        <div>
                            <p className="text-sm text-neutral-500 dark:text-neutral-400">Total Paid</p>
                            <p className="text-2xl font-bold text-success-600 dark:text-success-400">
                                {formatCurrency(summary.paid)}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-success-600 dark:text-success-400">
                        <CheckCircleIcon className="w-4 h-4" />
                        <span>{payments.filter((p) => p.status === 'completed').length} payments completed</span>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-3 bg-warning-100 dark:bg-warning-900/30 rounded-full">
                            <ClockIcon className="w-6 h-6 text-warning-600" />
                        </div>
                        <div>
                            <p className="text-sm text-neutral-500 dark:text-neutral-400">Balance Due</p>
                            <p className="text-2xl font-bold text-warning-600 dark:text-warning-400">
                                {formatCurrency(summary.balance)}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-warning-600 dark:text-warning-400">
                        <ClockIcon className="w-4 h-4" />
                        <span>{payments.filter((p) => p.status === 'pending' || p.status === 'partial').length} pending</span>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-3 bg-neutral-100 dark:bg-neutral-700 rounded-full">
                            <CreditCardIcon className="w-6 h-6 text-neutral-600" />
                        </div>
                        <div>
                            <p className="text-sm text-neutral-500 dark:text-neutral-400">Total Fees</p>
                            <p className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">
                                {formatCurrency(summary.total)}
                            </p>
                        </div>
                    </div>
                    <p className="text-xs text-neutral-500">
                        {summary.completionRate.toFixed(1)}% paid
                    </p>
                </Card>
            </div>

            {/* Fee Statement & Payment History */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-0 overflow-hidden">
                    <div className="p-6 border-b dark:border-neutral-700">
                        <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">Fee Statement</h3>
                        <p className="text-sm text-neutral-500 dark:text-neutral-400">All your fees and payment status</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-xs text-neutral-700 uppercase bg-neutral-50 dark:bg-neutral-700 dark:text-neutral-300">
                                <tr>
                                    <th className="px-6 py-3 text-left">Fee Type</th>
                                    <th className="px-6 py-3 text-right">Amount</th>
                                    <th className="px-6 py-3 text-right">Paid</th>
                                    <th className="px-6 py-3 text-right">Balance</th>
                                    <th className="px-6 py-3 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payments.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-neutral-500">
                                            No fee records found
                                        </td>
                                    </tr>
                                ) : (
                                    payments.map((payment) => (
                                        <tr key={payment.id} className="border-b dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                                            <td className="px-6 py-4">
                                                <div>
                                                    <p className="font-medium text-neutral-800 dark:text-neutral-100">{payment.feeName}</p>
                                                    {payment.dueDate && (
                                                        <p className="text-xs text-neutral-500">Due: {formatDate(payment.dueDate)}</p>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right font-semibold text-neutral-800 dark:text-neutral-100">
                                                {formatCurrency(payment.amount)}
                                            </td>
                                            <td className="px-6 py-4 text-right font-semibold text-success-600">
                                                {formatCurrency(payment.paidAmount || 0)}
                                            </td>
                                            <td className="px-6 py-4 text-right font-semibold text-warning-600">
                                                {formatCurrency(payment.remainingAmount || 0)}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <Badge color={getStatusColor(payment.status) as any}>
                                                    {payment.status}
                                                </Badge>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>

                <Card className="p-0 overflow-hidden">
                    <div className="p-6 border-b dark:border-neutral-700">
                        <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">Payment History</h3>
                        <p className="text-sm text-neutral-500 dark:text-neutral-400">Your recent transactions</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-xs text-neutral-700 uppercase bg-neutral-50 dark:bg-neutral-700 dark:text-neutral-300">
                                <tr>
                                    <th className="px-6 py-3 text-left">Date</th>
                                    <th className="px-6 py-3 text-left">Fee</th>
                                    <th className="px-6 py-3 text-left">Method</th>
                                    <th className="px-6 py-3 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payments.filter((p) => p.paidAmount && p.paidAmount > 0).length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="px-6 py-12 text-center text-neutral-500">
                                            No payment history yet
                                        </td>
                                    </tr>
                                ) : (
                                    payments
                                        .filter((p) => p.paidAmount && p.paidAmount > 0)
                                        .map((payment) => (
                                            <tr key={payment.id} className="border-b dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                                                <td className="px-6 py-4 text-neutral-600 dark:text-neutral-400">
                                                    {formatDate(payment.paidDate || payment.createdAt)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <p className="font-medium text-neutral-800 dark:text-neutral-100">{payment.feeName}</p>
                                                        {payment.receiptNumber && (
                                                            <p className="text-xs font-mono text-neutral-500">{payment.receiptNumber}</p>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-neutral-600 dark:text-neutral-400 capitalize">
                                                    {payment.method?.replace('_', ' ') || 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 text-right font-semibold text-success-600">
                                                    {formatCurrency(payment.paidAmount || 0)}
                                                </td>
                                            </tr>
                                        ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Payments;