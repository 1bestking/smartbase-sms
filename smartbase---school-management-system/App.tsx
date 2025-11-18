
import React, { useState, useEffect } from 'react';
import { BrandingProvider } from './src/context/BrandingContext';
import { ToastProvider } from './components/ui/Toast';
import { Toaster } from 'react-hot-toast';
import ErrorBoundary from './components/ui/ErrorBoundary';
import './src/styles/branded.css';
import Spinner from './components/ui/Spinner';
import PublicFeedPage from './components/landing/PublicFeedPage';
import PublicGradeVerification from './components/public/PublicGradeVerification';
import SuperAdminLoginPage from './components/landing/SuperAdminLoginPage';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from './src/config/firebase';
import { doc, getDoc } from 'firebase/firestore';
import Sidebar from './components/sidebar/Sidebar';
// FIX: Corrected import path for the 'types' module to resolve a module resolution error.
import { User, UserRole, Announcement, School, SchoolProfile } from './types';
import DashboardOverview from './components/dashboard/DashboardOverview';
import Assignments from './components/dashboard/Assignments';
import StudentParentDashboard from './components/dashboard/StudentParentDashboard';
import TeacherDashboard from './components/dashboard/TeacherDashboard';
import AdminDashboard from './components/dashboard/AdminDashboard';
import SuperAdminDashboard from './components/dashboard/SuperAdminDashboard';
import RegistrationOperatorDashboard from './components/dashboard/RegistrationOperatorDashboard';
import AdminRequests from './src/components/admin/AdminRequests';
import StaffDashboard from './components/dashboard/StaffDashboard';
import { gradesData } from './components/data/gradesData';
import { assignmentsData } from './components/data/studentData';
import Header from './components/header/Header';
import NotificationsPage from './components/notifications/NotificationsPage';
import UserProfile from './components/profile/UserProfile';
import { generateCustomThemeStyles } from './utils/colors';
import { schoolProfileData } from './components/data/schoolProfileData';
import AiCareerCounselor from './components/dashboard/AiCareerCounselor';
import LearnersDashboard from './components/dashboard/learners/LearnersDashboard';
import QuizGame from './components/dashboard/learners/QuizGame';
import { mathQuiz, leaderboardData, analyticsData } from './components/dashboard/learners/quizData';
import Leaderboard from './components/dashboard/learners/Leaderboard';
import QuizAnalytics from './components/dashboard/learners/QuizAnalytics';
import AiTutor from './components/dashboard/learners/AiTutor';
import StoryWeaver from './components/dashboard/learners/StoryWeaver';
import PresentationCoach from './components/dashboard/learners/PresentationCoach';
import MultiplayerQuiz from './components/dashboard/learners/MultiplayerQuiz';
import Modal from './components/ui/Modal';

const AppContent: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState('Dashboard');
  // Set sidebar open by default on desktop, closed on mobile
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 1024);
  const [authLoading, setAuthLoading] = useState(true);
  
  // Check if we're on the public verification route
  const [isPublicRoute, setIsPublicRoute] = useState(false);
  const [isSuperAdminRoute, setIsSuperAdminRoute] = useState(false);
  const [qrCodeParam, setQrCodeParam] = useState<string | undefined>(undefined);
  
  // Check URL on mount to determine if this is a public/super-admin route
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const path = window.location.pathname;
    
    if (path === '/verify-grade' || path.includes('verify-grade')) {
      setIsPublicRoute(true);
      const code = urlParams.get('code');
      if (code) {
        setQrCodeParam(code);
      }
    }

    if (path === '/super-admin' || path.includes('super-admin')) {
      setIsSuperAdminRoute(true);
    }
  }, []);

  // Listen for Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Get user custom claims
          const idTokenResult = await firebaseUser.getIdTokenResult();
          const role = idTokenResult.claims.role as UserRole;
          const schoolId = idTokenResult.claims.schoolId as string | null;
          const isSuperAdmin = idTokenResult.claims.superAdmin === true;

          // Try to fetch user data from Firestore
          let userData: any = {};
          try {
            const userDocRef = doc(db, 'users', firebaseUser.uid);
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
              userData = userDoc.data();
            }
          } catch (firestoreError: any) {
            // If Firestore read fails (e.g., document doesn't exist or permission denied)
            // Continue with data from custom claims and Firebase Auth
            console.log('Firestore user doc not found or inaccessible, using auth claims:', firestoreError.message);
          }

          // Create user object with priority: custom claims > Firestore > defaults
          const user: User = {
            id: firebaseUser.uid,
            email: firebaseUser.email || userData.email || '',
            firstName: userData.firstName || firebaseUser.displayName?.split(' ')[0] || 'User',
            lastName: userData.lastName || firebaseUser.displayName?.split(' ')[1] || '',
            role: isSuperAdmin ? 'superAdmin' : (role || userData.role || 'student'),
            schoolId: schoolId || userData.schoolId || null,
            avatar: userData.avatar || firebaseUser.photoURL || undefined,
            phoneNumber: userData.phoneNumber || firebaseUser.phoneNumber || undefined,
          };

          setCurrentUser(user);
          setSelectedSchoolId(schoolId);
          setIsLoggedIn(true);
        } catch (error) {
          console.error('Error loading user data:', error);
          // Still set loading to false even on error
        }
      } else {
        setCurrentUser(null);
        setIsLoggedIn(false);
        setSelectedSchoolId(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);
  
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(schoolProfileData);

  // Modal states for learner tools
  const [showQuiz, setShowQuiz] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showAiTutor, setShowAiTutor] = useState(false);
  const [showStoryWeaver, setShowStoryWeaver] = useState(false);
  const [showPresentationCoach, setShowPresentationCoach] = useState(false);
  const [showCareerCounselor, setShowCareerCounselor] = useState(false);
  const [showMultiplayerQuiz, setShowMultiplayerQuiz] = useState(false);

  const handleLogin = (schoolId: string) => {
    // Login is now handled by Firebase auth state listener
    // This is called after successful authentication
    setActiveView('Dashboard');
  };

  const handleSuperAdminLogin = (userData: any) => {
    setCurrentUser(userData);
    setIsLoggedIn(true);
    setActiveView('Dashboard');
    // Change URL to root after successful super admin login
    window.history.pushState({}, '', '/');
    setIsSuperAdminRoute(false);
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      setIsLoggedIn(false);
      setSelectedSchoolId(null);
      setCurrentUser(null);
      setActiveView('Dashboard');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Demo mode only - switches between mock users for development
  const handleUserChange = (role: UserRole) => {
    // This function is only used in development mode with the demo role switcher
    // In production, all users come from Firebase Authentication
    console.warn('Demo mode: Role switching is only available in development');
  };

  const renderActiveView = () => {
    if (!currentUser) return <div>Loading...</div>;
    
    // Handle common views for all roles
    if (activeView === 'Notifications') {
      return <NotificationsPage />;
    }
    
    if (activeView === 'Profile' || activeView === 'Settings') {
      return <UserProfile />;
    }
    
    // Handle role-specific views
    switch (currentUser.role) {
      case 'student':
        return (
          <StudentParentDashboard
            activeView={activeView}
            setActiveView={setActiveView}
            onStartCareerSession={() => setShowCareerCounselor(true)}
            onStartQuiz={() => setShowQuiz(true)}
            onShowLeaderboard={() => setShowLeaderboard(true)}
            onShowAnalytics={() => setShowAnalytics(true)}
            onShowAiTutor={() => setShowAiTutor(true)}
            onShowStoryWeaver={() => setShowStoryWeaver(true)}
            onShowPresentationCoach={() => setShowPresentationCoach(true)}
            onStartMultiplayerQuiz={() => setShowMultiplayerQuiz(true)}
            currentUser={currentUser}
            userRole="student"
          />
        );
      case 'parent':
        return (
            <StudentParentDashboard
                activeView={activeView}
                setActiveView={setActiveView}
                onStartCareerSession={() => {}}
                onStartQuiz={() => {}}
                onShowLeaderboard={() => {}}
                onShowAnalytics={() => {}}
                onShowAiTutor={() => {}}
                onShowStoryWeaver={() => {}}
                onShowPresentationCoach={() => {}}
                onStartMultiplayerQuiz={() => {}}
                currentUser={currentUser}
                userRole="parent"
            />
        );
      case 'teacher':
        return <TeacherDashboard activeView={activeView} setActiveView={setActiveView} currentUser={currentUser} />;
      case 'admin':
        return <AdminDashboard activeView={activeView} setActiveView={setActiveView} currentUser={currentUser} schoolProfile={schoolProfile} setSchoolProfile={setSchoolProfile} />;
      case 'staff':
        return <StaffDashboard activeView={activeView} setActiveView={setActiveView} currentUser={currentUser} />;
      case 'regOperator':
        return <RegistrationOperatorDashboard currentUser={currentUser} activeView={activeView} setActiveView={setActiveView} />;
      case 'superAdmin':
        return <SuperAdminDashboard currentUser={currentUser} activeView={activeView} setActiveView={setActiveView} />;
      default:
        return <div>Invalid user role</div>;
    }
  };

  // Show loading spinner while checking auth
  if (authLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-neutral-100">
        <Spinner size="lg" />
      </div>
    );
  }

  // Show public verification page if on that route (no login required)
  if (isPublicRoute) {
    return <PublicGradeVerification qrCodeParam={qrCodeParam} />;
  }

  // Show super admin login page if on that route
  if (isSuperAdminRoute && !isLoggedIn) {
    return <SuperAdminLoginPage onLoginSuccess={handleSuperAdminLogin} />;
  }
  
  // Show public feed page if not logged in
  if (!isLoggedIn) {
    return <PublicFeedPage onLogin={handleLogin} />;
  }

  return (
    <>
      <Toaster />
      <div className="h-screen flex bg-page text-neutral-900" style={{ backgroundColor: 'var(--background-color)', color: 'var(--text-primary)' }}>
        <Sidebar userRole={currentUser.role} activeView={activeView} onNavItemClick={setActiveView} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} user={currentUser} />
      <div className="flex-1 flex flex-col overflow-hidden w-full lg:w-auto">
        {/* New Header Component */}
        <Header
          user={currentUser}
          activeView={activeView}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onLogout={handleLogout}
          onNavigateToProfile={() => setActiveView('Profile')}
          onNavigateToSettings={() => setActiveView('Settings')}
          onNavigateToNotifications={() => setActiveView('Notifications')}
        />
        <main className="flex-1 overflow-y-auto p-3 md:p-6 relative">
          {renderActiveView()}
        </main>

        {/* Learner Modals */}
        {showQuiz && <QuizGame quiz={mathQuiz} onClose={() => setShowQuiz(false)} />}
        {showLeaderboard && <Modal isOpen={showLeaderboard} onClose={() => setShowLeaderboard(false)} title="Leaderboard" size="md"><Leaderboard data={leaderboardData} /></Modal>}
        {showAnalytics && <Modal isOpen={showAnalytics} onClose={() => setShowAnalytics(false)} title="Quiz Analytics" size="3xl"><QuizAnalytics data={analyticsData} /></Modal>}
        {showAiTutor && <AiTutor onClose={() => setShowAiTutor(false)} />}
        {showStoryWeaver && <StoryWeaver onClose={() => setShowStoryWeaver(false)} />}
        {showPresentationCoach && <PresentationCoach onClose={() => setShowPresentationCoach(false)} />}
        {showCareerCounselor && <AiCareerCounselor onClose={() => setShowCareerCounselor(false)} />}
        {showMultiplayerQuiz && <MultiplayerQuiz onClose={() => setShowMultiplayerQuiz(false)} />}
      </div>
    </div>
    </>
  );
};

const App: React.FC = () => {
  return <AppContent />;
};

export default App;
