import React from 'react';
import { GradeColorRange } from '../../../types/academics';

interface ColorRangesUIProps {
  globalColorRanges: GradeColorRange[];
  onAddRange: () => void;
  onRemoveRange: (id: string) => void;
  newRangeMin: number;
  newRangeMax: number;
  newRangeColor: string;
  newRangeLabel: string;
  setNewRangeMin: (val: number) => void;
  setNewRangeMax: (val: number) => void;
  setNewRangeColor: (val: string) => void;
  setNewRangeLabel: (val: string) => void;
}

export const ColorRangesUI: React.FC<ColorRangesUIProps> = ({
  globalColorRanges,
  onAddRange,
  onRemoveRange,
  newRangeMin,
  newRangeMax,
  newRangeColor,
  newRangeLabel,
  setNewRangeMin,
  setNewRangeMax,
  setNewRangeColor,
  setNewRangeLabel
}) => {
  const presetRanges = [
    { min: 90, max: 100, color: '#10B981', label: 'A (Excellent)' },
    { min: 80, max: 89, color: '#3B82F6', label: 'B (Good)' },
    { min: 70, max: 79, color: '#F59E0B', label: 'C (Average)' },
    { min: 60, max: 69, color: '#F97316', label: 'D (Below Average)' },
    { min: 0, max: 59, color: '#EF4444', label: 'F (Fail)' }
  ];

  const applyPreset = () => {
    // This would need to be handled in parent component
    alert('Preset ranges ready! Click "Add Range" for each one.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Global Color Ranges
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Define default color coding for grade values. These colors apply to all keywords and formulas unless overridden.
        </p>
      </div>

      {/* Preset Ranges Info */}
      <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
        <h4 className="font-semibold text-purple-900 dark:text-purple-200 mb-2 text-sm flex items-center gap-2">
          🎨 Quick Setup - Recommended Ranges
        </h4>
        <div className="space-y-2">
          {presetRanges.map((preset, idx) => (
            <div key={idx} className="flex items-center gap-3 text-sm">
              <div 
                className="w-6 h-6 rounded border-2 border-white shadow-sm" 
                style={{ backgroundColor: preset.color }}
              />
              <span className="text-gray-700 dark:text-gray-300">
                <strong>{preset.min}-{preset.max}:</strong> {preset.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Add New Range Form */}
      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
        <h4 className="font-medium text-gray-900 dark:text-white mb-3">Add Color Range</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Min Value</label>
            <input
              type="number"
              value={newRangeMin}
              onChange={(e) => setNewRangeMin(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              min="0"
              max="100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Max Value</label>
            <input
              type="number"
              value={newRangeMax}
              onChange={(e) => setNewRangeMax(parseFloat(e.target.value) || 100)}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              min="0"
              max="100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Color</label>
            <div className="relative">
              <input
                type="color"
                value={newRangeColor}
                onChange={(e) => setNewRangeColor(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div 
                className="w-full h-10 rounded-lg border-2 border-gray-300 dark:border-gray-600 cursor-pointer flex items-center justify-center text-white text-xs font-semibold shadow-sm"
                style={{ backgroundColor: newRangeColor }}
              >
                {newRangeColor}
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Label</label>
            <input
              type="text"
              value={newRangeLabel}
              onChange={(e) => setNewRangeLabel(e.target.value)}
              placeholder="e.g., A, Excellent"
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
        </div>
        <button
          onClick={onAddRange}
          className="w-full px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        >
          Add Range
        </button>
      </div>

      {/* Color Ranges List */}
      <div>
        <h4 className="font-medium text-gray-900 dark:text-white mb-3">Active Color Ranges</h4>
        {globalColorRanges.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-sm italic">No color ranges defined yet. Add ranges above or use preset values.</p>
        ) : (
          <div className="space-y-2">
            {globalColorRanges
              .sort((a, b) => b.minValue - a.minValue)
              .map((range) => (
                <div
                  key={range.id}
                  className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-12 h-12 rounded-lg border-2 border-gray-200 dark:border-gray-700 shadow-sm flex-shrink-0"
                      style={{ backgroundColor: range.color }}
                    />
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {range.label}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Range: {range.minValue} - {range.maxValue}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-500 font-mono">
                        Color: {range.color}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onRemoveRange(range.id)}
                    className="px-3 py-1.5 bg-red-100 text-red-800 hover:bg-red-200 text-xs rounded font-medium transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Preview Section */}
      {globalColorRanges.length > 0 && (
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
          <h4 className="font-medium text-gray-900 dark:text-white mb-3">Color Preview</h4>
          <div className="flex items-center gap-2 flex-wrap">
            {[95, 85, 75, 65, 55, 45, 35].map((grade) => {
              const matchingRange = globalColorRanges.find(
                r => grade >= r.minValue && grade <= r.maxValue
              );
              return (
                <div
                  key={grade}
                  className="px-4 py-2 rounded-lg font-bold text-white shadow-sm"
                  style={{ backgroundColor: matchingRange?.color || '#6B7280' }}
                >
                  {grade}
                </div>
              );
            })}
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
            Sample grades shown with your color configuration
          </p>
        </div>
      )}
    </div>
  );
};
