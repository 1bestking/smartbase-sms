import React from 'react';
import { CanvasElement } from '../../../../types/academics';

interface AlignmentGuidesProps {
  elements: CanvasElement[];
  draggingElements: CanvasElement[];
  zoom: number;
}

interface Guide {
  position: number;
  orientation: 'horizontal' | 'vertical';
  type: 'edge' | 'center';
}

const SNAP_THRESHOLD = 5; // pixels

export const calculateAlignmentGuides = (
  draggingElements: CanvasElement[],
  staticElements: CanvasElement[],
  snapThreshold: number = SNAP_THRESHOLD
): { guides: Guide[]; snapDeltas: { x: number; y: number } } => {
  if (draggingElements.length === 0) {
    return { guides: [], snapDeltas: { x: 0, y: 0 } };
  }

  const guides: Guide[] = [];
  let snapDeltaX = 0;
  let snapDeltaY = 0;
  let minDistanceX = Infinity;
  let minDistanceY = Infinity;

  // Get bounds of dragging elements
  const draggingBounds = draggingElements.reduce(
    (acc, el) => ({
      left: Math.min(acc.left, el.x),
      right: Math.max(acc.right, el.x + el.width),
      top: Math.min(acc.top, el.y),
      bottom: Math.max(acc.bottom, el.y + el.height),
      centerX: 0,
      centerY: 0,
    }),
    { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity, centerX: 0, centerY: 0 }
  );

  draggingBounds.centerX = (draggingBounds.left + draggingBounds.right) / 2;
  draggingBounds.centerY = (draggingBounds.top + draggingBounds.bottom) / 2;

  // Check alignment with each static element
  staticElements.forEach(staticEl => {
    const staticBounds = {
      left: staticEl.x,
      right: staticEl.x + staticEl.width,
      top: staticEl.y,
      bottom: staticEl.y + staticEl.height,
      centerX: staticEl.x + staticEl.width / 2,
      centerY: staticEl.y + staticEl.height / 2,
    };

    // Vertical alignment checks
    const verticalChecks = [
      { pos: staticBounds.left, dragPos: draggingBounds.left, type: 'edge' as const },
      { pos: staticBounds.right, dragPos: draggingBounds.right, type: 'edge' as const },
      { pos: staticBounds.centerX, dragPos: draggingBounds.centerX, type: 'center' as const },
      { pos: staticBounds.left, dragPos: draggingBounds.right, type: 'edge' as const },
      { pos: staticBounds.right, dragPos: draggingBounds.left, type: 'edge' as const },
    ];

    verticalChecks.forEach(({ pos, dragPos, type }) => {
      const distance = Math.abs(pos - dragPos);
      if (distance < snapThreshold && distance < minDistanceX) {
        minDistanceX = distance;
        snapDeltaX = pos - dragPos;
        guides.push({ position: pos, orientation: 'vertical', type });
      }
    });

    // Horizontal alignment checks
    const horizontalChecks = [
      { pos: staticBounds.top, dragPos: draggingBounds.top, type: 'edge' as const },
      { pos: staticBounds.bottom, dragPos: draggingBounds.bottom, type: 'edge' as const },
      { pos: staticBounds.centerY, dragPos: draggingBounds.centerY, type: 'center' as const },
      { pos: staticBounds.top, dragPos: draggingBounds.bottom, type: 'edge' as const },
      { pos: staticBounds.bottom, dragPos: draggingBounds.top, type: 'edge' as const },
    ];

    horizontalChecks.forEach(({ pos, dragPos, type }) => {
      const distance = Math.abs(pos - dragPos);
      if (distance < snapThreshold && distance < minDistanceY) {
        minDistanceY = distance;
        snapDeltaY = pos - dragPos;
        guides.push({ position: pos, orientation: 'horizontal', type });
      }
    });
  });

  // Remove duplicate guides
  const uniqueGuides = guides.filter((guide, index, self) =>
    index === self.findIndex(g =>
      g.position === guide.position && g.orientation === guide.orientation
    )
  );

  return {
    guides: uniqueGuides,
    snapDeltas: { x: snapDeltaX, y: snapDeltaY },
  };
};

export const AlignmentGuides: React.FC<AlignmentGuidesProps> = ({
  elements,
  draggingElements,
  zoom,
}) => {
  if (draggingElements.length === 0) return null;

  const staticElements = elements.filter(
    el => !draggingElements.some(drag => drag.id === el.id)
  );

  const { guides } = calculateAlignmentGuides(draggingElements, staticElements);

  return (
    <>
      {guides.map((guide, index) => {
        if (guide.orientation === 'vertical') {
          return (
            <div
              key={`v-${index}-${guide.position}`}
              className="absolute pointer-events-none"
              style={{
                left: guide.position,
                top: 0,
                bottom: 0,
                width: 1,
                backgroundColor: guide.type === 'center' ? '#F59E0B' : '#3B82F6',
                boxShadow: '0 0 4px rgba(0,0,0,0.3)',
                zIndex: 1000,
              }}
            >
              {/* Guide line extends beyond visible area */}
              <div
                className="absolute"
                style={{
                  left: 0,
                  top: -1000,
                  bottom: -1000,
                  width: 1,
                  backgroundColor: guide.type === 'center' ? '#F59E0B' : '#3B82F6',
                  opacity: 0.6,
                }}
              />
            </div>
          );
        } else {
          return (
            <div
              key={`h-${index}-${guide.position}`}
              className="absolute pointer-events-none"
              style={{
                top: guide.position,
                left: 0,
                right: 0,
                height: 1,
                backgroundColor: guide.type === 'center' ? '#F59E0B' : '#3B82F6',
                boxShadow: '0 0 4px rgba(0,0,0,0.3)',
                zIndex: 1000,
              }}
            >
              {/* Guide line extends beyond visible area */}
              <div
                className="absolute"
                style={{
                  top: 0,
                  left: -1000,
                  right: -1000,
                  height: 1,
                  backgroundColor: guide.type === 'center' ? '#F59E0B' : '#3B82F6',
                  opacity: 0.6,
                }}
              />
            </div>
          );
        }
      })}
    </>
  );
};

// Distance indicator component
interface DistanceIndicatorProps {
  from: { x: number; y: number };
  to: { x: number; y: number };
  orientation: 'horizontal' | 'vertical';
}

export const DistanceIndicator: React.FC<DistanceIndicatorProps> = ({
  from,
  to,
  orientation,
}) => {
  const distance = orientation === 'horizontal'
    ? Math.abs(to.x - from.x)
    : Math.abs(to.y - from.y);

  if (distance < 10) return null; // Don't show for very small distances

  const startX = orientation === 'horizontal' ? Math.min(from.x, to.x) : from.x;
  const startY = orientation === 'vertical' ? Math.min(from.y, to.y) : from.y;
  const endX = orientation === 'horizontal' ? Math.max(from.x, to.x) : from.x;
  const endY = orientation === 'vertical' ? Math.max(from.y, to.y) : from.y;

  const midX = (startX + endX) / 2;
  const midY = (startY + endY) / 2;

  return (
    <div className="absolute pointer-events-none" style={{ zIndex: 1001 }}>
      {/* Line */}
      <div
        className="absolute bg-purple-500"
        style={{
          left: startX,
          top: startY,
          width: orientation === 'horizontal' ? distance : 2,
          height: orientation === 'vertical' ? distance : 2,
        }}
      />

      {/* Arrows at ends */}
      <div
        className="absolute w-0 h-0"
        style={{
          left: startX - 3,
          top: startY - 3,
          borderLeft: orientation === 'horizontal' ? '3px solid #A855F7' : 'none',
          borderTop: orientation === 'vertical' ? '3px solid #A855F7' : 'none',
          borderRight: '3px solid transparent',
          borderBottom: '3px solid transparent',
        }}
      />
      <div
        className="absolute w-0 h-0"
        style={{
          left: orientation === 'horizontal' ? endX - 3 : startX - 3,
          top: orientation === 'vertical' ? endY - 3 : startY - 3,
          borderRight: orientation === 'horizontal' ? '3px solid #A855F7' : 'none',
          borderBottom: orientation === 'vertical' ? '3px solid #A855F7' : 'none',
          borderLeft: '3px solid transparent',
          borderTop: '3px solid transparent',
        }}
      />

      {/* Distance label */}
      <div
        className="absolute bg-purple-600 text-white text-xs px-1.5 py-0.5 rounded font-mono"
        style={{
          left: midX - 15,
          top: midY - 10,
          whiteSpace: 'nowrap',
        }}
      >
        {Math.round(distance)}
      </div>
    </div>
  );
};
