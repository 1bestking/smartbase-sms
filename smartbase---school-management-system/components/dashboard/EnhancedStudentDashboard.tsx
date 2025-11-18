import React from 'react';
import Card from '../ui/Card';
import { DocumentTextIcon } from '../icons/DocumentTextIcon';
import { CalendarIcon } from '../icons/CalendarIcon';
import { BookOpenIcon } from '../icons/BookOpenIcon';
import { CheckCircleIcon } from '../icons/CheckCircleIcon';
import { CreditCardIcon } from '../icons/CreditCardIcon';
import { ReceiptIcon } from '../icons/ReceiptIcon';
import { InboxStackIcon } from '../icons/InboxStackIcon';

interface EnhancedStudentDashboardProps {
  studentName: string;
  studentGrade: number;
  studentId?: string;
  studentAvatar?: string;
  onNavigate?: (view: string) => void;
}

const EnhancedStudentDashboard: React.FC<EnhancedStudentDashboardProps> = ({
  studentName,
  studentGrade,
  studentId = 'STU-2024-001',
  studentAvatar,
  onNavigate,
}) => {
  // Navigation actions
  const navigationActions = [
    { 
      label: 'Report Card', 
      icon: DocumentTextIcon, 
      view: 'Report Card',
      description: 'View your academic report card',
      color: 'primary'
    },
    { 
      label: 'Assignments', 
      icon: CheckCircleIcon, 
      view: 'Assignments',
      description: 'View and submit assignments',
      color: 'success'
    },
    { 
      label: 'Library', 
      icon: BookOpenIcon, 
      view: 'Library',
      description: 'Access learning resources',
      color: 'indigo'
    },
    { 
      label: 'Calendar', 
      icon: CalendarIcon, 
      view: 'Calendar',
      description: 'Check your schedule',
      color: 'purple'
    },
    { 
      label: 'Payments', 
      icon: CreditCardIcon, 
      view: 'Payments',
      description: 'View payment information',
      color: 'warning'
    },
    { 
      label: 'Receipts', 
      icon: ReceiptIcon, 
      view: 'Receipts',
      description: 'Download payment receipts',
      color: 'cyan'
    },
    { 
      label: 'Elections', 
      icon: InboxStackIcon, 
      view: 'Elections',
      description: 'Participate in elections',
      color: 'rose'
    },
  ];


  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Student Profile Card */}
      <Card className="p-8">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          {/* Profile Picture */}
          <div className="flex-shrink-0">
            <div className="w-32 h-32 rounded-full border-4 border-primary-500 overflow-hidden shadow-lg">
              <img 
                src={studentAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(studentName)}&size=256&background=random`}
                alt={studentName}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          
          {/* Student Information */}
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">
              {studentName}
            </h1>
            <div className="space-y-2">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Student ID:</span>
                <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">{studentId}</span>
              </div>
              <div className="flex items-center justify-center md:justify-start gap-2">
                <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Grade/Class:</span>
                <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-sm font-semibold">
                  Grade {studentGrade}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Quick Access Navigation */}
      <div>
        <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100 mb-6">Quick Access</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {navigationActions.map((action, index) => (
            <button
              key={`${action.label}-${index}`}
              onClick={() => onNavigate?.(action.view)}
              className="group p-6 bg-white dark:bg-neutral-800 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl hover:border-primary-500 dark:hover:border-primary-500 hover:shadow-lg transition-all duration-300 text-left"
            >
              <div className="flex items-start gap-4">
                <div className={`p-3 bg-${action.color}-50 dark:bg-${action.color}-900/20 rounded-lg group-hover:scale-110 transition-transform`}>
                  <action.icon className={`w-6 h-6 text-${action.color}-600 dark:text-${action.color}-400`} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    {action.label}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {action.description}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>


    </div>
  );
};

export default EnhancedStudentDashboard;
