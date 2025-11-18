import React, { useState, useEffect } from 'react';
import { CanvasElement, TableElementProps } from '../../types/academics';
import { DraggableElement } from './academics/DraggableElement';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  rollNumber?: string;
}

interface TemplateGradeViewProps {
  template: {
    id: string;
    name: string;
    elements: CanvasElement[];
  };
  students: Student[];
  gradeData: Record<string, Record<string, any>>;
  onGradeChange: (studentId: string, field: string, value: any) => void;
  onElementUpdate?: (id: string, updates: Partial<CanvasElement>) => void;
  paperSize?: { width: number; height: number };
  readOnly?: boolean;
  designerMode?: boolean; // If true, shows add/delete buttons for rows/columns
  gradeLevel?: number; // The grade/class level
  schoolId?: string; // School ID for instructions
}

/**
 * TemplateGradeView Component
 * 
 * Displays the EXACT template assigned by admin - full scale, exactly as designed.
 * This is the same view teachers see in the Templates tab.
 */
const TemplateGradeView: React.FC<TemplateGradeViewProps> = ({
  template,
  students,
  gradeData,
  onGradeChange,
  onElementUpdate,
  paperSize = { width: 794, height: 1123 }, // A4 size in pixels
  readOnly = false,
  designerMode = false,
  gradeLevel,
  schoolId
}) => {
  const [localElements, setLocalElements] = useState<CanvasElement[]>(template.elements);

  // Update local elements when template changes
  useEffect(() => {
    setLocalElements(template.elements);
  }, [template.elements]);

  // Handle updates to table cells (for grade entry)
  const handleElementUpdate = (id: string, updates: Partial<TableElementProps>) => {
    setLocalElements(prev => 
      prev.map(el => el.id === id ? { ...el, ...updates } as CanvasElement : el)
    );
    
    // Propagate updates to parent component if callback provided
    if (onElementUpdate) {
      onElementUpdate(id, updates);
    }
  };

  return (
    <div className="space-y-6">
      {/* Template Display - EXACT as assigned */}
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
              {template.name}
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
              📝 Grade Entry Mode - Click cells to edit grades
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-neutral-500">{template.elements.length} elements</p>
            <p className="text-xs text-neutral-500">{students.length} students</p>
          </div>
        </div>

        {/* EXACT Template Display - Full Scale */}
        <div className="border-2 border-neutral-200 dark:border-neutral-700 rounded-lg p-6 bg-neutral-50 dark:bg-neutral-900 overflow-auto">
          <div 
            className="relative mx-auto bg-white shadow-2xl"
            style={{
              width: paperSize.width,
              height: paperSize.height,
              minHeight: paperSize.height,
              position: 'relative',
              overflow: 'visible',
            }}
          >
            <div 
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
              }}
            >
              {localElements.map(el => (
                <DraggableElement
                  key={el.id}
                  element={el}
                  isSelected={false}
                  onMouseDown={() => {}}
                  onResizeStart={() => {}}
                  onUpdate={handleElementUpdate}
                  cellSelection={[]}
                  anchorCell={null}
                  onCellSelectionChange={() => {}}
                  readOnly={readOnly}
                  designerMode={designerMode}
                  protectedColumns={designerMode ? [] : [0, 1]}
                  schoolId={schoolId}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Grade Entry Instructions */}
        <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-300 rounded-lg">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-1">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-lg font-bold text-green-900 mb-2">
                📝 Template Ready for Grade Entry
              </p>
              <div className="space-y-2 text-sm text-gray-700">
                <p>
                  <span className="font-semibold text-green-700">✅ Click any grade cell</span> to edit - cursor appears immediately
                </p>
                <p>
                  <span className="font-semibold text-blue-700">💾 Auto-save:</span> Changes save when you press Enter or click outside the cell
                </p>
                <p>
                  <span className="font-semibold text-purple-700">✏️ Edit all grades:</span> 1st period, 2nd period, exams, etc. (Names & IDs are protected)
                </p>
              </div>
              {students.length === 0 && (
                <p className="mt-3 text-xs text-orange-600 font-medium">
                  ⚠️ No students found. Add students to {gradeLevel ? `grade ${gradeLevel}` : 'this class'} to begin entering grades.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateGradeView;
