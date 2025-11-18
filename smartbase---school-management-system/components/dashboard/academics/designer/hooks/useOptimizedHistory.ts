import { useState, useCallback, useRef } from 'react';
import { CanvasElement } from '../../../../../types/academics';

interface HistoryEntry {
  timestamp: number;
  patches: Patch[];
  inversePatches: Patch[];
}

interface Patch {
  op: 'add' | 'remove' | 'update';
  id: string;
  element?: CanvasElement;
  oldElement?: CanvasElement;
  changes?: Partial<CanvasElement>;
}

/**
 * Optimized history system using diff-based patches instead of full state snapshots
 * Significantly reduces memory usage for large canvases
 */
export const useOptimizedHistory = (initialElements: CanvasElement[]) => {
  const [elements, setElementsState] = useState<CanvasElement[]>(initialElements);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const previousElementsRef = useRef<Map<string, CanvasElement>>(new Map());

  // Initialize previous elements map
  if (previousElementsRef.current.size === 0) {
    elements.forEach(el => previousElementsRef.current.set(el.id, { ...el }));
  }

  /**
   * Calculate diff patches between old and new elements
   */
  const calculatePatches = useCallback((
    oldElements: CanvasElement[],
    newElements: CanvasElement[]
  ): { patches: Patch[]; inversePatches: Patch[] } => {
    const patches: Patch[] = [];
    const inversePatches: Patch[] = [];
    
    const oldMap = new Map(oldElements.map(el => [el.id, el]));
    const newMap = new Map(newElements.map(el => [el.id, el]));

    // Find removed elements
    oldElements.forEach(oldEl => {
      if (!newMap.has(oldEl.id)) {
        patches.push({ op: 'remove', id: oldEl.id });
        inversePatches.push({ op: 'add', id: oldEl.id, element: oldEl });
      }
    });

    // Find added and updated elements
    newElements.forEach(newEl => {
      const oldEl = oldMap.get(newEl.id);
      
      if (!oldEl) {
        // New element
        patches.push({ op: 'add', id: newEl.id, element: newEl });
        inversePatches.push({ op: 'remove', id: newEl.id });
      } else if (JSON.stringify(oldEl) !== JSON.stringify(newEl)) {
        // Updated element - only store changed properties
        const changes: Partial<CanvasElement> = {};
        const oldChanges: Partial<CanvasElement> = {};
        
        (Object.keys(newEl) as (keyof CanvasElement)[]).forEach(key => {
          if (JSON.stringify(oldEl[key]) !== JSON.stringify(newEl[key])) {
            (changes as any)[key] = newEl[key];
            (oldChanges as any)[key] = oldEl[key];
          }
        });
        
        if (Object.keys(changes).length > 0) {
          patches.push({ op: 'update', id: newEl.id, changes });
          inversePatches.push({ op: 'update', id: newEl.id, changes: oldChanges });
        }
      }
    });

    return { patches, inversePatches };
  }, []);

  /**
   * Apply patches to elements array
   */
  const applyPatches = useCallback((
    currentElements: CanvasElement[],
    patches: Patch[]
  ): CanvasElement[] => {
    let result = [...currentElements];
    
    patches.forEach(patch => {
      switch (patch.op) {
        case 'add':
          if (patch.element) {
            result.push(patch.element);
          }
          break;
        
        case 'remove':
          result = result.filter(el => el.id !== patch.id);
          break;
        
        case 'update':
          result = result.map(el => {
            if (el.id === patch.id && patch.changes) {
              return { ...el, ...patch.changes };
            }
            return el;
          });
          break;
      }
    });
    
    return result;
  }, []);

  /**
   * Set elements and record history entry
   */
  const setElements = useCallback((
    updater: React.SetStateAction<CanvasElement[]>
  ) => {
    setElementsState(prev => {
      const newElements = typeof updater === 'function' ? updater(prev) : updater;
      
      // Calculate patches
      const { patches, inversePatches } = calculatePatches(prev, newElements);
      
      // Only record if there are actual changes
      if (patches.length > 0) {
        const newEntry: HistoryEntry = {
          timestamp: Date.now(),
          patches,
          inversePatches,
        };
        
        // Add to history (truncate future if in the middle of history)
        setHistory(prevHistory => {
          const truncated = prevHistory.slice(0, historyIndex + 1);
          // Limit history to 100 entries to prevent memory issues
          return [...truncated, newEntry].slice(-100);
        });
        
        setHistoryIndex(prev => Math.min(prev + 1, 99));
        
        // Update previous elements reference
        previousElementsRef.current.clear();
        newElements.forEach(el => previousElementsRef.current.set(el.id, { ...el }));
      }
      
      return newElements;
    });
  }, [calculatePatches, historyIndex]);

  /**
   * Undo operation
   */
  const undo = useCallback(() => {
    if (historyIndex >= 0 && historyIndex < history.length) {
      const entry = history[historyIndex];
      if (entry && entry.inversePatches) {
        setElementsState(prev => {
          const result = applyPatches(prev, entry.inversePatches);
          previousElementsRef.current.clear();
          result.forEach(el => previousElementsRef.current.set(el.id, { ...el }));
          return result;
        });
        setHistoryIndex(prev => prev - 1);
      }
    }
  }, [historyIndex, history, applyPatches]);

  /**
   * Redo operation
   */
  const redo = useCallback(() => {
    if (historyIndex < history.length - 1 && historyIndex + 1 < history.length) {
      const entry = history[historyIndex + 1];
      if (entry && entry.patches) {
        setElementsState(prev => {
          const result = applyPatches(prev, entry.patches);
          previousElementsRef.current.clear();
          result.forEach(el => previousElementsRef.current.set(el.id, { ...el }));
          return result;
        });
        setHistoryIndex(prev => prev + 1);
      }
    }
  }, [historyIndex, history, applyPatches]);


  /**
   * Get history stats for debugging
   */
  const getHistoryStats = useCallback(() => {
    const totalPatches = history.reduce((sum, entry) => sum + entry.patches.length, 0);
    const avgPatchesPerEntry = history.length > 0 ? totalPatches / history.length : 0;
    
    return {
      entries: history.length,
      currentIndex: historyIndex,
      totalPatches,
      avgPatchesPerEntry: avgPatchesPerEntry.toFixed(2),
      canUndo: historyIndex >= 0,
      canRedo: historyIndex < history.length - 1,
    };
  }, [history, historyIndex]);

  return {
    elements,
    setElements,
    undo,
    redo,
    canUndo: historyIndex >= 0,
    canRedo: historyIndex < history.length - 1,
    historyIndex,
    historyLength: history.length,
    getHistoryStats,
  };
};
