import React from 'react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Shortcut {
  keys: string[];
  description: string;
}

interface ShortcutCategory {
  title: string;
  icon: JSX.Element;
  shortcuts: Shortcut[];
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const categories: ShortcutCategory[] = [
    {
      title: 'Selection',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
        </svg>
      ),
      shortcuts: [
        { keys: ['Ctrl', 'A'], description: 'Select all elements' },
        { keys: ['Esc'], description: 'Deselect all' },
        { keys: ['Click'], description: 'Select single element' },
        { keys: ['Shift', 'Click'], description: 'Add to selection' },
        { keys: ['Drag'], description: 'Box selection' },
      ],
    },
    {
      title: 'Editing',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
      shortcuts: [
        { keys: ['Ctrl', 'C'], description: 'Copy selected elements' },
        { keys: ['Ctrl', 'V'], description: 'Paste elements' },
        { keys: ['Ctrl', 'X'], description: 'Cut elements' },
        { keys: ['Ctrl', 'D'], description: 'Duplicate elements' },
        { keys: ['Delete'], description: 'Delete selected elements' },
        { keys: ['Backspace'], description: 'Delete selected elements' },
      ],
    },
    {
      title: 'Undo/Redo',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.333 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z" />
        </svg>
      ),
      shortcuts: [
        { keys: ['Ctrl', 'Z'], description: 'Undo last action' },
        { keys: ['Ctrl', 'Y'], description: 'Redo action' },
        { keys: ['Ctrl', 'Shift', 'Z'], description: 'Redo action (alternate)' },
      ],
    },
    {
      title: 'Layers & Order',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
        </svg>
      ),
      shortcuts: [
        { keys: ['Ctrl', ']'], description: 'Bring forward' },
        { keys: ['Ctrl', '['], description: 'Send backward' },
        { keys: ['Ctrl', 'Shift', ']'], description: 'Bring to front' },
        { keys: ['Ctrl', 'Shift', '['], description: 'Send to back' },
      ],
    },
    {
      title: 'Grouping',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      shortcuts: [
        { keys: ['Ctrl', 'G'], description: 'Group selected elements' },
        { keys: ['Ctrl', 'Shift', 'G'], description: 'Ungroup elements' },
        { keys: ['Ctrl', 'L'], description: 'Lock/unlock elements' },
      ],
    },
    {
      title: 'Movement',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      ),
      shortcuts: [
        { keys: ['↑', '↓', '←', '→'], description: 'Nudge 1px' },
        { keys: ['Shift', '↑', '↓', '←', '→'], description: 'Nudge 10px' },
      ],
    },
    {
      title: 'View',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      ),
      shortcuts: [
        { keys: ['Ctrl', 'Scroll'], description: 'Zoom in/out' },
        { keys: ['Ctrl', '0'], description: 'Reset zoom to 100%' },
        { keys: ['Space', 'Drag'], description: 'Pan canvas' },
      ],
    },
    {
      title: 'Actions',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
        </svg>
      ),
      shortcuts: [
        { keys: ['Ctrl', 'S'], description: 'Save/publish template' },
        { keys: ['?'], description: 'Show this help' },
        { keys: ['Double Click'], description: 'Edit text element' },
      ],
    },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden animate-in zoom-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 flex items-center justify-between border-b border-blue-500">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Keyboard Shortcuts</h2>
              <p className="text-sm text-blue-100">Master the designer with these shortcuts</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors group"
            aria-label="Close shortcuts"
          >
            <svg className="w-6 h-6 text-white group-hover:rotate-90 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-100px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categories.map((category, idx) => (
              <div
                key={category.title}
                className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 border border-gray-200 dark:border-gray-600 hover:shadow-md transition-all duration-200"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                {/* Category Header */}
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-300 dark:border-gray-600">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                    {category.icon}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">{category.title}</h3>
                </div>

                {/* Shortcuts List */}
                <div className="space-y-3">
                  {category.shortcuts.map((shortcut, sIdx) => (
                    <div key={sIdx} className="flex items-center justify-between gap-3">
                      <span className="text-sm text-gray-600 dark:text-gray-300 flex-1">
                        {shortcut.description}
                      </span>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {shortcut.keys.map((key, kIdx) => (
                          <React.Fragment key={kIdx}>
                            <kbd className="px-2 py-1 text-xs font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 rounded shadow-sm border border-gray-300 dark:border-gray-600 min-w-[2rem] text-center">
                              {key}
                            </kbd>
                            {kIdx < shortcut.keys.length - 1 && (
                              <span className="text-gray-400 text-xs">+</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer Tip */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">Pro Tip</p>
                <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                  Press <kbd className="px-1.5 py-0.5 text-xs font-semibold bg-white dark:bg-gray-800 rounded border border-blue-300 dark:border-blue-700">?</kbd> anytime to view these shortcuts while working.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
