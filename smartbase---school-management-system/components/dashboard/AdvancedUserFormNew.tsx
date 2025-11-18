import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Tabs from '../ui/Tabs';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { User, UserDocument, UserRole } from '../../types';
import { UserIcon } from '../icons/UserIcon';
import Textarea from '../ui/Textarea';
import { CameraIcon, CheckCircleIcon, DocumentIcon, CurrencyDollarIcon, AcademicCapIcon, CloudArrowUpIcon } from '@heroicons/react/24/outline';
import { useSchoolClasses } from '../../hooks/useClasses';
import { DEFAULT_SUBJECTS, getRecommendedSubjects } from '../../config/subjects';
import { assignStudentToClass, assignTeacherToMultipleClasses, getOrCreateClassForGrade } from '../../services/classManagement';
import { useStudentAutoLink } from '../../hooks/useStudentAutoLink';

interface AdvancedUserFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAddUser: (user: User, payment: number) => void;
  currentUserRole: UserRole;
  currentUser?: User;
}

const AdvancedUserForm: React.FC<AdvancedUserFormProps> = ({ 
  isOpen, 
  onClose, 
  onAddUser, 
  currentUserRole,
  currentUser 
}) => {
    // Shared state
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [initialPayment, setInitialPayment] = useState(0);
    const [photo, setPhoto] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [address, setAddress] = useState('');

    // Student specific
    const [studentGrade, setStudentGrade] = useState<number | ''>('');
    const [previousSchool, setPreviousSchool] = useState('');
    const [studentDocs, setStudentDocs] = useState({
        birthCertificate: false,
        previousGrades: false,
        healthRecord: false,
    });
    const [dateOfBirth, setDateOfBirth] = useState('');
    const [studentAge, setStudentAge] = useState<number | ''>('');
    const [additionalInfo, setAdditionalInfo] = useState('');
    const [applicationLetter, setApplicationLetter] = useState<File | null>(null);
    const [otherDocument, setOtherDocument] = useState<File | null>(null);
    
    // Teacher specific
    const [degree, setDegree] = useState('');
    const [experience, setExperience] = useState<number | ''>(5);
    const [subjects, setSubjects] = useState('');
    const [teacherAge, setTeacherAge] = useState<number | ''>(30);
    const [cv, setCv] = useState<File | null>(null);
    const [teacherAppLetter, setTeacherAppLetter] = useState<File | null>(null);
    const [gradesAssigned, setGradesAssigned] = useState('');
    
    // Teacher Class and Subject Assignments
    const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
    const [classSubjects, setClassSubjects] = useState<Record<string, string[]>>({});
    
    // Teacher Salary
    const [monthlySalary, setMonthlySalary] = useState<number | ''>('');
    
    // Staff specific
    const [jobTitle, setJobTitle] = useState('');
    const [credentials, setCredentials] = useState('');

    // Parent specific
    const [occupation, setOccupation] = useState('');
    const [workplace, setWorkplace] = useState('');
    const [relationship, setRelationship] = useState('');
    const [linkedStudentId, setLinkedStudentId] = useState('');
    
    // RegOperator specific
    const [loginId, setLoginId] = useState('');
    
    // Load available classes
    const { classes, loading: classesLoading } = useSchoolClasses(currentUser?.schoolId);
    
    // Student auto-linking hook
    const { linkStudentToTeacher } = useStudentAutoLink();

    useEffect(() => {
        return () => { if (photoPreview) URL.revokeObjectURL(photoPreview); };
    }, [photoPreview]);

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (photoPreview) URL.revokeObjectURL(photoPreview);
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setPhoto(file);
            setPhotoPreview(URL.createObjectURL(file));
        } else {
            setPhoto(null); setPhotoPreview(null);
        }
    };

    const resetForm = () => {
        setName(''); setEmail(''); setPassword(''); setPhoneNumber(''); setInitialPayment(0); setAddress('');
        if (photoPreview) URL.revokeObjectURL(photoPreview);
        setPhoto(null); setPhotoPreview(null);
        setStudentGrade(''); setPreviousSchool(''); setStudentDocs({ birthCertificate: false, previousGrades: false, healthRecord: false });
        setDateOfBirth(''); setStudentAge(''); setAdditionalInfo(''); setApplicationLetter(null); setOtherDocument(null);
        setDegree(''); setExperience(5); setSubjects(''); setGradesAssigned(''); setTeacherAge(30); setCv(null); setTeacherAppLetter(null);
        setMonthlySalary(''); setSelectedClasses([]); setClassSubjects({});
        setJobTitle(''); setCredentials('');
        setOccupation(''); setWorkplace(''); setRelationship(''); setLinkedStudentId('');
        setLoginId('');
    };
    
    // Toggle class selection for teacher
    const toggleClassSelection = (classId: string) => {
        if (selectedClasses.includes(classId)) {
            setSelectedClasses(prev => prev.filter(id => id !== classId));
            setClassSubjects(prev => {
                const updated = { ...prev };
                delete updated[classId];
                return updated;
            });
        } else {
            setSelectedClasses(prev => [...prev, classId]);
            setClassSubjects(prev => ({ ...prev, [classId]: [] }));
        }
    };
    
    // Toggle subject for a specific class
    const toggleSubjectForClass = (classId: string, subject: string) => {
        setClassSubjects(prev => {
            const currentSubjects = prev[classId] || [];
            if (currentSubjects.includes(subject)) {
                return { ...prev, [classId]: currentSubjects.filter(s => s !== subject) };
            } else {
                return { ...prev, [classId]: [...currentSubjects, subject] };
            }
        });
    };

    // Track form submission state to prevent duplicates
    const [isSubmitting, setIsSubmitting] = useState(false);

    const generateUniqueId = (role: User['role'], schoolId: string) => {
        const prefix = { student: 'STU', teacher: 'TCH', parent: 'PAR', staff: 'STF', regOperator: 'OPR' }[role] || 'USR';
        const timestamp = Date.now().toString();
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        // Format: PREFIX-SCHOOLID-TIMESTAMP-RANDOM
        // Example: TCH-ABC123-1704859200000-X7Y9Z2
        return `${prefix}-${schoolId}-${timestamp}-${random}`;
    };

    const handleSubmit = async (role: User['role']) => {
        // Prevent duplicate submissions
        if (isSubmitting) {
            console.log('Form already submitting, ignoring duplicate request');
            return;
        }
        
        // Validate required fields
        if (!name.trim()) {
            alert('Please enter a full name');
            return;
        }
        if (!email.trim()) {
            alert('Please enter an email address');
            return;
        }
        if (!password) {
            alert('Please enter a password');
            return;
        }
        
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Please enter a valid email address');
            return;
        }
        
        setIsSubmitting(true);
        const documents: UserDocument[] = [];
        if (cv) documents.push({ name: cv.name, url: '#', category: 'cv' });
        if (applicationLetter) documents.push({ name: applicationLetter.name, url: '#', category: 'application_letter' });
        if (teacherAppLetter) documents.push({ name: teacherAppLetter.name, url: '#', category: 'application_letter' });
        if (otherDocument) documents.push({ name: otherDocument.name, url: '#', category: 'other_document' });
        if (studentDocs.birthCertificate) documents.push({ name: 'Birth Certificate', url: '#', category: 'birth_certificate' });
        if (studentDocs.previousGrades) documents.push({ name: 'Previous Grades', url: '#', category: 'previous_grades' });
        if (studentDocs.healthRecord) documents.push({ name: 'Health Record', url: '#', category: 'health_record' });

        const nameParts = name.trim().split(' ');
        const firstName = nameParts[0] || name;
        const lastName = nameParts.slice(1).join(' ') || nameParts[0];

        const schoolId = currentUser?.schoolId || 'DEFAULT';
        const uniqueId = generateUniqueId(role, schoolId);

        const newUser: User = {
            id: uniqueId,
            name,
            firstName,
            lastName,
            email,
            password,
            role,
            status: 'Active',
            lastLogin: new Date().toISOString(),
            avatar: photoPreview || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=150&background=random`,
            photoFile: photo,
            address,
            phoneNumber,
            documents,
            schoolId,
            // Student-specific fields
            ...(role === 'student' && {
                grade: Number(studentGrade),
                previousSchool,
                dateOfBirth,
                age: Number(studentAge),
                additionalInfo
            }),
            // Teacher-specific fields
            ...(role === 'teacher' && {
                degree,
                experience: Number(experience),
                age: Number(teacherAge),
                // Use selected subjects from checkboxes
                subjects: classSubjects['all-subjects'] || [],
                // Extract grade numbers from selected grade checkboxes (e.g., 'grade-8' -> 8)
                gradesAssigned: selectedClasses.map(g => parseInt(g.replace('grade-', ''))).filter(g => !isNaN(g)),
                salary: Number(monthlySalary) || 0
            }),
            // Staff-specific fields
            ...(role === 'staff' && {
                jobTitle,
                credentials
            }),
            // Parent-specific fields
            ...(role === 'parent' && {
                occupation,
                workplace,
                relationship,
                linkedStudentId,
                childrenIds: linkedStudentId ? [linkedStudentId] : []
            }),
            // Registration Operator fields
            ...(role === 'regOperator' && {
                loginId,
                operatorPermissions: ['create_users', 'view_payments', 'manage_students']
            }),
        };
        
        console.log('Creating user with unique ID:', uniqueId);
        console.log('User data:', newUser);
        
        try {
            // IMPORTANT: Create user FIRST via Cloud Function
            // This ensures the user document exists in Firestore before any assignments
            // The onAddUser function will handle user creation and return the actual Firebase UID
            await onAddUser(newUser, initialPayment);
            
            // NOTE: Class/teacher assignments are now handled in ManageUsers.tsx
            // after the user is created and we have the actual Firebase UID.
            // The temporary uniqueId generated here is NOT the same as the Firebase UID,
            // so we cannot use it for Firestore operations.
            
            resetForm();
        } catch (error) {
            console.error('Error in form submission:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const FileInput: React.FC<{label: string, file: File | null, setFile: (file: File | null) => void, id: string, icon?: React.ReactNode}> = ({ label, file, setFile, id, icon }) => (
        <div className="group">
            <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {label}
            </label>
            <div className="relative">
                <label htmlFor={id} className="cursor-pointer flex items-center justify-between w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-gray-400 dark:hover:border-gray-500 transition-all bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
                    <span className="text-sm text-gray-600 dark:text-gray-300 truncate">
                        {file ? file.name : 'Select file...'}
                    </span>
                    <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                        {file ? '✓ Uploaded' : 'Browse'}
                    </span>
                    <input id={id} name={id} type="file" className="sr-only" onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)} />
                </label>
            </div>
        </div>
    );

    const SectionHeader: React.FC<{title: string, subtitle?: string, icon?: React.ReactNode}> = ({ title, subtitle, icon }) => (
        <div className="mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2">
                {icon && (
                    <div className="flex-shrink-0 text-gray-700 dark:text-gray-300">
                        {icon}
                    </div>
                )}
                <div>
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white tracking-tight">{title}</h3>
                    {subtitle && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{subtitle}</p>}
                </div>
            </div>
        </div>
    );

    const renderStudentForm = () => (
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit('student'); }} className="space-y-8 p-8">
            <SectionHeader 
                title="Academic Information" 
                subtitle="Grade level and educational background"
            />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                    <Input 
                        label="Grade Level" 
                        type="number" 
                        value={studentGrade} 
                        onChange={(e) => setStudentGrade(e.target.value === '' ? '' : Number(e.target.value))} 
                        required 
                    />
                    {studentGrade && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1.5 flex items-center">
                            <span className="w-1 h-1 rounded-full bg-green-500 mr-1.5"></span>
                            Auto-assigned to Grade {studentGrade}
                        </p>
                    )}
                </div>
                <Input label="Date of Birth" type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} />
                <Input label="Age" type="number" value={studentAge} onChange={(e) => setStudentAge(e.target.value === '' ? '' : Number(e.target.value))} />
            </div>
            
            <Input label="Home Address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main Street, City, State" />
            <Input label="Previous School" value={previousSchool} onChange={(e) => setPreviousSchool(e.target.value)} placeholder="Optional - name of previous institution" />
            <Textarea label="Additional Information" value={additionalInfo} onChange={(e) => setAdditionalInfo(e.target.value)} rows={3} placeholder="Any special notes, medical conditions, or requirements" />
            
            <SectionHeader 
                title="Required Documents" 
                subtitle="Complete enrollment documentation"
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2.5 p-5 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-3">Document Checklist</p>
                    {Object.keys(studentDocs).map((docKey) => (
                        <label key={docKey} className="flex items-center group cursor-pointer py-1">
                            <input 
                                type="checkbox" 
                                checked={studentDocs[docKey as keyof typeof studentDocs]} 
                                onChange={() => setStudentDocs(prev => ({...prev, [docKey]: !prev[docKey as keyof typeof studentDocs]}))} 
                                className="h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900 dark:border-gray-600 dark:text-gray-100"
                            />
                            <span className="ml-3 text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100">
                                {docKey.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            </span>
                        </label>
                    ))}
                </div>
                <div className="space-y-4">
                    <FileInput label="Application Letter" file={applicationLetter} setFile={setApplicationLetter} id="student-app-letter" />
                    <FileInput label="Supporting Documents" file={otherDocument} setFile={setOtherDocument} id="student-other-doc" />
                </div>
            </div>
            
            <div className="pt-2">
                <Input 
                    label="Initial Payment (Optional)" 
                    type="number" 
                    value={initialPayment} 
                    onChange={(e) => setInitialPayment(Number(e.target.value))} 
                    placeholder="0.00"
                />
            </div>
            
            <div className="flex justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
                <Button 
                    type="submit" 
                    className="px-8 py-2.5 text-sm font-medium bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:hover:bg-gray-200 text-white dark:text-gray-900 rounded-lg transition-colors"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'Creating...' : 'Create Student Account'}
                </Button>
            </div>
        </form>
    );

    const renderTeacherForm = () => (
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit('teacher'); }} className="space-y-6 p-4">
            <SectionHeader 
                title="Professional Information" 
                subtitle="Teaching credentials and experience"
                icon={<span className="text-white text-lg">👨‍🏫</span>}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Highest Degree" value={degree} onChange={(e) => setDegree(e.target.value)} placeholder="e.g., M.Sc. in Physics, B.Ed." />
                <Input label="Years of Experience" type="number" value={experience} onChange={(e) => setExperience(e.target.value === '' ? '' : Number(e.target.value))} />
                <Input label="Age" type="number" value={teacherAge} onChange={(e) => setTeacherAge(e.target.value === '' ? '' : Number(e.target.value))} />
                <Input label="Subjects (comma-separated)" value={subjects} onChange={(e) => setSubjects(e.target.value)} placeholder="Physics, Mathematics, Chemistry" />
            </div>
            
            <div className="grid grid-cols-1 gap-4">
                <Input label="Home Address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, City, State" />
            </div>
            
            {/* Simple Grade Level and Subject Assignment */}
            <div className="mt-8 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/30 dark:via-indigo-900/30 dark:to-purple-900/30 p-6 rounded-2xl border-2 border-indigo-300 dark:border-indigo-700 shadow-lg">
                <SectionHeader 
                    title="📚 Grade Levels & Subjects" 
                    subtitle="Select which grades and subjects this teacher will teach"
                    icon={<AcademicCapIcon className="w-6 h-6 text-white" />}
                />
                
                {/* Grade Level Selection */}
                <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                        📖 Select Grade Levels (Teacher will see all students in these grades)
                    </label>
                    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(grade => (
                            <label key={grade} className="flex items-center space-x-2 cursor-pointer bg-white dark:bg-gray-800 p-3 rounded-lg border-2 border-gray-200 dark:border-gray-700 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all">
                                <input
                                    type="checkbox"
                                    checked={selectedClasses.includes(`grade-${grade}`)}
                                    onChange={() => toggleClassSelection(`grade-${grade}`)}
                                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <span className="font-semibold text-gray-900 dark:text-white">
                                    Grade {grade}
                                </span>
                            </label>
                        ))}
                    </div>
                    {selectedClasses.length === 0 && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
                            ⚠️ Please select at least one grade level
                        </p>
                    )}
                </div>

                {/* Subject Selection */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                        📚 Select Subjects (Teacher will teach these subjects to selected grades)
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {[
                            { name: 'Mathematics', icon: '➗' },
                            { name: 'English', icon: '📖' },
                            { name: 'Science', icon: '🔬' },
                            { name: 'Social Studies', icon: '🌍' },
                            { name: 'Physics', icon: '⚛️' },
                            { name: 'Chemistry', icon: '🧪' },
                            { name: 'Biology', icon: '🧬' },
                            { name: 'History', icon: '📜' },
                            { name: 'Geography', icon: '🗺️' },
                            { name: 'Bible/Religious Education', icon: '✝️' },
                            { name: 'Physical Education', icon: '⚽' },
                            { name: 'Art', icon: '🎨' },
                            { name: 'Music', icon: '🎵' },
                            { name: 'Computer Science', icon: '💻' }
                        ].map(subject => {
                            const subjectKey = 'all-subjects';
                            return (
                                <label key={subject.name} className="flex items-center space-x-2 cursor-pointer bg-white dark:bg-gray-800 p-3 rounded-lg border-2 border-gray-200 dark:border-gray-700 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all">
                                    <input
                                        type="checkbox"
                                        checked={(classSubjects[subjectKey] || []).includes(subject.name)}
                                        onChange={() => toggleSubjectForClass(subjectKey, subject.name)}
                                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <span className="text-sm text-gray-700 dark:text-gray-300">
                                        {subject.icon} {subject.name}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                    {(!classSubjects['all-subjects'] || classSubjects['all-subjects'].length === 0) && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
                            ⚠️ Please select at least one subject
                        </p>
                    )}
                </div>

                {/* Summary */}
                {selectedClasses.length > 0 && classSubjects['all-subjects']?.length > 0 && (
                    <div className="mt-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">📋 Assignment Summary:</p>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                            This teacher will teach <strong>{classSubjects['all-subjects'].join(', ')}</strong> to students in <strong>{selectedClasses.map(c => c.replace('grade-', 'Grade ')).join(', ')}</strong>.
                        </p>
                    </div>
                )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FileInput label="CV / Resume" file={cv} setFile={setCv} id="teacher-cv" icon={<DocumentIcon className="w-4 h-4 mr-2" />} />
                <FileInput label="Application Letter" file={teacherAppLetter} setFile={setTeacherAppLetter} id="teacher-app-letter" icon={<DocumentIcon className="w-4 h-4 mr-2" />} />
            </div>

            {/* Teacher Salary Section */}
            <div className="mt-8 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-900/30 dark:via-teal-900/30 dark:to-cyan-900/30 p-6 rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 shadow-lg">
                <SectionHeader 
                    title="💰 Teacher Salary" 
                    subtitle="Set monthly salary amount"
                    icon={<CurrencyDollarIcon className="w-6 h-6 text-white" />}
                />
                
                <div className="max-w-md">
                    <Input 
                        label="Monthly Salary ($)" 
                        type="number" 
                        value={monthlySalary} 
                        onChange={(e) => setMonthlySalary(e.target.value === '' ? '' : Number(e.target.value))} 
                        placeholder="5000"
                        className="font-semibold text-lg"
                        icon={<CurrencyDollarIcon className="w-5 h-5" />}
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Base monthly salary amount for this teacher</p>
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <Button 
                    type="submit" 
                    className="px-8 py-3 text-lg font-semibold shadow-lg" 
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'Creating...' : 'Register Teacher'}
                </Button>
            </div>
        </form>
    );
    
    const renderStaffForm = () => (
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit('staff'); }} className="space-y-6 p-4">
            <SectionHeader 
                title="Staff Information" 
                subtitle="Job details and qualifications"
                icon={<span className="text-white text-lg">👔</span>}
            />
            
            <Input label="Job Title" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g., Librarian, Janitor, Security" required className="font-medium"/>
            <Input label="Home Address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, City, State" />
            <Textarea label="Credentials / Experience" value={credentials} onChange={(e) => setCredentials(e.target.value)} rows={4} placeholder="Qualifications, certifications, and relevant experience" />
            
            <div className="flex justify-end pt-4">
                <Button 
                    type="submit" 
                    className="px-8 py-3 text-lg font-semibold shadow-lg"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'Creating...' : 'Add Staff Member'}
                </Button>
            </div>
        </form>
    );

    const renderParentForm = () => (
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit('parent'); }} className="space-y-6 p-4">
            <SectionHeader 
                title="Parent/Guardian Information" 
                subtitle="Contact and child linkage details"
                icon={<span className="text-white text-lg">👨‍👩‍👧</span>}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Occupation" value={occupation} onChange={(e) => setOccupation(e.target.value)} placeholder="e.g., Software Engineer" />
                <Input label="Workplace" value={workplace} onChange={(e) => setWorkplace(e.target.value)} placeholder="e.g., Google Inc." />
                <Input label="Relationship to Child" value={relationship} onChange={(e) => setRelationship(e.target.value)} placeholder="e.g., Mother, Father, Guardian" />
                <Input label="Link to Student ID" value={linkedStudentId} onChange={(e) => setLinkedStudentId(e.target.value)} placeholder="STU-SCHOOLID-XXXXX" />
            </div>
            <Input label="Home Address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, City, State" />
            
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-6 rounded-xl border-2 border-purple-200 dark:border-purple-800">
                <Input 
                    label="Initial Payment ($)" 
                    type="number" 
                    value={initialPayment} 
                    onChange={(e) => setInitialPayment(Number(e.target.value))} 
                    icon={<CurrencyDollarIcon className="w-5 h-5" />}
                />
            </div>
            
            <div className="flex justify-end pt-4">
                <Button 
                    type="submit" 
                    className="px-8 py-3 text-lg font-semibold shadow-lg"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'Creating...' : 'Register Parent'}
                </Button>
            </div>
        </form>
    );

    const renderRegOperatorForm = () => (
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit('regOperator'); }} className="space-y-6 p-4">
            <SectionHeader 
                title="Registration Operator" 
                subtitle="System access credentials"
                icon={<span className="text-white text-lg">⚙️</span>}
            />
            
            <Input label="Login ID" value={loginId} onChange={e => setLoginId(e.target.value)} required placeholder="Unique operator ID" className="font-medium" />
            <Input label="Office Address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, City, State" />
            
            <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg border-2 border-amber-200 dark:border-amber-800">
                <p className="text-sm text-amber-800 dark:text-amber-200">
                    <strong>Note:</strong> This operator will have permissions to create users, view payments, and manage student records.
                </p>
            </div>
            
            <div className="flex justify-end pt-4">
                <Button 
                    type="submit" 
                    className="px-8 py-3 text-lg font-semibold shadow-lg"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'Creating...' : 'Create Operator Account'}
                </Button>
            </div>
        </form>
    );

    const tabs = currentUserRole === 'admin' 
        ? ['Student', 'Teacher', 'Parent', 'Staff', 'Registration Operator']
        : ['Student', 'Teacher', 'Parent', 'Staff'];

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="" size="4xl">
            {/* Clean Header */}
            <div className="relative bg-white dark:bg-gray-900 -mt-6 -mx-6 px-8 pt-8 pb-6 border-b border-gray-100 dark:border-gray-800">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 dark:from-slate-700 dark:via-slate-500 dark:to-slate-700"></div>
                <h2 className="text-3xl font-light text-gray-900 dark:text-white mb-1">New User Registration</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Complete the form below to create a new account</p>
            </div>

            {/* Profile Picture and Basic Info */}
            <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-gray-100 dark:border-gray-800">
                {/* Profile Picture - Modern Upload */}
                <div className="md:col-span-1 flex flex-col items-center">
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Profile Picture</label>
                    <div className="relative group">
                        <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center overflow-hidden border border-gray-200 dark:border-gray-700 transition-all group-hover:shadow-xl">
                            {photoPreview ? (
                                <img src={photoPreview} alt="Profile preview" className="w-full h-full object-cover" />
                            ) : (
                                <UserIcon className="w-16 h-16 text-gray-300 dark:text-gray-600" />
                            )}
                        </div>
                        <label 
                            htmlFor="photo-upload" 
                            className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 cursor-pointer"
                        >
                            <div className="bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-full px-4 py-2 text-xs font-medium shadow-lg hover:shadow-xl transition-all flex items-center space-x-2 group-hover:scale-105">
                                <CloudArrowUpIcon className="w-4 h-4" />
                                <span>Upload</span>
                            </div>
                            <input 
                                id="photo-upload" 
                                name="photo-upload" 
                                type="file" 
                                className="sr-only" 
                                onChange={handlePhotoChange} 
                                accept="image/*" 
                            />
                        </label>
                    </div>
                    {photoPreview && (
                        <button
                            type="button"
                            onClick={() => {
                                if (photoPreview) URL.revokeObjectURL(photoPreview);
                                setPhoto(null);
                                setPhotoPreview(null);
                            }}
                            className="mt-6 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                        >
                            Remove photo
                        </button>
                    )}
                </div>

                {/* Basic Information */}
                <div className="md:col-span-2 space-y-5">
                    <Input 
                        label="Full Name" 
                        value={name} 
                        onChange={(e) => setName(e.target.value)} 
                        required 
                        placeholder="e.g., John Michael Doe" 
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input 
                            label="Email Address" 
                            type="email" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            required 
                            placeholder="john.doe@email.com" 
                        />
                        <Input 
                            label="Phone Number" 
                            type="tel" 
                            value={phoneNumber} 
                            onChange={(e) => setPhoneNumber(e.target.value)} 
                            placeholder="+1 (555) 000-0000" 
                        />
                    </div>
                    <Input 
                        label="Password" 
                        type="password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        required 
                        placeholder="Create a secure password" 
                    />
                </div>
            </div>

            <Tabs tabs={tabs} defaultTab="Student">
                {(activeTab) => (
                    <div className="mt-4">
                        {activeTab === 'Student' && renderStudentForm()}
                        {activeTab === 'Teacher' && renderTeacherForm()}
                        {activeTab === 'Parent' && renderParentForm()}
                        {activeTab === 'Staff' && renderStaffForm()}
                        {activeTab === 'Registration Operator' && renderRegOperatorForm()}
                    </div>
                )}
            </Tabs>
        </Modal>
    )
};

export default AdvancedUserForm;
