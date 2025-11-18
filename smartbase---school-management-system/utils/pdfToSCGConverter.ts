import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import { CanvasElement, TextElementProps, TableElementProps, ImageElementProps } from '../types/academics';

// Set up PDF.js worker
if (typeof window !== 'undefined') {
  GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();
}

export interface SCGConversionOptions {
  scale?: number;
  detectTables?: boolean;
  preserveFormatting?: boolean;
  offsetX?: number;
  offsetY?: number;
  advancedExtraction?: boolean; // Use advanced extraction without background
}

export interface SCGConversionResult {
  success: boolean;
  elements: CanvasElement[];
  pageCount: number;
  pageSize: { width: number; height: number };
  errors?: string[];
  warnings?: string[];
}

/**
 * Convert PDF file to SCG (Structured Canvas Graphics) format
 * Extracts all text, tables, and images as individual editable elements
 */
export async function convertPDFToSCG(
  file: File,
  options: SCGConversionOptions = {}
): Promise<SCGConversionResult> {
  const {
    scale = 2.0,
    detectTables = true,
    preserveFormatting = true,
    offsetX = 100,
    offsetY = 100,
    advancedExtraction = true, // Default to advanced mode
  } = options;

  const errors: string[] = [];
  const warnings: string[] = [];
  const elements: CanvasElement[] = [];

  try {
    // Read PDF file
    const arrayBuffer = await file.arrayBuffer();
    const typedArray = new Uint8Array(arrayBuffer);
    const pdf = await getDocument({ data: typedArray }).promise;

    const pageCount = pdf.numPages;
    let pageSize = { width: 0, height: 0 };

    // Process first page (can be extended to multiple pages)
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale });

    pageSize = {
      width: viewport.width,
      height: viewport.height,
    };

    // Extract text content with positions
    const textContent = await page.getTextContent();
    const textItems = textContent.items as any[];

    // Group text items into logical blocks
    const textBlocks = groupTextIntoBlocks(textItems, viewport, scale, offsetX, offsetY);

    // Detect tables if enabled
    let tableElements: CanvasElement[] = [];
    let usedTextIndices = new Set<number>();

    if (detectTables) {
      const { tables, usedIndices } = detectTablesFromText(textBlocks);
      tableElements = tables;
      usedTextIndices = usedIndices;
    }

    // Add table elements
    elements.push(...tableElements);

    // Add text elements (excluding those used in tables)
    textBlocks.forEach((block, index) => {
      if (!usedTextIndices.has(index)) {
        const textElement: TextElementProps = {
          id: `scg-text-${Date.now()}-${index}`,
          type: 'text',
          x: block.x,
          y: block.y,
          width: block.width,
          height: block.height,
          content: block.content,
          fontSize: block.fontSize,
          fontWeight: block.fontWeight || 400,
          color: '#000000',
          textAlign: 'left',
          fontFamily: block.fontFamily || 'Arial, sans-serif',
          fontStyle: block.fontStyle || 'normal',
        };
        elements.push(textElement);
      }
    });

    // Advanced SCG extraction - NO background image
    // This is the professional, clean conversion showing only structured elements

    if (elements.length === 0) {
      errors.push('No elements could be extracted from PDF');
    }

    return {
      success: elements.length > 0,
      elements,
      pageCount,
      pageSize,
      errors: errors.length > 0 ? errors : undefined,
      warnings: warnings.length > 0 ? warnings : undefined,
    };
  } catch (error: any) {
    errors.push(`PDF conversion failed: ${error.message}`);
    return {
      success: false,
      elements: [],
      pageCount: 0,
      pageSize: { width: 0, height: 0 },
      errors,
    };
  }
}

interface TextBlock {
  content: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontFamily?: string;
  fontWeight?: number;
  fontStyle?: string;
}

/**
 * Group text items into logical blocks (lines and paragraphs)
 */
function groupTextIntoBlocks(
  textItems: any[],
  viewport: any,
  scale: number,
  offsetX: number,
  offsetY: number
): TextBlock[] {
  const blocks: TextBlock[] = [];
  const ALIGNMENT_THRESHOLD = 5;

  // Group by lines (similar Y coordinates)
  const lines: any[] = [];

  textItems.forEach((item) => {
    if (!item.str || !item.str.trim()) return;

    const transform = item.transform;
    const x = transform[4] * (scale / 2) + offsetX;
    const y = viewport.height - transform[5] * (scale / 2) + offsetY;
    const fontSize = Math.abs(transform[0]) * (scale / 2);
    const width = item.width * (scale / 2);
    const height = item.height * (scale / 2) || fontSize * 1.2;

    // Find existing line with similar Y coordinate
    const existingLine = lines.find(
      (line) => Math.abs(line.y - y) < ALIGNMENT_THRESHOLD
    );

    if (existingLine) {
      existingLine.items.push({
        content: item.str,
        x,
        y,
        width,
        height,
        fontSize,
        fontFamily: item.fontName,
      });
    } else {
      lines.push({
        y,
        items: [
          {
            content: item.str,
            x,
            y,
            width,
            height,
            fontSize,
            fontFamily: item.fontName,
          },
        ],
      });
    }
  });

  // Convert lines to blocks
  lines.forEach((line) => {
    // Sort items by X coordinate
    line.items.sort((a: any, b: any) => a.x - b.x);

    // Merge items in the same line
    const mergedContent = line.items.map((item: any) => item.content).join(' ');
    const firstItem = line.items[0];
    const lastItem = line.items[line.items.length - 1];

    blocks.push({
      content: mergedContent,
      x: firstItem.x,
      y: firstItem.y,
      width: lastItem.x + lastItem.width - firstItem.x,
      height: Math.max(...line.items.map((item: any) => item.height)),
      fontSize: Math.max(...line.items.map((item: any) => item.fontSize)),
      fontFamily: firstItem.fontFamily,
      fontWeight: 400,
      fontStyle: 'normal',
    });
  });

  return blocks;
}

/**
 * Detect tables from text blocks
 */
function detectTablesFromText(textBlocks: TextBlock[]): {
  tables: CanvasElement[];
  usedIndices: Set<number>;
} {
  const tables: CanvasElement[] = [];
  const usedIndices = new Set<number>();

  const ALIGNMENT_THRESHOLD = 5;
  const MIN_ROWS = 2;
  const MIN_COLS = 2;

  // Group blocks by rows (similar Y coordinates)
  const rows: any[] = [];

  textBlocks.forEach((block, index) => {
    const existingRow = rows.find(
      (row) => Math.abs(row.y - block.y) < ALIGNMENT_THRESHOLD
    );

    if (existingRow) {
      existingRow.blocks.push({ block, index });
    } else {
      rows.push({
        y: block.y,
        blocks: [{ block, index }],
      });
    }
  });

  // Sort rows by Y coordinate
  rows.sort((a, b) => a.y - b.y);

  // Detect table regions
  let currentTable: any = null;

  rows.forEach((row) => {
    // Sort blocks in row by X coordinate
    row.blocks.sort((a: any, b: any) => a.block.x - b.block.x);

    const hasMultipleCols = row.blocks.length >= MIN_COLS;

    if (hasMultipleCols) {
      if (!currentTable) {
        currentTable = {
          rows: [row],
        };
      } else {
        currentTable.rows.push(row);
      }
    } else {
      // End current table if valid
      if (currentTable && currentTable.rows.length >= MIN_ROWS) {
        const tableElement = buildTableElement(currentTable, usedIndices);
        if (tableElement) {
          tables.push(tableElement);
        }
      }
      currentTable = null;
    }
  });

  // Add last table if valid
  if (currentTable && currentTable.rows.length >= MIN_ROWS) {
    const tableElement = buildTableElement(currentTable, usedIndices);
    if (tableElement) {
      tables.push(tableElement);
    }
  }

  return { tables, usedIndices };
}

/**
 * Build a table element from detected table data
 */
function buildTableElement(
  tableData: any,
  usedIndices: Set<number>
): TableElementProps | null {
  const rows = tableData.rows;
  const maxCols = Math.max(...rows.map((r: any) => r.blocks.length));

  // Build table cell data
  const data = rows.map((row: any) => {
    const cells = [];
    for (let i = 0; i < maxCols; i++) {
      cells.push({
        content: row.blocks[i]?.block.content || '',
      });
      if (row.blocks[i]) {
        usedIndices.add(row.blocks[i].index);
      }
    }
    return cells;
  });

  // Calculate bounding box
  const allBlocks = rows.flatMap((r: any) => r.blocks.map((b: any) => b.block));
  const minX = Math.min(...allBlocks.map((b: any) => b.x));
  const maxX = Math.max(...allBlocks.map((b: any) => b.x + b.width));
  const minY = Math.min(...allBlocks.map((b: any) => b.y));
  const maxY = Math.max(...allBlocks.map((b: any) => b.y + b.height));

  // Calculate column widths
  const colWidths = [];
  for (let i = 0; i < maxCols; i++) {
    const colBlocks = rows
      .map((r: any) => r.blocks[i]?.block)
      .filter(Boolean);
    const maxWidth =
      colBlocks.length > 0
        ? Math.max(...colBlocks.map((b: any) => b.width))
        : 100;
    colWidths.push(Math.max(maxWidth + 10, 80));
  }

  // Calculate row heights
  const rowHeights = rows.map((row: any) => {
    const maxHeight = Math.max(
      ...row.blocks.map((b: any) => b.block.height)
    );
    return Math.max(maxHeight + 10, 30);
  });

  return {
    id: `scg-table-${Date.now()}`,
    type: 'table',
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
    data,
    colWidths,
    rowHeights,
    headerColor: '#3B82F6',
    headerTextColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    fontSize: 12,
  };
}

/**
 * Convert SCG elements to JSON for storage/export
 */
export function exportSCGToJSON(elements: CanvasElement[]): string {
  return JSON.stringify(
    {
      version: '1.0',
      format: 'SCG',
      timestamp: new Date().toISOString(),
      elements,
    },
    null,
    2
  );
}

/**
 * Import SCG from JSON
 */
export function importSCGFromJSON(json: string): CanvasElement[] | null {
  try {
    const data = JSON.parse(json);
    if (data.format === 'SCG' && Array.isArray(data.elements)) {
      return data.elements;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Validate PDF file before conversion
 */
export function validatePDFFile(file: File): {
  valid: boolean;
  error?: string;
} {
  // Check file extension
  const fileExtension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));

  if (fileExtension !== '.pdf') {
    return {
      valid: false,
      error: 'Invalid file type. Please upload a PDF file.',
    };
  }

  // Check file size (max 10MB)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File size exceeds 10MB limit',
    };
  }

  return { valid: true };
}
