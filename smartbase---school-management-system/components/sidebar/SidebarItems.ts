import { HomeIcon } from '../icons/HomeIcon';
import { BookOpenIcon } from '../icons/BookOpenIcon';
import { DocumentTextIcon } from '../icons/DocumentTextIcon';
import { TableIcon } from '../icons/TableIcon';
import { CalendarIcon } from '../icons/CalendarIcon';
import { SparklesIcon } from '../icons/SparklesIcon';
import { CreditCardIcon } from '../icons/CreditCardIcon';
import { BugAntIcon } from '../icons/BugAntIcon';
import { AcademicCapIcon } from '../icons/AcademicCapIcon';
import { PresentationChartBarIcon } from '../icons/PresentationChartBarIcon';
import { ChatBubbleLeftRightIcon } from '../icons/ChatBubbleLeftRightIcon';
import { ClipboardCheckIcon } from '../icons/ClipboardCheckIcon';
import { CalendarDaysIcon } from '../icons/CalendarDaysIcon';
import { WrenchScrewdriverIcon } from '../icons/WrenchScrewdriverIcon';
import { UsersIcon } from '../icons/UsersIcon';
import { MegaphoneIcon } from '../icons/MegaphoneIcon';
import { InboxStackIcon } from '../icons/InboxStackIcon';
import { BuildingOfficeIcon } from '../icons/BuildingOfficeIcon';
import { BellAlertIcon } from '../icons/BellAlertIcon';
import { CurrencyDollarIcon } from '../icons/CurrencyDollarIcon';
import { ArchiveBoxIcon } from '../icons/ArchiveBoxIcon';
import { InformationCircleIcon } from '../icons/InformationCircleIcon';
import { PaintBrushIcon } from '../icons/PaintBrushIcon';
import { ShieldCheckIcon } from '../icons/ShieldCheckIcon';
import { ClipboardDocumentCheckIcon } from '../icons/ClipboardDocumentCheckIcon';
import { DocumentTextIcon } from '../icons/DocumentTextIcon';
import { ClipboardListIcon } from '../icons/ClipboardListIcon';
import { ClipboardDocumentListIcon } from '../icons/ClipboardDocumentListIcon';
import { ChartBarIcon } from '../icons/ChartBarIcon';
import { FlagIcon } from '../icons/FlagIcon';
import { CogIcon } from '../icons/CogIcon';
import { ReceiptIcon } from '../icons/ReceiptIcon';
import { AcademicCapIcon } from '../icons/AcademicCapIcon';
import { TrophyIcon } from '../icons/TrophyIcon';
import { NewspaperIcon } from '../icons/NewspaperIcon';


export const sidebarItems = {
  student: [
    { label: 'Dashboard', icon: HomeIcon },
    { label: 'Feed', icon: NewspaperIcon },
    { label: 'Report Card', icon: DocumentTextIcon },
    { label: 'Assignments', icon: DocumentTextIcon },
    { label: 'Calendar', icon: CalendarIcon },
    { label: 'Learners Hub', icon: SparklesIcon },
    { label: 'Connect', icon: ChatBubbleLeftRightIcon },
    { label: 'Elections', icon: InboxStackIcon },
    { label: 'Payments', icon: CreditCardIcon },
    { label: 'Receipts', icon: ReceiptIcon },
    { label: 'Library', icon: BookOpenIcon },
    { label: 'About School', icon: BuildingOfficeIcon },
    { label: 'Report Complaint', icon: BugAntIcon },
  ],
  parent: [
    { label: 'Dashboard', icon: HomeIcon },
    { label: 'Feed', icon: NewspaperIcon },
    { label: 'Report Card', icon: DocumentTextIcon },
    { label: 'Assignments', icon: DocumentTextIcon },
    { label: 'Payments', icon: CreditCardIcon },
    { label: 'Receipts', icon: ReceiptIcon },
    { label: 'Connect', icon: ChatBubbleLeftRightIcon },
    { label: 'Resources', icon: BookOpenIcon },
    { label: 'About School', icon: BuildingOfficeIcon },
  ],
  teacher: [
    { label: 'Dashboard', icon: PresentationChartBarIcon },
    { label: 'Feed', icon: NewspaperIcon },
    { 
      label: 'Academics', 
      icon: AcademicCapIcon,
      submenu: [
        { label: 'Academics Designer', icon: PaintBrushIcon },
        { label: 'Academics Submissions', icon: InboxStackIcon },
        { label: 'Academics Published', icon: ClipboardDocumentCheckIcon },
      ]
    },
    { label: 'Templates', icon: ClipboardDocumentListIcon },
    { label: 'Gradebook', icon: TableIcon },
    { label: 'Assignments', icon: DocumentTextIcon },
    { label: 'Grade Publication', icon: ClipboardDocumentCheckIcon },
    { label: 'Planner & AI Tools', icon: WrenchScrewdriverIcon },
    { label: 'Connect', icon: ChatBubbleLeftRightIcon },
    { label: 'Library', icon: BookOpenIcon },
    { label: 'About School', icon: BuildingOfficeIcon },
  ],
  admin: [
    { label: 'Dashboard', icon: PresentationChartBarIcon },
    { label: 'Feed', icon: NewspaperIcon },
    { 
      label: 'Academics', 
      icon: AcademicCapIcon,
      submenu: [
        { label: 'Academics Designer', icon: PaintBrushIcon },
        { label: 'Academics Submissions', icon: InboxStackIcon },
        { label: 'Academics Published', icon: ClipboardDocumentCheckIcon },
      ]
    },
    { label: 'Grade Settings', icon: CogIcon },
    { label: 'Student Promotion', icon: AcademicCapIcon },
    { label: 'Promotion History', icon: ClipboardListIcon },
    { label: 'User Management', icon: UsersIcon },
    { label: 'Announcements', icon: MegaphoneIcon },
    { label: 'Library', icon: BookOpenIcon },
    { label: 'Connect', icon: ChatBubbleLeftRightIcon },
    { label: 'Financials', icon: CurrencyDollarIcon },
    { label: 'Receipts', icon: ReceiptIcon },
    { label: 'Elections', icon: InboxStackIcon },
    { label: 'Branding', icon: PaintBrushIcon },
    { label: 'About School', icon: BuildingOfficeIcon },
    { label: 'Requests', icon: BellAlertIcon },
  ],
  regOperator: [
    { label: 'User Management', icon: UsersIcon },
    { label: 'Feed', icon: NewspaperIcon },
    { label: 'Payment Manager', icon: CurrencyDollarIcon },
    { label: 'Fee Management', icon: DocumentTextIcon },
    { label: 'Receipts', icon: ReceiptIcon },
    { label: 'Student Documents', icon: ArchiveBoxIcon },
    { label: 'Connect', icon: ChatBubbleLeftRightIcon },
    { label: 'About School', icon: BuildingOfficeIcon },
  ],
  superAdmin: [
    // Core Dashboard
    { label: 'Dashboard', icon: PresentationChartBarIcon },
    { label: 'Feed', icon: NewspaperIcon },
    
    // School & User Management
    { label: 'School Management', icon: BuildingOfficeIcon },
    { label: 'User Management', icon: UsersIcon },
    { label: 'Announcements', icon: MegaphoneIcon },
    
    // System Management
    { label: 'Branding', icon: PaintBrushIcon },
    { label: 'System Health', icon: ShieldCheckIcon },
    { label: 'Security Center', icon: ShieldCheckIcon },
    { label: 'Audit Logs', icon: ClipboardListIcon },
    
    // LearnerHub Control
    { label: 'LearnerHub Control', icon: TrophyIcon },
    
    // Advanced Features
    { label: 'Billing', icon: CurrencyDollarIcon },
    { label: 'API Management', icon: DocumentTextIcon },
    { label: 'Emergency Access', icon: ShieldCheckIcon },
    
    // Connect Messaging
    { label: 'Connect', icon: ChatBubbleLeftRightIcon },
  ],
  staff: [
      { label: 'Dashboard', icon: HomeIcon },
      { label: 'Feed', icon: NewspaperIcon },
      { label: 'My Tasks', icon: ClipboardCheckIcon },
      { label: 'Connect', icon: ChatBubbleLeftRightIcon },
      { label: 'About School', icon: BuildingOfficeIcon },
  ]
};
