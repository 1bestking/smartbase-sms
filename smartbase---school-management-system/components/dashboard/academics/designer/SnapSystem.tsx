import React from 'react';
import { CanvasElement } from '../../../../types/academics';

interface SnapLine {
  type: 'vertical' | 'horizontal';
  position: number;
  label?: string;
}

interface SnapResult {
  x: number;
  y: number;
  snapLines: SnapLine[];
}

interface SnapSystemProps {
  elements: CanvasElement[];
  draggingElement: CanvasElement | null;
  snapThreshold?: number;
  enabled?: boolean;
  zoom: number;
}

/**
 * Calculate snapping for an element being dragged
 */
export const calculateSnapping = (
  element: CanvasElement,
  allElements: CanvasElement[],
  snapThreshold: number = 5,
  paperWidth: number = 794,
  paperHeight: number = 1123
): SnapResult => {
  const snapLines: SnapLine[] = [];
  let snappedX = element.x;
  let snappedY = element.y;

  // Element edges and center
  const elementLeft = element.x;
  const elementRight = element.x + element.width;
  const elementTop = element.y;
  const elementBottom = element.y + element.height;
  const elementCenterX = element.x + element.width / 2;
  const elementCenterY = element.y + element.height / 2;

  // Find closest snap targets
  let closestVerticalDistance = Infinity;
  let closestHorizontalDistance = Infinity;
  let verticalSnapLine: SnapLine | null = null;
  let horizontalSnapLine: SnapLine | null = null;

  allElements.forEach(target => {
    if (target.id === element.id) return;

    const targetLeft = target.x;
    const targetRight = target.x + target.width;
    const targetTop = target.y;
    const targetBottom = target.y + target.height;
    const targetCenterX = target.x + target.width / 2;
    const targetCenterY = target.y + target.height / 2;

    // Check vertical alignment (X-axis)
    const verticalChecks = [
      { pos: targetLeft, label: 'Left', delta: elementLeft - targetLeft },
      { pos: targetRight, label: 'Right', delta: elementRight - targetRight },
      { pos: targetCenterX, label: 'Center', delta: elementCenterX - targetCenterX },
      { pos: targetLeft, label: 'Left to Left', delta: elementRight - targetLeft },
      { pos: targetRight, label: 'Right to Right', delta: elementLeft - targetRight },
    ];

    verticalChecks.forEach(({ pos, label, delta }) => {
      const distance = Math.abs(delta);
      if (distance < snapThreshold && distance < closestVerticalDistance) {
        closestVerticalDistance = distance;
        snappedX = element.x - delta;
        verticalSnapLine = { type: 'vertical', position: pos, label };
      }
    });

    // Check horizontal alignment (Y-axis)
    const horizontalChecks = [
      { pos: targetTop, label: 'Top', delta: elementTop - targetTop },
      { pos: targetBottom, label: 'Bottom', delta: elementBottom - targetBottom },
      { pos: targetCenterY, label: 'Middle', delta: elementCenterY - targetCenterY },
      { pos: targetTop, label: 'Top to Top', delta: elementBottom - targetTop },
      { pos: targetBottom, label: 'Bottom to Bottom', delta: elementTop - targetBottom },
    ];

    horizontalChecks.forEach(({ pos, label, delta }) => {
      const distance = Math.abs(delta);
      if (distance < snapThreshold && distance < closestHorizontalDistance) {
        closestHorizontalDistance = distance;
        snappedY = element.y - delta;
        horizontalSnapLine = { type: 'horizontal', position: pos, label };
      }
    });
  });

  if (verticalSnapLine) snapLines.push(verticalSnapLine);
  if (horizontalSnapLine) snapLines.push(horizontalSnapLine);
  
  // ====== CANVAS CENTER & MARGIN SNAPPING ======
  const margin = 20; // Standard margin (0.5cm)
  const canvasCenterX = paperWidth / 2;
  const canvasCenterY = paperHeight / 2;
  
  // Snap to canvas center (vertical center line)
  const centerXDistance = Math.abs(elementCenterX - canvasCenterX);
  if (centerXDistance < snapThreshold) {
    snappedX = canvasCenterX - element.width / 2;
    snapLines.push({
      type: 'vertical',
      position: canvasCenterX,
      label: 'Canvas Center'
    });
  }
  
  // Snap to canvas center (horizontal center line)
  const centerYDistance = Math.abs(elementCenterY - canvasCenterY);
  if (centerYDistance < snapThreshold) {
    snappedY = canvasCenterY - element.height / 2;
    snapLines.push({
      type: 'horizontal',
      position: canvasCenterY,
      label: 'Canvas Center'
    });
  }
  
  // Snap to left margin
  const leftMarginDistance = Math.abs(elementLeft - margin);
  if (leftMarginDistance < snapThreshold) {
    snappedX = margin;
    snapLines.push({
      type: 'vertical',
      position: margin,
      label: 'Left Margin'
    });
  }
  
  // Snap to right margin
  const rightMarginDistance = Math.abs(elementRight - (paperWidth - margin));
  if (rightMarginDistance < snapThreshold) {
    snappedX = paperWidth - margin - element.width;
    snapLines.push({
      type: 'vertical',
      position: paperWidth - margin,
      label: 'Right Margin'
    });
  }
  
  // Snap to top margin
  const topMarginDistance = Math.abs(elementTop - margin);
  if (topMarginDistance < snapThreshold) {
    snappedY = margin;
    snapLines.push({
      type: 'horizontal',
      position: margin,
      label: 'Top Margin'
    });
  }
  
  // Snap to bottom margin
  const bottomMarginDistance = Math.abs(elementBottom - (paperHeight - margin));
  if (bottomMarginDistance < snapThreshold) {
    snappedY = paperHeight - margin - element.height;
    snapLines.push({
      type: 'horizontal',
      position: paperHeight - margin,
      label: 'Bottom Margin'
    });
  }

  return { x: snappedX, y: snappedY, snapLines };
};

/**
 * Visual snap guides component
 */
export const SnapGuides: React.FC<{
  snapLines: SnapLine[];
  zoom: number;
  paperWidth: number;
  paperHeight: number;
}> = ({ snapLines, zoom, paperWidth, paperHeight }) => {
  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      style={{
        width: '100%',
        height: '100%',
        zIndex: 9999,
      }}
    >
      {snapLines.map((line, index) => {
        if (line.type === 'vertical') {
          return (
            <g key={`snap-v-${index}`}>
              {/* Vertical snap line */}
              <line
                x1={line.position * zoom}
                y1={0}
                x2={line.position * zoom}
                y2={paperHeight * zoom}
                stroke="#EC4899"
                strokeWidth={1.5 / zoom}
                strokeDasharray="8,4"
                className="animate-pulse"
              />
              {/* Label */}
              {line.label && (
                <text
                  x={line.position * zoom + 8}
                  y={20}
                  fill="#EC4899"
                  fontSize={11}
                  fontWeight="600"
                  className="font-sans"
                >
                  {line.label}
                </text>
              )}
            </g>
          );
        } else {
          return (
            <g key={`snap-h-${index}`}>
              {/* Horizontal snap line */}
              <line
                x1={0}
                y1={line.position * zoom}
                x2={paperWidth * zoom}
                y2={line.position * zoom}
                stroke="#EC4899"
                strokeWidth={1.5 / zoom}
                strokeDasharray="8,4"
                className="animate-pulse"
              />
              {/* Label */}
              {line.label && (
                <text
                  x={20}
                  y={line.position * zoom - 5}
                  fill="#EC4899"
                  fontSize={11}
                  fontWeight="600"
                  className="font-sans"
                >
                  {line.label}
                </text>
              )}
            </g>
          );
        }
      })}
    </svg>
  );
};

/**
 * Hook to use snapping system
 */
export const useSnapping = (
  elements: CanvasElement[],
  enabled: boolean = true,
  threshold: number = 5,
  paperWidth: number = 794,
  paperHeight: number = 1123
) => {
  const snapElement = React.useCallback(
    (element: CanvasElement): SnapResult => {
      if (!enabled) {
        return { x: element.x, y: element.y, snapLines: [] };
      }
      return calculateSnapping(element, elements, threshold, paperWidth, paperHeight);
    },
    [elements, enabled, threshold, paperWidth, paperHeight]
  );

  return { snapElement };
};
