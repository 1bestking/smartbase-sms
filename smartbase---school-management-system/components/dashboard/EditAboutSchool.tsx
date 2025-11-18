
import React, { useState } from 'react';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import { SchoolProfile } from '../../types';
import { BuildingLibraryIcon } from '../icons/BuildingLibraryIcon';

interface EditAboutSchoolProps {
  profile: SchoolProfile;
  setProfile: React.Dispatch<React.SetStateAction<SchoolProfile>>;
}

const EditAboutSchool: React.FC<EditAboutSchoolProps> = ({ profile, setProfile }) => {
  const [formData, setFormData] = useState(profile);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePrincipalChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
        ...prev,
        principal: {
            ...(prev.principal || {}),
            [name]: value
        }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile(formData);
    alert('School profile updated successfully!');
  };

  return (
    <Card className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center mb-6">
        <BuildingLibraryIcon className="w-8 h-8 text-primary-500 mr-4" />
        <div>
          <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">Edit School Profile</h2>
          <p className="text-neutral-500 dark:text-neutral-400 mt-1">
            Update the public information about your school.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="School Name" name="name" value={formData.name} onChange={handleChange} />
            <Input label="School Motto" name="motto" value={formData.motto} onChange={handleChange} />
        </div>
        <Input label="Address" name="address" value={formData.address} onChange={handleChange} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Contact Number" name="contactNumber" value={formData.contactNumber} onChange={handleChange} />
            <Input label="Email" name="email" type="email" value={formData.email} onChange={handleChange} />
            <Input label="Website" name="website" value={formData.website} onChange={handleChange} />
        </div>
        <Textarea label="Mission Statement" name="mission" value={formData.mission} onChange={handleChange} rows={4} />
        <Textarea label="Vision Statement" name="vision" value={formData.vision} onChange={handleChange} rows={4} />
        <Textarea label="School History" name="history" value={formData.history} onChange={handleChange} rows={5} />
        
        <fieldset className="p-4 border rounded-lg">
            <legend className="px-2 font-semibold">Principal's Section</legend>
            <div className="space-y-4 mt-2">
                <Input label="Principal's Name" name="name" value={formData.principal?.name || ''} onChange={handlePrincipalChange} />
                <Textarea label="Principal's Message" name="message" value={formData.principal?.message || ''} onChange={handlePrincipalChange} rows={4} />
            </div>
        </fieldset>

        <div className="flex justify-end pt-4">
          <Button type="submit">Save Changes</Button>
        </div>
      </form>
    </Card>
  );
};

export default EditAboutSchool;
