import { useMemo } from 'react';
import { CanvasElement } from '../../../../../types/academics';

interface ViewportBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/**
 * Virtual canvas hook for performance optimization
 * Only renders elements visible in the current viewport
 */
export const useVirtualCanvas = (
  elements: CanvasElement[],
  zoom: number,
  viewportWidth: number,
  viewportHeight: number,
  bufferFactor: number = 1.5 // Render extra elements outside viewport
) => {
  const visibleElements = useMemo(() => {
    // Calculate viewport bounds with buffer
    const bounds: ViewportBounds = {
      minX: -viewportWidth * bufferFactor / zoom,
      maxX: viewportWidth * bufferFactor / zoom,
      minY: -viewportHeight * bufferFactor / zoom,
      maxY: viewportHeight * bufferFactor / zoom,
    };

    // Filter elements that intersect with viewport
    return elements.filter(element => {
      const elementRight = element.x + element.width;
      const elementBottom = element.y + element.height;

      // Check if element intersects with viewport bounds
      return (
        element.x < bounds.maxX &&
        elementRight > bounds.minX &&
        element.y < bounds.maxY &&
        elementBottom > bounds.minY
      );
    });
  }, [elements, zoom, viewportWidth, viewportHeight, bufferFactor]);

  const stats = useMemo(() => ({
    total: elements.length,
    visible: visibleElements.length,
    culled: elements.length - visibleElements.length,
    cullPercentage: elements.length > 0 
      ? Math.round((1 - visibleElements.length / elements.length) * 100)
      : 0,
  }), [elements.length, visibleElements.length]);

  return {
    visibleElements,
    stats,
  };
};
