import React, { useCallback, useEffect, useRef } from 'react';
import { CanvasElement } from '../../../../../types/academics';

interface AccessibilityOptions {
  enableKeyboardNav?: boolean;
  enableScreenReaderAnnouncements?: boolean;
  enableFocusManagement?: boolean;
}

/**
 * Accessibility hook for template designer
 * Provides keyboard navigation, ARIA labels, and screen reader support
 */
export const useAccessibility = (
  elements: CanvasElement[],
  selectedIds: string[],
  onSelectElement: (id: string) => void,
  options: AccessibilityOptions = {}
) => {
  const {
    enableKeyboardNav = true,
    enableScreenReaderAnnouncements = true,
    enableFocusManagement = true,
  } = options;

  const announcementRef = useRef<HTMLDivElement | null>(null);
  const lastAnnouncementRef = useRef<string>('');

  /**
   * Create ARIA live region for screen reader announcements
   */
  useEffect(() => {
    if (!enableScreenReaderAnnouncements) return;

    const liveRegion = document.createElement('div');
    liveRegion.setAttribute('role', 'status');
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    liveRegion.style.position = 'absolute';
    liveRegion.style.left = '-10000px';
    liveRegion.style.width = '1px';
    liveRegion.style.height = '1px';
    liveRegion.style.overflow = 'hidden';
    
    document.body.appendChild(liveRegion);
    announcementRef.current = liveRegion;

    return () => {
      if (announcementRef.current) {
        document.body.removeChild(announcementRef.current);
      }
    };
  }, [enableScreenReaderAnnouncements]);

  /**
   * Announce message to screen readers
   */
  const announce = useCallback((message: string) => {
    if (!enableScreenReaderAnnouncements || !announcementRef.current) return;
    
    // Avoid duplicate announcements
    if (message === lastAnnouncementRef.current) return;
    lastAnnouncementRef.current = message;

    // Clear and set new message
    announcementRef.current.textContent = '';
    setTimeout(() => {
      if (announcementRef.current) {
        announcementRef.current.textContent = message;
      }
    }, 100);
  }, [enableScreenReaderAnnouncements]);

  /**
   * Get ARIA label for element
   */
  const getElementAriaLabel = useCallback((element: CanvasElement): string => {
    const typeLabel = element.type.replace('-', ' ');
    let name = '';
    if ((element as any).name) {
      name = (element as any).name;
    } else if (element.type === 'text' && (element as any).content) {
      name = (element as any).content;
    }
    const position = `at position ${Math.round(element.x)}, ${Math.round(element.y)}`;
    const size = `size ${Math.round(element.width)} by ${Math.round(element.height)}`;
    const locked = element.locked ? ', locked' : '';
    
    return `${typeLabel} element${name ? ` ${name}` : ''}, ${position}, ${size}${locked}`;
  }, []);

  /**
   * Get ARIA description for selection
   */
  const getSelectionDescription = useCallback((): string => {
    if (selectedIds.length === 0) {
      return 'No elements selected';
    } else if (selectedIds.length === 1) {
      const element = elements.find(el => el.id === selectedIds[0]);
      return element ? getElementAriaLabel(element) : 'One element selected';
    } else {
      return `${selectedIds.length} elements selected`;
    }
  }, [selectedIds, elements, getElementAriaLabel]);

  /**
   * Navigate elements with Tab/Shift+Tab
   */
  const handleKeyboardNavigation = useCallback((e: KeyboardEvent) => {
    if (!enableKeyboardNav) return;

    // Tab navigation through elements
    if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      
      if (elements.length === 0) return;

      const currentIndex = selectedIds.length > 0 
        ? elements.findIndex(el => el.id === selectedIds[0])
        : -1;

      let nextIndex: number;
      if (e.shiftKey) {
        // Shift+Tab: previous element
        nextIndex = currentIndex <= 0 ? elements.length - 1 : currentIndex - 1;
      } else {
        // Tab: next element
        nextIndex = currentIndex >= elements.length - 1 ? 0 : currentIndex + 1;
      }

      const nextElement = elements[nextIndex];
      if (nextElement) {
        onSelectElement(nextElement.id);
        announce(getElementAriaLabel(nextElement));
      }
    }
  }, [enableKeyboardNav, elements, selectedIds, onSelectElement, announce, getElementAriaLabel]);

  /**
   * Setup keyboard navigation
   */
  useEffect(() => {
    if (!enableKeyboardNav) return;

    window.addEventListener('keydown', handleKeyboardNavigation);
    return () => window.removeEventListener('keydown', handleKeyboardNavigation);
  }, [enableKeyboardNav, handleKeyboardNavigation]);

  /**
   * Announce selection changes
   */
  useEffect(() => {
    if (!enableScreenReaderAnnouncements) return;
    announce(getSelectionDescription());
  }, [selectedIds, enableScreenReaderAnnouncements, announce, getSelectionDescription]);

  /**
   * Get ARIA props for canvas container
   */
  const getCanvasAriaProps = useCallback(() => {
    return {
      role: 'application',
      'aria-label': 'Template designer canvas',
      'aria-describedby': 'canvas-instructions',
      'aria-roledescription': 'Design canvas for creating and editing templates',
    };
  }, []);

  /**
   * Get ARIA props for element
   */
  const getElementAriaProps = useCallback((element: CanvasElement, isSelected: boolean) => {
    return {
      role: 'button',
      'aria-label': getElementAriaLabel(element),
      'aria-selected': isSelected,
      'aria-disabled': element.locked,
      tabIndex: isSelected ? 0 : -1,
    };
  }, [getElementAriaLabel]);

  /**
   * Get ARIA props for toolbar buttons
   */
  const getToolbarAriaProps = useCallback((action: string, shortcut?: string) => {
    return {
      'aria-label': `${action}${shortcut ? `, keyboard shortcut ${shortcut}` : ''}`,
      role: 'button',
    };
  }, []);

  return {
    announce,
    getElementAriaLabel,
    getSelectionDescription,
    getCanvasAriaProps,
    getElementAriaProps,
    getToolbarAriaProps,
  };
};

/**
 * Hook for focus management
 */
export const useFocusManagement = (selectedIds: string[]) => {
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  /**
   * Focus on selected element
   */
  useEffect(() => {
    if (selectedIds.length === 1) {
      const elementId = selectedIds[0];
      const element = document.querySelector(`[data-element-id="${elementId}"]`) as HTMLElement;
      
      if (element && document.activeElement !== element) {
        lastFocusedRef.current = document.activeElement as HTMLElement;
        element.focus();
      }
    }
  }, [selectedIds]);

  /**
   * Restore previous focus
   */
  const restoreFocus = useCallback(() => {
    if (lastFocusedRef.current) {
      lastFocusedRef.current.focus();
      lastFocusedRef.current = null;
    }
  }, []);

  return { restoreFocus };
};

/**
 * Screen reader instructions component (hidden visually, visible to screen readers)
 */
export const ScreenReaderInstructions: React.FC = () => {
  return (
    <div id="canvas-instructions" className="sr-only">
      <h2>Template Designer Instructions</h2>
      <p>
        Use Tab and Shift+Tab to navigate between elements on the canvas.
        Use arrow keys to move selected elements.
        Press Delete or Backspace to delete selected elements.
        Press Ctrl+C to copy, Ctrl+V to paste, and Ctrl+D to duplicate.
        Press Ctrl+Z to undo and Ctrl+Y to redo.
        Press ? to view all keyboard shortcuts.
      </p>
    </div>
  );
};
