
import React, { useState, useRef } from 'react';
import { CanvasElement } from '../../../../types/academics';
import { convertPDFToSCG, validatePDFFile, exportSCGToJSON } from '../../../../utils/pdfToSCGConverter';

// Helper function to detect table structures from text words
function detectTables(words: any[]) {
  if (words.length === 0) return [];
  
  const tables: any[] = [];
  const ALIGNMENT_THRESHOLD = 5; // pixels
  const MIN_ROWS = 2;
  const MIN_COLS = 2;
  
  // Group words by rows (similar Y coordinates)
  const rows: any[] = [];
  const sortedByY = [...words].sort((a, b) => a.y - b.y);
  
  sortedByY.forEach(word => {
    const existingRow = rows.find(row => 
      Math.abs(row.y - word.y) < ALIGNMENT_THRESHOLD
    );
    
    if (existingRow) {
      existingRow.words.push(word);
    } else {
      rows.push({ y: word.y, words: [word] });
    }
  });
  
  // Sort words in each row by X coordinate
  rows.forEach(row => row.words.sort((a: any, b: any) => a.x - b.x));
  
  // Find continuous table regions
  let currentTable: any = null;
  
  rows.forEach((row, rowIndex) => {
    // Check if this row has enough columns
    const hasMultipleCols = row.words.length >= MIN_COLS;
    
    if (hasMultipleCols) {
      if (!currentTable) {
        currentTable = {
          rows: [row],
          startRow: rowIndex,
        };
      } else {
        currentTable.rows.push(row);
      }
    } else {
      // End current table if it's valid
      if (currentTable && currentTable.rows.length >= MIN_ROWS) {
        tables.push(buildTable(currentTable, words));
      }
      currentTable = null;
    }
  });
  
  // Add last table if valid
  if (currentTable && currentTable.rows.length >= MIN_ROWS) {
    tables.push(buildTable(currentTable, words));
  }
  
  return tables;
}

function buildTable(tableData: any, allWords: any[]) {
  const rows = tableData.rows;
  const maxCols = Math.max(...rows.map((r: any) => r.words.length));
  
  // Build table cell data
  const data = rows.map((row: any) => {
    const cells = [];
    for (let i = 0; i < maxCols; i++) {
      cells.push({
        content: row.words[i]?.content || '',
      });
    }
    return cells;
  });
  
  // Calculate bounding box
  const allTableWords = rows.flatMap((r: any) => r.words);
  const minX = Math.min(...allTableWords.map((w: any) => w.x));
  const maxX = Math.max(...allTableWords.map((w: any) => w.x + w.width));
  const minY = Math.min(...allTableWords.map((w: any) => w.y));
  const maxY = Math.max(...allTableWords.map((w: any) => w.y + w.height));
  
  // Calculate column widths
  const colWidths = [];
  for (let i = 0; i < maxCols; i++) {
    const colWords = rows.map((r: any) => r.words[i]).filter(Boolean);
    const maxWidth = colWords.length > 0 
      ? Math.max(...colWords.map((w: any) => w.width))
      : 100;
    colWidths.push(Math.max(maxWidth + 10, 80)); // Add padding, min 80px
  }
  
  // Calculate row heights
  const rowHeights = rows.map((row: any) => {
    const maxHeight = Math.max(...row.words.map((w: any) => w.height));
    return Math.max(maxHeight + 10, 30); // Add padding, min 30px
  });
  
  // Track which word indices are used
  const wordIndices = allTableWords.map((w: any) => allWords.indexOf(w));
  
  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
    data,
    colWidths,
    rowHeights,
    wordIndices,
  };
}

// Helper function to detect embedded images (simple approach: find regions with no text)
async function detectEmbeddedImages(
  imageSrc: string,
  width: number,
  height: number,
  textWords: any[],
  offsetX: number,
  offsetY: number
) {
  const embeddedImages: any[] = [];
  const MIN_IMAGE_SIZE = 50; // Minimum 50x50 pixels
  const GRID_SIZE = 50; // Check grid cells
  
  const gridCols = Math.ceil(width / GRID_SIZE);
  const gridRows = Math.ceil(height / GRID_SIZE);
  const grid: boolean[][] = Array(gridRows).fill(null).map(() => Array(gridCols).fill(false));
  
  textWords.forEach(word => {
    const relX = word.x - offsetX;
    const relY = word.y - offsetY;
    const startCol = Math.floor(relX / GRID_SIZE);
    const endCol = Math.ceil((relX + word.width) / GRID_SIZE);
    const startRow = Math.floor(relY / GRID_SIZE);
    const endRow = Math.ceil((relY + word.height) / GRID_SIZE);
    
    for (let row = startRow; row < endRow && row < gridRows; row++) {
      for (let col = startCol; col < endCol && col < gridCols; col++) {
        if (row >= 0 && col >= 0) {
          grid[row][col] = true;
        }
      }
    }
  });
  
  const visited: boolean[][] = Array(gridRows).fill(null).map(() => Array(gridCols).fill(false));
  
  for (let row = 0; row < gridRows; row++) {
    for (let col = 0; col < gridCols; col++) {
      if (!grid[row][col] && !visited[row][col]) {
        const region = floodFill(grid, visited, row, col);
        
        if (region.width >= MIN_IMAGE_SIZE / GRID_SIZE && region.height >= MIN_IMAGE_SIZE / GRID_SIZE) {
          embeddedImages.push({
            x: region.minCol * GRID_SIZE + offsetX,
            y: region.minRow * GRID_SIZE + offsetY,
            width: region.width * GRID_SIZE,
            height: region.height * GRID_SIZE,
            src: imageSrc, // Use original image (ideally would crop to region)
          });
        }
      }
    }
  }
  
  return embeddedImages;
}

function floodFill(grid: boolean[][], visited: boolean[][], startRow: number, startCol: number) {
  const rows = grid.length;
  const cols = grid[0].length;
  const queue = [[startRow, startCol]];
  visited[startRow][startCol] = true;
  
  let minRow = startRow, maxRow = startRow;
  let minCol = startCol, maxCol = startCol;
  
  while (queue.length > 0) {
    const [row, col] = queue.shift()!;
    
    minRow = Math.min(minRow, row);
    maxRow = Math.max(maxRow, row);
    minCol = Math.min(minCol, col);
    maxCol = Math.max(maxCol, col);
    
    const neighbors = [
      [row - 1, col],
      [row + 1, col],
      [row, col - 1],
      [row, col + 1],
    ];
    
    for (const [r, c] of neighbors) {
      if (r >= 0 && r < rows && c >= 0 && c < cols && !visited[r][c] && !grid[r][c]) {
        visited[r][c] = true;
        queue.push([r, c]);
      }
    }
  }
  
  return {
    minRow,
    minCol,
    width: maxCol - minCol + 1,
    height: maxRow - minRow + 1,
  };
}

interface AIDesignerProps {
  onElementsCreated: (elements: CanvasElement[]) => void;
}

export const AIDesigner: React.FC<AIDesignerProps> = ({ onElementsCreated }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [conversionMode, setConversionMode] = useState<'image' | 'pdf'>('image');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    const fileType = file.type;
    
    if (fileType === 'application/pdf') {
      setConversionMode('pdf');
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist');
          GlobalWorkerOptions.workerSrc = new URL(
            'pdfjs-dist/build/pdf.worker.min.mjs',
            import.meta.url
          ).toString();
          
          const typedArray = new Uint8Array(event.target?.result as ArrayBuffer);
          const pdf = await getDocument({ data: typedArray }).promise;
          const page = await pdf.getPage(1);
          const viewport = page.getViewport({ scale: 2.0 });
          
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          
          if (context) {
            await page.render({ canvasContext: context, viewport }).promise;
            const imageUrl = canvas.toDataURL('image/png');
            setPreviewImage(imageUrl);
          }
        } catch (error) {
          console.error('Failed to process PDF:', error);
          alert('Failed to process PDF file.');
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      setConversionMode('image');
      const reader = new FileReader();
      reader.onload = (event) => {
        setPreviewImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const processPDFToSCG = async () => {
    if (!selectedFile || conversionMode !== 'pdf') return;

    setIsProcessing(true);
    setProgress(10);
    setStatusMessage('⚡ Initializing Advanced SCG Extraction Engine...');

    try {
      // Validate PDF file
      const validation = validatePDFFile(selectedFile);
      if (!validation.valid) {
        alert(validation.error);
        setIsProcessing(false);
        return;
      }

      setProgress(30);
      setStatusMessage('🔍 Analyzing PDF structure with AI algorithms...');

      // Convert PDF to SCG with Advanced Extraction
      const result = await convertPDFToSCG(selectedFile, {
        scale: 2.0,
        detectTables: true,
        advancedExtraction: true, // Professional extraction - no background
        offsetX: 100,
        offsetY: 100,
      });

      setProgress(80);

      if (!result.success || result.elements.length === 0) {
        const errorMsg = result.errors?.join(', ') || 'No elements could be extracted';
        setStatusMessage(`❌ ${errorMsg}`);
        setIsProcessing(false);
        return;
      }

      // Display warnings if any
      if (result.warnings && result.warnings.length > 0) {
        console.warn('PDF conversion warnings:', result.warnings);
      }

      setProgress(90);
      setStatusMessage('✨ Creating clean, professional SCG elements...');

      // Pass elements to canvas
      onElementsCreated(result.elements);

      setProgress(100);
      const textCount = result.elements.filter(el => el.type === 'text').length;
      const tableCount = result.elements.filter(el => el.type === 'table').length;
      const imageCount = result.elements.filter(el => el.type === 'image').length;

      const parts = [];
      if (textCount > 0) parts.push(`${textCount} text element${textCount !== 1 ? 's' : ''}`);
      if (tableCount > 0) parts.push(`${tableCount} table${tableCount !== 1 ? 's' : ''}`);
      if (imageCount > 0) parts.push(`${imageCount} image${imageCount !== 1 ? 's' : ''}`);

      const summary = parts.join(', ');
      setStatusMessage(`✓ Advanced SCG Extraction Complete! Extracted ${summary} as clean, professional elements. Ready for editing.`);

      // Export SCG JSON for reference
      const scgJSON = exportSCGToJSON(result.elements);
      console.log('SCG Export:', scgJSON);

      setTimeout(() => {
        setIsOpen(false);
        resetState();
      }, 2000);

    } catch (error: any) {
      console.error('PDF to SCG conversion failed:', error);
      setStatusMessage(`❌ Conversion failed: ${error.message}`);
      setIsProcessing(false);
    }
  };

  const processImageWithAI = async () => {
    if (!previewImage) return;

    setIsProcessing(true);
    setProgress(10);
    setStatusMessage('Loading AI models...');

    try {
      setProgress(20);
      setStatusMessage('Analyzing image...');
      
      const img = new Image();
      img.src = previewImage;
      await new Promise((resolve) => { img.onload = resolve; });
      
      setProgress(30);
      setStatusMessage('Extracting text positions...');
      
      const Tesseract = await import('tesseract.js');
      
      const { data: { words } } = await Tesseract.recognize(
        previewImage,
        'eng',
        {
          logger: (m) => {
            if (m.status === 'recognizing text') {
              setProgress(30 + Math.floor(m.progress * 50));
            }
          }
        }
      );

      setProgress(80);
      setStatusMessage('Creating editable elements...');

      const timestamp = Date.now();
      
      const targetWidth = Math.min(img.width * 0.7, 700);
      const targetHeight = (img.height / img.width) * targetWidth;
      const scale = targetWidth / img.width;
      const offsetX = 100;
      const offsetY = 100;
      
      const elements: CanvasElement[] = [];
      
      const bgId = `ai-background-${timestamp}`;
      elements.push({
        id: bgId,
        type: 'image',
        x: offsetX,
        y: offsetY,
        width: targetWidth,
        height: targetHeight,
        src: previewImage,
        locked: true,
        opacity: 0.3,
      });
      
      const textWords: any[] = [];
      console.log('OCR words extracted:', words?.length || 0);
      
      if (words && Array.isArray(words)) {
        words.forEach((word: any) => {
          if (!word || !word.text || !word.text.trim() || !word.bbox) return;
          
          const bbox = word.bbox;
          if (bbox.x0 == null || bbox.y0 == null || bbox.x1 == null || bbox.y1 == null) return;
          
          textWords.push({
            content: word.text,
            x: bbox.x0 * scale + offsetX,
            y: bbox.y0 * scale + offsetY,
            width: Math.max((bbox.x1 - bbox.x0) * scale, 30),
            height: Math.max((bbox.y1 - bbox.y0) * scale, 15),
            fontSize: Math.max((bbox.y1 - bbox.y0) * scale * 0.85, 10),
          });
        });
      }
      
      console.log('Text words processed:', textWords.length);

      const tables = detectTables(textWords);
      const usedWordIndices = new Set<number>();
      
      tables.forEach((table, tableIndex) => {
        const tableId = `ai-table-${timestamp}-${tableIndex}`;
        elements.push({
          id: tableId,
          type: 'table',
          x: table.x,
          y: table.y,
          width: table.width,
          height: table.height,
          data: table.data,
          colWidths: table.colWidths,
          rowHeights: table.rowHeights,
          headerColor: '#3B82F6',
          headerTextColor: '#FFFFFF',
          borderColor: '#E2E8F0',
          fontSize: 12,
        } as any);
        
        table.wordIndices.forEach((idx: number) => usedWordIndices.add(idx));
      });
      
      const embeddedImages = await detectEmbeddedImages(
        previewImage, 
        targetWidth, 
        targetHeight, 
        textWords,
        offsetX,
        offsetY
      );
      
      embeddedImages.forEach((imgData, imgIndex) => {
        const imageId = `ai-image-${timestamp}-${imgIndex}`;
        elements.push({
          id: imageId,
          type: 'image',
          x: imgData.x,
          y: imgData.y,
          width: imgData.width,
          height: imgData.height,
          src: imgData.src,
        } as any);
      });
      
      textWords.forEach((word, index) => {
        if (usedWordIndices.has(index)) return;
        
        const textId = `ai-text-${timestamp}-${index}`;
        elements.push({
          id: textId,
          type: 'text',
          x: word.x,
          y: word.y,
          width: word.width,
          height: word.height,
          content: word.content,
          fontSize: word.fontSize,
          fontWeight: 400,
          color: '#000000',
          textAlign: 'left',
          fontFamily: 'Inter, sans-serif',
        } as any);
      });

      setProgress(90);
      setStatusMessage('Finalizing editable design...');
      
      console.log('AI Designer: Extracted elements:', {
        total: elements.length,
        text: elements.filter(el => el.type === 'text').length,
        tables: elements.filter(el => el.type === 'table').length,
        images: elements.filter(el => el.type === 'image').length,
        elements: elements
      });
      
      if (elements.length === 0) {
        setStatusMessage('⚠️ Failed to process image. Please try again.');
        setIsProcessing(false);
        return;
      }

      onElementsCreated(elements);

      setProgress(100);
      const textCount = elements.filter(el => el.type === 'text').length;
      const tableCount = elements.filter(el => el.type === 'table').length;
      const imageCount = elements.filter(el => el.type === 'image').length - 1;
      
      const parts = [];
      if (textCount > 0) parts.push(`${textCount} text element${textCount !== 1 ? 's' : ''}`);
      if (tableCount > 0) parts.push(`${tableCount} table${tableCount !== 1 ? 's' : ''}`);
      if (imageCount > 0) parts.push(`${imageCount} image${imageCount !== 1 ? 's' : ''}`);
      
      const summary = parts.length > 0 ? parts.join(', ') : `${elements.length} element${elements.length !== 1 ? 's' : ''}`;
      setStatusMessage(`✓ Extracted ${summary}! Each element is fully editable.`);
      
      setTimeout(() => {
        setIsOpen(false);
        resetState();
      }, 1500);

    } catch (error) {
      console.error('AI processing failed:', error);
      setStatusMessage('❌ Failed to process image. Please try again.');
      setIsProcessing(false);
    }
  };

  const resetState = () => {
    setIsProcessing(false);
    setProgress(0);
    setStatusMessage('');
    setPreviewImage(null);
    setSelectedFile(null);
    setConversionMode('image');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg transition-all text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
        title="Advanced AI Designer - Professional PDF to SCG extraction"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
        <span className="hidden md:inline">Advanced AI Designer</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                    Advanced AI Designer
                  </h2>
                  <p className="text-purple-100 text-sm mt-1">
                    Advanced extraction technology - Clean SCG output without background clutter
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    resetState();
                  }}
                  disabled={isProcessing}
                  className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors disabled:opacity-50"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {!previewImage ? (
                <>
                  <div className="text-center">
                    <div className="mb-6">
                      <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full mb-4">
                        <svg className="w-10 h-10 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">
                        Upload Image or PDF
                      </h3>
                      <p className="text-slate-600 text-sm mb-6 max-w-md mx-auto">
                        <strong>Advanced PDF to SCG Converter:</strong> Upload a PDF for professional extraction into SCG (Structured Canvas Graphics) format. Our advanced algorithm extracts only the structured elements - text and tables - as clean, editable components without any background clutter.
                      </p>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg transition-all font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      Choose Image
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-slate-200">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center mx-auto mb-2 shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <p className="text-sm font-bold text-slate-900">Advanced Text Extraction</p>
                      <p className="text-xs text-slate-600 mt-1">Precise positioning & formatting</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-600 rounded-lg flex items-center justify-center mx-auto mb-2 shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                        </svg>
                      </div>
                      <p className="text-sm font-bold text-slate-900">Smart Table Detection</p>
                      <p className="text-xs text-slate-600 mt-1">Intelligent grid recognition</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center mx-auto mb-2 shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                      </div>
                      <p className="text-sm font-bold text-slate-900">Clean Professional Output</p>
                      <p className="text-xs text-slate-600 mt-1">No background clutter - pure SCG</p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-4">
                    <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 bg-slate-50">
                      <img src={previewImage} alt="Preview" className="max-w-full max-h-64 mx-auto rounded-lg shadow-md" />
                    </div>

                    {isProcessing && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-slate-700">{statusMessage}</span>
                          <span className="text-purple-600 font-semibold">{progress}%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-600 to-pink-600 transition-all duration-300 rounded-full"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <button
                        onClick={conversionMode === 'pdf' ? processPDFToSCG : processImageWithAI}
                        disabled={isProcessing}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg transition-all font-medium shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isProcessing ? (
                          <>
                            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            {conversionMode === 'pdf' ? 'Advanced Extraction in Progress...' : 'Processing...'}
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                            </svg>
                            {conversionMode === 'pdf' ? 'Advanced SCG Extraction' : 'Generate Editable Template'}
                          </>
                        )}
                      </button>
                      
                      {!isProcessing && (
                        <button
                          onClick={resetState}
                          className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors font-medium"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
