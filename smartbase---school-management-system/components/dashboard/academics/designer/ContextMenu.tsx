import React, { useEffect, useRef } from 'react';

interface ContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onBringToFront: () => void;
  onSendToBack: () => void;
  onLock: () => void;
  onUnlock: () => void;
  onGroup?: () => void;
  onUngroup?: () => void;
  isLocked: boolean;
  hasSelection: boolean;
  hasClipboard: boolean;
  canGroup: boolean;
  canUngroup: boolean;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  onClose,
  onCopy,
  onPaste,
  onDuplicate,
  onDelete,
  onBringToFront,
  onSendToBack,
  onLock,
  onUnlock,
  onGroup,
  onUngroup,
  isLocked,
  hasSelection,
  hasClipboard,
  canGroup,
  canUngroup,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  // Adjust position if menu would go off screen
  useEffect(() => {
    if (menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      let adjustedX = x;
      let adjustedY = y;

      if (x + rect.width > viewportWidth) {
        adjustedX = viewportWidth - rect.width - 10;
      }

      if (y + rect.height > viewportHeight) {
        adjustedY = viewportHeight - rect.height - 10;
      }

      menuRef.current.style.left = `${adjustedX}px`;
      menuRef.current.style.top = `${adjustedY}px`;
    }
  }, [x, y]);

  const MenuItem = ({
    icon,
    label,
    onClick,
    shortcut,
    disabled = false,
    danger = false,
    divider = false,
  }: {
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
    shortcut?: string;
    disabled?: boolean;
    danger?: boolean;
    divider?: boolean;
  }) => (
    <>
      <button
        onClick={() => {
          if (!disabled) {
            onClick();
            onClose();
          }
        }}
        disabled={disabled}
        className={`
          w-full px-3 py-2 flex items-center gap-3 text-sm transition-colors text-left
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-100 cursor-pointer'}
          ${danger && !disabled ? 'text-red-600 hover:bg-red-50' : 'text-slate-700'}
        `}
      >
        <span className="w-4 h-4 flex-shrink-0">{icon}</span>
        <span className="flex-1">{label}</span>
        {shortcut && (
          <span className="text-xs text-slate-400 font-mono">{shortcut}</span>
        )}
      </button>
      {divider && <div className="h-px bg-slate-200 my-1" />}
    </>
  );

  return (
    <div
      ref={menuRef}
      className="fixed z-[100] bg-white rounded-lg shadow-2xl border border-slate-200 py-1 min-w-[200px] animate-in fade-in zoom-in duration-150"
      style={{ left: x, top: y }}
    >
      {hasSelection && (
        <>
          <MenuItem
            icon={
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            }
            label="Copy"
            onClick={onCopy}
            shortcut="Ctrl+C"
          />
          <MenuItem
            icon={
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            }
            label="Duplicate"
            onClick={onDuplicate}
            shortcut="Ctrl+D"
            divider
          />
        </>
      )}

      <MenuItem
        icon={
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        }
        label="Paste"
        onClick={onPaste}
        shortcut="Ctrl+V"
        disabled={!hasClipboard}
        divider={hasSelection}
      />

      {hasSelection && (
        <>
          <MenuItem
            icon={
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
              </svg>
            }
            label="Bring to Front"
            onClick={onBringToFront}
          />
          <MenuItem
            icon={
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
              </svg>
            }
            label="Send to Back"
            onClick={onSendToBack}
          />

          {canGroup && onGroup && (
            <MenuItem
              icon={
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              }
              label="Group"
              onClick={onGroup}
              shortcut="Ctrl+G"
            />
          )}

          {canUngroup && onUngroup && (
            <MenuItem
              icon={
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              }
              label="Ungroup"
              onClick={onUngroup}
              shortcut="Ctrl+Shift+G"
            />
          )}

          <div className="h-px bg-slate-200 my-1" />

          {isLocked ? (
            <MenuItem
              icon={
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                </svg>
              }
              label="Unlock"
              onClick={onUnlock}
            />
          ) : (
            <MenuItem
              icon={
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              }
              label="Lock"
              onClick={onLock}
            />
          )}

          <div className="h-px bg-slate-200 my-1" />

          <MenuItem
            icon={
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            }
            label="Delete"
            onClick={onDelete}
            shortcut="Del"
            danger
          />
        </>
      )}
    </div>
  );
};
