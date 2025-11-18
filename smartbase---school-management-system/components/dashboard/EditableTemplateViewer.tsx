import React, { useState, useEffect } from 'react';
import { SpreadsheetTemplate } from '../../hooks/useSpreadsheetTemplates';
import { CanvasElement } from '../../types/academics';
import toast from 'react-hot-toast';

interface EditableTemplateViewerProps {
  template: SpreadsheetTemplate;
  onClose: () => void;
  onSave?: (elements: CanvasElement[]) => void;
}

/**
 * EditableTemplateViewer Component
 * 
 * Allows teachers to edit admin templates with restrictions:
 * - CAN edit: Table data (names, grades), add rows/columns
 * - CANNOT edit/delete: Headers, footers, school name, protected text elements
 */
const EditableTemplateViewer: React.FC<EditableTemplateViewerProps> = ({
  template,
  onClose,
  onSave
}) => {
  const [elements, setElements] = useState<CanvasElement[]>(template.elements || []);
  const [hasChanges, setHasChanges] = useState(false);

  // Define protected element types that cannot be edited/deleted
  const isProtectedElement = (element: CanvasElement): boolean => {
    // Protect elements with specific keywords in their text
    if (element.type === 'text' && element.text) {
      const lowerText = element.text.toLowerCase();
      const protectedKeywords = ['school', 'header', 'logo', 'address', 'contact'];
      if (protectedKeywords.some(keyword => lowerText.includes(keyword))) {
        return true;
      }
    }
    
    // Protect elements marked as protected
    if ((element as any).protected === true) {
      return true;
    }
    
    // Protect elements in header/footer positions (top 10% or bottom 10%)
    if (element.y < 50 || element.y > 750) {
      return true;
    }
    
    return false;
  };

  const handleTableEdit = (elementId: string, newData: any) => {
    setElements(elements.map(el =>
      el.id === elementId ? { ...el, data: newData } : el
    ));
    setHasChanges(true);
  };

  const handleAddRow = (elementId: string) => {
    setElements(elements.map(el => {
      if (el.id === elementId && el.type === 'table' && el.data) {
        const currentData = el.data as any[][];
        const newRow = new Array(currentData[0]?.length || 3).fill('');
        return { ...el, data: [...currentData, newRow] };
      }
      return el;
    }));
    setHasChanges(true);
  };

  const handleAddColumn = (elementId: string) => {
    setElements(elements.map(el => {
      if (el.id === elementId && el.type === 'table' && el.data) {
        const currentData = el.data as any[][];
        const newData = currentData.map(row => [...row, '']);
        return { ...el, data: newData };
      }
      return el;
    }));
    setHasChanges(true);
  };

  const handleCellEdit = (elementId: string, rowIndex: number, colIndex: number, value: string) => {
    setElements(elements.map(el => {
      if (el.id === elementId && el.type === 'table' && el.data) {
        const newData = (el.data as any[][]).map((row, rIdx) =>
          rIdx === rowIndex
            ? row.map((cell, cIdx) => (cIdx === colIndex ? value : cell))
            : row
        );
        return { ...el, data: newData };
      }
      return el;
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    if (onSave) {
      onSave(elements);
      toast.success('Changes saved successfully!');
      setHasChanges(false);
    }
  };

  const renderElement = (element: CanvasElement) => {
    const isProtected = isProtectedElement(element);

    switch (element.type) {
      case 'text':
        return (
          <div
            key={element.id}
            style={{
              position: 'absolute',
              left: element.x,
              top: element.y,
              fontSize: element.fontSize || 16,
              fontWeight: element.fontWeight || 'normal',
              color: element.color || '#000',
              fontFamily: element.fontFamily || 'Arial',
            }}
            className={`${isProtected ? 'bg-gray-100 border-2 border-gray-300' : ''} px-2 py-1`}
          >
            {element.text}
            {isProtected && (
              <span className="ml-2 text-xs text-gray-500" title="Protected element">🔒</span>
            )}
          </div>
        );

      case 'table':
        const tableData = element.data as any[][];
        return (
          <div
            key={element.id}
            style={{
              position: 'absolute',
              left: element.x,
              top: element.y,
              width: element.width || 400,
            }}
            className="border border-gray-300 bg-white shadow-sm"
          >
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <tbody>
                  {tableData?.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, colIndex) => (
                        <td
                          key={colIndex}
                          className="border border-gray-300 px-2 py-1"
                        >
                          <input
                            type="text"
                            value={cell}
                            onChange={(e) => handleCellEdit(element.id, rowIndex, colIndex, e.target.value)}
                            className="w-full bg-transparent focus:outline-none focus:bg-blue-50"
                            placeholder="Enter value"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Table Controls */}
            <div className="flex gap-2 p-2 bg-gray-50 border-t border-gray-300">
              <button
                onClick={() => handleAddRow(element.id)}
                className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
                title="Add Row"
              >
                + Row
              </button>
              <button
                onClick={() => handleAddColumn(element.id)}
                className="px-3 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
                title="Add Column"
              >
                + Column
              </button>
            </div>
          </div>
        );

      case 'image':
        return (
          <div
            key={element.id}
            style={{
              position: 'absolute',
              left: element.x,
              top: element.y,
              width: element.width || 100,
              height: element.height || 100,
            }}
            className={`${isProtected ? 'border-2 border-gray-300' : ''}`}
          >
            {element.src && <img src={element.src} alt="" className="w-full h-full object-contain" />}
            {isProtected && (
              <span className="absolute top-0 right-0 bg-gray-200 text-xs px-1">🔒</span>
            )}
          </div>
        );

      case 'shape':
        return (
          <div
            key={element.id}
            style={{
              position: 'absolute',
              left: element.x,
              top: element.y,
              width: element.width || 100,
              height: element.height || 100,
              backgroundColor: element.fill || '#ddd',
              borderRadius: element.shape === 'circle' ? '50%' : '0',
            }}
            className={`${isProtected ? 'border-2 border-gray-300' : ''}`}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl w-full max-w-7xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-200 dark:border-neutral-700">
          <div>
            <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
              Edit Template: {template.name}
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
              Edit student names, grades, and add rows/columns. Protected elements are locked 🔒
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Info Banner */}
        <div className="px-6 py-3 bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-sm text-blue-800 dark:text-blue-200">
              <p className="font-semibold">Editing Instructions:</p>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>Click on table cells to edit names and grades</li>
                <li>Use "+ Row" and "+ Column" buttons to expand tables</li>
                <li>Elements with 🔒 are protected and cannot be modified</li>
                <li>Remember to save your changes before closing</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 overflow-auto p-6">
          <div className="relative bg-white border border-neutral-200" style={{ width: 800, height: 1100, margin: '0 auto' }}>
            {elements.map(element => renderElement(element))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900">
          <div className="text-sm text-neutral-600 dark:text-neutral-400">
            {hasChanges ? (
              <span className="text-orange-600 dark:text-orange-400">⚠️ Unsaved changes</span>
            ) : (
              <span className="text-green-600 dark:text-green-400">✓ All changes saved</span>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded-lg hover:bg-neutral-300 dark:hover:bg-neutral-600 transition-colors"
            >
              Close
            </button>
            <button
              onClick={handleSave}
              disabled={!hasChanges}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {hasChanges ? 'Save Changes' : 'Saved'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditableTemplateViewer;
