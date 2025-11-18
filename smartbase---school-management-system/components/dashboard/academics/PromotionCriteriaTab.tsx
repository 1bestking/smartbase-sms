import React, { useState, useEffect } from 'react';
import { PromotionCriteria, PromotionRule } from '../../../src/types/promotionCriteria';
import { getPromotionCriteria, savePromotionCriteria, getDefaultCriteria } from '../../../services/promotionCriteriaService';

interface PromotionCriteriaTabProps {
  schoolId: string;
  userId: string;
  grade: number;
  academicYear: string;
  colors: any;
}

export const PromotionCriteriaTab: React.FC<PromotionCriteriaTabProps> = ({
  schoolId,
  userId,
  grade,
  academicYear,
  colors
}) => {
  const [criteria, setCriteria] = useState<Omit<PromotionCriteria, 'id' | 'createdAt' | 'updatedAt'> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Form states
  const [keywordInput, setKeywordInput] = useState('');
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [ruleForm, setRuleForm] = useState({
    name: '',
    type: 'custom' as 'subject' | 'category' | 'custom',
    condition: 'minimum' as 'minimum' | 'maximum' | 'range' | 'equals',
    customField: '',
    minValue: 0,
    maxValue: 100,
    targetValue: 0
  });

  useEffect(() => {
    loadCriteria();
  }, [schoolId, grade]);

  const loadCriteria = async () => {
    setLoading(true);
    try {
      const existing = await getPromotionCriteria(schoolId, grade);
      if (existing) {
        setCriteria({
          schoolId: existing.schoolId,
          grade: existing.grade,
          academicYear: existing.academicYear,
          averageKeywords: existing.averageKeywords,
          minimumAverage: existing.minimumAverage,
          minimumAttendance: existing.minimumAttendance,
          customRules: existing.customRules,
          autoPromote: existing.autoPromote,
          requireAllRules: existing.requireAllRules,
          createdBy: existing.createdBy
        });
      } else {
        // Load defaults
        setCriteria(getDefaultCriteria(schoolId, grade, academicYear, userId));
      }
    } catch (error) {
      console.error('Error loading promotion criteria:', error);
      setCriteria(getDefaultCriteria(schoolId, grade, academicYear, userId));
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!criteria) return;
    
    setSaving(true);
    try {
      await savePromotionCriteria(criteria);
      alert('Promotion criteria saved successfully!');
    } catch (error) {
      console.error('Error saving criteria:', error);
      alert('Failed to save promotion criteria');
    } finally {
      setSaving(false);
    }
  };

  const addKeyword = () => {
    if (!keywordInput.trim() || !criteria) return;
    
    const newKeyword = keywordInput.trim();
    if (criteria.averageKeywords.includes(newKeyword)) {
      alert('This keyword already exists!');
      return;
    }

    setCriteria({
      ...criteria,
      averageKeywords: [...criteria.averageKeywords, newKeyword]
    });
    setKeywordInput('');
  };

  const removeKeyword = (keyword: string) => {
    if (!criteria) return;
    setCriteria({
      ...criteria,
      averageKeywords: criteria.averageKeywords.filter(k => k !== keyword)
    });
  };

  const addOrUpdateRule = () => {
    if (!criteria || !ruleForm.name.trim()) {
      alert('Please enter a rule name');
      return;
    }

    if (ruleForm.type === 'custom' && !ruleForm.customField.trim()) {
      alert('Please enter a custom field name');
      return;
    }

    const newRule: PromotionRule = {
      id: editingRuleId || `rule_${Date.now()}`,
      name: ruleForm.name.trim(),
      type: ruleForm.type,
      condition: ruleForm.condition,
      customField: ruleForm.customField.trim() || undefined,
      minValue: ruleForm.minValue,
      maxValue: ruleForm.maxValue,
      targetValue: ruleForm.targetValue,
      enabled: true
    };

    if (editingRuleId) {
      // Update existing rule
      setCriteria({
        ...criteria,
        customRules: criteria.customRules.map(r => 
          r.id === editingRuleId ? newRule : r
        )
      });
      setEditingRuleId(null);
    } else {
      // Add new rule
      setCriteria({
        ...criteria,
        customRules: [...criteria.customRules, newRule]
      });
    }

    // Reset form
    setRuleForm({
      name: '',
      type: 'custom',
      condition: 'minimum',
      customField: '',
      minValue: 0,
      maxValue: 100,
      targetValue: 0
    });
  };

  const editRule = (rule: PromotionRule) => {
    setEditingRuleId(rule.id);
    setRuleForm({
      name: rule.name,
      type: rule.type,
      condition: rule.condition,
      customField: rule.customField || '',
      minValue: rule.minValue || 0,
      maxValue: rule.maxValue || 100,
      targetValue: rule.targetValue || 0
    });
  };

  const cancelEdit = () => {
    setEditingRuleId(null);
    setRuleForm({
      name: '',
      type: 'custom',
      condition: 'minimum',
      customField: '',
      minValue: 0,
      maxValue: 100,
      targetValue: 0
    });
  };

  const deleteRule = (ruleId: string) => {
    if (!criteria) return;
    if (window.confirm('Are you sure you want to delete this rule?')) {
      setCriteria({
        ...criteria,
        customRules: criteria.customRules.filter(r => r.id !== ruleId)
      });
    }
  };

  const toggleRuleEnabled = (ruleId: string) => {
    if (!criteria) return;
    setCriteria({
      ...criteria,
      customRules: criteria.customRules.map(r =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      )
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-600 dark:text-gray-400">Loading criteria...</p>
      </div>
    );
  }

  if (!criteria) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Failed to load promotion criteria</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Promotion Criteria for Grade {grade}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Configure automatic promotion eligibility rules. Students must meet these criteria to be eligible for promotion to the next grade.
        </p>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 dark:text-blue-200 mb-2 text-sm flex items-center gap-2">
          <span>📘</span> How Promotion Criteria Works
        </h4>
        <ul className="space-y-1 text-xs text-blue-800 dark:text-blue-300 list-disc list-inside">
          <li>System searches student report cards for keywords matching average scores</li>
          <li>Calculates attendance from attendance records for the academic year</li>
          <li>Validates students against minimum average and attendance requirements</li>
          <li>Applies custom rules (if any) to further filter eligible students</li>
          <li>Students meeting all criteria are marked as eligible for promotion</li>
        </ul>
      </div>

      {/* Keyword Matching Section */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
          Average Keywords (Report Card Matching)
        </h4>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Add keywords that match fields in student report cards containing their average scores. The system will search for these keywords and extract the numeric value.
        </p>

        {/* Add Keyword Form */}
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            placeholder="Enter keyword (e.g., 'average', 'year average', 'gpa')"
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white"
          />
          <button
            onClick={addKeyword}
            className="px-4 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
          >
            + Add Keyword
          </button>
        </div>

        {/* Keywords List */}
        <div className="flex flex-wrap gap-2">
          {criteria.averageKeywords.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400 italic">No keywords added yet</p>
          ) : (
            criteria.averageKeywords.map((keyword, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 px-3 py-1.5 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 rounded-full text-sm"
              >
                <span>{keyword}</span>
                <button
                  onClick={() => removeKeyword(keyword)}
                  className="text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-200 font-bold"
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Minimum Requirements Section */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
          Minimum Requirements
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Minimum Average */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Minimum Average Score (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={criteria.minimumAverage}
              onChange={(e) => setCriteria({ ...criteria, minimumAverage: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Students must have at least this average to be eligible
            </p>
          </div>

          {/* Minimum Attendance */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Minimum Attendance (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={criteria.minimumAttendance}
              onChange={(e) => setCriteria({ ...criteria, minimumAttendance: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Students must have at least this attendance percentage
            </p>
          </div>
        </div>
      </div>

      {/* Custom Rules Section */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
          Custom Rules (Optional)
        </h4>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Add additional rules to check specific fields in student report cards.
        </p>

        {/* Add/Edit Rule Form */}
        <div className="bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg p-4 mb-4">
          <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
            {editingRuleId ? 'Edit Rule' : 'Add New Rule'}
          </h5>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <input
              type="text"
              placeholder="Rule Name (e.g., 'Math Must Pass')"
              value={ruleForm.name}
              onChange={(e) => setRuleForm({ ...ruleForm, name: e.target.value })}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white"
            />
            
            <input
              type="text"
              placeholder="Custom Field Name (e.g., 'mathematics')"
              value={ruleForm.customField}
              onChange={(e) => setRuleForm({ ...ruleForm, customField: e.target.value })}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
            <select
              value={ruleForm.condition}
              onChange={(e) => setRuleForm({ ...ruleForm, condition: e.target.value as any })}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white"
            >
              <option value="minimum">Minimum (≥)</option>
              <option value="maximum">Maximum (≤)</option>
              <option value="range">Range</option>
              <option value="equals">Equals</option>
            </select>

            {(ruleForm.condition === 'minimum' || ruleForm.condition === 'range') && (
              <input
                type="number"
                placeholder="Min Value"
                value={ruleForm.minValue}
                onChange={(e) => setRuleForm({ ...ruleForm, minValue: parseFloat(e.target.value) || 0 })}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white"
              />
            )}

            {(ruleForm.condition === 'maximum' || ruleForm.condition === 'range') && (
              <input
                type="number"
                placeholder="Max Value"
                value={ruleForm.maxValue}
                onChange={(e) => setRuleForm({ ...ruleForm, maxValue: parseFloat(e.target.value) || 100 })}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white"
              />
            )}

            {ruleForm.condition === 'equals' && (
              <input
                type="number"
                placeholder="Target Value"
                value={ruleForm.targetValue}
                onChange={(e) => setRuleForm({ ...ruleForm, targetValue: parseFloat(e.target.value) || 0 })}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white"
              />
            )}
          </div>

          <div className="flex gap-2">
            {editingRuleId ? (
              <>
                <button
                  onClick={addOrUpdateRule}
                  className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
                >
                  Update Rule
                </button>
                <button
                  onClick={cancelEdit}
                  className="px-4 py-2 bg-gray-400 text-white text-sm rounded-md hover:bg-gray-500"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={addOrUpdateRule}
                className="px-4 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
              >
                + Add Rule
              </button>
            )}
          </div>
        </div>

        {/* Rules List */}
        <div className="space-y-2">
          {criteria.customRules.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400 italic text-center py-4">
              No custom rules added. All students meeting minimum requirements will be eligible.
            </p>
          ) : (
            criteria.customRules.map(rule => (
              <div
                key={rule.id}
                className={`flex items-center justify-between p-3 border rounded-lg ${
                  rule.enabled
                    ? 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600'
                    : 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-500 opacity-60'
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900 dark:text-white">
                      {rule.name}
                    </span>
                    {!rule.enabled && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">(Disabled)</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Field: <code className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">{rule.customField}</code>
                    {' • '}
                    Condition: {rule.condition}
                    {rule.condition === 'minimum' && ` ≥ ${rule.minValue}`}
                    {rule.condition === 'maximum' && ` ≤ ${rule.maxValue}`}
                    {rule.condition === 'range' && ` ${rule.minValue} - ${rule.maxValue}`}
                    {rule.condition === 'equals' && ` = ${rule.targetValue}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => editRule(rule)}
                    className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => toggleRuleEnabled(rule.id)}
                    className="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300 text-sm"
                  >
                    {rule.enabled ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    onClick={() => deleteRule(rule.id)}
                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Behavior Settings */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
          Behavior Settings
        </h4>

        <div className="space-y-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={criteria.requireAllRules}
              onChange={(e) => setCriteria({ ...criteria, requireAllRules: e.target.checked })}
              className="mt-1"
            />
            <div>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                Require All Custom Rules to Pass
              </span>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                If enabled, students must pass ALL custom rules. If disabled, passing ANY rule is sufficient.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={criteria.autoPromote}
              onChange={(e) => setCriteria({ ...criteria, autoPromote: e.target.checked })}
              className="mt-1"
            />
            <div>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                Auto-Select Eligible Students
              </span>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                Automatically mark eligible students for promotion in the promotion center (admin can still review before executing).
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Promotion Criteria'}
        </button>
      </div>
    </div>
  );
};
