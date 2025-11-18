import React, { useState, useMemo } from 'react';
import { User } from '../../types';
import Card from '../ui/Card';
import Tabs from '../ui/Tabs';
import Input from '../ui/Input';
import { ArchiveBoxIcon } from '../icons/ArchiveBoxIcon';
import { DocumentTextIcon } from '../icons/DocumentTextIcon';
import { downloadFile } from '../../utils/fileDownload';
import { toast } from 'react-hot-toast';

interface DocumentManagerProps {
  allUsers: User[];
}

const DocumentManager: React.FC<DocumentManagerProps> = ({ allUsers }) => {
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [studentSearch, setStudentSearch] = useState('');
    const [teacherSearch, setTeacherSearch] = useState('');

    const handleDownloadDocument = async (doc: { name: string; url: string; category?: string }) => {
        try {
            toast.loading('Downloading document...');
            await downloadFile(doc.url, doc.name);
            toast.dismiss();
            toast.success(`Downloaded ${doc.name}`);
        } catch (error) {
            toast.dismiss();
            console.error('Download error:', error);
            toast.error('Failed to download document');
        }
    };

    const studentsWithDocs = useMemo(() => 
        allUsers.filter(u => u.role === 'student' && u.name.toLowerCase().includes(studentSearch.toLowerCase()))
    , [allUsers, studentSearch]);

    const teachersAndStaffWithDocs = useMemo(() => 
        allUsers.filter(u => (u.role === 'teacher' || u.role === 'staff') && u.name.toLowerCase().includes(teacherSearch.toLowerCase()))
    , [allUsers, teacherSearch]);
    
    const UserList: React.FC<{users: User[]}> = ({ users }) => (
        <ul className="space-y-1 h-full overflow-y-auto">
            {users.map(user => (
                <li key={user.id}>
                    <button 
                        onClick={() => setSelectedUser(user)}
                        className={`w-full text-left p-2 rounded-md flex items-center space-x-3 ${selectedUser?.id === user.id ? 'bg-primary-100 dark:bg-primary-900/50' : 'hover:bg-neutral-100 dark:hover:bg-neutral-700/50'}`}
                    >
                        <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" />
                        <div>
                            <p className="text-sm font-medium">{user.name}</p>
                            <p className="text-xs text-neutral-500">{user.role}</p>
                        </div>
                    </button>
                </li>
            ))}
        </ul>
    );
    
    return (
        <Card className="p-6">
            <div className="flex items-center mb-6">
                <ArchiveBoxIcon className="w-8 h-8 text-primary-500 mr-4" />
                <div>
                    <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">Document Repository</h2>
                    <p className="text-neutral-500 dark:text-neutral-400 mt-1">
                        Find and review all uploaded user documents.
                    </p>
                </div>
            </div>
            
            <Tabs tabs={['Student Documents', 'Teacher & Staff Documents']}>
                {(activeTab) => (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[60vh]">
                        <div className="md:col-span-1 border-r dark:border-neutral-700 pr-4 flex flex-col">
                           {activeTab === 'Student Documents' && (
                                <>
                                    <Input placeholder="Search students..." value={studentSearch} onChange={e => setStudentSearch(e.target.value)} className="mb-4" />
                                    <UserList users={studentsWithDocs} />
                                </>
                           )}
                           {activeTab === 'Teacher & Staff Documents' && (
                                <>
                                    <Input placeholder="Search teachers/staff..." value={teacherSearch} onChange={e => setTeacherSearch(e.target.value)} className="mb-4" />
                                    <UserList users={teachersAndStaffWithDocs} />
                                </>
                           )}
                        </div>

                        <div className="md:col-span-2">
                           {selectedUser ? (
                                <div>
                                    <div className="flex items-center mb-4">
                                        <img src={selectedUser.avatar} alt={selectedUser.name} className="w-12 h-12 rounded-full mr-4" />
                                        <div>
                                            <h3 className="text-lg font-bold">{selectedUser.name}</h3>
                                            <p className="text-neutral-500">{selectedUser.email}</p>
                                        </div>
                                    </div>
                                    <h4 className="font-semibold mt-6 mb-2">Uploaded Documents:</h4>
                                    {selectedUser.documents && selectedUser.documents.length > 0 ? (
                                        <ul className="space-y-2">
                                            {selectedUser.documents.map((doc, index) => (
                                                <li key={index} className="flex items-center p-3 rounded-md bg-neutral-100 dark:bg-neutral-800/50 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors cursor-pointer">
                                                    <DocumentTextIcon className="w-5 h-5 mr-3 text-primary-500 flex-shrink-0" />
                                                    <button
                                                        onClick={() => handleDownloadDocument(doc)}
                                                        className="text-sm font-medium hover:underline text-left flex-1 truncate"
                                                        title={`Download ${doc.name}`}
                                                    >
                                                        {doc.name}
                                                    </button>
                                                    {doc.category && (
                                                        <span className="text-xs text-neutral-500 dark:text-neutral-400 ml-2">
                                                            ({doc.category})
                                                        </span>
                                                    )}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-sm text-neutral-500 text-center py-8">No documents found for this user.</p>
                                    )}
                                </div>
                           ) : (
                            <div className="flex items-center justify-center h-full text-neutral-500">
                                <p>Select a user to view their documents.</p>
                            </div>
                           )}
                        </div>
                    </div>
                )}
            </Tabs>
        </Card>
    );
};

export default DocumentManager;