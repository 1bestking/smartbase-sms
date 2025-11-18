import React, { useState } from 'react';
import Card from '../ui/Card';
import DataTable, { Column } from '../ui/DataTable';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { School } from '../types';
import { PencilSquareIcon } from '../icons/PencilSquareIcon';
import { BuildingOfficeIcon } from '../icons/BuildingOfficeIcon';
import { TrashIcon } from '../icons/TrashIcon';
import { LockClosedIcon } from '../icons/LockClosedIcon';
import { LockOpenIcon } from '../icons/LockOpenIcon';
import SchoolFormModal from './SchoolFormModal';

interface ManageSchoolsProps {
    schools: School[];
    setSchools: React.Dispatch<React.SetStateAction<School[]>>;
}

const ManageSchools: React.FC<ManageSchoolsProps> = ({ schools, setSchools }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [schoolToEdit, setSchoolToEdit] = useState<School | null>(null);
  
  const handleAddNew = () => {
    setSchoolToEdit(null);
    setIsModalOpen(true);
  };
  
  const handleEdit = (school: School) => {
    setSchoolToEdit(school);
    setIsModalOpen(true);
  };
  
  const handleDelete = (schoolId: string) => {
    if (window.confirm('Are you sure you want to delete this school? This action cannot be undone.')) {
      setSchools(schools.filter(s => s.id !== schoolId));
    }
  };
  
  const handleToggleBlock = (school: School) => {
    const newStatus = school.status === 'Blocked' ? 'Active' : 'Blocked';
    setSchools(schools.map(s => s.id === school.id ? { ...s, status: newStatus } : s));
  };
  
  const handleSaveSchool = (schoolToSave: School) => {
    const exists = schools.some(s => s.id === schoolToSave.id);
    if (exists) {
      setSchools(schools.map(s => s.id === schoolToSave.id ? schoolToSave : s));
    } else {
      setSchools(prev => [schoolToSave, ...prev]);
    }
    setIsModalOpen(false);
  };

  const columns: Column<School>[] = [
    {
      header: 'School Name',
      accessor: (school) => (
        <div className="flex items-center">
            <img src={school.logo} alt={`${school.name} logo`} className="w-10 h-10 rounded-md mr-4 object-cover" />
            <div>
                <p className="font-medium text-neutral-800 dark:text-neutral-100">{school.name}</p>
                <p className="text-xs text-neutral-500">{school.id}</p>
            </div>
        </div>
      ),
      sortable: false,
    },
    {
      header: 'Principal',
      accessor: 'principal',
      sortable: true,
    },
    {
      header: 'Students',
      accessor: 'studentCount',
      sortable: true,
    },
    {
      header: 'Teachers',
      accessor: 'teacherCount',
      sortable: true,
    },
    {
      header: 'Status',
      accessor: (school: School) => (
        <Badge color={school.status === 'Active' ? 'success' : school.status === 'Blocked' ? 'error' : 'secondary'}>{school.status}</Badge>
      ),
      sortable: false,
    },
    {
      header: 'Actions',
      accessor: (school: School) => (
        <div className="flex space-x-1">
          <Button variant="ghost" size="sm" onClick={() => handleEdit(school)} title="Edit School"><PencilSquareIcon className="w-4 h-4" /></Button>
          <Button variant="ghost" size="sm" onClick={() => handleToggleBlock(school)} title={school.status === 'Blocked' ? 'Unblock School' : 'Block School'}>
            {school.status === 'Blocked' ? <LockOpenIcon className="w-4 h-4 text-emerald-500" /> : <LockClosedIcon className="w-4 h-4 text-amber-500" />}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleDelete(school.id)} title="Delete School"><TrashIcon className="w-4 h-4 text-red-500" /></Button>
        </div>
      ),
      sortable: false,
    },
  ];

  return (
    <>
      <SchoolFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveSchool}
        school={schoolToEdit}
      />
      <Card className="p-6">
        <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center">
              <BuildingOfficeIcon className="w-6 h-6 mr-3 text-primary-500" />
              School Management
            </h2>
            <p className="text-neutral-500 dark:text-neutral-400 mt-1">
              Add, edit, and manage all schools in the system.
            </p>
          </div>
          <Button onClick={handleAddNew}>Add New School</Button>
        </div>
        <DataTable columns={columns} data={schools} />
      </Card>
    </>
  );
};

export default ManageSchools;
