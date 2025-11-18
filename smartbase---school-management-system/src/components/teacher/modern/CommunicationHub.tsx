import React from 'react';
import { Connect } from '../../Connect/Connect';

interface CommunicationHubProps {
  teacherId: string;
  teacherName: string;
  schoolId: string;
}

export const CommunicationHub: React.FC<CommunicationHubProps> = ({
  teacherId,
  teacherName,
  schoolId
}) => {
  return <Connect />;
};
