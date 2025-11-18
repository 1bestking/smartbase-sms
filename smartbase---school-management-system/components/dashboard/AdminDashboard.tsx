
import React, { useState, useEffect } from 'react';
import { User, SchoolProfile, AdminRequest, PaymentRecord, FeeDefinition, Announcement } from '../../types';
import ManageUsers from './ManageUsers';
import { useUsers } from '../../hooks/useUsers';
import { useAnnouncements } from '../../hooks/useAnnouncements';
import { useSchoolProfile } from '../../hooks/useSchoolProfile';
import EnhancedAnnouncementsManager from './EnhancedAnnouncementsManager';
import AboutSchool from './AboutSchool';
import EditAboutSchool from './EditAboutSchool';
import Tabs from '../ui/Tabs';
import ConfirmationManager from './ConfirmationManager';
import Placeholder from '../ui/Placeholder';
import AboutSchoolManagement from './AboutSchoolManagement';
import AdminInsights from './AdminInsights';
import Connect from '../../src/components/Connect/Connect';
import AdminLibrary from './AdminLibrary';
import AdminResourceManagement from './AdminResourceManagement';
import { EnhancedResource } from '../../types';
import Spinner from '../ui/Spinner';
import AdminReceipts from '../../src/components/admin/AdminReceipts';
import Academics from './Academics';
import AcademicsDashboardPage from './AcademicsDashboardPage';
import AcademicsTemplatesPage from './AcademicsTemplatesPage';
import AcademicsDesignerPage from './AcademicsDesignerPage';
import AcademicsSubmissionsPage from './AcademicsSubmissionsPage';
import AcademicsPublishedPage from './AcademicsPublishedPage';
import ClassSubjectTemplateManager from './ClassSubjectTemplateManager';
import GradeSettingsPage from './GradeSettingsPage';
import AdminElections from './AdminElections';
import BrandingManager from './BrandingManager';
import AdminFinancialDashboard from '../../src/components/admin/AdminFinancialDashboard';
import StudentPromotionCenter from './StudentPromotionCenter';
import PromotionHistory from './PromotionHistory';
import Feed from '../feed/Feed';

interface AdminDashboardProps {
  activeView: string;
  setActiveView: (view: string) => void;
  currentUser: User;
  schoolProfile: SchoolProfile;
  setSchoolProfile: React.Dispatch<React.SetStateAction<SchoolProfile>>;
}

const AdminDashboard: React.FC<AdminDashboardProps> = (props) => {
    const { users, loading: usersLoading } = useUsers({ schoolId: props.currentUser?.schoolId });
    const { announcements, loading: announcementsLoading, addAnnouncement, updateAnnouncement, deleteAnnouncement } = useAnnouncements({ schoolId: props.currentUser?.schoolId });
    const { schoolProfile, loading: profileLoading, updateSchoolProfile } = useSchoolProfile({ schoolId: props.currentUser?.schoolId });
    
    const [payments, setPayments] = useState<PaymentRecord[]>([]);
    const [feeDefinitions, setFeeDefinitions] = useState<FeeDefinition[]>([]);
    const [requests, setRequests] = useState<AdminRequest[]>([]);
    const [resources, setResources] = useState<EnhancedResource[]>([]);
    const [communicationData, setCommunicationData] = useState<any[]>([]);
    
    // Local announcements state for components that need setter
    const [localAnnouncements, setLocalAnnouncements] = useState(announcements);
    
    // Template selection state for User Management -> Academics flow
    const [selectedTemplate, setSelectedTemplate] = useState<{ id: string; name: string; elements: any[] } | null>(null);
    const [templateSelectionContext, setTemplateSelectionContext] = useState<any>(null);
    
    // Sync Firebase announcements with local state
    useEffect(() => {
        setLocalAnnouncements(announcements);
    }, [announcements]);
    
    // Update school profile in props when Firebase data loads
    useEffect(() => {
        if (schoolProfile) {
            props.setSchoolProfile(schoolProfile);
        }
    }, [schoolProfile]);
    
    // Library handlers
    const handleApproveResource = (resourceId: string, approverName: string) => {
        setResources(prev => prev.map(r => 
            r.id === resourceId 
                ? { ...r, status: 'approved' as const, approvedBy: approverName, approvedAt: new Date().toISOString() }
                : r
        ));
    };
    
    const handleRejectResource = (resourceId: string, reason: string) => {
        setResources(prev => prev.map(r => 
            r.id === resourceId 
                ? { ...r, status: 'rejected' as const, rejectionReason: reason }
                : r
        ));
    };
    
    const handleDeleteResource = (resourceId: string) => {
        setResources(prev => prev.filter(r => r.id !== resourceId));
    };
    
    const handleToggleFeatured = (resourceId: string) => {
        setResources(prev => prev.map(r => 
            r.id === resourceId 
                ? { ...r, isFeatured: !r.isFeatured }
                : r
        ));
    };
    
    // Handler for navigating from User Management to Academics for template selection
    const handleNavigateToAcademics = (context: any) => {
        setTemplateSelectionContext(context);
        // Don't change activeView - show Academics as overlay
    };
    
    // Handler for when a template is selected in Academics
    const handleTemplateSelected = (template: { id: string; name: string; elements: any[] }) => {
        setSelectedTemplate(template);
        // Stay in User Management - template will be consumed by the form
        // The form remains open for more selections
    };
    
    // Clear template selection after it's been consumed
    useEffect(() => {
        if (selectedTemplate && !templateSelectionContext) {
            // Template was consumed, clear it after a short delay
            const timer = setTimeout(() => {
                setSelectedTemplate(null);
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [selectedTemplate, templateSelectionContext]);
    
    const isFullHeightView = props.activeView === 'Collaboration Hub' || props.activeView.startsWith('Academics');
    const isLoading = usersLoading || announcementsLoading || profileLoading;

    const renderActiveView = () => {
        console.log('🔍 AdminDashboard activeView:', props.activeView);
        
        if (isLoading && props.activeView !== 'Dashboard') {
            return (
                <div className="flex items-center justify-center h-64">
                    <Spinner size="lg" />
                </div>
            );
        }

        switch(props.activeView) {
            case 'Dashboard':
                return <AdminInsights />;
            case 'Feed':
                return <Feed currentUser={props.currentUser} showHeader={false} />;
            case 'Academics':
                return (
                    <Academics 
                        currentUser={props.currentUser}
                        templateSelectionMode={false}
                    />
                );
            case 'Academics Dashboard':
                return <AcademicsDashboardPage currentUser={props.currentUser} />;
            case 'Academics Templates':
                return <AcademicsTemplatesPage currentUser={props.currentUser} />;
            case 'Academics Designer':
                return <AcademicsDesignerPage currentUser={props.currentUser} />;
            case 'Academics Submissions':
                return <AcademicsSubmissionsPage currentUser={props.currentUser} />;
            case 'Academics Published':
                return <AcademicsPublishedPage currentUser={props.currentUser} />;
            case 'Grade Settings':
                return <GradeSettingsPage currentUser={props.currentUser} />;
            case 'Student Promotion':
                return <StudentPromotionCenter currentUser={props.currentUser} />;
            case 'Promotion History':
                return <PromotionHistory currentUser={props.currentUser} />;
            case 'Class Templates':
                return <ClassSubjectTemplateManager currentUser={props.currentUser} />;
            case 'User Management':
                return (
                    <ManageUsers 
                        currentUserRole="admin" 
                        currentUser={props.currentUser} 
                        allPayments={payments} 
                        feeDefinitions={feeDefinitions}
                        onNavigateToAcademics={handleNavigateToAcademics}
                        selectedTemplateFromAcademics={selectedTemplate}
                    />
                );
            case 'Announcements':
                return <EnhancedAnnouncementsManager announcements={localAnnouncements} setAnnouncements={setLocalAnnouncements} currentUser={props.currentUser} />;
            case 'Collaboration Hub':
            case 'Connect':
                return <Connect />;
            case 'Financials':
                return <AdminFinancialDashboard />;
            case 'Receipts':
                return <AdminReceipts />;
            case 'Elections':
                return <AdminElections currentUser={props.currentUser} />;
            case 'Branding':
                return <BrandingManager currentUser={props.currentUser} />;
            case 'Requests':
                return <ConfirmationManager requests={requests} setRequests={setRequests} setPayments={setPayments} currentUser={props.currentUser} />;
            case 'About School':
                return <AboutSchoolManagement currentUser={props.currentUser} />;
            case 'Library':
                return (
                    <AdminLibrary 
                        userRole={props.currentUser.role}
                        currentUserId={props.currentUser.id}
                        currentUserName={props.currentUser.name}
                    />
                );
            case 'Resource Management':
                return (
                    <AdminResourceManagement
                        resources={resources}
                        currentUserName={props.currentUser.name}
                        onApprove={handleApproveResource}
                        onReject={handleRejectResource}
                        onDelete={handleDeleteResource}
                        onToggleFeatured={handleToggleFeatured}
                    />
                );
            default:
                return <AdminInsights />;
        }
    };
    
    return (
        <>
            <div className={isFullHeightView ? "h-full flex flex-col" : "space-y-6"}>
                {renderActiveView()}
            </div>
            
            {/* Template Selection Overlay - Shows on top of current view */}
            {templateSelectionContext && (
                <div className="fixed inset-0 bg-white dark:bg-gray-900 z-50 overflow-auto">
                    <Academics 
                        currentUser={props.currentUser}
                        templateSelectionMode={true}
                        onTemplateSelected={(template) => {
                            handleTemplateSelected(template);
                            setTemplateSelectionContext(null);
                        }}
                        onCancelTemplateSelection={() => {
                            setTemplateSelectionContext(null);
                        }}
                    />
                </div>
            )}
        </>
    );
}

export default AdminDashboard;