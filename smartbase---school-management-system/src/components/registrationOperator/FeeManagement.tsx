import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  getFeeDefinitions,
  createFeeDefinition,
  updateFeeDefinition,
  deleteFeeDefinition,
  FeeDefinition,
} from '../../services/feeService';
import { useFeeThresholds } from '../../hooks/useFeeThresholds';
import { FeeCategory, FEE_CATEGORY_INFO } from '../../types/feeThreshold';
import { X } from 'lucide-react';

export const FeeManagement: React.FC = () => {
  const { user } = useAuth();
  const [fees, setFees] = useState<FeeDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFee, setEditingFee] = useState<FeeDefinition | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('active');

  // Initialize fee thresholds hook
  const { createThreshold } = useFeeThresholds({
    schoolId: user?.schoolId || '',
    realtime: false,
  });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    amount: '',
    currency: 'USD',
    type: 'tuition' as FeeDefinition['type'],
    frequency: 'termly' as FeeDefinition['frequency'],
    applicableGrades: [] as number[],
    mandatory: true,
    dueDay: 1,
    // Simplified threshold fields
    allowPartialPayment: true,
    academicYear: '2024-2025',
    dueDate: '',
    // Custom fee type
    customType: '',
    useCustomType: false,
  });

  useEffect(() => {
    if (user?.schoolId) {
      loadFees();
    }
  }, [user?.schoolId, filter]);

  const loadFees = async () => {
    if (!user?.schoolId) return;
    
    try {
      setLoading(true);
      const status = filter === 'all' ? undefined : filter;
      const fetchedFees = await getFeeDefinitions(user.schoolId, status as any);
      setFees(fetchedFees);
    } catch (error) {
      console.error('Error loading fees:', error);
      alert('Failed to load fees');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.schoolId) {
      alert('User school ID not found');
      return;
    }
    if (!user?.id) {
      alert('User ID not found');
      return;
    }

    try {
      const feeData = {
        ...formData,
        amount: parseFloat(formData.amount),
        type: formData.useCustomType ? formData.customType : formData.type,
        schoolId: user.schoolId,
        createdBy: user.id,
        status: 'active' as const,
      };

      if (editingFee) {
        await updateFeeDefinition(editingFee.id!, feeData);
        alert('Fee updated successfully');
      } else {
        await createFeeDefinition(feeData);
        alert('Fee created successfully');
      }

      // Always create threshold alongside new fee
      if (!editingFee) {
        const baseType = formData.type as unknown as string;
        const mappedCategory = (Object.keys(FEE_CATEGORY_INFO) as string[]).includes(baseType)
          ? (baseType as FeeCategory)
          : ('other' as FeeCategory);

        const categoryInfo = FEE_CATEGORY_INFO[mappedCategory];

        const thresholdData: any = {
          schoolId: user.schoolId,
          category: mappedCategory,
          categoryLabel: formData.name,
          maximumAmount: parseFloat(formData.amount),
          currency: formData.currency,
          description: formData.description || categoryInfo.description,
          mandatory: formData.mandatory,
          allowPartialPayment: formData.allowPartialPayment,
          academicYear: formData.academicYear,
          status: 'active',
          createdBy: user.id,
        };

        if (formData.applicableGrades.length > 0) {
          thresholdData.applicableToGrades = formData.applicableGrades;
        }
        if (formData.dueDate) {
          thresholdData.dueDate = formData.dueDate;
        }

        await createThreshold(thresholdData);
      }

      setShowModal(false);
      resetForm();
      loadFees();
    } catch (error) {
      console.error('Error saving fee:', error);
      alert('Failed to save fee');
    }
  };

  const handleEdit = (fee: FeeDefinition) => {
    setEditingFee(fee);
    setFormData({
      name: fee.name,
      description: fee.description || '',
      amount: fee.amount.toString(),
      currency: fee.currency,
      type: fee.type,
      frequency: fee.frequency,
      applicableGrades: fee.applicableGrades || [],
      mandatory: fee.mandatory,
      dueDay: fee.dueDay || 1,
      allowPartialPayment: true,
      academicYear: '2024-2025',
      dueDate: '',
      customType: '',
      useCustomType: false,
    });
    setShowModal(true);
  };

  const handleDelete = async (feeId: string) => {
    if (!confirm('Are you sure you want to archive this fee?')) return;

    try {
      await deleteFeeDefinition(feeId);
      alert('Fee archived successfully');
      loadFees();
    } catch (error) {
      console.error('Error deleting fee:', error);
      alert('Failed to delete fee');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      amount: '',
      currency: 'USD',
      type: 'tuition',
      frequency: 'termly',
      applicableGrades: [],
      mandatory: true,
      dueDay: 1,
      allowPartialPayment: true,
      academicYear: '2024-2025',
      dueDate: '',
      customType: '',
      useCustomType: false,
    });
    setEditingFee(null);
  };

  const toggleGrade = (grade: number) => {
    setFormData((prev) => ({
      ...prev,
      applicableGrades: prev.applicableGrades.includes(grade)
        ? prev.applicableGrades.filter((g) => g !== grade)
        : [...prev.applicableGrades, grade],
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading fees...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Fee Management</h2>
          <p className="text-gray-600 mt-1">Manage school fees and charges</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Add New Fee
        </button>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Fees
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'active' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Active
          </button>
          <button
            onClick={() => setFilter('inactive')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'inactive' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Inactive
          </button>
        </div>
      </div>

      {/* Fees List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fee Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Frequency</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grades</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {fees.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                  No fees found. Click "Add New Fee" to create one.
                </td>
              </tr>
            ) : (
              fees.map((fee) => (
                <tr key={fee.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{fee.name}</div>
                    {fee.description && (
                      <div className="text-sm text-gray-500">{fee.description}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 capitalize">{fee.type}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {fee.currency} {fee.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 capitalize">{fee.frequency}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {fee.applicableGrades && fee.applicableGrades.length > 0
                      ? fee.applicableGrades.sort((a, b) => a - b).join(', ')
                      : 'All'}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        fee.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {fee.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => handleEdit(fee)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(fee.id!)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Archive
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="text-xl font-bold">
                {editingFee ? 'Edit Fee' : 'Add New Fee'}
              </h3>
              <button
                type="button"
                onClick={() => { setShowModal(false); resetForm(); }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Fee Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Type *
                    </label>
                    <select
                      required={!formData.useCustomType}
                      value={formData.useCustomType ? 'custom' : formData.type}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === 'custom') {
                          setFormData({ ...formData, useCustomType: true, type: 'other' });
                        } else {
                          setFormData({ ...formData, useCustomType: false, type: value as any, customType: '' });
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="tuition">Tuition</option>
                      <option value="transport">Transport</option>
                      <option value="meal">Meal</option>
                      <option value="exam">Exam</option>
                      <option value="uniform">Uniform</option>
                      <option value="activity">Activity</option>
                      <option value="laboratory">Laboratory</option>
                      <option value="library">Library</option>
                      <option value="sports">Sports</option>
                      <option value="custom">Custom (Enter your own)</option>
                    </select>
                    {formData.useCustomType && (
                      <input
                        type="text"
                        required
                        value={formData.customType}
                        onChange={(e) => setFormData({ ...formData, customType: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 mt-2"
                        placeholder="Enter custom fee type (e.g., Lab Coat, Field Trip)"
                      />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Amount *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Currency *
                    </label>
                    <select
                      value={formData.currency}
                      onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="USD">USD</option>
                      <option value="LRD">LRD</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Frequency *
                    </label>
                    <select
                      required
                      value={formData.frequency}
                      onChange={(e) => setFormData({ ...formData, frequency: e.target.value as any })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="one-time">One-time</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="termly">Termly</option>
                      <option value="annually">Annually</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Applicable Grades (leave empty for all)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((grade) => (
                      <button
                        key={grade}
                        type="button"
                        onClick={() => toggleGrade(grade)}
                        className={`px-3 py-1 rounded-lg transition-colors ${
                          formData.applicableGrades.includes(grade)
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        Grade {grade}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="mandatory"
                      checked={formData.mandatory}
                      onChange={(e) => setFormData({ ...formData, mandatory: e.target.checked })}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <label htmlFor="mandatory" className="ml-2 text-sm text-gray-700">
                      Mandatory Fee
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="allowPartial"
                      checked={formData.allowPartialPayment}
                      onChange={(e) => setFormData({ ...formData, allowPartialPayment: e.target.checked })}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <label htmlFor="allowPartial" className="ml-2 text-sm text-gray-700">
                      Allow Partial Payments
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Academic Year
                    </label>
                    <input
                      type="text"
                      value={formData.academicYear}
                      onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., 2024-2025"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Due Date (Optional)
                    </label>
                    <input
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    {editingFee ? 'Update Fee' : 'Create Fee'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeeManagement;
