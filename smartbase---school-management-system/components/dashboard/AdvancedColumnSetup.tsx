import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import { GradeColumn } from '../../types/gradeSheetTypes';
import { PlusIcon } from '../icons/PlusIcon';
import { TrashIcon } from '../icons/TrashIcon';
import { PencilIcon } from '../icons/PencilIcon';
import { ChevronUpIcon } from '../icons/ChevronUpIcon';
import { ChevronDownIcon } from '../icons/ChevronDownIcon';

interface AdvancedColumnSetupProps {
  columns: GradeColumn[];
  onColumnsChange: (columns: GradeColumn[]) => void;
  onSave?: () => void;
}

const AdvancedColumnSetup: React.FC<AdvancedColumnSetupProps> = ({
  columns,
  onColumnsChange,
  onSave
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingColumn, setEditingColumn] = useState<GradeColumn | null>(null);
  
  const [columnForm, setColumnForm] = useState<Partial<GradeColumn>>({
    name: '',
    category: 'assignment',
    maxValue: 10,
    minValue: 0,
    weight: 10,
    isEditable: true,
    isAutoCalculated: false,
  });

  const columnCategories = [
    { value: 'assignment', label: '📝 Assignment', color: 'bg-blue-100 text-blue-700' },
    { value: 'quiz', label: '📋 Quiz', color: 'bg-purple-100 text-purple-700' },
    { value: 'test', label: '📄 Test', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'exam', label: '📚 Exam', color: 'bg-red-100 text-red-700' },
    { value: 'project', label: '🎨 Project', color: 'bg-green-100 text-green-700' },
    { value: 'attendance', label: '✅ Attendance', color: 'bg-cyan-100 text-cyan-700' },
    { value: 'custom', label: '⚙️ Custom', color: 'bg-neutral-100 text-neutral-700' },
  ];

  const openAddModal = () => {
    setColumnForm({
      name: '',
      category: 'assignment',
      maxValue: 10,
      minValue: 0,
      weight: 10,
      isEditable: true,
      isAutoCalculated: false,
    });
    setEditingColumn(null);
    setIsAddModalOpen(true);
  };

  const openEditModal = (column: GradeColumn) => {
    setColumnForm(column);
    setEditingColumn(column);
    setIsAddModalOpen(true);
  };

  const handleSaveColumn = () => {
    if (!columnForm.name || !columnForm.category) {
      alert('Please fill in all required fields');
      return;
    }

    if (columnForm.maxValue !== undefined && columnForm.maxValue <= 0) {
      alert('Maximum points must be greater than 0');
      return;
    }

    if (editingColumn) {
      // Update existing column
      const updatedColumns = columns.map(col =>
        col.id === editingColumn.id ? { ...col, ...columnForm } : col
      );
      onColumnsChange(updatedColumns);
    } else {
      // Add new column
      const newColumn: GradeColumn = {
        id: `col-${Date.now()}`,
        name: columnForm.name || '',
        category: columnForm.category,
        maxValue: columnForm.maxValue,
        minValue: columnForm.minValue || 0,
        weight: columnForm.weight || 0,
        order: columns.length + 1,
        isEditable: columnForm.isEditable !== false,
        isAutoCalculated: columnForm.isAutoCalculated || false,
      };
      onColumnsChange([...columns, newColumn]);
    }

    setIsAddModalOpen(false);
    setEditingColumn(null);
  };

  const handleDeleteColumn = (columnId: string) => {
    if (confirm('Are you sure you want to delete this column?')) {
      const updatedColumns = columns.filter(col => col.id !== columnId);
      // Reorder remaining columns
      updatedColumns.forEach((col, index) => {
        col.order = index + 1;
      });
      onColumnsChange(updatedColumns);
    }
  };

  const handleMoveColumn = (columnId: string, direction: 'up' | 'down') => {
    const currentIndex = columns.findIndex(col => col.id === columnId);
    
    if (
      (direction === 'up' && currentIndex === 0) ||
      (direction === 'down' && currentIndex === columns.length - 1)
    ) {
      return;
    }

    const newColumns = [...columns];
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    
    [newColumns[currentIndex], newColumns[targetIndex]] = [
      newColumns[targetIndex],
      newColumns[currentIndex],
    ];

    // Update order numbers
    newColumns.forEach((col, index) => {
      col.order = index + 1;
    });

    onColumnsChange(newColumns);
  };

  const getCategoryBadge = (category?: string) => {
    const cat = columnCategories.find(c => c.value === category);
    return cat ? (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${cat.color}`}>
        {cat.label}
      </span>
    ) : null;
  };

  const getTotalWeight = () => {
    return columns.reduce((sum, col) => sum + (col.weight || 0), 0);
  };

  const getTotalPoints = () => {
    return columns.reduce((sum, col) => sum + (col.maxValue || 0), 0);
  };

  return (
    <div className="space-y-4">
      {/* Header with Summary */}
      <Card className="p-4 bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900 dark:to-primary-800">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-primary-900 dark:text-primary-100">
              📊 Advanced Column Setup
            </h3>
            <p className="text-sm text-primary-700 dark:text-primary-300 mt-1">
              Define custom grade columns with specific titles and point values
            </p>
          </div>
          <Button onClick={openAddModal} size="sm">
            <PlusIcon className="w-4 h-4 mr-2" />
            Add Column
          </Button>
        </div>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-sm text-neutral-500">Total Columns</p>
          <p className="text-2xl font-bold text-primary-600">{columns.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-neutral-500">Total Points</p>
          <p className="text-2xl font-bold text-emerald-600">{getTotalPoints()}</p>
        </Card>
        <Card className={`p-4 ${getTotalWeight() === 100 ? 'bg-emerald-50' : 'bg-yellow-50'}`}>
          <p className="text-sm text-neutral-500">Total Weight</p>
          <p className="text-2xl font-bold">
            {getTotalWeight()}%
            {getTotalWeight() !== 100 && (
              <span className="text-sm text-yellow-600 ml-2">⚠ Should be 100%</span>
            )}
          </p>
        </Card>
      </div>

      {/* Columns List */}
      <Card className="p-4">
        {columns.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-neutral-500 mb-4">No columns configured yet</p>
            <Button onClick={openAddModal}>
              <PlusIcon className="w-4 h-4 mr-2" />
              Add Your First Column
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {columns
              .sort((a, b) => a.order - b.order)
              .map((column, index) => (
                <div
                  key={column.id}
                  className="flex items-center justify-between p-4 border border-neutral-200 dark:border-neutral-700 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                >
                  {/* Column Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-mono text-neutral-400">#{column.order}</span>
                      <div>
                        <h4 className="font-semibold text-neutral-800 dark:text-neutral-200">
                          {column.name}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          {getCategoryBadge(column.category)}
                          <span className="text-sm text-neutral-500">
                            Max: <span className="font-semibold">{column.maxValue} points</span>
                          </span>
                          {column.weight !== undefined && (
                            <span className="text-sm text-neutral-500">
                              Weight: <span className="font-semibold">{column.weight}%</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {/* Move Up/Down */}
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => handleMoveColumn(column.id, 'up')}
                        disabled={index === 0}
                        className="p-1 text-neutral-500 hover:text-primary-600 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Move Up"
                      >
                        <ChevronUpIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleMoveColumn(column.id, 'down')}
                        disabled={index === columns.length - 1}
                        className="p-1 text-neutral-500 hover:text-primary-600 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Move Down"
                      >
                        <ChevronDownIcon className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Edit Button */}
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openEditModal(column)}
                    >
                      <PencilIcon className="w-4 h-4" />
                    </Button>

                    {/* Delete Button */}
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDeleteColumn(column.id)}
                    >
                      <TrashIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </Card>

      {/* Save Button */}
      {columns.length > 0 && onSave && (
        <div className="flex justify-end">
          <Button onClick={onSave} size="lg">
            💾 Save Column Configuration
          </Button>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={editingColumn ? 'Edit Column' : 'Add New Column'}
        size="lg"
      >
        <div className="space-y-4">
          {/* Column Name */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Column Name <span className="text-error-500">*</span>
            </label>
            <Input
              value={columnForm.name || ''}
              onChange={(e) => setColumnForm({ ...columnForm, name: e.target.value })}
              placeholder="e.g., Assignment 1, Quiz 2, Midterm Exam"
            />
            <p className="text-xs text-neutral-500 mt-1">
              This will appear as the column header in the grade sheet
            </p>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Category <span className="text-error-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {columnCategories.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setColumnForm({ ...columnForm, category: cat.value as any })}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    columnForm.category === cat.value
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900'
                      : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300'
                  }`}
                >
                  <span className={`text-sm font-medium ${cat.color}`}>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Max Points */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Maximum Points <span className="text-error-500">*</span>
              </label>
              <Input
                type="number"
                value={columnForm.maxValue || ''}
                onChange={(e) =>
                  setColumnForm({ ...columnForm, maxValue: parseFloat(e.target.value) })
                }
                placeholder="100"
                min="0"
              />
              <p className="text-xs text-neutral-500 mt-1">
                e.g., 10 points, 50 points, 100 points
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Weight (%)</label>
              <Input
                type="number"
                value={columnForm.weight || ''}
                onChange={(e) =>
                  setColumnForm({ ...columnForm, weight: parseFloat(e.target.value) })
                }
                placeholder="10"
                min="0"
                max="100"
              />
              <p className="text-xs text-neutral-500 mt-1">
                Percentage of total grade
              </p>
            </div>
          </div>

          {/* Preview */}
          <div className="p-4 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
            <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
              Preview:
            </p>
            <div className="flex items-center gap-2">
              {getCategoryBadge(columnForm.category)}
              <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                {columnForm.name || 'Column Name'}
              </span>
              <span className="text-sm text-neutral-500">
                ({columnForm.maxValue || 0} points
                {columnForm.weight ? `, ${columnForm.weight}%` : ''})
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveColumn}>
              {editingColumn ? 'Update Column' : 'Add Column'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdvancedColumnSetup;
