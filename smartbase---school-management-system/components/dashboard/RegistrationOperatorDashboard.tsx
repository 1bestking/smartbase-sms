import React, { useState } from 'react';
import ManageUsers from './ManageUsers';
import { User, PaymentRecord, FeeDefinition } from '../types';
import PaymentManager from './PaymentManager';
import { FeeManagement } from '../../src/components/registrationOperator/FeeManagement';
import DocumentManager from './DocumentManager';
import AboutSchool from './AboutSchool';
import { paymentRecordsData } from '../data/registrarData';
import { feeDefinitionsData } from '../data/feeDefinitionsData';
import { useUsers } from '../../src/hooks/useUsers';
import Connect from '../../src/components/Connect/Connect';
import ReceiptsViewer from '../../src/components/registrationOperator/ReceiptsViewer';

interface RegistrationOperatorDashboardProps {
  currentUser: User;
  activeView: string;
  setActiveView: (view: string) => void;
}

const RegistrationOperatorDashboard: React.FC<RegistrationOperatorDashboardProps> = ({ currentUser, activeView }) => {
  // Fetch users from Firebase
  const { users } = useUsers({ schoolId: currentUser?.schoolId });
  
  // TODO: Replace these with Firebase hooks when available
  const [payments, setPayments] = useState<PaymentRecord[]>(paymentRecordsData);
  const [feeDefinitions, setFeeDefinitions] = useState<FeeDefinition[]>(feeDefinitionsData);

  const renderActiveView = () => {
    switch (activeView) {
      case 'User Management':
        // ManageUsers will use Firebase by default (useFirebase=true)
        return <ManageUsers 
                  currentUserRole="regOperator" 
                  currentUser={currentUser}
                  allPayments={payments}
                  feeDefinitions={feeDefinitions}
                />;
      case 'Payment Manager':
        return <PaymentManager 
                  allPayments={payments} 
                  setAllPayments={setPayments} 
                  allStudents={users.filter(u => u.role === 'student')} 
                  feeDefinitions={feeDefinitions} 
                  currentUser={currentUser}
                />;
      case 'Fee Management':
        return <FeeManagement />;
      case 'Receipts':
        return <ReceiptsViewer />;
      case 'Student Documents':
        return <DocumentManager allUsers={users.filter(u => u.role === 'student' || u.role === 'teacher' || u.role === 'staff')} />;
      case 'Connect':
        return <Connect />;
      case 'About School':
        return <AboutSchool currentUser={currentUser} />;
      default:
        // ManageUsers will use Firebase by default (useFirebase=true)
        return <ManageUsers 
                  currentUserRole="regOperator"
                  currentUser={currentUser}
                  allPayments={payments}
                  feeDefinitions={feeDefinitions}
                />;
    }
  };

  return <div className="space-y-6">{renderActiveView()}</div>;
};

export default RegistrationOperatorDashboard;