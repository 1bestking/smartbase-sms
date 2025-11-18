import React from 'react';
import Academics from './Academics';
import { User } from '../../types';

interface AcademicsDesignerPageProps {
  currentUser: User;
}

const AcademicsDesignerPage: React.FC<AcademicsDesignerPageProps> = ({ currentUser }) => {
  return (
    <div className="absolute inset-0 -m-3 md:-m-4 -mt-3 md:-mt-4 overflow-hidden">
      <Academics 
        currentUser={currentUser}
        templateSelectionMode={false}
        initialView="designer"
      />
    </div>
  );
};

export default AcademicsDesignerPage;
