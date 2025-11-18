import React from 'react';
import Academics from './Academics';
import { User } from '../../types';

interface AcademicsSubmissionsPageProps {
  currentUser: User;
}

const AcademicsSubmissionsPage: React.FC<AcademicsSubmissionsPageProps> = ({ currentUser }) => {
  return (
    <div className="absolute inset-0 -m-3 md:-m-4 overflow-auto bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Academics 
          currentUser={currentUser}
          templateSelectionMode={false}
          initialView="submissions"
        />
      </div>
    </div>
  );
};

export default AcademicsSubmissionsPage;
