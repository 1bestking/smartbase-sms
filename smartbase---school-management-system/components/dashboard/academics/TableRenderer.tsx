import React, { useState, useEffect, useRef } from 'react';
import { TableElementProps, TableCell, GradeSettings, GradeKeyword, GradeColorRange } from '../../../types/academics';
import { TableContextMenu } from './TableContextMenu';
import { ClassSelectionModal } from './ClassSelectionModal';
import { CellFormattingToolbar } from './CellFormattingToolbar';
import { db } from '../../../src/config/firebase';
import { doc, getDoc } from 'firebase/firestore';

const PlusCircleIcon: React.FC<{className?: string}> = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" /></svg>;
const TrashIcon: React.FC<{className?: string}> = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;

// Parse header text for maximum points
// Checks against admin-defined keywords first, then falls back to inline parsing
// Supports formats: "Assignment 20pts", "20 points", "20%", "Exam (50)", etc.
const parseHeaderForMaxPoints = (headerText: string, gradeKeywords: GradeKeyword[] = []): number | undefined => {
  if (!headerText) return undefined;
  
  const text = headerText.toLowerCase();
  
  // First, check if header matches any admin-defined keywords
  for (const kw of gradeKeywords) {
    if (kw.isActive && text.includes(kw.keyword.toLowerCase())) {
      return kw.maxPoints;
    }
  }
  
  // Fall back to inline parsing
  // Match patterns like: 20pts, 20 pts, 20points, 20 points, 20%, (20), [20]
  const patterns = [
    /(\d+)\s*pts?/,           // 20pts, 20 pt
    /(\d+)\s*points?/,        // 20 points
    /(\d+)\s*%/,              // 20%
    /\((\d+)\)/,             // (20)
    /\[(\d+)\]/,             // [20]
    /\b(\d+)\b/              // Just a number
  ];
  
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return parseInt(match[1], 10);
    }
  }
  
  return undefined;
};

// Check if column should auto-calculate based on formulas from gradeSettings
// Uses EXACT matching or word boundaries to avoid false positives
const isCalculatedColumn = (headerText: string, readOnlyKeywords?: string[], formulas?: any[]): boolean => {
  if (!headerText) return false;
  const text = headerText.toLowerCase().trim();
  
  // FIRST: Check if the column matches any formula from gradeSettings
  if (formulas && formulas.length > 0) {
    const matchesFormula = formulas.some(formula => {
      if (!formula.isActive) return false;
      const formulaName = formula.name.toLowerCase().trim();
      // Check if column header contains the formula name
      return text.includes(formulaName);
    });
    
    if (matchesFormula) return true;
  }
  
  // SECOND: Use admin-configured readonly keywords if available
  if (readOnlyKeywords && readOnlyKeywords.length > 0) {
    return readOnlyKeywords.some(keyword => {
      const keywordLower = keyword.toLowerCase().trim();
      // Check if the column header contains the keyword as a separate word
      const regex = new RegExp(`\\b${keywordLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      return regex.test(text);
    });
  }
  
  // FALLBACK: Default read-only keywords (protecting calculated and identity columns)
  const defaultReadOnlyKeywords = [
    'average', 'avg', 'final', 'final grade',
    'total', 'sum', 'grade', 'remark',
    'student id', 'student name', 'name', 'id', 'roll', 'roll number'
  ];
  
  return defaultReadOnlyKeywords.some(keyword => {
    const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    return regex.test(text);
  });
};

// Get color for a grade value based on color ranges
const getGradeColor = (value: number, colorRanges?: GradeColorRange[]): { text: string; bg: string } => {
  if (!colorRanges || colorRanges.length === 0) {
    // Default colors based on passing threshold (70)
    if (value >= 90) return { text: '#15803D', bg: '#DCFCE7' }; // Green
    if (value >= 80) return { text: '#1D4ED8', bg: '#DBEAFE' }; // Blue  
    if (value >= 70) return { text: '#CA8A04', bg: '#FEF9C3' }; // Yellow
    if (value >= 60) return { text: '#EA580C', bg: '#FED7AA' }; // Orange
    return { text: '#DC2626', bg: '#FEE2E2' }; // Red
  }
  
  // Find matching color range
  for (const range of colorRanges) {
    if (value >= range.minValue && value <= range.maxValue) {
      // Generate background color (lighter version)
      const hexToRgb = (hex: string) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16)
        } : { r: 0, g: 0, b: 0 };
      };
      
      const rgb = hexToRgb(range.color);
      const bgColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`;
      
      return { text: range.color, bg: bgColor };
    }
  }
  
  // Default if no range matches
  return { text: '#6B7280', bg: '#F3F4F6' };
};

// Safe mathematical expression evaluator
// Supports: +, -, *, /, %, ^, (), decimals, and complex nested expressions
const evaluateMathExpression = (expression: string): number => {
  // Remove whitespace
  expression = expression.replace(/\s+/g, '');
  
  // Validate that expression only contains safe characters
  if (!/^[0-9+\-*\/().%^]+$/.test(expression)) {
    throw new Error('Invalid characters in expression');
  }
  
  // Tokenize the expression
  const tokens: (number | string)[] = [];
  let i = 0;
  
  while (i < expression.length) {
    const char = expression[i];
    
    // Parse numbers (including decimals)
    if (char >= '0' && char <= '9') {
      let num = '';
      while (i < expression.length && (expression[i] >= '0' && expression[i] <= '9' || expression[i] === '.')) {
        num += expression[i];
        i++;
      }
      tokens.push(parseFloat(num));
      continue;
    }
    
    // Parse operators and parentheses
    if ('+-*/()%^'.includes(char)) {
      tokens.push(char);
      i++;
      continue;
    }
    
    i++;
  }
  
  // Evaluate expression using operator precedence
  const evaluate = (tokens: (number | string)[]): number => {
    // Handle parentheses first
    const handleParentheses = (tokens: (number | string)[]): (number | string)[] => {
      while (tokens.includes('(')) {
        const openIndex = tokens.lastIndexOf('(');
        let closeIndex = openIndex + 1;
        let depth = 1;
        
        while (closeIndex < tokens.length && depth > 0) {
          if (tokens[closeIndex] === '(') depth++;
          if (tokens[closeIndex] === ')') depth--;
          closeIndex++;
        }
        
        const innerTokens = tokens.slice(openIndex + 1, closeIndex - 1);
        const result = evaluate(innerTokens);
        tokens = [...tokens.slice(0, openIndex), result, ...tokens.slice(closeIndex)];
      }
      return tokens;
    };
    
    tokens = handleParentheses(tokens);
    
    // Handle exponentiation (^) - right to left
    for (let i = tokens.length - 1; i >= 1; i--) {
      if (tokens[i - 1] === '^') {
        const left = typeof tokens[i - 2] === 'number' ? tokens[i - 2] : 0;
        const right = typeof tokens[i] === 'number' ? tokens[i] : 0;
        tokens = [...tokens.slice(0, i - 2), Math.pow(left, right), ...tokens.slice(i + 1)];
        i--;
      }
    }
    
    // Handle multiplication (*), division (/), modulo (%) - left to right
    for (let i = 1; i < tokens.length; i++) {
      if (tokens[i] === '*' || tokens[i] === '/' || tokens[i] === '%') {
        const left = typeof tokens[i - 1] === 'number' ? tokens[i - 1] : 0;
        const right = typeof tokens[i + 1] === 'number' ? tokens[i + 1] : 0;
        let result = 0;
        
        if (tokens[i] === '*') result = left * right;
        else if (tokens[i] === '/') result = right !== 0 ? left / right : 0;
        else if (tokens[i] === '%') result = right !== 0 ? left % right : 0;
        
        tokens = [...tokens.slice(0, i - 1), result, ...tokens.slice(i + 2)];
        i--;
      }
    }
    
    // Handle addition (+) and subtraction (-) - left to right
    for (let i = 1; i < tokens.length; i++) {
      if (tokens[i] === '+' || tokens[i] === '-') {
        const left = typeof tokens[i - 1] === 'number' ? tokens[i - 1] : 0;
        const right = typeof tokens[i + 1] === 'number' ? tokens[i + 1] : 0;
        const result = tokens[i] === '+' ? left + right : left - right;
        tokens = [...tokens.slice(0, i - 1), result, ...tokens.slice(i + 2)];
        i--;
      }
    }
    
    return typeof tokens[0] === 'number' ? tokens[0] : 0;
  };
  
  return evaluate(tokens);
};

// Calculate value based on admin-defined formula
// Supports complex expressions: (Assignment + Quiz + PubQuiz + GroupWork + Test) / 4 + Exam / 2
const calculateFormulaValue = (
  formulaExpression: string,
  row: TableCell[],
  headerRow: TableCell[],
  gradeKeywords: GradeKeyword[]
): number | null => {
  try {
    // Create a map of keyword names (case-insensitive) to their column indices and values
    const keywordValueMap: { [keyword: string]: number } = {};
    
    headerRow.forEach((cell, index) => {
      const headerText = cell.content.toLowerCase();
      for (const kw of gradeKeywords) {
        if (kw.isActive && headerText.includes(kw.keyword.toLowerCase())) {
          const cellValue = parseFloat(row[index]?.content || '0');
          const value = isNaN(cellValue) ? 0 : cellValue;
          keywordValueMap[kw.keyword.toLowerCase()] = value;
          break;
        }
      }
    });
    
    // Replace keywords in formula with actual numeric values
    // Sort keywords by length (longest first) to avoid partial replacements
    let processedFormula = formulaExpression;
    const sortedKeywords = Object.keys(keywordValueMap).sort((a, b) => b.length - a.length);
    
    for (const keyword of sortedKeywords) {
      const value = keywordValueMap[keyword];
      // Use word boundaries to avoid partial replacements
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      processedFormula = processedFormula.replace(regex, value.toString());
    }
    
    // Validate that all keywords were replaced (no leftover text)
    if (/[a-zA-Z]/i.test(processedFormula)) {
      console.warn('Formula contains unrecognized keywords:', processedFormula);
      return null;
    }
    
    // Evaluate the mathematical expression safely
    const result = evaluateMathExpression(processedFormula);
    
    // Check for valid result
    if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
      return result;
    }
    
    return null;
  } catch (error) {
    console.error('Error calculating formula:', error, 'Expression:', formulaExpression);
    return null;
  }
};

interface EditableCellProps {
  value: string;
  onSave: (newValue: string) => void;
  textStyle: React.CSSProperties;
  readOnly?: boolean;
  maxPoints?: number;
}

const EditableTableCell: React.FC<EditableCellProps> = ({ value, onSave, textStyle, readOnly, maxPoints }) => {
  const [text, setText] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Sync with external value changes
  useEffect(() => {
    setText(value);
    setError(null);
  }, [value]);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setText(newValue);
    
    // Validate against maxPoints
    if (maxPoints !== undefined && newValue) {
      const numValue = parseFloat(newValue);
      if (!isNaN(numValue) && numValue > maxPoints) {
        setError(`Exceeds limit of ${maxPoints} points`);
      } else {
        setError(null);
      }
    }
  };
  
  const handleBlur = () => {
    if (text !== value && !error) {
      onSave(text);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (text !== value) onSave(text);
      inputRef.current?.blur();
    }
    if (e.key === 'Escape') {
      setText(value);
      inputRef.current?.blur();
    }
  };

  if (readOnly) {
    return (
      <div 
        className="p-2 w-full h-full overflow-hidden cursor-default" 
        style={{ 
          ...textStyle,
          color: textStyle.color || '#1e293b',
          whiteSpace: 'pre-wrap'
        }}
      >
        {value || '\u00A0'}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <input
        ref={inputRef}
        type="text"
        value={text}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={`w-full h-full p-2 border-0 focus:outline-none focus:ring-0 bg-transparent cursor-text ${
          error ? 'border-2 border-red-500' : ''
        }`}
        style={textStyle}
        placeholder=""
      />
      {error && (
        <div className="absolute -bottom-6 left-0 right-0 text-xs text-red-600 font-semibold bg-red-50 px-1 py-0.5 rounded border border-red-300 z-30 whitespace-nowrap">
          ⚠️ {error}
        </div>
      )}
    </div>
  );
};

interface TableRendererProps {
  element: TableElementProps;
  onUpdate: (id: string, updates: Partial<TableElementProps>) => void;
  cellSelection: { row: number; col: number }[];
  anchorCell: { row: number; col: number } | null;
  onCellSelectionChange: (selection: { row: number; col: number }[], anchor: { row: number; col: number } | null) => void;
  readOnly?: boolean;
  designerMode?: boolean; // If true, shows add/delete buttons for rows/columns (admin designer only)
  protectedColumns?: number[]; // Indices of columns that should be read-only (e.g., [0, 1] for name and ID)
  schoolId?: string; // School ID for fetching classes and students
}

// Helper function to materialize calculated values into cell content
// Exported for use in grade submission workflows
export const materializeCalculatedValues = (
  tableData: TableCell[][],
  gradeSettings: GradeSettings | null,
  readOnlyKeywords: string[],
  protectedColumns: number[] = []
): TableCell[][] => {
  if (!gradeSettings?.keywords || !gradeSettings?.formulas) {
    return tableData;
  }
  
  const newData = JSON.parse(JSON.stringify(tableData)); // Deep copy
  const headerRow = newData[0];
  
  // Process each data row (skip header)
  for (let rowIndex = 1; rowIndex < newData.length; rowIndex++) {
    const row = newData[rowIndex];
    
    // Check each cell to see if it's auto-calculated
    for (let colIndex = 0; colIndex < row.length; colIndex++) {
      const headerText = headerRow[colIndex]?.content || '';
      const isAutoCalc = isCalculatedColumn(headerText, readOnlyKeywords, gradeSettings.formulas);
      
      if (isAutoCalc) {
        // Find matching formula - simplified matching
        const matchingFormula = gradeSettings.formulas.find(f => {
          if (!f.isActive) return false;
          const formulaName = f.name.toLowerCase().trim();
          const colName = headerText.toLowerCase().trim();
          return colName.includes(formulaName);
        });
        
        if (matchingFormula) {
          const calculatedValue = calculateFormulaValue(
            matchingFormula.formula,
            row,
            headerRow,
            gradeSettings.keywords
          );
          
          if (calculatedValue !== null && !isNaN(calculatedValue) && isFinite(calculatedValue)) {
            const roundedValue = Math.round(calculatedValue * 10) / 10;
            row[colIndex].content = roundedValue.toString();
          }
        }
      }
    }
  }
  
  return newData;
};

export const TableRenderer: React.FC<TableRendererProps> = ({
  element: tableEl,
  onUpdate,
  cellSelection,
  anchorCell,
  onCellSelectionChange,
  readOnly,
  designerMode = false, // Default to false (grade entry mode)
  protectedColumns = [], // Default to no protected columns
  schoolId
}) => {
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [showClassModal, setShowClassModal] = useState(false);
  const [toolbarPosition, setToolbarPosition] = useState<{ x: number; y: number } | null>(null);
  const [gradeSettings, setGradeSettings] = useState<GradeSettings | null>(null);
  const [showFinalGradeColumn, setShowFinalGradeColumn] = useState(false); // Hidden by default
  const tableRef = useRef<HTMLDivElement>(null);
  
  // Load Grade Settings from Firebase
  useEffect(() => {
    if (schoolId) {
      const loadGradeSettings = async () => {
        try {
          const settingsRef = doc(db, 'schools', schoolId, 'gradeSettings', 'default');
          const settingsSnap = await getDoc(settingsRef);
          
          if (settingsSnap.exists()) {
            const settings = settingsSnap.data() as GradeSettings;
            setGradeSettings(settings);
            console.log('[TableRenderer] Grade settings loaded:', {
              hasKeywords: !!settings.keywords,
              hasFormulas: !!settings.formulas,
              formulaCount: settings.formulas?.length || 0
            });
          } else {
            console.warn('[TableRenderer] No grade settings found for school:', schoolId);
          }
        } catch (error) {
          console.error('Error loading grade settings:', error);
        }
      };
      
      loadGradeSettings();
    } else {
      console.warn('[TableRenderer] No schoolId provided, cannot load grade settings');
    }
  }, [schoolId]);
  
  // Debug: Log when showClassModal changes
  useEffect(() => {
    console.log('TableRenderer: showClassModal changed to:', showClassModal);
  }, [showClassModal]);
  
  // Debug: Log schoolId
  useEffect(() => {
    console.log('TableRenderer: schoolId:', schoolId);
  }, [schoolId]);

  // Additional safety check for rendering - useMemo to prevent re-creating on every render
  const safeData = React.useMemo(() => {
    if (!tableEl.data || !Array.isArray(tableEl.data)) return [];
    return tableEl.data.filter(row => Array.isArray(row));
  }, [tableEl.data]);

  // Update toolbar position when selection changes
  useEffect(() => {
    if (cellSelection.length > 0 && tableRef.current && !readOnly && tableEl.rowHeights) {
      const rect = tableRef.current.getBoundingClientRect();
      const firstCell = cellSelection[0];
      const cellTop = tableEl.rowHeights.slice(0, firstCell.row).reduce((sum, h) => sum + h, 0);
      
      setToolbarPosition({
        x: rect.left + 100,
        y: rect.top + cellTop
      });
    } else {
      setToolbarPosition(null);
    }
  }, [cellSelection, tableEl.rowHeights, readOnly]);

  // Safety check: Ensure table has valid data structure
  // IMPORTANT: This must come AFTER all hooks
  if (!tableEl.data || !Array.isArray(tableEl.data) || tableEl.data.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded">
        <p className="text-sm text-gray-500 dark:text-gray-400">Invalid table data</p>
      </div>
    );
  }
  
  // Ensure first row exists and is an array
  if (!Array.isArray(tableEl.data[0])) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded">
        <p className="text-sm text-gray-500 dark:text-gray-400">Invalid table structure</p>
      </div>
    );
  }
  
  // Early check for safeData
  if (safeData.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded">
        <p className="text-sm text-gray-500 dark:text-gray-400">Table has no valid rows</p>
      </div>
    );
  }

  const handleCellSave = (rowIndex: number, colIndex: number, newValue: string) => {
    if (readOnly) return;
    
    // Prevent editing calculated columns
    const headerText = tableEl.data[0]?.[colIndex]?.content || '';
    if (isCalculatedColumn(headerText, gradeSettings?.readOnlyKeywords, gradeSettings?.formulas)) {
      return; // Don't save to calculated columns
    }
    
    const newData = tableEl.data.map((row, r) => 
      r === rowIndex ? row.map((cell, c) => c === colIndex ? { ...cell, content: newValue } : cell) : row
    );
    onUpdate(tableEl.id, { data: newData });
  };

  const handleColResize = (colIndex: number, e: React.MouseEvent) => {
    if (readOnly || !tableEl.colWidths) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startWidth = tableEl.colWidths[colIndex];

    const onMouseMove = (moveEvent: MouseEvent) => {
      const newWidth = startWidth + (moveEvent.clientX - startX);
      const newColWidths = [...tableEl.colWidths];
      newColWidths[colIndex] = Math.max(20, newWidth);
      onUpdate(tableEl.id, { colWidths: newColWidths });
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const handleRowResize = (rowIndex: number, e: React.MouseEvent) => {
    if (readOnly || !tableEl.rowHeights) return;
    e.preventDefault();
    e.stopPropagation();
    const startY = e.clientY;
    const startHeight = tableEl.rowHeights[rowIndex];

    const onMouseMove = (moveEvent: MouseEvent) => {
      const newHeight = startHeight + (moveEvent.clientY - startY);
      const newRowHeights = [...tableEl.rowHeights];
      newRowHeights[rowIndex] = Math.max(20, newHeight);
      onUpdate(tableEl.id, { rowHeights: newRowHeights });
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const handleCellClick = (e: React.MouseEvent, rowIndex: number, colIndex: number) => {
    if (readOnly) return;
    e.stopPropagation();
    const isCtrlOrMeta = e.metaKey || e.ctrlKey;
    const isShift = e.shiftKey;

    let newSelection;
    let newAnchor: { row: number, col: number } | null = anchorCell;

    if (isShift && anchorCell) {
      newSelection = [];
      const minRow = Math.min(anchorCell.row, rowIndex);
      const maxRow = Math.max(anchorCell.row, rowIndex);
      const minCol = Math.min(anchorCell.col, colIndex);
      const maxCol = Math.max(anchorCell.col, colIndex);

      for (let r = minRow; r <= maxRow; r++) {
        for (let c = minCol; c <= maxCol; c++) {
          newSelection.push({ row: r, col: c });
        }
      }
    } else if (isCtrlOrMeta) {
      const existingIndex = cellSelection.findIndex(c => c.row === rowIndex && c.col === colIndex);
      if (existingIndex > -1) {
        newSelection = cellSelection.filter((_, index) => index !== existingIndex);
      } else {
        newSelection = [...cellSelection, { row: rowIndex, col: colIndex }];
      }
      newAnchor = { row: rowIndex, col: colIndex };
    } else {
      newSelection = [{ row: rowIndex, col: colIndex }];
      newAnchor = { row: rowIndex, col: colIndex };
    }

    onCellSelectionChange(newSelection, newAnchor);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    if (readOnly || cellSelection.length === 0) return;
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  // Merge cells logic
  const mergeCells = () => {
    if (cellSelection.length < 2) return;
    
    const minRow = Math.min(...cellSelection.map(c => c.row));
    const maxRow = Math.max(...cellSelection.map(c => c.row));
    const minCol = Math.min(...cellSelection.map(c => c.col));
    const maxCol = Math.max(...cellSelection.map(c => c.col));
    
    const rowspan = maxRow - minRow + 1;
    const colspan = maxCol - minCol + 1;
    
    const newData = tableEl.data.map((row, r) =>
      row.map((cell, c) => {
        if (r === minRow && c === minCol) {
          return { ...cell, rowspan, colspan };
        } else if (r >= minRow && r <= maxRow && c >= minCol && c <= maxCol) {
          return { ...cell, isMerged: true };
        }
        return cell;
      })
    );
    
    onUpdate(tableEl.id, { data: newData });
    onCellSelectionChange([], null);
  };

  // Split cells logic
  const splitCells = () => {
    if (cellSelection.length !== 1) return;
    const { row, col } = cellSelection[0];
    
    const newData = tableEl.data.map((r, ri) =>
      r.map((cell, ci) => {
        if (ri === row && ci === col) {
          return { ...cell, rowspan: undefined, colspan: undefined };
        }
        // Unmerge cells that were merged with this cell
        if (cell.isMerged) {
          const mainCell = tableEl.data[row]?.[col];
          if (mainCell && ri >= row && ri < row + (mainCell.rowspan || 1) &&
              ci >= col && ci < col + (mainCell.colspan || 1)) {
            return { ...cell, isMerged: false };
          }
        }
        return cell;
      })
    );
    
    onUpdate(tableEl.id, { data: newData });
    onCellSelectionChange([], null);
  };

  const addRow = (index: number, before = false) => {
    if (readOnly || !tableEl.rowHeights) return;
    const newRow: TableCell[] = Array(tableEl.data[0].length).fill(0).map(() => ({ content: '' }));
    const newData = [...tableEl.data];
    newData.splice(before ? index : index + 1, 0, newRow);
    const newRowHeights = [...tableEl.rowHeights];
    newRowHeights.splice(before ? index : index + 1, 0, 40);
    onUpdate(tableEl.id, { data: newData, rowHeights: newRowHeights });
  };

  const removeRow = (index: number) => {
    if (readOnly || tableEl.data.length <= 1 || !tableEl.rowHeights) return;
    const newData = tableEl.data.filter((_, i) => i !== index);
    const newRowHeights = tableEl.rowHeights.filter((_, i) => i !== index);
    onUpdate(tableEl.id, { data: newData, rowHeights: newRowHeights });
  };

  const addCol = (index: number, before = false) => {
    if (readOnly || !tableEl.colWidths) return;
    const newData = tableEl.data.map(row => {
      const newRow = [...row];
      newRow.splice(before ? index : index + 1, 0, { content: '' });
      return newRow;
    });
    const newColWidths = [...tableEl.colWidths];
    newColWidths.splice(before ? index : index + 1, 0, 100);
    onUpdate(tableEl.id, { data: newData, colWidths: newColWidths });
  };

  const removeCol = (index: number) => {
    if (readOnly || tableEl.data[0].length <= 1 || !tableEl.colWidths) return;
    const newData = tableEl.data.map(row => row.filter((_, i) => i !== index));
    const newColWidths = tableEl.colWidths.filter((_, i) => i !== index);
    onUpdate(tableEl.id, { data: newData, colWidths: newColWidths });
  };

  const clearContents = () => {
    const newData = tableEl.data.map((row, r) =>
      row.map((cell, c) => {
        if (cellSelection.some(sel => sel.row === r && sel.col === c)) {
          return { ...cell, content: '' };
        }
        return cell;
      })
    );
    onUpdate(tableEl.id, { data: newData });
  };

  const handleImport = (data: TableCell[][], hasHeader: boolean) => {
    if (data.length === 0) return;
    
    const colCount = Math.max(...data.map(row => row.length));
    const colWidths = Array(colCount).fill(100);
    const rowHeights = data.map(() => 40);
    
    onUpdate(tableEl.id, { 
      data, 
      colWidths, 
      rowHeights 
    });
  };

  const handleStudentImport = (students: Array<{ name: string; studentId: string }>) => {
    if (students.length === 0) return;
    
    // Assume first column is Name and second column is Student ID
    // Keep existing header row if it exists
    const headerRow = tableEl.data[0] || [
      { content: 'Name' },
      { content: 'Student ID' },
      { content: 'Grade 1' },
      { content: 'Grade 2' },
      { content: 'Grade 3' }
    ];
    
    // Create data rows for each student
    const studentRows: TableCell[][] = students.map(student => {
      const row: TableCell[] = [
        { content: student.name },
        { content: student.studentId }
      ];
      
      // Fill remaining columns with empty cells (matching header length)
      const remainingCols = Math.max(headerRow.length - 2, 0);
      for (let i = 0; i < remainingCols; i++) {
        row.push({ content: '' });
      }
      
      return row;
    });
    
    // Combine header and student rows
    const newData = [headerRow, ...studentRows];
    const colCount = headerRow.length;
    const colWidths = Array(colCount).fill(100);
    colWidths[0] = 150; // Name column wider
    colWidths[1] = 120; // Student ID column
    const rowHeights = newData.map(() => 40);
    
    onUpdate(tableEl.id, { 
      data: newData, 
      colWidths, 
      rowHeights 
    });
  };

  const applyFormatting = (formatting: Partial<TableCell>) => {
    const newData = tableEl.data.map((row, r) =>
      row.map((cell, c) => {
        if (cellSelection.some(sel => sel.row === r && sel.col === c)) {
          return { ...cell, ...formatting };
        }
        return cell;
      })
    );
    onUpdate(tableEl.id, { data: newData });
  };

  const getSelectedRowCol = () => {
    if (cellSelection.length === 0) return { row: 0, col: 0 };
    return cellSelection[0];
  };

  const canMerge = cellSelection.length > 1;
  const canSplit = cellSelection.length === 1 && cellSelection[0] &&
    ((tableEl.data[cellSelection[0].row]?.[cellSelection[0].col]?.rowspan || 1) > 1 ||
    (tableEl.data[cellSelection[0].row]?.[cellSelection[0].col]?.colspan || 1) > 1);

  const totalWidth = tableEl.colWidths?.reduce((a, b) => a + b, 0) || 0;

  const renderSelectionMarquee = () => {
    if (readOnly || cellSelection.length < 1 || !tableEl.rowHeights || !tableEl.colWidths) return null;

    const minRow = Math.min(...cellSelection.map(c => c.row));
    const maxRow = Math.max(...cellSelection.map(c => c.row));
    const minCol = Math.min(...cellSelection.map(c => c.col));
    const maxCol = Math.max(...cellSelection.map(c => c.col));

    const top = tableEl.rowHeights.slice(0, minRow).reduce((sum, h) => sum + h, 0);
    const left = tableEl.colWidths.slice(0, minCol).reduce((sum, w) => sum + w, 0);
    const width = tableEl.colWidths.slice(minCol, maxCol + 1).reduce((sum, w) => sum + w, 0);
    const height = tableEl.rowHeights.slice(minRow, maxRow + 1).reduce((sum, h) => sum + h, 0);

    return (
      <div
        className="absolute pointer-events-none"
        style={{
          top, left, width, height,
          outline: '2px solid #3B82F6',
          outlineOffset: '-1px',
          zIndex: 15,
          backgroundColor: cellSelection.length > 1 ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
        }}
      />
    );
  };

  return (
    <div ref={tableRef} className="w-full h-full overflow-auto group relative" onContextMenu={handleContextMenu}>
      {/* Floating Action Buttons - Only visible in designer mode */}
      {designerMode && (
        <div className="sticky bottom-4 left-0 right-0 z-30 pointer-events-none">
          <div className="flex justify-center">
            <div className="pointer-events-auto opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 bg-white dark:bg-gray-800 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 p-2">
              <button
                onClick={() => addRow(safeData.length - 1, false)}
                className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-md"
                title="Add a new row to the table"
              >
                <PlusCircleIcon className="w-4 h-4" />
                Add Row
              </button>
              <button
                onClick={() => addCol(safeData[0].length - 1, false)}
                className="flex items-center gap-1.5 px-3 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors shadow-md"
                title="Add a new column to the table"
              >
                <PlusCircleIcon className="w-4 h-4" />
                Add Column
              </button>
              {schoolId && (
                <button
                  onClick={() => {
                    console.log('TableRenderer: Opening ClassSelectionModal');
                    setShowClassModal(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors shadow-md"
                  title="Import student list from a class"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Import Students
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      
      {renderSelectionMarquee()}
      <table className="border-collapse" style={{ fontSize: tableEl.fontSize, width: totalWidth }}>
        <colgroup>
          {tableEl.colWidths?.map((width, i) => <col key={i} style={{ width: `${width}px` }} />)}
        </colgroup>
        <thead>
          <tr>
            {safeData[0]?.map((cell, i) => {
              if (cell.isMerged) return null;
              const isSelected = cellSelection.some(c => c.row === 0 && c.col === i);
              const maxPoints = parseHeaderForMaxPoints(cell.content, gradeSettings?.keywords || []);
              const isAutoCalcHeader = isCalculatedColumn(cell.content, gradeSettings?.readOnlyKeywords, gradeSettings?.formulas);
              
              // Check if this column matches a formula
              const headerText = cell.content.toLowerCase();
              const matchingFormula = gradeSettings?.formulas?.find(f => {
                if (!f.isActive) return false;
                const formulaName = f.name.toLowerCase();
                return headerText.includes(formulaName);
              });
              
              const formulaTooltip = matchingFormula 
                ? `🧮 Auto-calculated using: ${matchingFormula.formula}` 
                : (isAutoCalcHeader ? 'Auto-calculated column' : '');
              
              return (
                <th
                  key={i}
                  rowSpan={cell.rowspan}
                  colSpan={cell.colspan}
                  className={`p-0 border relative group/th ${isSelected ? 'bg-blue-200' : ''}`}
                  style={{
                    backgroundColor: isAutoCalcHeader ? '#10B981' : tableEl.headerColor,
                    color: isAutoCalcHeader ? '#FFFFFF' : tableEl.headerTextColor,
                    borderColor: tableEl.borderColor,
                    whiteSpace: 'pre-wrap',
                    height: tableEl.rowHeights?.[0] || 'auto'
                  }}
                  onClick={(e) => handleCellClick(e, 0, i)}
                  title={formulaTooltip}
                >
                  <div className="relative">
                    <EditableTableCell
                      value={cell.content}
                      onSave={(val) => handleCellSave(0, i, val)}
                      readOnly={readOnly}
                      textStyle={{
                        fontSize: tableEl.fontSize,
                        color: tableEl.headerTextColor,
                        backgroundColor: isSelected ? '#BEE3F8' : (isAutoCalcHeader ? '#10B981' : tableEl.headerColor),
                        textAlign: 'center',
                        whiteSpace: 'pre-wrap',
                        fontWeight: 'bold'
                      }}
                    />
                    {matchingFormula && (
                      <div className="absolute top-0.5 right-0.5 px-1.5 py-0.5 bg-yellow-400 rounded text-[9px] font-bold text-gray-800 shadow-sm border border-yellow-500" title={`Formula: ${matchingFormula.formula}`}>
                        🧮
                      </div>
                    )}
                    {isAutoCalcHeader && !matchingFormula && (
                      <div className="absolute top-0.5 right-0.5 w-3 h-3 bg-yellow-400 rounded-full flex items-center justify-center" title="Auto-calculated">
                        <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z"/>
                        </svg>
                      </div>
                    )}
                  </div>
                  
                  {/* Delete column button - only in designer mode */}
                  {designerMode && i > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeCol(i);
                      }}
                      className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full opacity-0 group-hover/th:opacity-100 hover:bg-red-600 transition-opacity flex items-center justify-center"
                      title="Delete column"
                    >
                      <TrashIcon className="w-3 h-3" />
                    </button>
                  )}
                  
                  {/* Column resize handle */}
                  {!readOnly && (
                    <div
                      className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-blue-500 opacity-0 group-hover/th:opacity-100 transition-opacity bg-blue-300"
                      onMouseDown={(e) => handleColResize(i, e)}
                      onClick={(e) => e.stopPropagation()}
                      title="Drag to resize column"
                    />
                  )}
                </th>
              );
            })}
            
            {/* Final Grade Header - Toggleable */}
            {showFinalGradeColumn && (
              <th
                className="p-0 border relative group/th"
                style={{
                  backgroundColor: tableEl.headerColor,
                  color: tableEl.headerTextColor,
                  borderColor: tableEl.borderColor,
                  whiteSpace: 'pre-wrap',
                  height: tableEl.rowHeights?.[0] || 'auto'
                }}
              >
                <div className="p-2 text-center font-bold" style={{ fontSize: tableEl.fontSize }}>
                  Final Grade
                </div>
                
                {/* Delete Final Grade column button removed - teachers cannot delete columns */}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {safeData.slice(1).map((row, rowIdx) => {
            const rowIndex = rowIdx + 1;
            return (
              <tr key={rowIndex} className="group/tr relative">
                {row.map((cell, j) => {
                  if (cell.isMerged) return null;
                  const isSelected = cellSelection.some(c => c.row === rowIndex && c.col === j);
                  const isFirstCell = j === 0;
                  
                  // Check if this column is protected
                  const isProtectedColumn = protectedColumns.includes(j);
                  
                  // Check if this is a calculated column (Average/Final/or any formula)
                  const headerText = safeData[0]?.[j]?.content || '';
                  const isAutoCalculated = isCalculatedColumn(headerText, gradeSettings?.readOnlyKeywords, gradeSettings?.formulas);
                  
                  // Debug logging for cell editability (only log once per table render)
                  // Disabled to reduce console noise
                  // if (rowIndex === 1 && (j === 2 || j === 3)) {
                  //   console.log(`Cell [${rowIndex}, ${j}] "${headerText}":`, {
                  //     readOnly,
                  //     isProtectedColumn,
                  //     isAutoCalculated,
                  //     isCellReadOnly: readOnly || isProtectedColumn || isAutoCalculated,
                  //     protectedColumns
                  //   });
                  // }
                  
                  // Delete row button rendering (inside first cell)
                  const deleteRowButton = isFirstCell && designerMode && rowIndex > 0 ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeRow(rowIndex);
                      }}
                      className="absolute top-1 left-1 w-5 h-5 bg-red-500 text-white rounded-full opacity-0 group-hover/tr:opacity-100 hover:bg-red-600 transition-opacity flex items-center justify-center z-10"
                      title="Delete row"
                    >
                      <TrashIcon className="w-3 h-3" />
                    </button>
                  ) : null;
                  
                  // Make calculated columns read-only
                  const isCellReadOnly = readOnly || isProtectedColumn || isAutoCalculated;
                  
                  // Calculate value if this is an auto-calculated column
                  let displayValue = cell.content;
                  let cellBgColor = '#FFFFFF';
                  let cellTextColor = '#334155';
                  let matchingFormula = null;
                  
                  if (isAutoCalculated) {
                    // Debug: Log gradeSettings state
                    if (rowIndex === 1 && headerText.toLowerCase().includes('average')) {
                      console.log('[Average Calculation Debug]', {
                        headerText,
                        hasGradeSettings: !!gradeSettings,
                        hasKeywords: !!gradeSettings?.keywords,
                        hasFormulas: !!gradeSettings?.formulas,
                        formulaCount: gradeSettings?.formulas?.length || 0,
                        activeFormulas: gradeSettings?.formulas?.filter(f => f.isActive).map(f => f.name) || [],
                        readOnly,
                        schoolId
                      });
                    }
                    
                    if (gradeSettings?.keywords) {
                      // Find matching formula from grade settings - simplified matching
                      matchingFormula = gradeSettings?.formulas?.find(f => {
                        if (!f.isActive) return false;
                        const formulaName = f.name.toLowerCase().trim();
                        const colName = headerText.toLowerCase().trim();
                        // Match if column name contains formula name
                        return colName.includes(formulaName);
                      });
                      
                      if (matchingFormula) {
                        const calculatedValue = calculateFormulaValue(
                          matchingFormula.formula,
                          row,
                          safeData[0],
                          gradeSettings.keywords
                        );
                        
                        // Debug logging (disabled to reduce console noise)
                        // console.log('[Grade Calculation]', {
                        //   formula: matchingFormula.formula,
                        //   rowData: row.map(c => c.content),
                        //   calculatedValue,
                        //   headerRow: safeData[0].map(c => c.content)
                        // });
                        
                        if (calculatedValue !== null && !isNaN(calculatedValue) && isFinite(calculatedValue)) {
                          const roundedValue = Math.round(calculatedValue * 10) / 10;
                          displayValue = roundedValue.toString();
                          
                          // Apply color ranges
                          const colorRanges = matchingFormula.colorRanges || gradeSettings.globalColorRanges;
                          const colors = getGradeColor(roundedValue, colorRanges);
                          cellBgColor = colors.bg;
                          cellTextColor = colors.text;
                        } else {
                          displayValue = '-';
                          cellBgColor = '#F9FAFB'; // Light gray
                          cellTextColor = '#9CA3AF';
                        }
                      } else {
                        // No matching formula found - use stored value if available
                        displayValue = cell.content || '-';
                        // If there's a stored numeric value, show it
                        if (cell.content && !isNaN(parseFloat(cell.content))) {
                          const numValue = parseFloat(cell.content);
                          displayValue = numValue.toString();
                          cellTextColor = numValue >= 70 ? '#2563EB' : '#DC2626';
                        } else {
                          cellBgColor = '#F9FAFB';
                          cellTextColor = '#9CA3AF';
                        }
                      }
                    } else {
                      // No gradeSettings loaded - use stored calculated value from submission
                      displayValue = cell.content || '-';
                      // If there's a stored numeric value (calculated when teacher submitted), show it
                      if (cell.content && !isNaN(parseFloat(cell.content))) {
                        const numValue = parseFloat(cell.content);
                        displayValue = numValue.toString();
                        cellTextColor = numValue >= 70 ? '#2563EB' : '#DC2626';
                      } else {
                        cellBgColor = '#F9FAFB';
                        cellTextColor = '#9CA3AF';
                      }
                    }
                  }
                  
                  return (
                    <td
                      key={j}
                      rowSpan={cell.rowspan}
                      colSpan={cell.colspan}
                      className={`p-0 border relative ${isSelected ? 'bg-blue-200' : ''}`}
                      style={{
                        borderColor: tableEl.borderColor,
                        backgroundColor: isSelected ? '#BEE3F8' : cellBgColor,
                        height: tableEl.rowHeights?.[rowIndex] || 'auto',
                        whiteSpace: 'pre-wrap'
                      }}
                      onClick={(e) => handleCellClick(e, rowIndex, j)}
                    >
                      {/* Delete row button (only on first cell in designer mode) */}
                      {deleteRowButton}
                      {/* Delete row button removed - teachers cannot delete rows */}
                      
                      {isAutoCalculated ? (
                        <div 
                          className="p-2 text-center font-semibold" 
                          style={{ 
                            fontSize: tableEl.fontSize,
                            color: cellTextColor,
                            whiteSpace: 'pre-wrap'
                          }}
                          title={matchingFormula ? `Auto-calculated using: ${matchingFormula.formula}` : 'Auto-calculated'}
                        >
                          {displayValue}
                        </div>
                      ) : (
                        <EditableTableCell
                          value={displayValue}
                          onSave={(val) => handleCellSave(rowIndex, j, val)}
                          readOnly={isCellReadOnly}
                          maxPoints={parseHeaderForMaxPoints(headerText, gradeSettings?.keywords || [])}
                          textStyle={{
                            fontSize: tableEl.fontSize,
                            textAlign: j > 0 ? 'center' : 'left',
                            backgroundColor: isSelected ? '#BEE3F8' : '#FFFFFF',
                            whiteSpace: 'pre-wrap'
                          }}
                        />
                      )}
                    </td>
                  );
                })}
                {/* Auto-calculated Final Grade Column - Toggleable */}
                {showFinalGradeColumn && (
                  <td className="p-0 border relative bg-gray-50" style={{ borderColor: tableEl.borderColor }}>
                  {(() => {
                    // Check if there's an admin-defined formula for "Average" or "Final Grade"
                    const averageFormula = gradeSettings?.formulas?.find(f => 
                      f.isActive && (f.name.toLowerCase().includes('average') || f.name.toLowerCase().includes('final'))
                    );
                    
                    let calculatedValue: number | null = null;
                    
                    if (averageFormula && gradeSettings?.keywords) {
                      // Use admin-defined formula ONLY - no fallback
                      calculatedValue = calculateFormulaValue(
                        averageFormula.formula,
                        row,
                        safeData[0],
                        gradeSettings.keywords
                      );
                    }
                    
                    if (calculatedValue === null) {
                      return <div className="p-2 text-center text-gray-400" style={{ fontSize: tableEl.fontSize }}>-</div>;
                    }
                    
                    const roundedValue = Math.round(calculatedValue * 10) / 10;
                    const isPassing = roundedValue >= 70;
                    const textColor = isPassing ? 'text-blue-600' : 'text-red-600';
                    
                    return (
                      <div className={`p-2 text-center font-bold ${textColor}`}>
                        {roundedValue}
                      </div>
                    );
                  })()}
                    {/* Row height resize handle - on Final Grade column */}
                    {!readOnly && (
                      <div
                        className="absolute left-0 bottom-0 h-2 cursor-row-resize hover:bg-blue-500 opacity-0 group-hover/tr:opacity-100 transition-opacity bg-blue-300"
                        onMouseDown={(e) => handleRowResize(rowIndex, e)}
                        onClick={(e) => e.stopPropagation()}
                        title="Drag to resize row height"
                        style={{ 
                          width: totalWidth
                        }}
                      />
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>

      {contextMenu && (
        <TableContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          selectedCells={cellSelection}
          onMergeCells={mergeCells}
          onSplitCells={splitCells}
          onInsertRowAbove={() => addRow(getSelectedRowCol().row, true)}
          onInsertRowBelow={() => addRow(getSelectedRowCol().row, false)}
          onInsertColumnLeft={() => addCol(getSelectedRowCol().col, true)}
          onInsertColumnRight={() => addCol(getSelectedRowCol().col, false)}
          onDeleteRow={() => removeRow(getSelectedRowCol().row)}
          onDeleteColumn={() => removeCol(getSelectedRowCol().col)}
          onClearContents={clearContents}
          canMerge={canMerge}
          canSplit={canSplit}
        />
      )}
      
      {schoolId ? (
        <ClassSelectionModal
          isOpen={showClassModal}
          onClose={() => {
            console.log('TableRenderer: Closing ClassSelectionModal');
            setShowClassModal(false);
          }}
          onImportStudents={handleStudentImport}
          schoolId={schoolId}
        />
      ) : (
        console.log('TableRenderer: No schoolId, modal not rendered')
      )}
      
      {toolbarPosition && (
        <CellFormattingToolbar
          selectedCells={cellSelection}
          tableData={tableEl.data}
          position={toolbarPosition}
          onApplyFormatting={applyFormatting}
          onClose={() => {
            setToolbarPosition(null);
            onCellSelectionChange([], null);
          }}
        />
      )}
    </div>
  );
};
