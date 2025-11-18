import React, { useEffect, useState } from 'react';
import Skeleton from 'react-loading-skeleton';

export const DarkModeToggle: React.FC = () => {
    const [darkMode, setDarkMode] = useState(false);

    useEffect(() => {
        // Check if dark mode is enabled
        const isDark = document.documentElement.classList.contains('dark');
        setDarkMode(isDark);
    }, []);

    const toggleDarkMode = () => {
        if (darkMode) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        }
        setDarkMode(!darkMode);
    };

    return (
        <button
            onClick={toggleDarkMode}
            className="fixed top-4 right-4 z-50 p-3 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-600 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group"
            aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
            title={`Switch to ${darkMode ? 'light' : 'dark'} mode`}>
            {darkMode ? (
                <i data-feather="sun" className="w-6 h-6 text-yellow-500 group-hover:rotate-180 transition-transform duration-500"></i>
            ) : (
                <i data-feather="moon" className="w-6 h-6 text-slate-700 group-hover:rotate-12 transition-transform duration-300"></i>
            )}
        </button>
    );
};

export const DashboardSkeleton: React.FC = () => {
    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Header Skeleton */}
            <div className="flex justify-between items-center">
                <div>
                    <Skeleton width={200} height={32} />
                    <Skeleton width={300} height={20} style={{ marginTop: 8 }} />
                </div>
                <Skeleton width={150} height={48} borderRadius={12} />
            </div>

            {/* Stats Cards Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg">
                        <div className="flex items-center justify-between mb-4">
                            <Skeleton circle width={48} height={48} />
                        </div>
                        <Skeleton width={100} height={16} />
                        <Skeleton width={60} height={36} style={{ marginTop: 8 }} />
                    </div>
                ))}
            </div>

            {/* Charts Skeleton */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[1, 2].map((i) => (
                    <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg">
                        <Skeleton width={200} height={24} />
                        <Skeleton width={150} height={16} style={{ marginTop: 8 }} />
                        <Skeleton height={300} style={{ marginTop: 24 }} />
                    </div>
                ))}
            </div>
        </div>
    );
};

export const TemplateCardSkeleton: React.FC = () => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg overflow-hidden">
                    <Skeleton height={280} />
                    <div className="p-5">
                        <Skeleton width="80%" height={20} />
                        <Skeleton width="40%" height={16} style={{ marginTop: 8 }} />
                    </div>
                    <div className="px-5 pb-5 pt-2 flex space-x-2">
                        <Skeleton height={36} borderRadius={12} style={{ flex: 1 }} />
                        <Skeleton height={36} borderRadius={12} style={{ flex: 1 }} />
                    </div>
                </div>
            ))}
        </div>
    );
};

interface KeyboardShortcutsProps {
    shortcuts: { key: string; description: string }[];
}

export const KeyboardShortcuts: React.FC<KeyboardShortcutsProps> = ({ shortcuts }) => {
    const [showShortcuts, setShowShortcuts] = useState(false);

    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            // Show shortcuts with Ctrl/Cmd + /
            if ((e.ctrlKey || e.metaKey) && e.key === '/') {
                e.preventDefault();
                setShowShortcuts(true);
            }
            // Hide with Escape
            if (e.key === 'Escape') {
                setShowShortcuts(false);
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, []);

    if (!showShortcuts) {
        return (
            <div className="fixed bottom-4 left-4 z-40">
                <button
                    onClick={() => setShowShortcuts(true)}
                    className="px-4 py-2 bg-slate-800 dark:bg-slate-700 text-white rounded-lg shadow-lg hover:shadow-xl transition-all text-sm font-semibold"
                    aria-label="Show keyboard shortcuts">
                    <i data-feather="command" className="w-4 h-4 inline mr-2"></i>
                    Shortcuts
                </button>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 w-full max-w-md animate-scaleIn">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center">
                        <i data-feather="zap" className="w-6 h-6 mr-2 text-blue-600"></i>
                        Keyboard Shortcuts
                    </h2>
                    <button 
                        onClick={() => setShowShortcuts(false)}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                        aria-label="Close shortcuts">
                        <i data-feather="x" className="w-6 h-6"></i>
                    </button>
                </div>

                <div className="space-y-3">
                    {shortcuts.map((shortcut, index) => (
                        <div key={index} className="flex items-center justify-between py-3 border-b border-slate-200 dark:border-slate-700 last:border-0">
                            <span className="text-slate-700 dark:text-slate-300">{shortcut.description}</span>
                            <kbd className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg font-mono text-sm font-semibold border border-slate-300 dark:border-slate-600">
                                {shortcut.key}
                            </kbd>
                        </div>
                    ))}
                </div>

                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-sm text-blue-800 dark:text-blue-300">
                        <i data-feather="info" className="w-4 h-4 inline mr-1"></i>
                        Press <kbd className="px-2 py-1 bg-white dark:bg-slate-700 rounded font-mono text-xs">Ctrl+/</kbd> to toggle this menu
                    </p>
                </div>
            </div>
        </div>
    );
};

export const MobileNavToggle: React.FC<{ onClick: () => void }> = ({ onClick }) => {
    return (
        <button
            onClick={onClick}
            className="lg:hidden fixed top-4 left-4 z-50 p-3 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-600 rounded-xl shadow-lg"
            aria-label="Toggle navigation menu">
            <i data-feather="menu" className="w-6 h-6 text-slate-700 dark:text-slate-300"></i>
        </button>
    );
};

// Screen Reader Only Text
export const SROnly: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <span className="sr-only">
            {children}
        </span>
    );
};
