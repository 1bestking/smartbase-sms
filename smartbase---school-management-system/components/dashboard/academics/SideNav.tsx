import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../../../src/config/firebase';

export type View = 'dashboard' | 'templates' | 'designer' | 'submissions' | 'published';

interface SubheaderNavProps {
  activeView: View;
  setActiveView: (view: View) => void;
  schoolId?: string | null;
  userRole?: string;
}

const NavButton: React.FC<{
  icon: string;
  label: string;
  shortLabel?: string;
  isActive: boolean;
  onClick: () => void;
  badge?: number;
}> = ({ icon, label, shortLabel, isActive, onClick, badge }) => {
  const activeClasses = 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg';
  const inactiveClasses = 'text-slate-700 bg-white hover:bg-slate-50 border border-slate-200';
  
  return (
    <button
      onClick={onClick}
      className={`relative flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200 whitespace-nowrap ${isActive ? activeClasses : inactiveClasses}`}
      aria-current={isActive ? 'page' : undefined}
      title={label}>
      <i data-feather={icon} className="w-4 h-4 sm:w-4.5 sm:h-4.5 flex-shrink-0"></i>
      <span className="hidden sm:inline">{label}</span>
      <span className="sm:hidden">{shortLabel || label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[1.25rem] h-5 flex items-center justify-center px-1 shadow-lg animate-pulse">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </button>
  );
};

export const SideNav: React.FC<SubheaderNavProps> = ({ activeView, setActiveView, schoolId, userRole }) => {
  const [pendingCount, setPendingCount] = useState(0);

  // Real-time listener for pending submissions count (admin only)
  useEffect(() => {
    if (!schoolId || userRole !== 'admin') {
      setPendingCount(0);
      return;
    }

    const submissionsRef = collection(db, 'gradeSubmissions');
    const q = query(
      submissionsRef,
      where('schoolId', '==', schoolId),
      where('status', '==', 'submitted')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setPendingCount(snapshot.size);
      },
      (error) => {
        console.error('Error loading pending submissions count:', error);
      }
    );

    return () => unsubscribe();
  }, [schoolId, userRole]);


  return (
    <nav 
      className="w-full bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10"
      aria-label="Academics navigation">
      <div className="px-3 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-lg shadow-md">
              <svg className="h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-800">Academics</h1>
              <p className="text-xs text-slate-500 hidden sm:block">Manage grade sheets and submissions</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <NavButton
            icon="home"
            label="Dashboard"
            isActive={activeView === 'dashboard'}
            onClick={() => setActiveView('dashboard')}
          />
          <NavButton
            icon="layout"
            label="Templates"
            shortLabel="Templates"
            isActive={activeView === 'templates'}
            onClick={() => setActiveView('templates')}
          />
          <NavButton
            icon="edit-3"
            label="Designer"
            shortLabel="Designer"
            isActive={activeView === 'designer'}
            onClick={() => setActiveView('designer')}
          />
          <NavButton
            icon="inbox"
            label="Submissions"
            shortLabel="Submissions"
            isActive={activeView === 'submissions'}
            onClick={() => setActiveView('submissions')}
            badge={pendingCount}
          />
          <NavButton
            icon="check-circle"
            label="Published"
            shortLabel="Published"
            isActive={activeView === 'published'}
            onClick={() => setActiveView('published')}
          />
        </div>
      </div>
    </nav>
  );
};
