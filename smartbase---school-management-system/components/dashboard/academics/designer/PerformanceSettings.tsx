import React from 'react';

interface PerformanceSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  enableVirtualCanvas: boolean;
  setEnableVirtualCanvas: (enabled: boolean) => void;
  enableSnapping: boolean;
  setEnableSnapping: (enabled: boolean) => void;
  snapThreshold: number;
  setSnapThreshold: (threshold: number) => void;
  virtualCanvasStats?: {
    total: number;
    visible: number;
    culled: number;
    cullPercentage: number;
  };
}

export const PerformanceSettings: React.FC<PerformanceSettingsProps> = ({
  isOpen,
  onClose,
  enableVirtualCanvas,
  setEnableVirtualCanvas,
  enableSnapping,
  setEnableSnapping,
  snapThreshold,
  setSnapThreshold,
  virtualCanvasStats,
}) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-4 top-20 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-2xl z-[101] animate-in slide-in-from-right duration-300 max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between rounded-t-xl">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Performance</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-6">
          {/* Virtual Canvas */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <label className="text-sm font-semibold text-gray-900 dark:text-white">
                  Virtual Canvas
                </label>
              </div>
              <button
                onClick={() => setEnableVirtualCanvas(!enableVirtualCanvas)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  enableVirtualCanvas ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    enableVirtualCanvas ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Only renders visible elements for better performance with large canvases
            </p>

            {/* Stats */}
            {enableVirtualCanvas && virtualCanvasStats && (
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600 dark:text-gray-400">Total Elements</span>
                  <span className="font-mono font-semibold text-gray-900 dark:text-white">
                    {virtualCanvasStats.total}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600 dark:text-gray-400">Visible</span>
                  <span className="font-mono font-semibold text-green-600 dark:text-green-400">
                    {virtualCanvasStats.visible}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600 dark:text-gray-400">Culled</span>
                  <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                    {virtualCanvasStats.culled} ({virtualCanvasStats.cullPercentage}%)
                  </span>
                </div>
                <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    Memory Saved: ~{Math.round(virtualCanvasStats.cullPercentage * 0.8)}%
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700"></div>

          {/* Element Snapping */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
                <label className="text-sm font-semibold text-gray-900 dark:text-white">
                  Smart Snapping
                </label>
              </div>
              <button
                onClick={() => setEnableSnapping(!enableSnapping)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  enableSnapping ? 'bg-pink-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    enableSnapping ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Automatically align elements with visual guides during drag
            </p>

            {/* Snap Threshold */}
            {enableSnapping && (
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                    Snap Distance
                  </label>
                  <span className="text-xs font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                    {snapThreshold}px
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={snapThreshold}
                  onChange={(e) => setSnapThreshold(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-600"
                />
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>Precise (1px)</span>
                  <span>Relaxed (20px)</span>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700"></div>

          {/* Info Section */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                <p className="font-semibold">Performance Tips:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Virtual Canvas: Best for 50+ elements</li>
                  <li>Smart Snapping: Improves alignment precision</li>
                  <li>Keyboard shortcuts (?) for faster workflow</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Additional Features Badge */}
          <div className="flex flex-wrap gap-2">
            <div className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded text-xs font-medium">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Accessibility
            </div>
            <div className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded text-xs font-medium">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Touch Gestures
            </div>
            <div className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs font-medium">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Optimized Undo/Redo
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
