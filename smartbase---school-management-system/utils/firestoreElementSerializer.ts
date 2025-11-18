import { CanvasElement, TableElementProps } from '../types/academics';

/**
 * Serializes elements for Firestore storage by converting nested arrays to JSON strings
 * Firestore doesn't support nested arrays, so we serialize them for table elements
 */
export function serializeElementsForFirestore(elements: CanvasElement[]): any[] {
  return elements.map(element => {
    if (element.type === 'table') {
      const tableElement = element as TableElementProps;
      return {
        ...tableElement,
        // Serialize nested arrays as JSON strings
        data: JSON.stringify(tableElement.data),
        colWidths: JSON.stringify(tableElement.colWidths),
        rowHeights: JSON.stringify(tableElement.rowHeights),
        // Mark as serialized for deserialization
        _serialized: true
      };
    }
    return element;
  });
}

/**
 * Deserializes elements from Firestore by converting JSON strings back to nested arrays
 */
export function deserializeElementsFromFirestore(elements: any[]): CanvasElement[] {
  if (!elements || !Array.isArray(elements)) {
    return [];
  }
  
  return elements.map(element => {
    if (element.type === 'table' && element._serialized) {
      // Deserialize JSON strings back to arrays
      const { _serialized, ...rest } = element;
      return {
        ...rest,
        data: typeof element.data === 'string' ? JSON.parse(element.data) : element.data,
        colWidths: typeof element.colWidths === 'string' ? JSON.parse(element.colWidths) : element.colWidths,
        rowHeights: typeof element.rowHeights === 'string' ? JSON.parse(element.rowHeights) : element.rowHeights,
      } as TableElementProps;
    }
    return element as CanvasElement;
  });
}
