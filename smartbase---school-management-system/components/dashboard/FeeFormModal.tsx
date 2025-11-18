import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { FeeDefinition } from '../../types';

interface FeeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (fee: FeeDefinition) => void;
  fee: FeeDefinition | null;
}

const FeeFormModal: React.FC<FeeFormModalProps> = ({ isOpen, onClose, onSave, fee }) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [description, setDescription] = useState('');
  const [grades, setGrades] = useState('all');

  useEffect(() => {
    if (fee) {
      setTitle(fee.title);
      setAmount(fee.amount);
      setDescription(fee.description || '');
      setGrades(Array.isArray(fee.applicableGrades) ? fee.applicableGrades.join(', ') : 'all');
    } else {
      setTitle('');
      setAmount('');
      setDescription('');
      setGrades('all');
    }
  }, [fee, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && amount !== '') {
      const parsedGrades = grades.toLowerCase().trim() === 'all'
        ? 'all'
        : grades.split(',').map(g => parseInt(g.trim(), 10)).filter(g => !isNaN(g));

      const newFee: FeeDefinition = {
        id: fee ? fee.id : `fee-def-${Date.now()}`,
        title,
        amount: Number(amount),
        description,
        applicableGrades: parsedGrades,
      };
      onSave(newFee);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={fee ? 'Edit Fee Definition' : 'Add New Fee'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Fee Title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Tuition Fee" required />
        <Input label="Amount ($)" type="number" value={amount} onChange={e => setAmount(e.target.value === '' ? '' : Number(e.target.value))} required />
        <Input label="Description (Optional)" value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g., Annual tuition fee" />
        <Input 
          label="Applicable Grades" 
          value={grades} 
          onChange={e => setGrades(e.target.value)} 
          placeholder="e.g., 9, 10, 11 or 'all'" 
          required 
        />
        <div className="flex justify-end pt-2">
            <Button type="button" variant="secondary" onClick={onClose} className="mr-2">Cancel</Button>
            <Button type="submit">Save Fee</Button>
        </div>
      </form>
    </Modal>
  );
};

export default FeeFormModal;