import React from 'react';

interface GridOptionsPanelProps {
  showGrid: boolean;
  setShowGrid: (show: boolean) => void;
  gridSize: number;
  setGridSize: (size: number) => void;
  snapToGrid: boolean;
  setSnapToGrid: (snap: boolean) => void;
}

export const GridOptionsPanel: React.FC<GridOptionsPanelProps> = ({
  showGrid,
  setShowGrid,
  gridSize,
  setGridSize,
  snapToGrid,
  setSnapToGrid,
}) => {
  const gridSizePresets = [
    { value: 5, label: '5px', description: 'Very Fine' },
    { value: 10, label: '10px', description: 'Fine' },
    { value: 20, label: '20px', description: 'Standard' },
    { value: 40, label: '40px', description: 'Coarse' },
    { value: 50, label: '50px', description: 'Very Coarse' },
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Grid Toggle */}
      <div>
        <label className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
              </svg>
            </div>
            <div>
              <div className="font-medium text-gray-900 dark:text-white text-sm">Show Grid</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Display canvas grid</div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={showGrid}
            onChange={(e) => setShowGrid(e.target.checked)}
            className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
          />
        </label>
      </div>

      {/* Grid Size Selector */}
      {showGrid && (
        <div className="space-y-3 animate-in slide-in-from-top duration-200">
          <label className="block text-sm font-bold text-gray-900 dark:text-white">
            Grid Size: {gridSize}px
          </label>
          
          {/* Preset Buttons */}
          <div className="grid grid-cols-3 gap-2">
            {gridSizePresets.map((preset) => (
              <button
                key={preset.value}
                onClick={() => setGridSize(preset.value)}
                className={`p-3 rounded-lg border-2 transition-all text-center ${
                  gridSize === preset.value
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="font-semibold text-gray-900 dark:text-white text-sm">
                  {preset.label}
                </div>
                <div className="text-[10px] text-gray-600 dark:text-gray-400">
                  {preset.description}
                </div>
              </button>
            ))}
          </div>

          {/* Custom Grid Size Slider */}
          <div>
            <label className="block text-xs text-gray-600 dark:text-gray-400 mb-2">
              Custom Size
            </label>
            <input
              type="range"
              min="5"
              max="100"
              step="5"
              value={gridSize}
              onChange={(e) => setGridSize(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-[10px] text-gray-500 dark:text-gray-400 mt-1">
              <span>5px</span>
              <span>50px</span>
              <span>100px</span>
            </div>
          </div>
        </div>
      )}

      {/* Snap to Grid Toggle */}
      {showGrid && (
        <div className="animate-in slide-in-from-top duration-200" style={{ animationDelay: '50ms' }}>
          <label className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg text-green-600 dark:text-green-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
              </div>
              <div>
                <div className="font-medium text-gray-900 dark:text-white text-sm">Snap to Grid</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Auto-align elements to grid</div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={snapToGrid}
              onChange={(e) => setSnapToGrid(e.target.checked)}
              className="w-5 h-5 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500 focus:ring-2"
            />
          </label>
        </div>
      )}

      {/* Visual Preview */}
      {showGrid && (
        <div className="p-4 bg-gray-100 dark:bg-gray-700/50 rounded-lg border-2 border-gray-200 dark:border-gray-600 animate-in fade-in duration-200" style={{ animationDelay: '100ms' }}>
          <div className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Preview</div>
          <div 
            className="w-full h-24 bg-white dark:bg-gray-800 rounded border border-gray-300 dark:border-gray-600"
            style={{
              backgroundImage: `radial-gradient(circle, #94a3b8 1px, transparent 1px)`,
              backgroundSize: `${gridSize}px ${gridSize}px`,
            }}
          >
            <div className="flex items-center justify-center h-full">
              <div className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded shadow-lg">
                {gridSize}px grid
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Help Text */}
      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
        <div className="flex items-start gap-2">
          <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="text-xs text-blue-700 dark:text-blue-300">
            {snapToGrid ? (
              <span>Elements will automatically align to the {gridSize}px grid when moved.</span>
            ) : (
              <span>Grid is visible but elements can be placed freely. Enable "Snap to Grid" for precise alignment.</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
