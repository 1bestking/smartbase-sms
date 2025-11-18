import React from 'react';
import Card from '../ui/Card';
import UserLibrary from './UserLibrary';
import PersonalTasks from './PersonalTasks';
import Connect from '../../src/components/Connect/Connect';
import AboutSchool from './AboutSchool';
import { User } from '../../types';
import Feed from '../feed/Feed';

interface StaffDashboardProps {
  activeView: string;
  setActiveView: (view: string) => void;
  currentUser: User;
}

const StaffDashboard: React.FC<StaffDashboardProps> = ({ activeView, setActiveView, currentUser }) => {
  const tabs = ['Dashboard', 'Library', 'My Tasks', 'Connect'];

  const renderContent = () => {
    switch (activeView) {
      case 'Feed':
        return <Feed currentUser={currentUser} showHeader={false} />;
      case 'Library':
        return (
          <UserLibrary
            userRole={currentUser.role}
            userId={currentUser.id}
            userName={currentUser.name}
          />
        );
      case 'My Tasks':
        return <PersonalTasks />;
      case 'Collaboration Hub':
      case 'Connect':
        return <Connect />;
      case 'About School':
        return <AboutSchool currentUser={currentUser} />;
      case 'Dashboard':
      default:
        return (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 mb-2">Welcome, {currentUser.name}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-semibold text-neutral-700 dark:text-neutral-300">Job Title:</span>
                  <div className="mt-1 text-neutral-600 dark:text-neutral-400">{currentUser.jobTitle || '—'}</div>
                </div>
                <div className="md:col-span-2">
                  <span className="font-semibold text-neutral-700 dark:text-neutral-300">Credentials:</span>
                  <div className="mt-1 text-neutral-600 dark:text-neutral-400">{currentUser.credentials || '—'}</div>
                </div>
              </div>
            </Card>
          </div>
        );
    }
  };

  return (
    <div>
      <div className="border-b border-neutral-200 dark:border-neutral-700">
        <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveView(tab)}
              className={`${
                activeView === tab
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300 dark:text-neutral-400 dark:hover:text-neutral-200 dark:hover:border-neutral-600'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>
      <div className="mt-6">{renderContent()}</div>
    </div>
  );
};

export default StaffDashboard;
