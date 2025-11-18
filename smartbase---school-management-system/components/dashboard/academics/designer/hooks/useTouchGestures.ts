import { useCallback, useRef, useEffect } from 'react';

interface TouchGestureHandlers {
  onPinchZoom?: (scale: number, centerX: number, centerY: number) => void;
  onTwoFingerPan?: (deltaX: number, deltaY: number) => void;
  onSingleTap?: (x: number, y: number) => void;
  onDoubleTap?: (x: number, y: number) => void;
  onLongPress?: (x: number, y: number) => void;
}

interface TouchState {
  initialDistance: number;
  initialScale: number;
  lastTouchTime: number;
  longPressTimer: NodeJS.Timeout | null;
  touchStartPos: { x: number; y: number } | null;
  lastPanPos: { x: number; y: number } | null;
}

/**
 * Hook for mobile touch gestures in template designer
 * Supports pinch-to-zoom, two-finger pan, tap, double-tap, and long-press
 */
export const useTouchGestures = (
  elementRef: React.RefObject<HTMLElement>,
  handlers: TouchGestureHandlers = {},
  options: {
    doubleTapDelay?: number;
    longPressDelay?: number;
    pinchSensitivity?: number;
  } = {}
) => {
  const {
    doubleTapDelay = 300,
    longPressDelay = 500,
    pinchSensitivity = 0.01,
  } = options;

  const touchStateRef = useRef<TouchState>({
    initialDistance: 0,
    initialScale: 1,
    lastTouchTime: 0,
    longPressTimer: null,
    touchStartPos: null,
    lastPanPos: null,
  });

  /**
   * Calculate distance between two touch points
   */
  const getTouchDistance = useCallback((touches: TouchList): number => {
    if (touches.length < 2) return 0;
    
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }, []);

  /**
   * Get center point between two touches
   */
  const getTouchCenter = useCallback((touches: TouchList): { x: number; y: number } => {
    if (touches.length === 1) {
      return { x: touches[0].clientX, y: touches[0].clientY };
    }
    
    const x = (touches[0].clientX + touches[1].clientX) / 2;
    const y = (touches[0].clientY + touches[1].clientY) / 2;
    return { x, y };
  }, []);

  /**
   * Clear long press timer
   */
  const clearLongPressTimer = useCallback(() => {
    if (touchStateRef.current.longPressTimer) {
      clearTimeout(touchStateRef.current.longPressTimer);
      touchStateRef.current.longPressTimer = null;
    }
  }, []);

  /**
   * Handle touch start
   */
  const handleTouchStart = useCallback((e: TouchEvent) => {
    const touches = e.touches;
    const state = touchStateRef.current;

    if (touches.length === 1) {
      // Single touch - potential tap or long press
      const touch = touches[0];
      state.touchStartPos = { x: touch.clientX, y: touch.clientY };
      
      // Setup long press detection
      if (handlers.onLongPress) {
        state.longPressTimer = setTimeout(() => {
          if (state.touchStartPos) {
            handlers.onLongPress!(state.touchStartPos.x, state.touchStartPos.y);
          }
        }, longPressDelay);
      }
    } else if (touches.length === 2) {
      // Two fingers - pinch or pan
      clearLongPressTimer();
      state.initialDistance = getTouchDistance(touches);
      state.initialScale = 1;
      state.lastPanPos = getTouchCenter(touches);
      e.preventDefault(); // Prevent default zoom behavior
    }
  }, [handlers, longPressDelay, getTouchDistance, getTouchCenter, clearLongPressTimer]);

  /**
   * Handle touch move
   */
  const handleTouchMove = useCallback((e: TouchEvent) => {
    const touches = e.touches;
    const state = touchStateRef.current;

    // Cancel long press on movement
    clearLongPressTimer();

    if (touches.length === 2) {
      e.preventDefault(); // Prevent default gestures
      
      const currentDistance = getTouchDistance(touches);
      const center = getTouchCenter(touches);

      // Pinch zoom
      if (handlers.onPinchZoom && state.initialDistance > 0) {
        const scale = currentDistance / state.initialDistance;
        const deltaScale = (scale - state.initialScale) * pinchSensitivity;
        state.initialScale = scale;
        
        handlers.onPinchZoom(1 + deltaScale, center.x, center.y);
      }

      // Two-finger pan
      if (handlers.onTwoFingerPan && state.lastPanPos) {
        const deltaX = center.x - state.lastPanPos.x;
        const deltaY = center.y - state.lastPanPos.y;
        
        if (Math.abs(deltaX) > 1 || Math.abs(deltaY) > 1) {
          handlers.onTwoFingerPan(deltaX, deltaY);
        }
      }
      
      state.lastPanPos = center;
    } else if (touches.length === 1 && state.touchStartPos) {
      // Check if moved significantly (cancels tap)
      const touch = touches[0];
      const dx = touch.clientX - state.touchStartPos.x;
      const dy = touch.clientY - state.touchStartPos.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance > 10) {
        state.touchStartPos = null; // Cancel tap detection
      }
    }
  }, [handlers, getTouchDistance, getTouchCenter, pinchSensitivity, clearLongPressTimer]);

  /**
   * Handle touch end
   */
  const handleTouchEnd = useCallback((e: TouchEvent) => {
    const state = touchStateRef.current;
    clearLongPressTimer();

    // Handle tap gestures
    if (e.changedTouches.length === 1 && state.touchStartPos) {
      const touch = e.changedTouches[0];
      const now = Date.now();
      const timeSinceLastTouch = now - state.lastTouchTime;

      // Check if this is a double tap
      if (timeSinceLastTouch < doubleTapDelay && handlers.onDoubleTap) {
        handlers.onDoubleTap(touch.clientX, touch.clientY);
        state.lastTouchTime = 0; // Reset to prevent triple-tap
      } else {
        // Single tap
        if (handlers.onSingleTap) {
          // Delay slightly to detect potential double tap
          setTimeout(() => {
            const timeSinceThisTouch = Date.now() - now;
            if (timeSinceThisTouch >= doubleTapDelay - 50) {
              handlers.onSingleTap!(touch.clientX, touch.clientY);
            }
          }, doubleTapDelay);
        }
        state.lastTouchTime = now;
      }
    }

    // Reset touch state
    if (e.touches.length === 0) {
      state.touchStartPos = null;
      state.lastPanPos = null;
      state.initialDistance = 0;
      state.initialScale = 1;
    }
  }, [handlers, doubleTapDelay, clearLongPressTimer]);

  /**
   * Handle touch cancel
   */
  const handleTouchCancel = useCallback(() => {
    clearLongPressTimer();
    touchStateRef.current.touchStartPos = null;
    touchStateRef.current.lastPanPos = null;
  }, [clearLongPressTimer]);

  /**
   * Setup event listeners
   */
  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    // Add touch event listeners with passive: false for preventDefault
    element.addEventListener('touchstart', handleTouchStart, { passive: false });
    element.addEventListener('touchmove', handleTouchMove, { passive: false });
    element.addEventListener('touchend', handleTouchEnd, { passive: false });
    element.addEventListener('touchcancel', handleTouchCancel, { passive: false });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
      element.removeEventListener('touchcancel', handleTouchCancel);
      clearLongPressTimer();
    };
  }, [elementRef, handleTouchStart, handleTouchMove, handleTouchEnd, handleTouchCancel, clearLongPressTimer]);

  /**
   * Check if device supports touch
   */
  const isTouchDevice = useCallback(() => {
    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      (navigator as any).msMaxTouchPoints > 0
    );
  }, []);

  return {
    isTouchDevice: isTouchDevice(),
  };
};

/**
 * Hook for detecting swipe gestures
 */
export const useSwipeGesture = (
  elementRef: React.RefObject<HTMLElement>,
  onSwipe: (direction: 'left' | 'right' | 'up' | 'down', distance: number) => void,
  threshold: number = 50
) => {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        touchStartRef.current = { x: touch.clientX, y: touch.clientY };
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStartRef.current || e.changedTouches.length !== 1) return;

      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartRef.current.x;
      const deltaY = touch.clientY - touchStartRef.current.y;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      if (distance >= threshold) {
        const angle = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
        
        let direction: 'left' | 'right' | 'up' | 'down';
        if (angle >= -45 && angle <= 45) {
          direction = 'right';
        } else if (angle >= 45 && angle <= 135) {
          direction = 'down';
        } else if (angle >= -135 && angle <= -45) {
          direction = 'up';
        } else {
          direction = 'left';
        }

        onSwipe(direction, distance);
      }

      touchStartRef.current = null;
    };

    element.addEventListener('touchstart', handleTouchStart, { passive: true });
    element.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  }, [elementRef, onSwipe, threshold]);
};
