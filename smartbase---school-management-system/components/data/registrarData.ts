// FIX: Corrected import path for PaymentRecord type.
import { PaymentRecord } from '../types';

export const paymentRecordsData: PaymentRecord[] = [
    { id: 'payrec-1', studentId: 'S001-SCH01', payerId: 'P001-SCH01', payerName: 'David Miller', time: '09:15 AM', title: 'Tuition Fee', amount: 5000.00, method: 'Card' },
    { id: 'payrec-2', studentId: 'S005-SCH01', payerId: 'S005-SCH01', payerName: 'Ava Nguyen', time: '10:02 AM', title: 'Book Fee', amount: 120.50, method: 'Cash' },
    { id: 'payrec-3', studentId: 'S006-SCH01', payerId: 'S006-SCH01', payerName: 'Noah Williams', time: '11:30 AM', title: 'Lab Fee', amount: 50.00, method: 'Cash' },
    { id: 'payrec-4', studentId: 'S001-SCH01', payerId: 'P001-SCH01', payerName: 'David Miller', time: '11:45 AM', title: 'Uniform Fee', amount: 120.00, method: 'Card' },
    { id: 'payrec-5', studentId: 'S002-SCH01', payerId: 'S002-SCH01', payerName: 'Benjamin Carter', time: '01:20 PM', title: 'Senior Trip Fee', amount: 150.00, method: 'Transfer' },
];