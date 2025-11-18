import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { PaymentRecord, User, FeeDefinition } from '../../types';
import CreatePaymentModal from './CreatePaymentModal';
import { CurrencyDollarIcon } from '../icons/CurrencyDollarIcon';
import { PlusCircleIcon } from '../icons/PlusCircleIcon';
import StudentPaymentSummary from './StudentPaymentSummary';
import { ArrowLeftIcon } from '../icons/ArrowLeftIcon';

interface PaymentManagerProps {
    allPayments: PaymentRecord[];
    setAllPayments: React.Dispatch<React.SetStateAction<PaymentRecord[]>>;
    allStudents: User[];
    feeDefinitions: FeeDefinition[];
    currentUser: User;
}

const PaymentManager: React.FC<PaymentManagerProps> = ({ allPayments, setAllPayments, allStudents, feeDefinitions, currentUser }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
    
    const filteredPayments = useMemo(() => {
        if (!searchTerm) return allPayments;
        const lowercasedTerm = searchTerm.toLowerCase();
        return allPayments.filter(p => {
            const student = allStudents.find(s => s.id === p.studentId);
            return (
                student?.name.toLowerCase().includes(lowercasedTerm) ||
                p.studentId.toLowerCase().includes(lowercasedTerm)
            );
        });
    }, [allPayments, searchTerm, allStudents]);
    
    const paymentsForSelectedStudent = useMemo(() => {
        if (!selectedStudent) return [];
        return allPayments.filter(p => p.studentId === selectedStudent.id);
    }, [allPayments, selectedStudent]);

    const handleAddPayment = (record: PaymentRecord) => {
        setAllPayments(prev => [record, ...prev]);
        setIsModalOpen(false);
    };
    
    const handleStudentClick = (studentId: string) => {
        const student = allStudents.find(s => s.id === studentId);
        if (student) {
            setSelectedStudent(student);
        }
    }

    if (selectedStudent) {
        return (
            <Card className="p-6">
                <Button variant="secondary" onClick={() => setSelectedStudent(null)} className="mb-4">
                    <ArrowLeftIcon className="w-4 h-4 mr-2"/>
                    Back to All Transactions
                </Button>
                <StudentPaymentSummary 
                    student={selectedStudent} 
                    payments={paymentsForSelectedStudent}
                    feeDefinitions={feeDefinitions}
                    allUsers={allStudents}
                />
            </Card>
        );
    }
    
    return (
        <>
            <CreatePaymentModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onAddPayment={handleAddPayment} feeDefinitions={feeDefinitions} currentUser={currentUser} />
            <Card className="p-0 overflow-hidden">
                <div className="p-6 flex flex-col md:flex-row justify-between md:items-center gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center">
                            <CurrencyDollarIcon className="w-6 h-6 mr-3 text-primary-500" />
                            Payment Transaction Log
                        </h2>
                        <p className="text-neutral-500 dark:text-neutral-400 mt-1">
                            Search for students or add new payment records.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                         <Input 
                            placeholder="Search by name or ID..."
                            className="max-w-xs"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        {currentUser.role === 'regOperator' && (
                            <Button onClick={() => setIsModalOpen(true)}>
                                <PlusCircleIcon className="w-5 h-5 mr-2" />
                                Record Payment
                            </Button>
                        )}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-neutral-500 dark:text-neutral-400">
                        <thead className="text-xs text-neutral-700 uppercase bg-neutral-50 dark:bg-neutral-700 dark:text-neutral-300">
                            <tr>
                                <th scope="col" className="px-6 py-3">Student Name</th>
                                <th scope="col" className="px-6 py-3">Reason</th>
                                <th scope="col" className="px-6 py-3">Amount</th>
                                <th scope="col" className="px-6 py-3">Method</th>
                                <th scope="col" className="px-6 py-3">Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPayments.map((record) => {
                                const student = allStudents.find(s => s.id === record.studentId);
                                return (
                                <tr key={record.id} className="bg-white dark:bg-neutral-800 border-b dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-700/50 cursor-pointer" onClick={() => handleStudentClick(record.studentId)}>
                                    <td className="px-6 py-4 font-medium text-neutral-800 dark:text-neutral-100">
                                        {student?.name || 'Unknown Student'}
                                        <span className="text-xs text-neutral-400 ml-2">({record.studentId})</span>
                                    </td>
                                    <td className="px-6 py-4">{record.title}</td>
                                    <td className="px-6 py-4 font-semibold">${record.amount.toFixed(2)}</td>
                                    <td className="px-6 py-4">{record.method}</td>
                                    <td className="px-6 py-4">{record.time}</td>
                                </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </Card>
        </>
    );
};

export default PaymentManager;