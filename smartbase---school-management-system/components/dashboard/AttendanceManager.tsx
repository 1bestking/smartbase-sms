
import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { studentsData } from '../data/teacherData';
import { ClipboardCheckIcon } from '../icons/ClipboardCheckIcon';

type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Excused';
type AttendanceRecord = { [studentId: string]: AttendanceStatus };

interface AttendanceManagerProps {
  selectedSubject: string;
  selectedGrade: number;
}

const AttendanceManager: React.FC<AttendanceManagerProps> = ({ selectedSubject, selectedGrade }) => {
  const [attendance, setAttendance] = useState<AttendanceRecord>({});
  const [date] = useState(new Date());

  const studentsInClass = useMemo(() => {
    return studentsData.filter(student => student.grade === selectedGrade);
  }, [selectedGrade]);
  
  const handleSetStatus = (studentId: string, status: AttendanceStatus) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };
  
  const getStatusColor = (status: AttendanceStatus | undefined) => {
    switch (status) {
      case 'Present': return 'success';
      case 'Late': return 'warning';
      case 'Absent': return 'error';
      case 'Excused': return 'secondary';
      default: return 'secondary';
    }
  };

  return (
    <Card className="p-0 overflow-hidden">
      <div className="p-6">
        <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center">
          <ClipboardCheckIcon className="w-6 h-6 mr-3 text-primary-500" />
          Attendance for {selectedSubject} - Grade {selectedGrade}
        </h3>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Date: {date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-neutral-500 dark:text-neutral-400">
          <thead className="text-xs text-neutral-700 uppercase bg-neutral-50 dark:bg-neutral-700 dark:text-neutral-300">
            <tr>
              <th className="px-6 py-3">Student</th>
              <th className="px-6 py-3 text-center">Status</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {studentsInClass.map(student => (
              <tr key={student.id} className="bg-white dark:bg-neutral-800 border-b dark:border-neutral-700">
                <td className="px-6 py-4 font-medium text-neutral-900 dark:text-white flex items-center">
                  <img src={student.avatar} alt={student.name} className="w-8 h-8 rounded-full mr-3" />
                  {student.name}
                </td>
                <td className="px-6 py-4 text-center">
                  <Badge color={getStatusColor(attendance[student.id])}>
                    {attendance[student.id] || 'Not Marked'}
                  </Badge>
                </td>
                <td className="px-6 py-4">
                  <div className="flex space-x-2">
                    <Button size="sm" variant={attendance[student.id] === 'Present' ? 'primary' : 'secondary'} onClick={() => handleSetStatus(student.id, 'Present')}>Present</Button>
                    <Button size="sm" variant={attendance[student.id] === 'Absent' ? 'primary' : 'secondary'} onClick={() => handleSetStatus(student.id, 'Absent')}>Absent</Button>
                    <Button size="sm" variant={attendance[student.id] === 'Late' ? 'primary' : 'secondary'} onClick={() => handleSetStatus(student.id, 'Late')}>Late</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
       <div className="p-6 flex justify-end">
        <Button>Submit Attendance</Button>
      </div>
    </Card>
  );
};

export default AttendanceManager;
