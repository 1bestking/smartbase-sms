// Core Designer Components
export { DesignerHeader } from './DesignerHeader';
export { LayersPanel } from './LayersPanel';
export { ContextMenu } from './ContextMenu';
export { AlignmentGuides, calculateAlignmentGuides } from './AlignmentGuides';
export { InlineTextEditor } from './InlineTextEditor';

// Feature Components
export { ShortcutsModal } from './ShortcutsModal';
export { PreviewMode } from './PreviewMode';
export { ExportOptionsModal } from './ExportOptionsModal';
export { ComponentLibrary } from './ComponentLibrary';
export { GridOptionsPanel } from './GridOptionsPanel';
export { PerformanceSettings } from './PerformanceSettings';

// Optimization Systems
export { SnapGuides, calculateSnapping, useSnapping } from './SnapSystem';

// Performance Hooks
export { useVirtualCanvas } from './hooks/useVirtualCanvas';
export { useOptimizedHistory } from './hooks/useOptimizedHistory';
export { useAccessibility, useFocusManagement, ScreenReaderInstructions } from './hooks/useAccessibility';
export { useTouchGestures, useSwipeGesture } from './hooks/useTouchGestures';

// Type exports
export type { ExportFormat, ExportOptions } from './ExportOptionsModal';
