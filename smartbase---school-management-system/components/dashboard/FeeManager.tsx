import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { FeeDefinition } from '../../types';
import { PlusCircleIcon } from '../icons/PlusCircleIcon';
import { DocumentTextIcon } from '../icons/DocumentTextIcon';
import FeeFormModal from './FeeFormModal';
import { PencilSquareIcon } from '../icons/PencilSquareIcon';
import { TrashIcon } from '../icons/TrashIcon';

interface FeeManagerProps {
    feeDefinitions: FeeDefinition[];
    setFeeDefinitions: React.Dispatch<React.SetStateAction<FeeDefinition[]>>;
}

const FeeManager: React.FC<FeeManagerProps> = ({ feeDefinitions, setFeeDefinitions }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [feeToEdit, setFeeToEdit] = useState<FeeDefinition | null>(null);

    const handleAddNew = () => {
        setFeeToEdit(null);
        setIsModalOpen(true);
    };

    const handleEdit = (fee: FeeDefinition) => {
        setFeeToEdit(fee);
        setIsModalOpen(true);
    };

    const handleDelete = (feeId: string) => {
        if (window.confirm('Are you sure you want to delete this fee definition?')) {
            setFeeDefinitions(prev => prev.filter(f => f.id !== feeId));
        }
    };

    const handleSave = (fee: FeeDefinition) => {
        const exists = feeDefinitions.some(f => f.id === fee.id);
        if (exists) {
            setFeeDefinitions(prev => prev.map(f => f.id === fee.id ? fee : f));
        } else {
            setFeeDefinitions(prev => [...prev, fee]);
        }
        setIsModalOpen(false);
    };
    
    return (
        <>
            <FeeFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} fee={feeToEdit} />
            <Card className="p-0 overflow-hidden">
                <div className="p-6 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center">
                            <DocumentTextIcon className="w-6 h-6 mr-3 text-primary-500" />
                            Fee Management
                        </h2>
                        <p className="text-neutral-500 dark:text-neutral-400 mt-1">
                            Define standard school fees and their amounts.
                        </p>
                    </div>
                    <Button onClick={handleAddNew}>
                        <PlusCircleIcon className="w-5 h-5 mr-2" />
                        Add New Fee
                    </Button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-neutral-500 dark:text-neutral-400">
                        <thead className="text-xs text-neutral-700 uppercase bg-neutral-50 dark:bg-neutral-700 dark:text-neutral-300">
                            <tr>
                                <th className="px-6 py-3">Fee Title</th>
                                <th className="px-6 py-3">Amount</th>
                                <th className="px-6 py-3">Applicable Grades</th>
                                <th className="px-6 py-3">Description</th>
                                <th className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {feeDefinitions.map(fee => (
                                <tr key={fee.id} className="bg-white dark:bg-neutral-800 border-b dark:border-neutral-700">
                                    <td className="px-6 py-4 font-medium text-neutral-800 dark:text-neutral-100">{fee.title}</td>
                                    <td className="px-6 py-4 font-semibold">${fee.amount.toFixed(2)}</td>
                                    <td className="px-6 py-4 capitalize">{Array.isArray(fee.applicableGrades) ? fee.applicableGrades.join(', ') : fee.applicableGrades}</td>
                                    <td className="px-6 py-4">{fee.description}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex space-x-1">
                                            <Button variant="ghost" size="sm" onClick={() => handleEdit(fee)}><PencilSquareIcon className="w-4 h-4" /></Button>
                                            <Button variant="ghost" size="sm" onClick={() => handleDelete(fee.id)}><TrashIcon className="w-4 h-4 text-red-500" /></Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </>
    );
};

export default FeeManager;