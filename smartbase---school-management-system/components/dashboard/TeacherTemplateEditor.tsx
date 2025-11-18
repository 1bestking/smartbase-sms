import React, { useState, useEffect, useCallback } from 'react';
import { CanvasElement } from '../../types/academics';
import { TeacherTemplateAssignment, saveTemplateEdits, completeTemplateAssignment, logEditAction } from '../../services/teacherTemplateService';
import toast from 'react-hot-toast';
import { useAuth } from '../../src/context/AuthContext';

interface TeacherTemplateEditorProps {
  assignment: TeacherTemplateAssignment;
  onClose: () => void;
}

const TeacherTemplateEditor: React.FC<TeacherTemplateEditorProps> = ({ assignment, onClose }) => {
  const { user } = useAuth();
  const teacherName = user?.displayName || user?.email || 'Teacher';

  // Use edited elements if available, otherwise use original
  const [elements, setElements] = useState<CanvasElement[]>(
    assignment.editedElements || assignment.elements
  );

  // Undo/Redo stacks
  const [history, setHistory] = useState<CanvasElement[][]>([elements]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Editing states
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [isEditingTable, setIsEditingTable] = useState(false);
  const [editingTableData, setEditingTableData] = useState<string[][] | null>(null);

  // Zoom and canvas settings
  const [zoom, setZoom] = useState(1);
  const canvasWidth = 816; // A4 width in px at 96 DPI
  const canvasHeight = 1056; // A4 height in px at 96 DPI

  useEffect(() => {
    // Keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyIndex, history]);

  const addToHistory = (newElements: CanvasElement[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newElements);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setHasUnsavedChanges(true);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setElements(history[historyIndex - 1]);
      setHasUnsavedChanges(true);
      logEditAction(assignment.id, assignment.teacherId, teacherName, 'undo');
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setElements(history[historyIndex + 1]);
      setHasUnsavedChanges(true);
      logEditAction(assignment.id, assignment.teacherId, teacherName, 'redo');
    }
  };

  const isElementEditable = (element: CanvasElement): boolean => {
    // Teachers can only edit tables (student data)
    // Cannot edit: text (headers/footers), images (signatures, logos, QR codes), shapes
    return element.type === 'table';
  };

  const handleElementClick = (element: CanvasElement) => {
    if (!isElementEditable(element)) {
      toast.error('You can only edit tables (student data and grades)');
      return;
    }

    setSelectedElementId(element.id);
    
    if (element.type === 'table' && element.data) {
      setIsEditingTable(true);
      setEditingTableData(element.data as string[][]);
    }
  };

  const handleTableSave = () => {
    if (!selectedElementId || !editingTableData) return;

    const updatedElements = elements.map(el => {
      if (el.id === selectedElementId && el.type === 'table') {
        return {
          ...el,
          data: editingTableData
        };
      }
      return el;
    });

    setElements(updatedElements);
    addToHistory(updatedElements);
    setIsEditingTable(false);
    setEditingTableData(null);
    setSelectedElementId(null);
    
    toast.success('Table updated successfully');
    logEditAction(assignment.id, assignment.teacherId, teacherName, 'edit', selectedElementId);
  };

  const handleTableCancel = () => {
    setIsEditingTable(false);
    setEditingTableData(null);
    setSelectedElementId(null);
  };

  const handleCellEdit = (rowIndex: number, colIndex: number, value: string) => {
    if (!editingTableData) return;

    const newData = editingTableData.map((row, rIdx) => {
      if (rIdx === rowIndex) {
        return row.map((cell, cIdx) => (cIdx === colIndex ? value : cell));
      }
      return row;
    });

    setEditingTableData(newData);
  };

  const handleAddRow = () => {
    if (!editingTableData || editingTableData.length === 0) return;

    const colCount = editingTableData[0].length;
    const newRow = Array(colCount).fill('');
    setEditingTableData([...editingTableData, newRow]);
  };

  const handleDeleteRow = (rowIndex: number) => {
    if (!editingTableData || rowIndex === 0) { // Don't delete header row
      toast.error('Cannot delete the header row');
      return;
    }

    const newData = editingTableData.filter((_, idx) => idx !== rowIndex);
    setEditingTableData(newData);
  };

  const handleSave = async () => {
    try {
      await saveTemplateEdits(assignment.id, elements, assignment.teacherId, teacherName);
      setHasUnsavedChanges(false);
      toast.success('Changes saved successfully');
    } catch (error) {
      console.error('Error saving:', error);
      toast.error('Failed to save changes');
    }
  };

  const handleComplete = async () => {
    if (hasUnsavedChanges) {
      toast.error('Please save your changes before completing');
      return;
    }

    try {
      await completeTemplateAssignment(assignment.id, elements);
      toast.success('Template completed successfully');
      onClose();
    } catch (error) {
      console.error('Error completing:', error);
      toast.error('Failed to complete template');
    }
  };

  const renderElement = (element: CanvasElement) => {
    const isSelected = selectedElementId === element.id;
    const isEditable = isElementEditable(element);

    const baseStyle = {
      position: 'absolute' as const,
      left: element.x,
      top: element.y,
      width: element.width,
      height: element.height,
      cursor: isEditable ? 'pointer' : 'not-allowed',
      border: isSelected ? '2px solid #3b82f6' : isEditable ? '1px dashed #cbd5e1' : 'none',
    };

    switch (element.type) {
      case 'text':
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              fontSize: element.fontSize,
              fontWeight: element.fontWeight,
              color: element.color,
              backgroundColor: element.backgroundColor,
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: element.textAlign || 'left',
              opacity: 0.7,
            }}
            title="Text elements cannot be edited"
          >
            {element.content}
          </div>
        );

      case 'table':
        const tableData = element.data as string[][];
        return (
          <div
            key={element.id}
            style={baseStyle}
            onClick={() => handleElementClick(element)}
          >
            <table style={{ width: '100%', height: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {tableData.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={`${rIdx}-${cIdx}`}
                        style={{
                          border: '1px solid #cbd5e1',
                          padding: '4px',
                          fontSize: '12px',
                          backgroundColor: rIdx === 0 ? '#f1f5f9' : 'white',
                          fontWeight: rIdx === 0 ? 'bold' : 'normal',
                        }}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'image':
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              opacity: 0.7,
            }}
            title="Images cannot be edited"
          >
            {element.src && (
              <img
                src={element.src}
                alt="Template element"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            )}
          </div>
        );

      case 'shape':
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              backgroundColor: element.fillColor || 'transparent',
              border: `${element.strokeWidth || 1}px solid ${element.strokeColor || '#000'}`,
              opacity: 0.7,
            }}
            title="Shapes cannot be edited"
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-white dark:bg-neutral-900 z-50 flex flex-col">
      {/* Header */}
      <div className="bg-white dark:bg-neutral-800 border-b border-neutral-200 dark:border-neutral-700 px-4 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-600 transition-colors"
          >
            ← Back
          </button>
          
          <div className="border-l border-neutral-300 dark:border-neutral-600 pl-4">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
              {assignment.templateName}
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              {assignment.className} {assignment.subject && `• ${assignment.subject}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasUnsavedChanges && (
            <span className="text-sm text-amber-600 dark:text-amber-400">● Unsaved changes</span>
          )}
          
          <button
            onClick={handleUndo}
            disabled={historyIndex === 0}
            className="px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Undo (Ctrl+Z)"
          >
            ↶ Undo
          </button>
          
          <button
            onClick={handleRedo}
            disabled={historyIndex === history.length - 1}
            className="px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Redo (Ctrl+Y)"
          >
            ↷ Redo
          </button>

          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            title="Save (Ctrl+S)"
          >
            💾 Save
          </button>

          <button
            onClick={handleComplete}
            disabled={hasUnsavedChanges}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ✓ Complete
          </button>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800 px-4 py-2">
        <p className="text-sm text-blue-900 dark:text-blue-100">
          💡 <strong>Tip:</strong> Double-click on tables to edit student names and grades. Headers, footers, signatures, and QR codes are protected.
        </p>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 overflow-auto bg-neutral-100 dark:bg-neutral-800 p-8">
        <div className="mx-auto" style={{ width: canvasWidth * zoom, minHeight: canvasHeight * zoom }}>
          <div
            className="bg-white shadow-lg mx-auto relative"
            style={{
              width: canvasWidth,
              height: canvasHeight,
              transform: `scale(${zoom})`,
              transformOrigin: 'top center',
            }}
          >
            {elements.map(renderElement)}
          </div>
        </div>
      </div>

      {/* Zoom Controls */}
      <div className="bg-white dark:bg-neutral-800 border-t border-neutral-200 dark:border-neutral-700 px-4 py-2 flex items-center justify-center gap-2">
        <button
          onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
          className="px-3 py-1 border border-neutral-300 dark:border-neutral-600 rounded"
        >
          −
        </button>
        <span className="text-sm text-neutral-600 dark:text-neutral-400 min-w-[60px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => setZoom(Math.min(2, zoom + 0.1))}
          className="px-3 py-1 border border-neutral-300 dark:border-neutral-600 rounded"
        >
          +
        </button>
      </div>

      {/* Table Edit Modal */}
      {isEditingTable && editingTableData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-neutral-200 dark:border-neutral-700 flex items-center justify-between">
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white">Edit Table</h3>
              <div className="flex gap-2">
                <button
                  onClick={handleAddRow}
                  className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                >
                  + Add Row
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4">
              <table className="w-full border-collapse">
                <tbody>
                  {editingTableData.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={`${rIdx}-${cIdx}`} className="border border-neutral-300 dark:border-neutral-600 p-0">
                          <input
                            type="text"
                            value={cell}
                            onChange={(e) => handleCellEdit(rIdx, cIdx, e.target.value)}
                            disabled={rIdx === 0} // Header row is read-only
                            className={`w-full px-2 py-1 ${
                              rIdx === 0 
                                ? 'bg-neutral-100 dark:bg-neutral-700 font-bold cursor-not-allowed' 
                                : 'bg-white dark:bg-neutral-800'
                            } text-neutral-900 dark:text-white border-none focus:ring-2 focus:ring-primary-500`}
                          />
                        </td>
                      ))}
                      {rIdx > 0 && (
                        <td className="px-2">
                          <button
                            onClick={() => handleDeleteRow(rIdx)}
                            className="text-red-600 hover:text-red-700 text-sm"
                          >
                            🗑️
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-neutral-200 dark:border-neutral-700 flex justify-end gap-2">
              <button
                onClick={handleTableCancel}
                className="px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-700"
              >
                Cancel
              </button>
              <button
                onClick={handleTableSave}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Save Table
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherTemplateEditor;
