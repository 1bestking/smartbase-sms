import React from 'react';
import Academics from './Academics';
import { User } from '../../types';

interface AcademicsDashboardPageProps {
  currentUser: User;
}

const AcademicsDashboardPage: React.FC<AcademicsDashboardPageProps> = ({ currentUser }) => {
  return (
    <div className="absolute inset-0 -m-3 md:-m-6 overflow-hidden">
      <Academics 
        currentUser={currentUser}
        templateSelectionMode={false}
        initialView="dashboard"
      />
    </div>
  );
};

export default AcademicsDashboardPage;
