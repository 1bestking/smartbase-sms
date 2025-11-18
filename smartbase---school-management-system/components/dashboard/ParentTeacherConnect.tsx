import React from 'react';
import { User, Teacher } from '../../types';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { EnvelopeIcon } from '../icons/EnvelopeIcon';
import { PhoneIcon } from '../icons/PhoneIcon';

interface ParentTeacherConnectProps {
  parent: User;
  teachers: Teacher[];
}

const ParentTeacherConnect: React.FC<ParentTeacherConnectProps> = ({ parent, teachers }) => {
  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold mb-4">Connect with Teachers</h2>
      <div className="space-y-4">
        {teachers.map(teacher => (
          <div key={teacher.id} className="p-4 bg-neutral-100 dark:bg-neutral-800/50 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between">
            <div className="flex items-center mb-3 sm:mb-0">
              <img src={teacher.avatar} alt={teacher.name} className="w-12 h-12 rounded-full mr-4"/>
              <div>
                <p className="font-bold text-lg">{teacher.name}</p>
                <p className="text-sm text-neutral-500">{teacher.subjects?.join(', ')}</p>
              </div>
            </div>
            <div className="flex space-x-2">
                <Button variant="secondary" size="sm">
                    <EnvelopeIcon className="w-4 h-4 mr-2" />
                    Send Message
                </Button>
                 <Button variant="secondary" size="sm">
                    <PhoneIcon className="w-4 h-4 mr-2" />
                    Schedule a Call
                </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default ParentTeacherConnect;
