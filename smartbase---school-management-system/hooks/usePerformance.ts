import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/**
 * Performance Optimization Hooks
 * 
 * These hooks help optimize React component performance by:
 * - Memoizing expensive calculations
 * - Preventing unnecessary re-renders
 * - Debouncing frequent updates
 * - Throttling rapid function calls
 */

/**
 * Hook to debounce a value
 * Useful for search inputs, filtering, etc.
 * 
 * @param value - The value to debounce
 * @param delay - Delay in milliseconds (default: 500ms)
 * @returns Debounced value
 * 
 * @example
 * const searchQuery = useDebounce(inputValue, 300);
 * // searchQuery only updates 300ms after user stops typing
 */
export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Hook to throttle a function
 * Ensures the function is called at most once per specified delay
 * 
 * @param callback - Function to throttle
 * @param delay - Minimum delay between calls in milliseconds
 * @returns Throttled function
 * 
 * @example
 * const handleScroll = useThrottle(() => {
 *   console.log('Scrolled');
 * }, 200);
 */
export function useThrottle<T extends (...args: any[]) => any>(
  callback: T,
  delay: number = 200
): (...args: Parameters<T>) => void {
  const lastRan = useRef(Date.now());

  return useCallback(
    (...args: Parameters<T>) => {
      const now = Date.now();
      if (now - lastRan.current >= delay) {
        callback(...args);
        lastRan.current = now;
      }
    },
    [callback, delay]
  );
}

/**
 * Hook to track component render count
 * Useful for debugging performance issues
 * 
 * @param componentName - Name to identify the component
 * 
 * @example
 * useRenderCount('StudentTable'); // Logs "StudentTable rendered 5 times"
 */
export function useRenderCount(componentName: string) {
  const renderCount = useRef(0);

  useEffect(() => {
    renderCount.current += 1;
    if (process.env.NODE_ENV === 'development') {
      console.log(`${componentName} rendered ${renderCount.current} times`);
    }
  });
}

/**
 * Hook to measure component render time
 * Useful for identifying slow components
 * 
 * @param componentName - Name to identify the component
 * 
 * @example
 * useRenderTime('ExpensiveTable');
 */
export function useRenderTime(componentName: string) {
  const startTime = useRef(performance.now());

  useEffect(() => {
    const endTime = performance.now();
    const renderTime = endTime - startTime.current;
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`${componentName} render time: ${renderTime.toFixed(2)}ms`);
    }
    
    startTime.current = performance.now();
  });
}

/**
 * Hook to memoize an async function
 * Caches results based on dependencies
 * 
 * @param asyncFunction - Async function to memoize
 * @param deps - Dependencies array
 * @returns Object with data, loading, and error states
 * 
 * @example
 * const { data, loading, error } = useMemoAsync(
 *   async () => fetchStudents(classId),
 *   [classId]
 * );
 */
export function useMemoAsync<T>(
  asyncFunction: () => Promise<T>,
  deps: React.DependencyList
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    asyncFunction()
      .then((result) => {
        if (isMounted) {
          setData(result);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, deps);

  return { data, loading, error };
}

/**
 * Hook to prevent state updates on unmounted components
 * Prevents "Can't perform a React state update on an unmounted component" warnings
 * 
 * @returns Safe setState function
 * 
 * @example
 * const [data, setData] = useSafeState(null);
 * // setData can be called safely even if component unmounts
 */
export function useSafeState<T>(initialState: T): [T, (value: T) => void] {
  const [state, setState] = useState<T>(initialState);
  const isMounted = useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const safeSetState = useCallback((value: T) => {
    if (isMounted.current) {
      setState(value);
    }
  }, []);

  return [state, safeSetState];
}

/**
 * Hook to get previous value of a prop or state
 * Useful for comparing current vs previous values
 * 
 * @param value - Current value
 * @returns Previous value
 * 
 * @example
 * const prevCount = usePrevious(count);
 * if (prevCount !== count) {
 *   console.log('Count changed from', prevCount, 'to', count);
 * }
 */
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T>();
  
  useEffect(() => {
    ref.current = value;
  }, [value]);
  
  return ref.current;
}

/**
 * Hook for lazy initialization of expensive computations
 * Only computes the value once on first render
 * 
 * @param initializer - Function that returns the initial value
 * @returns Memoized value
 * 
 * @example
 * const expensiveValue = useLazyRef(() => {
 *   return someExpensiveComputation();
 * });
 */
export function useLazyRef<T>(initializer: () => T): T {
  const ref = useRef<T | null>(null);
  
  if (ref.current === null) {
    ref.current = initializer();
  }
  
  return ref.current;
}

/**
 * Hook to batch multiple state updates
 * Reduces number of re-renders when updating multiple state values
 * 
 * @param initialState - Initial state object
 * @returns [state, updateState function]
 * 
 * @example
 * const [form, updateForm] = useBatchedState({ name: '', email: '' });
 * updateForm({ name: 'John', email: 'john@example.com' }); // Single render
 */
export function useBatchedState<T extends object>(initialState: T): [T, (updates: Partial<T>) => void] {
  const [state, setState] = useState<T>(initialState);

  const updateState = useCallback((updates: Partial<T>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  return [state, updateState];
}
