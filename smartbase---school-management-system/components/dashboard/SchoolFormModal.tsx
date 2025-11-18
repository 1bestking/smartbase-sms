
import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { School } from '../../types';
import Textarea from '../ui/Textarea';

interface SchoolFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (school: School) => void;
  school: School | null;
}

const FileInput: React.FC<{label: string, file: File | null, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, id: string}> = ({ label, file, onChange, id }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">{label}</label>
        <div className="flex items-center">
            <label htmlFor={id} className="cursor-pointer bg-white dark:bg-neutral-700 py-2 px-3 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-sm text-sm leading-4 font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-600">
                <span>{file ? 'Change file' : 'Choose file'}</span>
                <input id={id} name={id} type="file" className="sr-only" onChange={onChange} accept="image/*" />
            </label>
            {file && <span className="ml-3 text-sm text-neutral-500 truncate">{file.name}</span>}
        </div>
    </div>
);


const SchoolFormModal: React.FC<SchoolFormModalProps> = ({ isOpen, onClose, onSave, school }) => {
    const [formData, setFormData] = useState<Partial<School>>({});
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string>('');

    useEffect(() => {
        if (school) {
            setFormData(school);
            setLogoPreview(school.logo);
        } else {
            setFormData({
                name: '',
                principal: '',
                address: '',
                contactNumber: '',
                proprietor: '',
                dateFounded: '',
                motto: '',
                foundation: '',
            });
            setLogoPreview('');
        }
        setLogoFile(null); // Reset file input on open
    }, [school, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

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
            setLogoPreview(school?.logo || '');
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const schoolData: School = {
            id: school ? school.id : `SCH-${Date.now().toString().slice(-4)}`,
            name: formData.name || '',
            principal: formData.principal || '',
            studentCount: school ? school.studentCount : 0,
            teacherCount: school ? school.teacherCount : 0,
            status: school ? school.status : 'Active',
            logo: logoPreview,
            address: formData.address,
            contactNumber: formData.contactNumber,
            dateFounded: formData.dateFounded,
            motto: formData.motto,
            proprietor: formData.proprietor,
            foundation: formData.foundation,
        };
        onSave(schoolData);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={school ? 'Edit School' : 'Register New School'} size="2xl">
            <form onSubmit={handleSubmit} className="space-y-4">
                 <div className="flex items-center space-x-6">
                    <img src={logoPreview || 'https://via.placeholder.com/100'} alt="Logo Preview" className="w-24 h-24 rounded-lg object-cover bg-neutral-200 dark:bg-neutral-700" />
                    <FileInput label="School Logo" file={logoFile} onChange={handleLogoChange} id="school-logo-upload" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="School Name" name="name" value={formData.name} onChange={handleChange} required />
                    <Input label="Principal's Name" name="principal" value={formData.principal} onChange={handleChange} required />
                </div>
                <Input label="School Address" name="address" value={formData.address} onChange={handleChange} required />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Contact Number" name="contactNumber" value={formData.contactNumber} onChange={handleChange} required />
                    <Input label="Date of Founding" name="dateFounded" type="date" value={formData.dateFounded} onChange={handleChange} required />
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Proprietor's Name" name="proprietor" value={formData.proprietor} onChange={handleChange} />
                    <Input label="School Motto" name="motto" value={formData.motto} onChange={handleChange} />
                </div>
                <Textarea label="School Foundation / Mission" name="foundation" value={formData.foundation} onChange={handleChange} rows={3} />

                <div className="flex justify-end pt-4">
                    <Button type="button" variant="secondary" onClick={onClose} className="mr-2">Cancel</Button>
                    <Button type="submit">Save School</Button>
                </div>
            </form>
        </Modal>
    );
};

export default SchoolFormModal;
