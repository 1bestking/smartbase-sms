import React from 'react';
import Modal from '../ui/Modal';
import { User } from '../../types';
import Badge from '../ui/Badge';
import { DocumentTextIcon } from '../icons/DocumentTextIcon';
import { downloadFile } from '../../utils/fileDownload';
import { toast } from 'react-hot-toast';

interface UserDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

const DetailItem: React.FC<{ label: string; value?: string | number | null | string[] }> = ({ label, value }) => {
    if (!value || (Array.isArray(value) && value.length === 0)) return null;
    return (
        <div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{label}</p>
            <p className="font-medium text-neutral-800 dark:text-neutral-100">{Array.isArray(value) ? value.join(', ') : value}</p>
        </div>
    );
};


const UserDetailModal: React.FC<UserDetailModalProps> = ({ isOpen, onClose, user }) => {
    const handleDownloadDocument = async (doc: { name: string; url: string; category: string }) => {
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

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="User Details" size="2xl">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <div className="flex-shrink-0 flex flex-col items-center w-full sm:w-1/3">
                    <img src={user.avatar} alt={user.name} className="w-24 h-24 rounded-full mb-2 ring-4 ring-primary-200 dark:ring-primary-800" />
                    <h3 className="text-xl font-bold text-center">{user.name}</h3>
                    <p className="text-neutral-500 dark:text-neutral-400 text-center break-all">{user.email}</p>
                    <div className="mt-2 flex items-center gap-2 flex-wrap justify-center">
                         <Badge color={user.status === 'Active' ? 'success' : user.status === 'Blocked' ? 'error' : 'secondary'}>{user.status}</Badge>
                         <Badge color="primary">{user.role.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</Badge>
                    </div>
                </div>
                <div className="w-full sm:w-2/3 border-t sm:border-t-0 sm:border-l border-neutral-200 dark:border-neutral-700 pt-4 sm:pt-0 sm:pl-6">
                    <h4 className="font-semibold mb-2 text-neutral-700 dark:text-neutral-200">User Information</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <DetailItem label="User ID" value={user.id} />
                        <DetailItem label="Last Login" value={new Date(user.lastLogin).toLocaleString()} />
                        <DetailItem label="Address" value={user.address} />
                        <DetailItem label="Age" value={user.age} />
                        
                        {/* Role Specific */}
                        <DetailItem label="Previous School" value={user.previousSchool} />
                        <DetailItem label="Date of Birth" value={user.dateOfBirth} />
                        <DetailItem label="Linked Student ID" value={user.linkedStudentId} />
                        <DetailItem label="Degree" value={user.degree} />
                        <DetailItem label="Experience" value={user.experience ? `${user.experience} years` : null} />
                        <DetailItem label="Subjects" value={user.subjects} />
                        <DetailItem label="Occupation" value={user.occupation} />
                        <DetailItem label="Workplace" value={user.workplace} />
                        <DetailItem label="Relationship" value={user.relationship} />
                        <DetailItem label="Job Title" value={user.jobTitle} />
                        <DetailItem label="Credentials" value={user.credentials} />
                    </div>
                     {user.additionalInfo && (
                        <div className="mt-4">
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">Additional Information</p>
                            <p className="text-sm font-medium p-2 bg-neutral-100 dark:bg-neutral-700/50 rounded-md">{user.additionalInfo}</p>
                        </div>
                    )}
                    {user.documents && user.documents.length > 0 && (
                        <div className="mt-4">
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-1">Documents</p>
                             <ul className="space-y-1">
                                {user.documents.map((doc, index) => (
                                    <li key={index} className="flex items-center text-sm p-2 rounded-md bg-neutral-100 dark:bg-neutral-700/50 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors cursor-pointer">
                                        <DocumentTextIcon className="w-4 h-4 mr-2 text-primary-500 flex-shrink-0" />
                                        <button 
                                            onClick={() => handleDownloadDocument(doc)}
                                            className="font-medium hover:underline truncate text-left flex-1"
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
                        </div>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default UserDetailModal;
