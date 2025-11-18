import React, { useMemo, useState } from 'react';
import { User, PaymentRecord, FeeDefinition } from '../../types';
import Badge from '../ui/Badge';
import UserDetailModal from './UserDetailModal';

interface StudentPaymentSummaryProps {
    student: User;
    payments: PaymentRecord[];
    feeDefinitions: FeeDefinition[];
    allUsers: User[];
}

const StudentPaymentSummary: React.FC<StudentPaymentSummaryProps> = ({ student, payments, feeDefinitions, allUsers }) => {
    const [payerModalUser, setPayerModalUser] = useState<User | null>(null);

    const paymentSummary = useMemo(() => {
        const summary: {
            feeTitle: string;
            required: number;
            paid: number;
            balance: number;
            status: 'Paid in Full' | 'Owing' | 'Surplus';
        }[] = [];

        const paymentsByTitle: Record<string, number> = {};
        payments.forEach(p => {
            paymentsByTitle[p.title] = (paymentsByTitle[p.title] || 0) + p.amount;
        });

        const applicableFees = feeDefinitions.filter(fee => {
            if (!student.grade) return false;
            return fee.applicableGrades === 'all' || fee.applicableGrades.includes(student.grade);
        });

        applicableFees.forEach(feeDef => {
            const paid = paymentsByTitle[feeDef.title] || 0;
            const balance = feeDef.amount - paid;
            let status: 'Paid in Full' | 'Owing' | 'Surplus' = 'Owing';
            if (balance <= 0) status = 'Paid in Full';
            if (balance < 0) status = 'Surplus';
            
            summary.push({
                feeTitle: feeDef.title,
                required: feeDef.amount,
                paid,
                balance,
                status,
            });
        });
        
        return summary;
    }, [student, payments, feeDefinitions]);
    
    const handlePayerClick = (payerId: string) => {
        const payer = allUsers.find(u => u.id === payerId);
        if (payer) {
            setPayerModalUser(payer);
        }
    }

    return (
        <div>
            {payerModalUser && <UserDetailModal isOpen={!!payerModalUser} onClose={() => setPayerModalUser(null)} user={payerModalUser} />}
            <div className="flex items-center mb-6">
                <img src={student.avatar} alt={student.name} className="w-16 h-16 rounded-full mr-4" />
                <div>
                    <h3 className="text-2xl font-bold">{student.name}</h3>
                    <p className="text-neutral-500">{student.id} - Grade {student.grade}</p>
                </div>
            </div>
            
            <div className="overflow-x-auto">
                <h4 className="font-semibold mb-2 text-neutral-700 dark:text-neutral-200">Financial Summary</h4>
                <table className="w-full text-sm text-left text-neutral-500 dark:text-neutral-400">
                    <thead className="text-xs text-neutral-700 uppercase bg-neutral-50 dark:bg-neutral-700 dark:text-neutral-300">
                        <tr>
                            <th className="px-6 py-3">Fee Category</th>
                            <th className="px-6 py-3 text-right">Amount Required</th>
                            <th className="px-6 py-3 text-right">Total Paid</th>
                            <th className="px-6 py-3 text-right">Balance</th>
                            <th className="px-6 py-3 text-center">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paymentSummary.map(summary => (
                            <tr key={summary.feeTitle} className="bg-white dark:bg-neutral-800 border-b dark:border-neutral-700">
                                <td className="px-6 py-4 font-medium text-neutral-800 dark:text-neutral-100">{summary.feeTitle}</td>
                                <td className="px-6 py-4 text-right">${summary.required.toFixed(2)}</td>
                                <td className="px-6 py-4 text-right text-emerald-600 font-semibold">${summary.paid.toFixed(2)}</td>
                                <td className="px-6 py-4 text-right font-semibold">
                                    {summary.balance > 0 
                                        ? <span className="text-red-500">Owing ${summary.balance.toFixed(2)}</span>
                                        : (summary.balance < 0 
                                            ? <span className="text-blue-500">Surplus ${Math.abs(summary.balance).toFixed(2)}</span> 
                                            : '$0.00'
                                        )
                                    }
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <Badge 
                                        color={summary.status === 'Paid in Full' ? 'success' : summary.status === 'Owing' ? 'error' : 'primary'}
                                    >
                                        {summary.status}
                                    </Badge>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <h4 className="font-semibold mt-8 mb-4 text-neutral-700 dark:text-neutral-200">Transaction History for {student.name}</h4>
            <div className="overflow-x-auto border-t dark:border-neutral-700">
                <table className="w-full text-sm text-left text-neutral-500 dark:text-neutral-400">
                    <thead className="text-xs text-neutral-700 uppercase bg-neutral-50 dark:bg-neutral-700 dark:text-neutral-300">
                        <tr>
                            <th className="px-6 py-3">Date/Time</th>
                             <th className="px-6 py-3">Payer</th>
                            <th className="px-6 py-3">Payment For</th>
                            <th className="px-6 py-3 text-right">Amount Paid</th>
                            <th className="px-6 py-3">Method</th>
                        </tr>
                    </thead>
                    <tbody>
                    {payments.map(p => (
                        <tr key={p.id} className="bg-white dark:bg-neutral-800 border-b dark:border-neutral-700">
                            <td className="px-6 py-4">{new Date().toLocaleDateString()} {p.time}</td>
                            <td className="px-6 py-4">
                                <button onClick={() => handlePayerClick(p.payerId)} className="font-medium text-primary-600 hover:underline">
                                    {p.payerName}
                                </button>
                            </td>
                            <td className="px-6 py-4">{p.title}</td>
                            <td className="px-6 py-4 text-right font-semibold">${p.amount.toFixed(2)}</td>
                            <td className="px-6 py-4">{p.method}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

        </div>
    );
};

export default StudentPaymentSummary;