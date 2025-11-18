import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { VisualFormula, FormulaStep, GradeColumn } from '../../types';
import { PlusIcon } from '../icons/PlusIcon';
import { TrashIcon } from '../icons/TrashIcon';

interface VisualFormulaBuilderProps {
  columns: GradeColumn[];
  onSave: (formula: VisualFormula) => void;
  initialFormula?: VisualFormula;
}

const VisualFormulaBuilder: React.FC<VisualFormulaBuilderProps> = ({
  columns,
  onSave,
  initialFormula
}) => {
  const [formula, setFormula] = useState<VisualFormula>(
    initialFormula || {
      steps: [],
      description: ''
    }
  );

  const [currentStep, setCurrentStep] = useState<Partial<FormulaStep>>({
    type: 'group',
    operation: 'add',
    components: []
  });

  const [previewResult, setPreviewResult] = useState<string>('');

  // Add a step to the formula
  const addStep = () => {
    if (currentStep.type === 'group' && (!currentStep.components || currentStep.components.length === 0)) {
      alert('Please select at least one column for this step');
      return;
    }

    const newStep: FormulaStep = {
      id: Date.now().toString(),
      type: currentStep.type || 'group',
      operation: currentStep.operation,
      components: currentStep.components || [],
      value: currentStep.value,
      description: currentStep.description || generateStepDescription(currentStep as FormulaStep)
    };

    setFormula({
      ...formula,
      steps: [...formula.steps, newStep]
    });

    // Reset current step
    setCurrentStep({
      type: 'group',
      operation: 'add',
      components: []
    });

    updatePreview([...formula.steps, newStep]);
  };

  const removeStep = (stepId: string) => {
    const updatedSteps = formula.steps.filter(s => s.id !== stepId);
    setFormula({
      ...formula,
      steps: updatedSteps
    });
    updatePreview(updatedSteps);
  };

  const moveStep = (stepId: string, direction: 'up' | 'down') => {
    const index = formula.steps.findIndex(s => s.id === stepId);
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === formula.steps.length - 1)
    ) {
      return;
    }

    const newSteps = [...formula.steps];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newSteps[index], newSteps[targetIndex]] = [newSteps[targetIndex], newSteps[index]];

    setFormula({ ...formula, steps: newSteps });
    updatePreview(newSteps);
  };

  const generateStepDescription = (step: FormulaStep): string => {
    if (step.type === 'group') {
      const columnNames = step.components?.map(
        id => columns.find(c => c.id === id)?.name || id
      ).join(' + ') || '';
      
      if (step.operation === 'add') {
        return `Add: ${columnNames}`;
      } else if (step.operation === 'average') {
        return `Average of: ${columnNames}`;
      }
      return columnNames;
    } else if (step.type === 'operation') {
      const opSymbol = {
        add: '+',
        subtract: '-',
        multiply: '×',
        divide: '÷'
      }[step.operation || 'add'];
      return `Result ${opSymbol} ${step.value || 'next'}`;
    }
    return '';
  };

  const updatePreview = (steps: FormulaStep[]) => {
    if (steps.length === 0) {
      setPreviewResult('No steps added yet');
      return;
    }

    try {
      const preview = buildFormulaPreview(steps);
      setPreviewResult(preview);
    } catch (error) {
      setPreviewResult('Invalid formula structure');
    }
  };

  const buildFormulaPreview = (steps: FormulaStep[]): string => {
    let result = 'Result';
    let stepNum = 0;

    steps.forEach((step, index) => {
      stepNum++;
      if (step.type === 'group') {
        const columnNames = step.components?.map(
          id => columns.find(c => c.id === id)?.name || id
        ).join(' + ') || '';
        
        if (index === 0) {
          if (step.operation === 'average') {
            result = `Average(${columnNames})`;
          } else {
            result = `(${columnNames})`;
          }
        } else {
          if (step.operation === 'average') {
            result = `(${result}) + Average(${columnNames})`;
          } else {
            result = `(${result}) + (${columnNames})`;
          }
        }
      } else if (step.type === 'operation') {
        const opSymbol = {
          add: '+',
          subtract: '-',
          multiply: '×',
          divide: '÷'
        }[step.operation || 'add'];
        
        if (step.value) {
          result = `(${result}) ${opSymbol} ${step.value}`;
        }
      }
    });

    return result;
  };

  const handleSave = () => {
    if (formula.steps.length === 0) {
      alert('Please add at least one step to the formula');
      return;
    }

    if (!formula.description) {
      const autoDescription = buildFormulaPreview(formula.steps);
      formula.description = autoDescription;
    }

    onSave(formula);
    alert('Formula saved successfully!');
  };

  const loadPresetFormula = (preset: string) => {
    let newFormula: VisualFormula = { steps: [], description: '' };

    switch (preset) {
      case 'simple-average':
        // Simple average of all columns
        newFormula = {
          steps: [
            {
              id: '1',
              type: 'group',
              operation: 'average',
              components: columns.map(c => c.id),
              description: 'Average of all columns'
            }
          ],
          description: 'Simple Average of All Columns'
        };
        break;

      case 'weighted-periods':
        // Example: ((P1+P2+P3)/3 + Exam)/2
        const regularColumns = columns.slice(0, -1); // All except last
        const examColumn = columns[columns.length - 1]; // Last column as exam

        newFormula = {
          steps: [
            {
              id: '1',
              type: 'group',
              operation: 'add',
              components: regularColumns.map(c => c.id),
              description: 'Add all period scores'
            },
            {
              id: '2',
              type: 'operation',
              operation: 'divide',
              value: regularColumns.length,
              description: `Divide by ${regularColumns.length}`
            },
            {
              id: '3',
              type: 'group',
              operation: 'add',
              components: [examColumn.id],
              description: 'Add exam score'
            },
            {
              id: '4',
              type: 'operation',
              operation: 'divide',
              value: 2,
              description: 'Divide by 2 for final average'
            }
          ],
          description: 'Periods Average + Exam, divided by 2'
        };
        break;

      case 'sum-then-divide':
        // Add all, then divide by 2
        newFormula = {
          steps: [
            {
              id: '1',
              type: 'group',
              operation: 'add',
              components: columns.map(c => c.id),
              description: 'Add all scores'
            },
            {
              id: '2',
              type: 'operation',
              operation: 'divide',
              value: 2,
              description: 'Divide by 2'
            }
          ],
          description: 'Sum of All Scores ÷ 2'
        };
        break;
    }

    setFormula(newFormula);
    updatePreview(newFormula.steps);
  };

  const toggleColumnSelection = (columnId: string) => {
    const components = currentStep.components || [];
    if (components.includes(columnId)) {
      setCurrentStep({
        ...currentStep,
        components: components.filter(id => id !== columnId)
      });
    } else {
      setCurrentStep({
        ...currentStep,
        components: [...components, columnId]
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Visual Formula Builder</h2>
          <p className="text-neutral-600 mt-1">
            Build your grading formula step-by-step
          </p>
        </div>
        <Button onClick={handleSave} variant="primary">
          Save Formula
        </Button>
      </div>

      {/* Quick Presets */}
      <Card className="p-4">
        <h3 className="font-semibold mb-3">Quick Start Presets</h3>
        <div className="flex gap-2 flex-wrap">
          <Button size="sm" variant="secondary" onClick={() => loadPresetFormula('simple-average')}>
            Simple Average
          </Button>
          <Button size="sm" variant="secondary" onClick={() => loadPresetFormula('weighted-periods')}>
            Periods + Exam ÷ 2
          </Button>
          <Button size="sm" variant="secondary" onClick={() => loadPresetFormula('sum-then-divide')}>
            Sum ÷ 2
          </Button>
        </div>
      </Card>

      {/* Current Steps */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Formula Steps</h3>
          {formula.steps.length > 0 && (
            <span className="text-sm text-neutral-500">{formula.steps.length} step(s)</span>
          )}
        </div>

        {formula.steps.length === 0 ? (
          <div className="text-center py-8 text-neutral-500">
            <p>No steps added yet. Add your first step below!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {formula.steps.map((step, index) => (
              <div
                key={step.id}
                className="flex items-center gap-3 p-4 bg-neutral-50 rounded-lg border border-neutral-200"
              >
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => moveStep(step.id, 'up')}
                    disabled={index === 0}
                    className="p-1 hover:bg-neutral-200 rounded disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => moveStep(step.id, 'down')}
                    disabled={index === formula.steps.length - 1}
                    className="p-1 hover:bg-neutral-200 rounded disabled:opacity-30"
                  >
                    ↓
                  </button>
                </div>

                <div className="flex-shrink-0 w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center font-bold text-primary-700">
                  {index + 1}
                </div>

                <div className="flex-1">
                  <p className="font-medium">{step.description}</p>
                  <p className="text-sm text-neutral-500">
                    Type: {step.type} {step.operation && `• Operation: ${step.operation}`}
                  </p>
                </div>

                <Button
                  onClick={() => removeStep(step.id)}
                  variant="danger"
                  size="sm"
                >
                  <TrashIcon className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Preview */}
      <Card className="p-6 bg-gradient-to-r from-primary-50 to-secondary-50">
        <h3 className="text-lg font-semibold mb-3">Formula Preview</h3>
        <div className="bg-white p-4 rounded border-2 border-primary-200">
          <p className="text-lg font-mono text-center">{previewResult || 'Add steps to see preview'}</p>
        </div>
        <p className="text-sm text-neutral-600 mt-2">
          This shows how your formula will calculate the final grade
        </p>
      </Card>

      {/* Add New Step */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Add New Step</h3>

        <div className="space-y-4">
          {/* Step Type */}
          <div>
            <label className="block text-sm font-medium mb-2">Step Type</label>
            <select
              className="w-full p-2 border rounded"
              value={currentStep.type}
              onChange={e => setCurrentStep({ ...currentStep, type: e.target.value as any })}
            >
              <option value="group">Group Columns (add/average columns together)</option>
              <option value="operation">Apply Operation (add, subtract, multiply, divide)</option>
            </select>
          </div>

          {/* Group Type */}
          {currentStep.type === 'group' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Operation</label>
                <select
                  className="w-full p-2 border rounded"
                  value={currentStep.operation}
                  onChange={e => setCurrentStep({ ...currentStep, operation: e.target.value as any })}
                >
                  <option value="add">Add columns together</option>
                  <option value="average">Calculate average of columns</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Select Columns ({(currentStep.components?.length || 0)} selected)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-64 overflow-y-auto p-2 border rounded">
                  {columns.map(column => (
                    <label
                      key={column.id}
                      className={`p-3 rounded border-2 cursor-pointer transition-all ${
                        currentStep.components?.includes(column.id)
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={currentStep.components?.includes(column.id) || false}
                        onChange={() => toggleColumnSelection(column.id)}
                        className="mr-2"
                      />
                      <span className="text-sm font-medium">{column.name}</span>
                      <span className="block text-xs text-neutral-500">{column.type}</span>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Operation Type */}
          {currentStep.type === 'operation' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Operation</label>
                <select
                  className="w-full p-2 border rounded"
                  value={currentStep.operation}
                  onChange={e => setCurrentStep({ ...currentStep, operation: e.target.value as any })}
                >
                  <option value="add">Add (+)</option>
                  <option value="subtract">Subtract (-)</option>
                  <option value="multiply">Multiply (×)</option>
                  <option value="divide">Divide (÷)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Value</label>
                <Input
                  type="number"
                  value={currentStep.value || ''}
                  onChange={e => setCurrentStep({ ...currentStep, value: Number(e.target.value) })}
                  placeholder="e.g., 2 for divide by 2"
                  step="0.01"
                />
                <p className="text-xs text-neutral-500 mt-1">
                  This will {currentStep.operation || 'add'} this value to the result of previous steps
                </p>
              </div>
            </>
          )}

          {/* Description (Optional) */}
          <div>
            <label className="block text-sm font-medium mb-2">Description (Optional)</label>
            <Input
              type="text"
              value={currentStep.description || ''}
              onChange={e => setCurrentStep({ ...currentStep, description: e.target.value })}
              placeholder="Auto-generated if left blank"
            />
          </div>

          <Button onClick={addStep} className="w-full">
            <PlusIcon className="w-4 h-4 mr-2" />
            Add Step
          </Button>
        </div>
      </Card>

      {/* Formula Description */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-3">Formula Description</h3>
        <Input
          type="text"
          value={formula.description}
          onChange={e => setFormula({ ...formula, description: e.target.value })}
          placeholder="e.g., Periods average plus exam, divided by two"
        />
        <p className="text-xs text-neutral-500 mt-2">
          This description will help you remember how this formula works
        </p>
      </Card>

      {/* Examples */}
      <Card className="p-6 bg-neutral-50">
        <h3 className="text-lg font-semibold mb-3">Example Formulas</h3>
        <div className="space-y-3 text-sm">
          <div className="p-3 bg-white rounded border">
            <p className="font-medium">Simple Average:</p>
            <p className="text-neutral-600">Step 1: Average all columns</p>
            <p className="text-xs text-neutral-500 mt-1">Result = (Q1 + Q2 + T1 + Exam) ÷ 4</p>
          </div>

          <div className="p-3 bg-white rounded border">
            <p className="font-medium">Your Example (Periods + Exam ÷ 2):</p>
            <p className="text-neutral-600">
              Step 1: Add Period 1, Period 2, Period 3<br />
              Step 2: Divide result by 2<br />
              Step 3: Add Exam<br />
              Step 4: Divide result by 2
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Result = (((P1 + P2 + P3) ÷ 2) + Exam) ÷ 2
            </p>
          </div>

          <div className="p-3 bg-white rounded border">
            <p className="font-medium">Weighted Average:</p>
            <p className="text-neutral-600">
              Step 1: Add quizzes<br />
              Step 2: Divide by 4 (to get quiz average)<br />
              Step 3: Multiply by 0.2 (20% weight)<br />
              Step 4: Add exam<br />
              Step 5: Multiply by 0.8 (80% weight)<br />
              Step 6: Add results together
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default VisualFormulaBuilder;
