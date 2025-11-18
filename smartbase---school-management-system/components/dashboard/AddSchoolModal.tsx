
import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { School } from '../../types';
import Textarea from '../ui/Textarea';

interface AddSchoolModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSchool: (school: School) => void;
}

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


const AddSchoolModal: React.FC<AddSchoolModalProps> = ({ isOpen, onClose, onAddSchool }) => {
    const [name, setName] = useState('');
    const [principal, setPrincipal] = useState('');
    const [address, setAddress] = useState('');
    const [contactNumber, setContactNumber] = useState('');
    const [proprietor, setProprietor] = useState('');
    const [dateFounded, setDateFounded] = useState('');
    const [motto, setMotto] = useState('');
    const [foundation, setFoundation] = useState('');
    const [accreditationDoc, setAccreditationDoc] = useState<File | null>(null);
    const [registrationDoc, setRegistrationDoc] = useState<File | null>(null);
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string>('');

    useEffect(() => {
        // Cleanup object URL on unmount
        return () => {
            if (logoPreview) {
                URL.revokeObjectURL(logoPreview);
            }
        };
    }, [logoPreview]);

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (logoPreview) {
            URL.revokeObjectURL(logoPreview);
        }
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setLogoFile(file);
            setLogoPreview(URL.createObjectURL(file));
        } else {
            setLogoFile(null);
            setLogoPreview('');
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const schoolId = `SCH-${Date.now().toString().slice(-4)}`;
        const newSchool: School = {
            id: schoolId,
            name,
            // FIX: Added 'logo' property to the School object to satisfy the type requirement.
            logo: logoPreview || `https://picsum.photos/seed/${schoolId}/100/100`,
            principal,
            address,
            contactNumber,
            proprietor,
            dateFounded,
            motto,
            foundation,
            studentCount: 0,
            teacherCount: 0,
            status: 'Active',
            documents: {
                accreditation: accreditationDoc,
                registration: registrationDoc,
            }
        };
        onAddSchool(newSchool);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Register New School" size="2xl">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center space-x-6">
                    <img src={logoPreview || 'https://via.placeholder.com/100'} alt="Logo Preview" className="w-24 h-24 rounded-lg object-cover bg-neutral-200 dark:bg-neutral-700" />
                    <div>
                        <label htmlFor="school-logo-upload" className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">School Logo</label>
                        <div className="flex items-center">
                            <label htmlFor="school-logo-upload" className="cursor-pointer bg-white dark:bg-neutral-700 py-2 px-3 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-sm text-sm leading-4 font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-600">
                                <span>{logoFile ? 'Change file' : 'Choose file'}</span>
                                <input id="school-logo-upload" name="school-logo-upload" type="file" className="sr-only" onChange={handleLogoChange} accept="image/*" />
                            </label>
                            {logoFile && <span className="ml-3 text-sm text-neutral-500 truncate">{logoFile.name}</span>}
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="School Name" value={name} onChange={e => setName(e.target.value)} required />
                    <Input label="Principal's Name" value={principal} onChange={e => setPrincipal(e.target.value)} required />
                </div>
                <Input label="School Address" value={address} onChange={e => setAddress(e.target.value)} required />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Contact Number" value={contactNumber} onChange={e => setContactNumber(e.target.value)} required />
                    <Input label="Date of Founding" type="date" value={dateFounded} onChange={e => setDateFounded(e.target.value)} required />
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Proprietor's Name" value={proprietor} onChange={e => setProprietor(e.target.value)} />
                    <Input label="School Motto" value={motto} onChange={e => setMotto(e.target.value)} />
                </div>
                <Textarea label="School Foundation / Mission" value={foundation} onChange={e => setFoundation(e.target.value)} rows={3} />

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <FileInput label="Accreditation Document" file={accreditationDoc} setFile={setAccreditationDoc} id="accreditation-doc" />
                    <FileInput label="Registration Document" file={registrationDoc} setFile={setRegistrationDoc} id="registration-doc" />
                </div>

                <div className="flex justify-end pt-4">
                    <Button type="button" variant="secondary" onClick={onClose} className="mr-2">Cancel</Button>
                    <Button type="submit">Add School</Button>
                </div>
            </form>
        </Modal>
    );
};

export default AddSchoolModal;