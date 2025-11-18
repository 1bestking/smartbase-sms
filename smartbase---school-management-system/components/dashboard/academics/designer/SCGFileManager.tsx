import React, { useState } from 'react';
import { CanvasElement } from '../../../../types/academics';
import { exportSCGToJSON, importSCGFromJSON } from '../../../../utils/pdfToSCGConverter';

interface SCGFileManagerProps {
  elements: CanvasElement[];
  onImport: (elements: CanvasElement[]) => void;
}

export const SCGFileManager: React.FC<SCGFileManagerProps> = ({ elements, onImport }) => {
  const [showMenu, setShowMenu] = useState(false);

  /**
   * Export current canvas elements as SCG file
   */
  const handleExportSCG = () => {
    if (elements.length === 0) {
      alert('No elements to export. Please add some elements to the canvas first.');
      return;
    }

    try {
      const scgJSON = exportSCGToJSON(elements);
      const blob = new Blob([scgJSON], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `template-${Date.now()}.scg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setShowMenu(false);
      alert('SCG file exported successfully!');
    } catch (error) {
      console.error('Failed to export SCG:', error);
      alert('Failed to export SCG file.');
    }
  };

  /**
   * Import SCG file and load elements to canvas
   */
  const handleImportSCG = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file extension
    if (!file.name.toLowerCase().endsWith('.scg')) {
      alert('Invalid file type. Please select an SCG file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = event.target?.result as string;
        const importedElements = importSCGFromJSON(json);

        if (!importedElements || importedElements.length === 0) {
          alert('Invalid SCG file or no elements found.');
          return;
        }

        onImport(importedElements);
        setShowMenu(false);
        alert(`Successfully imported ${importedElements.length} element(s) from SCG file!`);
      } catch (error) {
        console.error('Failed to import SCG:', error);
        alert('Failed to import SCG file. Make sure it is a valid SCG file.');
      }
    };

    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all text-sm font-medium shadow-md hover:shadow-lg"
        title="SCG File Manager - Save and load SCG files"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <span className="hidden md:inline">SCG Files</span>
      </button>

      {showMenu && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowMenu(false)}
          ></div>

          {/* Menu */}
          <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-xl border border-slate-200 z-50 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                SCG File Manager
              </h3>
              <p className="text-blue-100 text-xs mt-1">
                Structured Canvas Graphics
              </p>
            </div>

            <div className="p-3 space-y-2">
              {/* Export SCG */}
              <button
                onClick={handleExportSCG}
                disabled={elements.length === 0}
                className="w-full flex items-center gap-3 px-4 py-3 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-slate-900">Export as SCG</div>
                  <div className="text-xs text-slate-500">
                    Save {elements.length} element{elements.length !== 1 ? 's' : ''} to file
                  </div>
                </div>
              </button>

              {/* Import SCG */}
              <label className="w-full flex items-center gap-3 px-4 py-3 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-slate-900">Import SCG File</div>
                  <div className="text-xs text-slate-500">
                    Load elements from SCG file
                  </div>
                </div>
                <input
                  type="file"
                  accept=".scg"
                  onChange={handleImportSCG}
                  className="hidden"
                />
              </label>
            </div>

            <div className="bg-slate-50 px-4 py-3 border-t border-slate-200">
              <div className="text-xs text-slate-600">
                <div className="font-medium mb-1">About SCG Format:</div>
                <ul className="space-y-1 text-slate-500">
                  <li>• Structured Canvas Graphics</li>
                  <li>• Fully editable elements</li>
                  <li>• Preserves all formatting</li>
                  <li>• Compatible with PDF imports</li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
