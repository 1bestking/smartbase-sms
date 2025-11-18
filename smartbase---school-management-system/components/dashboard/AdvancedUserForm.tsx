import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Tabs from '../ui/Tabs';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { User, UserDocument, UserRole } from '../../types';
import { UserIcon } from '../icons/UserIcon';
import Textarea from '../ui/Textarea';

interface AdvancedUserFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAddUser: (user: User, payment: number) => void;
  currentUserRole: UserRole;
}

const AdvancedUserForm: React.FC<AdvancedUserFormProps> = ({ isOpen, onClose, onAddUser, currentUserRole }) => {
    // Shared state
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState(''); // Password for login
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
    
    // Staff specific
    const [jobTitle, setJobTitle] = useState('');
    const [credentials, setCredentials] = useState('');

    // Parent specific
    const [occupation, setOccupation] = useState('');
    const [workplace, setWorkplace] = useState('');
    const [relationship, setRelationship] = useState('');
    const [linkedStudentId, setLinkedStudentId] = useState('');
    
    // RegOperator specific (for admin creation)
    const [loginId, setLoginId] = useState('');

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
        setName(''); setEmail(''); setPassword(''); setInitialPayment(0); setAddress('');
        if (photoPreview) URL.revokeObjectURL(photoPreview);
        setPhoto(null); setPhotoPreview(null);
        setStudentGrade(''); setPreviousSchool(''); setStudentDocs({ birthCertificate: false, previousGrades: false, healthRecord: false });
        setDateOfBirth(''); setStudentAge(''); setAdditionalInfo(''); setApplicationLetter(null); setOtherDocument(null);
        setDegree(''); setExperience(5); setSubjects(''); setGradesAssigned(''); setTeacherAge(30); setCv(null); setTeacherAppLetter(null);
        setJobTitle(''); setCredentials('');
        setOccupation(''); setWorkplace(''); setRelationship(''); setLinkedStudentId('');
        setLoginId('');
    };

    const generateUniqueId = (role: User['role']) => {
        const prefix = { student: 'S', teacher: 'T', parent: 'P', staff: 'STF', regOperator: 'RO' }[role] || 'U';
        return `${prefix}${Date.now().toString().slice(-6)}`;
    };

    const handleSubmit = async (role: User['role']) => {
        const documents: UserDocument[] = [];
        if (cv) documents.push({ name: cv.name, url: '#', category: 'cv' });
        if (applicationLetter) documents.push({ name: applicationLetter.name, url: '#', category: 'application_letter' });
        if (teacherAppLetter) documents.push({ name: teacherAppLetter.name, url: '#', category: 'application_letter' });
        if (otherDocument) documents.push({ name: otherDocument.name, url: '#', category: 'other_document' });
        if (studentDocs.birthCertificate) documents.push({ name: 'Birth Certificate', url: '#', category: 'birth_certificate' });
        if (studentDocs.previousGrades) documents.push({ name: 'Previous Grades', url: '#', category: 'previous_grades' });
        if (studentDocs.healthRecord) documents.push({ name: 'Health Record', url: '#', category: 'health_record' });

        // Extract first and last name
        const nameParts = name.trim().split(' ');
        const firstName = nameParts[0] || name;
        const lastName = nameParts.slice(1).join(' ') || nameParts[0];

        // Store the photo file for upload and prepare role-specific data
        const newUser: User = {
            id: generateUniqueId(role),
            name,
            firstName,
            lastName,
            email,
            password,
            role,
            status: 'Active',
            lastLogin: new Date().toISOString(),
            avatar: photoPreview || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=150&background=random`,
            photoFile: photo, // Pass the actual file for upload
            address,
            documents,
            // Student-specific fields
            ...(role === 'student' && {
                grade: Number(studentGrade),
                previousSchool,
                dateOfBirth,
                age: Number(studentAge),
                additionalInfo
            }),
            // Teacher-specific fields (PERMANENTLY ASSIGNED)
            ...(role === 'teacher' && {
                degree,
                experience: Number(experience),
                age: Number(teacherAge),
                subjects: subjects.split(',').map(s => s.trim()).filter(Boolean), // Permanent subject assignment
                gradesAssigned: gradesAssigned.split(',').map(g => parseInt(g.trim(), 10)).filter(g => !isNaN(g)) // Permanent class assignment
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
                linkedStudentId, // Primary child
                childrenIds: linkedStudentId ? [linkedStudentId] : [] // Support for multiple children
            }),
            // Registration Operator fields
            ...(role === 'regOperator' && {
                loginId,
                operatorPermissions: ['create_users', 'view_payments', 'manage_students'] // Default permissions
            }),
        };
        
        console.log('Creating user with data:', newUser);
        onAddUser(newUser, initialPayment);
        resetForm();
    };

    const FileInput: React.FC<{label: string, file: File | null, setFile: (file: File | null) => void, id: string}> = ({ label, file, setFile, id }) => (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">{label}</label>
            <div className="flex items-center">
                <label htmlFor={id} className="cursor-pointer bg-white dark:bg-neutral-700 py-2 px-3 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-sm text-sm leading-4 font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-600">
                    <span>{file ? 'Change file' : 'Choose file'}</span>
                    <input id={id} name={id} type="file" className="sr-only" onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)} />
                </label>
                {file && <span className="ml-3 text-sm text-neutral-500 truncate">{file.name}</span>}
            </div>
        </div>
    );

    const renderStudentForm = () => (
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit('student'); }} className="space-y-4 p-2">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input label="Grade" type="number" value={studentGrade} onChange={(e) => setStudentGrade(e.target.value === '' ? '' : Number(e.target.value))} required />
                <Input label="Date of Birth" type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} />
                <Input label="Age" type="number" value={studentAge} onChange={(e) => setStudentAge(e.target.value === '' ? '' : Number(e.target.value))} />
            </div>
            <Input label="Address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, Anytown, USA" />
            <Input label="Previous School (Optional)" value={previousSchool} onChange={(e) => setPreviousSchool(e.target.value)} />
            <Textarea label="Additional Information" value={additionalInfo} onChange={(e) => setAdditionalInfo(e.target.value)} rows={3} placeholder="e.g., allergies, special needs, etc." />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">Documents Checklist</label>
                    <div className="space-y-2 p-3 bg-neutral-50 dark:bg-neutral-900/50 rounded-lg border border-neutral-200 dark:border-neutral-700">
                        {Object.keys(studentDocs).map((docKey) => (
                            <label key={docKey} className="flex items-center">
                                <input type="checkbox" checked={studentDocs[docKey as keyof typeof studentDocs]} onChange={() => setStudentDocs(prev => ({...prev, [docKey]: !prev[docKey]}))} className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"/>
                                <span className="ml-2 text-sm text-neutral-600 dark:text-neutral-300">{docKey.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</span>
                            </label>
                        ))}
                    </div>
                </div>
                 <div className="space-y-4">
                    <FileInput label="Application Letter" file={applicationLetter} setFile={setApplicationLetter} id="student-app-letter" />
                    <FileInput label="Other Supporting Document" file={otherDocument} setFile={setOtherDocument} id="student-other-doc" />
                </div>
            </div>
             <Input label="Initial Payment ($)" type="number" value={initialPayment} onChange={(e) => setInitialPayment(Number(e.target.value))} />
            <div className="flex justify-end pt-2"><Button type="submit">Register Student</Button></div>
        </form>
    );

    const renderTeacherForm = () => (
         <form onSubmit={(e) => { e.preventDefault(); handleSubmit('teacher'); }} className="space-y-4 p-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Degree" value={degree} onChange={(e) => setDegree(e.target.value)} placeholder="e.g., M.Sc. in Physics" />
                <Input label="Years of Experience" type="number" value={experience} onChange={(e) => setExperience(e.target.value === '' ? '' : Number(e.target.value))} />
                <Input label="Age" type="number" value={teacherAge} onChange={(e) => setTeacherAge(e.target.value === '' ? '' : Number(e.target.value))} />
                <Input label="Subjects (comma-separated)" value={subjects} onChange={(e) => setSubjects(e.target.value)} placeholder="e.g., Physics, Mathematics" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, Anytown, USA" />
                <Input label="Assigned Grades (comma-separated)" value={gradesAssigned} onChange={(e) => setGradesAssigned(e.target.value)} placeholder="e.g., 10, 11, 12" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FileInput label="CV / Resume" file={cv} setFile={setCv} id="teacher-cv" />
                <FileInput label="Application Letter" file={teacherAppLetter} setFile={setTeacherAppLetter} id="teacher-app-letter" />
            </div>
            <Input label="Initial Payment ($)" type="number" value={initialPayment} onChange={(e) => setInitialPayment(Number(e.target.value))} />
            <div className="flex justify-end pt-2"><Button type="submit">Register Teacher</Button></div>
        </form>
    );
    
    const renderStaffForm = () => (
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit('staff'); }} className="space-y-4 p-2">
            <Input label="Job Title" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g., Librarian, Janitor" required/>
            <Input label="Address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, Anytown, USA" />
            <Textarea label="Credentials / Experience" value={credentials} onChange={(e) => setCredentials(e.target.value)} rows={3} placeholder="e.g., Masters in Library Science, 5+ years experience" />
             <div className="flex justify-end pt-2"><Button type="submit">Add Staff Member</Button></div>
        </form>
    );

    const renderParentForm = () => (
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit('parent'); }} className="space-y-4 p-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Occupation" value={occupation} onChange={(e) => setOccupation(e.target.value)} placeholder="e.g., Software Engineer" />
                <Input label="Workplace" value={workplace} onChange={(e) => setWorkplace(e.target.value)} placeholder="e.g., Google Inc." />
                <Input label="Relationship to Child" value={relationship} onChange={(e) => setRelationship(e.target.value)} placeholder="e.g., Mother, Guardian" />
                <Input label="Link to Student ID" value={linkedStudentId} onChange={(e) => setLinkedStudentId(e.target.value)} placeholder="e.g., S16972..." />
            </div>
            <Input label="Address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, Anytown, USA" />
            <Input label="Initial Payment ($)" type="number" value={initialPayment} onChange={(e) => setInitialPayment(Number(e.target.value))} />
            <div className="flex justify-end pt-2"><Button type="submit">Register Parent</Button></div>
        </form>
    );

    const renderRegOperatorForm = () => (
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit('regOperator'); }} className="space-y-4 p-2">
            <Input label="Login ID" value={loginId} onChange={e => setLoginId(e.target.value)} required />
            <Input label="Address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, Anytown, USA" />
            <div className="flex justify-end pt-2"><Button type="submit">Create Operator Account</Button></div>
        </form>
    );

    const tabs = currentUserRole === 'admin' 
        ? ['Student', 'Teacher', 'Parent', 'Staff', 'Registration Operator']
        : ['Student', 'Teacher', 'Parent', 'Staff'];

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Register New User" size="3xl">
            <div className="p-2 grid grid-cols-1 md:grid-cols-3 gap-6 border-b border-neutral-200 dark:border-neutral-700 pb-6 mb-4">
                <div className="md:col-span-1 flex flex-col items-center justify-center">
                    <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">User Photo</label>
                    <div className="w-32 h-32 rounded-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center overflow-hidden mb-2">
                        {photoPreview ? (
                            <img src={photoPreview} alt="User photo preview" className="w-full h-full object-cover" />
                        ) : (
                            <UserIcon className="w-16 h-16 text-neutral-400" />
                        )}
                    </div>
                    <label htmlFor="photo-upload" className="cursor-pointer bg-white dark:bg-neutral-700 py-1 px-3 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-sm text-sm font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-600">
                        <span>Upload Photo</span>
                        <input id="photo-upload" name="photo-upload" type="file" className="sr-only" onChange={handlePhotoChange} accept="image/*" />
                    </label>
                </div>
                <div className="md:col-span-2 space-y-4 pt-8">
                    <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
                    <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="User login password" />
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