import React, { useState, useEffect } from 'react';
import { db } from '../../src/config/firebase';
import { doc, onSnapshot, getDoc } from 'firebase/firestore';
import { User } from '../../types';
import { CanvasElement, TableElementProps, ReportCardKeyword } from '../../types/academics';
import {
  detectKeywordsInTemplate,
  buildStudentDataMap,
  replaceKeywordsInElements,
  generateKeywordReport,
  DetectedKeyword
} from '../../services/reportCardKeywordService';
import ReportCardHistory from './ReportCardHistory';

// Print styles
const printStyles = `
  @media print {
    body * {
      visibility: hidden;
    }
    #report-card-canvas, #report-card-canvas * {
      visibility: visible;
    }
    #report-card-canvas {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      transform: none !important;
    }
  }
`;

interface StudentReportCardViewerProps {
  currentUser: User;
}

interface StudentReportCard {
  schoolId: string;
  studentId: string;
  studentName: string;
  studentIdNumber: string;
  classId: string;
  templateId: string;
  templateName: string;
  templateElements: CanvasElement[];
  grades: Record<string, number | string | {
    finalGrade: number | string;
    publishedAt?: string;
    publishedBy?: string;
  }>; // Support both formats: direct value or object with metadata
  createdAt: string;
  updatedAt: string;
  lastPublishedBy?: string;
  // Canvas properties (can be stored as canvasState or canvasSettings)
  canvasState?: {
    backgroundColor?: string;
    watermarkText?: string;
    paperSize?: { width: number; height: number };
    showGrid?: boolean;
    gridSize?: number;
  };
  canvasSettings?: {
    backgroundColor?: string;
    watermarkText?: string;
    paperSize?: { width: number; height: number };
    showGrid?: boolean;
    gridSize?: number;
    zoom?: number;
  };
}

export const StudentReportCardViewer: React.FC<StudentReportCardViewerProps> = ({ currentUser }) => {
  const [reportCard, setReportCard] = useState<StudentReportCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [keywords, setKeywords] = useState<ReportCardKeyword[]>([]);
  const [detectedKeywords, setDetectedKeywords] = useState<DetectedKeyword[]>([]);
  const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null);
  const [showUpdateBadge, setShowUpdateBadge] = useState(false);
  const [activeTab, setActiveTab] = useState<'current' | 'history'>('current');

  // Load keywords from Grade Settings
  useEffect(() => {
    const loadKeywords = async () => {
      if (!currentUser?.schoolId) return;
      
      try {
        const settingsRef = doc(db, 'schools', currentUser.schoolId, 'gradeSettings', 'default');
        const settingsSnap = await getDoc(settingsRef);
        
        if (settingsSnap.exists()) {
          const data = settingsSnap.data();
          const reportCardKeywords = data.reportCardKeywords || [];
          // Only use active keywords
          const activeKeywords = reportCardKeywords.filter((kw: ReportCardKeyword) => kw.isActive);
          setKeywords(activeKeywords);
          console.log(`✅ Loaded ${activeKeywords.length} active keywords for report card replacement`);
        }
      } catch (error) {
        console.error('❌ Error loading keywords:', error);
      }
    };
    
    loadKeywords();
  }, [currentUser?.schoolId]);

  useEffect(() => {
    // Debug: Log what we received
    console.log('🔍 StudentReportCardViewer - currentUser:', {
      hasUser: !!currentUser,
      schoolId: currentUser?.schoolId,
      uid: currentUser?.uid,
      id: currentUser?.id,
      name: currentUser?.name,
      role: currentUser?.role
    });

    // Check for user information (uid OR id is acceptable)
    const studentId = currentUser?.uid || currentUser?.id;
    
    if (!currentUser?.schoolId || !studentId) {
      console.error('❌ Missing user information:', {
        hasSchoolId: !!currentUser?.schoolId,
        hasUid: !!currentUser?.uid,
        hasId: !!currentUser?.id
      });
      setLoading(false);
      setError('User information not available. Please log in again.');
      return;
    }

    const reportCardDocId = `${currentUser.schoolId}_${studentId}`;
    const reportCardRef = doc(db, 'studentReportCards', reportCardDocId);

    console.log('\n' + '='.repeat(80));
    console.log('📊 STUDENT REPORT CARD VIEWER - REAL-TIME SETUP');
    console.log('='.repeat(80));
    console.log(`🏫 School ID: ${currentUser.schoolId}`);
    console.log(`👤 Student ID: ${studentId}`);
    console.log(`🎯 Document ID: ${reportCardDocId}`);
    console.log(`📁 Full Path: studentReportCards/${reportCardDocId}`);
    console.log(`📝 Student Name: ${currentUser.name}`);
    console.log(`🎓 Student Role: ${currentUser.role}`);
    console.log('='.repeat(80));
    console.log('🔊 Now listening for changes to this document...');
    
    setLoading(true);
    setError(null);

    // Set up real-time listener for report card updates
    const unsubscribe = onSnapshot(
      reportCardRef,
      (docSnapshot) => {
        if (!docSnapshot.exists()) {
          console.log('ℹ️ No report card found yet');
          setError('No report card assigned yet. Your administrator will assign one soon.');
          setReportCard(null);
          setLoading(false);
          return;
        }

        const data = docSnapshot.data() as StudentReportCard;
        const updateTime = new Date();
        
        console.log(`✅ Report card loaded/updated in real-time at ${updateTime.toLocaleTimeString()}`);
        console.log(`📋 Template: ${data.templateName}`);
        console.log(`🎓 Student: ${data.studentName} (${data.studentIdNumber})`);
        console.log(`📊 Grades count: ${Object.keys(data.grades || {}).length}`);
        console.log(`🕒 Last updated: ${data.updatedAt}`);
        
        // ENHANCED DEBUG: Show exact grades structure
        console.log(`\n🔍 GRADES OBJECT STRUCTURE:`);
        console.log(JSON.stringify(data.grades, null, 2));
        console.log(`\nGrades keys:`, Object.keys(data.grades || {}));
        if (data.grades) {
          Object.entries(data.grades).forEach(([subject, grades]) => {
            console.log(`  Subject: ${subject}`);
            console.log(`  Grades:`, grades);
          });
        }
        
        // Show update badge if this isn't the first load
        if (reportCard !== null) {
          setShowUpdateBadge(true);
          setTimeout(() => setShowUpdateBadge(false), 3000);
        }
        
        setLastUpdateTime(updateTime);

        // IMPORTANT: Deserialize table elements FIRST before any processing
        console.log(`📦 Pre-processing ${data.templateElements?.length || 0} template elements...`);
        const preprocessedElements = data.templateElements.map((element: any) => {
          if (element.type === 'table') {
            console.log('🔄 Deserializing table element:', element.id);
            
            // Handle JSON string format (from serializer)
            let tableData = element.data;
            if (typeof tableData === 'string') {
              try {
                tableData = JSON.parse(tableData);
                console.log('  ✅ Parsed JSON string table data');
              } catch (e) {
                console.error('  ❌ Failed to parse table data:', e);
              }
            }
            
            // Handle Firestore flattened format
            if (tableData && !Array.isArray(tableData[0]) && element._rowCount) {
              const rowCount = element._rowCount;
              const colCount = element._colCount;
              console.log(`  🔄 Converting flattened format: ${rowCount}x${colCount}`);
              
              const rows: any[][] = [];
              for (let i = 0; i < rowCount; i++) {
                rows[i] = [];
              }
              
              tableData.forEach((cell: any) => {
                const { _row, _col, ...cellData } = cell;
                if (_row !== undefined && _col !== undefined && rows[_row]) {
                  rows[_row][_col] = cellData;
                }
              });
              
              tableData = rows;
              console.log('  ✅ Converted to 2D array:', tableData);
            }
            
            console.log(`  📊 Final table data: ${tableData?.length || 0} rows`);
            if (tableData && tableData[0]) {
              console.log(`  📊 First row:`, tableData[0]);
            }
            
            return {
              ...element,
              data: tableData
            };
          }
          return element;
        });
        
        // Auto-detect keywords in template
        const detected = detectKeywordsInTemplate(preprocessedElements || []);
        setDetectedKeywords(detected);
        console.log(`🔍 Auto-detected ${detected.length} unique keywords in template`);
        
        // Build comprehensive student data map
        const studentDataMap = buildStudentDataMap(data, currentUser);
        
        // Generate and log keyword report
        const report = generateKeywordReport(detected, studentDataMap);
        console.log(report);
        
        // Replace placeholders in template elements with actual student data
        try {
          console.log(`📦 Personalizing ${preprocessedElements?.length || 0} template elements...`);
          console.log(`📦 Passing grades to replacement function:`, JSON.stringify(data.grades, null, 2));
          console.log(`🔑 Active keywords count: ${keywords.length}`);
          
          const personalizedElements = replaceKeywordsInElements(
            preprocessedElements,
            studentDataMap,
            keywords,
            data.grades || {}
          );
          
          console.log(`✅ Personalization complete!`);
          console.log(`🎯 Grades available: ${Object.keys(data.grades || {}).length} subjects`);
          console.log(`📊 Personalized elements count: ${personalizedElements.length}`);

          setReportCard({
            ...data,
            templateElements: personalizedElements
          });
          setError(null);
          setLoading(false);
          console.log(`🎉 Report card ready to display!`);
        } catch (err) {
          console.error('❌ Error personalizing template:', err);
          setError(`Failed to personalize report card: ${err}`);
          setLoading(false);
        }
      },
      (err) => {
        console.error('❌ Error in real-time listener:', err);
        setError('Failed to load report card. Please try again later.');
        setLoading(false);
      }
    );

    // Cleanup listener on unmount
    return () => {
      console.log('🗑️ Cleaning up report card listener');
      unsubscribe();
    };
  }, [currentUser?.schoolId, currentUser?.uid, currentUser?.id, keywords]);

  const renderElement = (element: CanvasElement) => {
    const commonStyles = {
      position: 'absolute' as const,
      left: `${element.x}px`,
      top: `${element.y}px`,
      width: `${element.width}px`,
      height: `${element.height}px`,
      transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
      opacity: element.opacity || 1,
    };

    switch (element.type) {
      case 'text':
        console.log(`📝 Text Element #${element.id}:`, {
          content: element.content,
          fontSize: element.fontSize,
          color: element.color,
          position: { x: element.x, y: element.y },
          size: { width: element.width, height: element.height }
        });
        
        return (
          <div
            key={element.id}
            style={{
              ...commonStyles,
              fontSize: `${element.fontSize || 16}px`,
              fontWeight: element.fontWeight || 400,
              color: element.color || '#000000',
              textAlign: (element.textAlign as any) || 'left',
              fontFamily: element.fontFamily || 'Arial',
              fontStyle: element.fontStyle || 'normal',
              textDecoration: element.textDecoration || 'none',
              lineHeight: element.lineHeight || 1.5,
              letterSpacing: element.letterSpacing ? `${element.letterSpacing}px` : undefined,
              textTransform: (element.textTransform as any) || 'none',
              whiteSpace: 'pre-wrap',
              overflow: 'visible',
              wordWrap: 'break-word',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {element.content || '[Empty]'}
          </div>
        );

      case 'image':
        return (
          <img
            key={element.id}
            src={element.src}
            alt="Report card image"
            style={{
              ...commonStyles,
              objectFit: 'contain',
            }}
          />
        );

      case 'line':
        return (
          <div
            key={element.id}
            style={{
              ...commonStyles,
              backgroundColor: element.color,
            }}
          />
        );

      case 'table':
        const tableElement = element as TableElementProps;
        
        console.log('🔍 DEBUG Table Element:', {
          id: element.id,
          hasData: !!tableElement.data,
          dataType: typeof tableElement.data,
          isArray: Array.isArray(tableElement.data),
          dataLength: Array.isArray(tableElement.data) ? tableElement.data.length : 'N/A',
          firstItem: Array.isArray(tableElement.data) && tableElement.data[0],
          hasRowCount: !!(tableElement as any)._rowCount,
          hasColCount: !!(tableElement as any)._colCount,
          rowCount: (tableElement as any)._rowCount,
          colCount: (tableElement as any)._colCount,
        });
        
        // Handle Firestore serialized table format
        let tableData = tableElement.data;
        
        // Check if data is in Firestore flattened format
        if (tableData && !Array.isArray(tableData[0]) && (tableElement as any)._rowCount) {
          const rowCount = (tableElement as any)._rowCount;
          const colCount = (tableElement as any)._colCount;
          console.log(`🔄 Deserializing table: ${rowCount} rows x ${colCount} cols`);
          
          const rows: any[][] = [];
          for (let i = 0; i < rowCount; i++) {
            rows[i] = [];
          }
          
          (tableData as any[]).forEach((cell: any, index: number) => {
            console.log(`  Cell ${index}:`, cell);
            const { _row, _col, ...cellData } = cell;
            if (_row !== undefined && _col !== undefined && rows[_row]) {
              rows[_row][_col] = cellData;
            }
          });
          
          tableData = rows;
          console.log('✅ Deserialized table data:', tableData);
        }
        
        // Ensure table has valid data
        if (!tableData || !Array.isArray(tableData) || tableData.length === 0) {
          console.warn('⚠️ Table element has no valid data after deserialization:', element.id);
          return (
            <div key={element.id} style={commonStyles}>
              <div className="border border-red-500 bg-red-50 p-4 text-red-700 text-sm">
                ⚠️ Table has no data
              </div>
            </div>
          );
        }
        
        console.log(`📋 Rendering table with ${tableData.length} rows, first row:`, tableData[0]);
        
        // Parse column widths and row heights
        const parsedColWidths = tableElement.colWidths && typeof tableElement.colWidths === 'string' 
          ? JSON.parse(tableElement.colWidths) 
          : tableElement.colWidths;
        const parsedRowHeights = tableElement.rowHeights && typeof tableElement.rowHeights === 'string'
          ? JSON.parse(tableElement.rowHeights)
          : tableElement.rowHeights;
        
        console.log('📊 Table layout info:', {
          colWidths: parsedColWidths,
          rowHeights: parsedRowHeights,
          tableWidth: element.width,
          tableHeight: element.height
        });
        
        return (
          <div key={element.id} style={commonStyles}>
            <table
              style={{
                width: '100%',
                height: '100%',
                borderCollapse: 'collapse',
                fontSize: `${tableElement.fontSize || 12}px`,
                tableLayout: 'auto', // Changed from 'fixed' to 'auto' for better width distribution
              }}
            >
              <tbody>
                {tableData.map((row, rowIndex) => {
                  if (!Array.isArray(row)) {
                    console.warn(`⚠️ Row ${rowIndex} is not an array:`, row);
                    return null;
                  }
                  
                  // Get row height - use parsed heights
                  let rowHeight = (parsedRowHeights && parsedRowHeights[rowIndex]) !== undefined 
                    ? parsedRowHeights[rowIndex] 
                    : 30; // Default height if not specified
                  
                  // Ensure minimum row height for readability
                  if (typeof rowHeight === 'number' && rowHeight < 25) {
                    rowHeight = 30; // Minimum 30px for content visibility
                  }
                  
                  return (
                    <tr 
                      key={rowIndex} 
                      style={{ 
                        height: typeof rowHeight === 'number' ? `${rowHeight}px` : rowHeight 
                      }}
                    >
                      {row.map((cell, colIndex) => {
                        // Skip merged cells
                        if (cell && cell.isMerged) return null;
                        
                        // Extract cell data
                        const cellData = typeof cell === 'object' ? cell : { content: String(cell || '') };
                        const cellContent = cellData.content || '';
                        const isHeader = rowIndex === 0;
                        
                        // Get column width from parsed widths
                        const colWidth = (parsedColWidths && parsedColWidths[colIndex]);
                        
                        // Calculate width - if width is very small (0-2px), distribute evenly
                        let cellWidth: string | number | undefined = colWidth;
                        if (colWidth !== undefined) {
                          if (typeof colWidth === 'number') {
                            // If width is 0, 1, or 2 pixels, use equal distribution
                            if (colWidth <= 2) {
                              const numCols = row.length;
                              cellWidth = `${100 / numCols}%`;
                            } else {
                              cellWidth = `${colWidth}px`;
                            }
                          }
                        }
                        
                        // Build cell styles - prioritize cell-specific styles, then table defaults
                        const cellStyles: React.CSSProperties = {
                          border: `1px solid ${cellData.borderColor || tableElement.borderColor || '#e2e8f0'}`,
                          backgroundColor: cellData.backgroundColor || 
                            (isHeader ? (tableElement.headerColor || '#3b82f6') : 
                            (rowIndex % 2 === 1 ? (tableElement.alternateRowColor || 'transparent') : 'transparent')),
                          color: cellData.color || 
                            (isHeader ? (tableElement.headerTextColor || '#ffffff') : '#000000'),
                          textAlign: (cellData.textAlign || tableElement.textAlign || 'left') as any,
                          padding: `${tableElement.cellPadding || 8}px`,
                          fontWeight: cellData.fontWeight || (isHeader ? 600 : 400),
                          fontStyle: cellData.fontStyle || 'normal',
                          textDecoration: cellData.textDecoration || 'none',
                          verticalAlign: 'middle',
                          overflowWrap: 'break-word',
                          overflow: 'hidden',
                        };
                        
                        // Add calculated width if specified
                        if (cellWidth !== undefined) {
                          cellStyles.width = cellWidth;
                          // For very small widths, also set min-width to prevent collapsing
                          if (typeof colWidth === 'number' && colWidth <= 2) {
                            cellStyles.minWidth = '60px'; // Minimum readable width
                          }
                        }
                        
                        return (
                          <td
                            key={colIndex}
                            rowSpan={cellData.rowspan || 1}
                            colSpan={cellData.colspan || 1}
                            style={cellStyles}
                          >
                            {cellContent}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );

      case 'shape':
        const shapeElement = element as any;
        const shapeStyles = {
          ...commonStyles,
          backgroundColor: shapeElement.backgroundColor,
          border: `${shapeElement.borderWidth}px solid ${shapeElement.borderColor}`,
          borderRadius: shapeElement.borderRadius ? `${shapeElement.borderRadius}px` : undefined,
        };

        if (shapeElement.shapeType === 'circle') {
          shapeStyles.borderRadius = '50%';
        }

        return <div key={element.id} style={shapeStyles} />;

      case 'qr':
        const qrElement = element as any;
        // For QR codes, we'll display a placeholder or generate using a library
        return (
          <div
            key={element.id}
            style={{
              ...commonStyles,
              border: '2px solid #3B82F6',
              backgroundColor: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '10px',
              color: '#6B7280',
              textAlign: 'center',
              padding: '8px',
            }}
          >
            <div>
              <div style={{ fontSize: '24px', marginBottom: '4px' }}>⚡</div>
              <div>QR Code</div>
              <div style={{ fontSize: '8px', marginTop: '2px' }}>{qrElement.data}</div>
            </div>
          </div>
        );

      case 'chart':
        const chartElement = element as any;
        // For charts, we'll display a simple visualization
        return (
          <div
            key={element.id}
            style={{
              ...commonStyles,
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--surface-color)',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>
              {chartElement.chartType?.toUpperCase() || 'BAR'} CHART
            </div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: '4px' }}>
              {chartElement.data?.map((item: any, idx: number) => (
                <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div
                    style={{
                      width: '100%',
                      backgroundColor: 'var(--primary-color)',
                      height: `${(item.value / Math.max(...chartElement.data.map((d: any) => d.value))) * 80}%`,
                      minHeight: '10px',
                      borderRadius: '2px 2px 0 0',
                    }}
                  />
                  <div style={{ fontSize: '10px', marginTop: '4px', color: 'var(--text-secondary)' }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--primary-color)' }}></div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading your report card...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center max-w-md">
          <svg className="w-20 h-20 text-yellow-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">Report Card Not Available</h3>
          <p className="text-gray-600 dark:text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  if (!reportCard) {
    return null;
  }

  return (
    <>
      <style>{printStyles}</style>
      <div className="min-h-screen" style={{ backgroundColor: 'var(--background-color)' }}>
        <div className="max-w-full">
          {/* Clean Header with Tabs and Print Button */}
          <div className="sticky top-0 z-10 backdrop-blur-sm border-b" style={{
            backgroundColor: 'color-mix(in srgb, var(--surface-color) 95%, transparent)',
            borderColor: 'var(--border-color)'
          }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left flex-1">
                  <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                    Report Card
                  </h1>
                  <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                    {reportCard.studentName} • ID: {reportCard.studentIdNumber}
                  </p>
                </div>
                
                {/* Real-time update badge */}
                {showUpdateBadge && (
                  <div className="absolute top-2 right-20 sm:relative sm:top-0 sm:right-0 animate-in slide-in-from-top-2 fade-in duration-300">
                    <div className="flex items-center gap-2 bg-green-500 text-white px-3 py-1.5 rounded-full shadow-lg text-xs font-semibold">
                      <svg className="w-4 h-4 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Updated!
                    </div>
                  </div>
                )}
                
                {activeTab === 'current' && (
                  <button
                    onClick={() => window.print()}
                    className="px-6 py-2.5 rounded-lg font-semibold transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
                    style={{
                      backgroundColor: 'var(--primary-color)',
                      color: 'white'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    <span className="hidden sm:inline">Print Report Card</span>
                    <span className="sm:hidden">Print</span>
                  </button>
                )}
              </div>
              
              {/* Tab Navigation */}
              <div className="flex gap-2 mt-4 border-b" style={{ borderColor: 'var(--border-color)' }}>
                <button
                  onClick={() => setActiveTab('current')}
                  className={`px-4 py-2 font-semibold transition-all border-b-2 ${
                    activeTab === 'current' ? '' : 'opacity-50 hover:opacity-75'
                  }`}
                  style={{
                    borderColor: activeTab === 'current' ? 'var(--primary-color)' : 'transparent',
                    color: activeTab === 'current' ? 'var(--primary-color)' : 'var(--text-secondary)'
                  }}
                >
                  Current Report Card
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={`px-4 py-2 font-semibold transition-all border-b-2 ${
                    activeTab === 'history' ? '' : 'opacity-50 hover:opacity-75'
                  }`}
                  style={{
                    borderColor: activeTab === 'history' ? 'var(--primary-color)' : 'transparent',
                    color: activeTab === 'history' ? 'var(--primary-color)' : 'var(--text-secondary)'
                  }}
                >
                  History
                </button>
              </div>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'history' ? (
            <div className="py-6 px-4 sm:px-6 lg:px-8">
              <div className="max-w-7xl mx-auto">
                <ReportCardHistory currentUser={currentUser} />
              </div>
            </div>
          ) : (
            /* Report Card Canvas - Responsive Container */
            <div className="py-6 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              <div className="flex justify-center items-center">
                <div className="w-full" style={{ maxWidth: 'fit-content' }}>
                  {(() => {
                    // Support both canvasState and canvasSettings field names
                    const canvas = reportCard.canvasState || reportCard.canvasSettings;
                    const bgColor = canvas?.backgroundColor || '#ffffff';
                    const watermark = canvas?.watermarkText;
                    const canvasWidth = canvas?.paperSize?.width || 800;
                    const canvasHeight = canvas?.paperSize?.height || 1100;
                    
                    return (
                      <div className="overflow-auto">
                        <div
                          id="report-card-canvas"
                          className="relative mx-auto shadow-2xl"
                          style={{
                            width: canvasWidth,
                            height: canvasHeight,
                            minWidth: '320px',
                            maxWidth: '100%',
                            border: '1px solid #e5e7eb',
                            backgroundColor: bgColor,
                            backgroundImage: watermark
                              ? `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Ctext x='200' y='200' font-size='48' fill='%23000000' opacity='0.05' text-anchor='middle' transform='rotate(-45 200 200)'%3E${encodeURIComponent(watermark)}%3C/text%3E%3C/svg%3E")`
                              : undefined,
                            backgroundRepeat: 'repeat',
                            backgroundPosition: 'center',
                          }}
                        >
                          {(() => {
                            console.log(`🎨 Rendering ${reportCard.templateElements.length} template elements`);
                            console.log(`🎨 Canvas background: ${bgColor}`);
                            console.log(`🎨 Canvas size: ${canvasWidth}x${canvasHeight}`);
                            console.log(`🎨 Watermark: ${watermark || 'none'}`);
                            reportCard.templateElements.forEach((el, idx) => {
                              console.log(`  Element ${idx}: type=${el.type}, id=${el.id}, x=${el.x}, y=${el.y}`);
                            });
                            return reportCard.templateElements.map(renderElement);
                          })()}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
              
              {/* Footer Info */}
              <div className="mt-6 text-center">
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Last updated: {new Date(reportCard.updatedAt).toLocaleString()}
                </p>
                {lastUpdateTime && (
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                    Live updates active • Last sync: {lastUpdateTime.toLocaleTimeString()}
                  </p>
                )}
              </div>
            </div>
          </div>
          )}
        </div>
      </div>
    </>
  );
};

export default StudentReportCardViewer;
