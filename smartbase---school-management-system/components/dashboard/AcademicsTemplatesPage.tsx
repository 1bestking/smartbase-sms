import React from 'react';
import Academics from './Academics';
import { User } from '../../types';

interface AcademicsTemplatesPageProps {
  currentUser: User;
}

const AcademicsTemplatesPage: React.FC<AcademicsTemplatesPageProps> = ({ currentUser }) => {
  return (
    <div className="absolute inset-0 -m-3 md:-m-6 overflow-hidden">
      <Academics 
        currentUser={currentUser}
        templateSelectionMode={false}
        initialView="templates"
      />
    </div>
  );
};

export default AcademicsTemplatesPage;
