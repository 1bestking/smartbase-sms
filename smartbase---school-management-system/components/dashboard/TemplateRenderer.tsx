import React from 'react';
import { CanvasElement } from '../../types/academics';

interface TemplateRendererProps {
  elements: CanvasElement[];
  zoom?: number;
  readOnly?: boolean;
  onElementClick?: (element: CanvasElement) => void;
  studentData?: {
    students: any[];
    gradeInputs: any;
    onGradeChange?: (studentId: string, field: string, value: string) => void;
  };
}

const TemplateRenderer: React.FC<TemplateRendererProps> = ({
  elements,
  zoom = 1,
  readOnly = true,
  onElementClick,
  studentData
}) => {
  // Debug logging
  React.useEffect(() => {
    console.log('TemplateRenderer - Elements count:', elements?.length || 0);
    console.log('TemplateRenderer - Elements:', elements);
    console.log('TemplateRenderer - Student Data:', studentData);
    
    // Check for student list tables
    const studentListTables = elements?.filter(el => el.type === 'table' && (el as any).isStudentList);
    console.log('TemplateRenderer - Student List Tables found:', studentListTables?.length || 0);
    console.log('TemplateRenderer - Student List Table elements:', studentListTables);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elements]);

  const renderElement = (element: CanvasElement) => {
    const baseStyle: React.CSSProperties = {
      position: 'absolute',
      left: `${element.x}px`,
      top: `${element.y}px`,
      width: `${element.width}px`,
      height: `${element.height}px`,
      pointerEvents: readOnly ? 'none' : 'auto',
      cursor: onElementClick ? 'pointer' : 'default'
    };

    const handleClick = () => {
      if (onElementClick && !readOnly) {
        onElementClick(element);
      }
    };

    switch (element.type) {
      case 'text':
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              fontSize: `${element.fontSize || 16}px`,
              fontWeight: element.fontWeight || 'normal',
              fontStyle: element.fontStyle || 'normal',
              textDecoration: element.textDecoration || 'none',
              color: element.color || '#000000',
              fontFamily: element.fontFamily || 'Arial, sans-serif',
              textAlign: (element.textAlign as any) || 'left',
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word',
              padding: '4px',
              lineHeight: '1.4'
            }}
            onClick={handleClick}
          >
            {(element as any).content || (element as any).text || ''}
          </div>
        );

      case 'rectangle':
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              backgroundColor: element.fill || 'transparent',
              border: `${element.strokeWidth || 1}px solid ${element.stroke || '#000000'}`,
              borderRadius: `${element.rx || 0}px`
            }}
            onClick={handleClick}
          />
        );

      case 'circle':
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              backgroundColor: element.fill || 'transparent',
              border: `${element.strokeWidth || 1}px solid ${element.stroke || '#000000'}`,
              borderRadius: '50%'
            }}
            onClick={handleClick}
          />
        );

      case 'line':
        const angle = Math.atan2(element.y2! - element.y1!, element.x2! - element.x1!) * (180 / Math.PI);
        const length = Math.sqrt(
          Math.pow(element.x2! - element.x1!, 2) + Math.pow(element.y2! - element.y1!, 2)
        );
        return (
          <div
            key={element.id}
            style={{
              position: 'absolute',
              left: `${element.x1}px`,
              top: `${element.y1}px`,
              width: `${length}px`,
              height: `${element.strokeWidth || 2}px`,
              backgroundColor: element.stroke || '#000000',
              transform: `rotate(${angle}deg)`,
              transformOrigin: '0 0',
              pointerEvents: readOnly ? 'none' : 'auto'
            }}
            onClick={handleClick}
          />
        );

      case 'image':
        return (
          <img
            key={element.id}
            src={element.src}
            alt={element.alt || 'Image'}
            style={{
              ...baseStyle,
              objectFit: 'contain'
            }}
            onClick={handleClick}
          />
        );

      case 'table':
        // Check if this is a student-list table
        if ((element as any).isStudentList && studentData) {
          const { students, gradeInputs, onGradeChange } = studentData;
          
          return (
            <div
              key={element.id}
              style={{
                ...baseStyle,
                overflow: 'auto',
                fontSize: `${element.fontSize || 14}px`,
                fontFamily: element.fontFamily || 'Arial, sans-serif',
                pointerEvents: 'auto' // Enable interactions for student list
              }}
            >
              <table style={{ 
                width: '100%', 
                borderCollapse: 'collapse',
                border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                backgroundColor: element.fill || '#ffffff'
              }}>
                <thead>
                  <tr style={{ backgroundColor: element.headerBackground || '#10b981' }}>
                    <th style={{
                      border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                      padding: '12px 8px',
                      color: '#ffffff',
                      fontWeight: 'bold',
                      textAlign: 'center',
                      fontSize: `${(element.fontSize || 14) * 0.9}px`
                    }}>Student ID</th>
                    <th style={{
                      border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                      padding: '12px 8px',
                      color: '#ffffff',
                      fontWeight: 'bold',
                      textAlign: 'left',
                      fontSize: `${(element.fontSize || 14) * 0.9}px`
                    }}>Student Name</th>
                    <th style={{
                      border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                      padding: '12px 8px',
                      color: '#ffffff',
                      fontWeight: 'bold',
                      textAlign: 'center',
                      fontSize: `${(element.fontSize || 14) * 0.9}px`
                    }}>1st Period<br/>(20%)</th>
                    <th style={{
                      border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                      padding: '12px 8px',
                      color: '#ffffff',
                      fontWeight: 'bold',
                      textAlign: 'center',
                      fontSize: `${(element.fontSize || 14) * 0.9}px`
                    }}>2nd Period<br/>(20%)</th>
                    <th style={{
                      border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                      padding: '12px 8px',
                      color: '#ffffff',
                      fontWeight: 'bold',
                      textAlign: 'center',
                      fontSize: `${(element.fontSize || 14) * 0.9}px`
                    }}>3rd Period<br/>(20%)</th>
                    <th style={{
                      border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                      padding: '12px 8px',
                      color: '#ffffff',
                      fontWeight: 'bold',
                      textAlign: 'center',
                      fontSize: `${(element.fontSize || 14) * 0.9}px`
                    }}>Final Exam<br/>(40%)</th>
                    <th style={{
                      border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                      padding: '12px 8px',
                      color: '#ffffff',
                      fontWeight: 'bold',
                      textAlign: 'left',
                      fontSize: `${(element.fontSize || 14) * 0.9}px`
                    }}>Comments</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student: any, index: number) => (
                    <tr key={student.id} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9fafb' }}>
                      <td style={{
                        border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                        padding: '8px',
                        textAlign: 'center',
                        color: element.color || '#374151',
                        fontSize: `${(element.fontSize || 14) * 0.85}px`
                      }}>{student.studentId || student.id.substring(0, 12)}</td>
                      <td style={{
                        border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                        padding: '8px',
                        color: element.color || '#111827',
                        fontWeight: '500',
                        fontSize: `${(element.fontSize || 14) * 0.85}px`
                      }}>{student.name}</td>
                      <td style={{
                        border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                        padding: '4px'
                      }}>
                        <input
                          type="text"
                          value={gradeInputs[student.id]?.['period1'] || ''}
                          onChange={(e) => onGradeChange?.(student.id, 'period1', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder=""
                          style={{ fontSize: `${(element.fontSize || 14) * 0.85}px` }}
                        />
                      </td>
                      <td style={{
                        border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                        padding: '4px'
                      }}>
                        <input
                          type="text"
                          value={gradeInputs[student.id]?.['period2'] || ''}
                          onChange={(e) => onGradeChange?.(student.id, 'period2', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder=""
                          style={{ fontSize: `${(element.fontSize || 14) * 0.85}px` }}
                        />
                      </td>
                      <td style={{
                        border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                        padding: '4px'
                      }}>
                        <input
                          type="text"
                          value={gradeInputs[student.id]?.['period3'] || ''}
                          onChange={(e) => onGradeChange?.(student.id, 'period3', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder=""
                          style={{ fontSize: `${(element.fontSize || 14) * 0.85}px` }}
                        />
                      </td>
                      <td style={{
                        border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                        padding: '4px'
                      }}>
                        <input
                          type="text"
                          value={gradeInputs[student.id]?.['finalExam'] || ''}
                          onChange={(e) => onGradeChange?.(student.id, 'finalExam', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder=""
                          style={{ fontSize: `${(element.fontSize || 14) * 0.85}px` }}
                        />
                      </td>
                      <td style={{
                        border: `${element.strokeWidth || 2}px solid ${element.stroke || '#10b981'}`,
                        padding: '4px'
                      }}>
                        <input
                          type="text"
                          value={gradeInputs[student.id]?.['comments'] || ''}
                          onChange={(e) => onGradeChange?.(student.id, 'comments', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-left focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder=""
                          style={{ fontSize: `${(element.fontSize || 14) * 0.85}px` }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        
        // Regular table rendering
        if (!element.data || !Array.isArray(element.data)) {
          return null;
        }

        // Parse data if it's a JSON string
        let tableData = element.data;
        if (typeof tableData === 'string') {
          try {
            tableData = JSON.parse(tableData);
          } catch (e) {
            console.error('Error parsing table data:', e);
            return null;
          }
        }

        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              overflow: 'auto',
              fontSize: `${element.fontSize || 14}px`,
              fontFamily: element.fontFamily || 'Arial, sans-serif'
            }}
            onClick={handleClick}
          >
            <table style={{ 
              width: '100%', 
              borderCollapse: 'collapse',
              border: `${element.strokeWidth || 1}px solid ${element.stroke || '#000000'}`
            }}>
              <tbody>
                {tableData.map((row: any[], rowIndex: number) => (
                  <tr key={rowIndex}>
                    {row.map((cell: any, cellIndex: number) => {
                      // Handle both string cells and TableCell objects with content property
                      const cellContent = typeof cell === 'string' ? cell : (cell?.content || '');
                      return (
                        <td
                          key={cellIndex}
                          style={{
                            border: `${element.strokeWidth || 1}px solid ${element.stroke || '#000000'}`,
                            padding: '8px',
                            backgroundColor: rowIndex === 0 ? (element.headerBackground || '#f3f4f6') : 'transparent',
                            fontWeight: rowIndex === 0 ? 'bold' : 'normal',
                            color: element.color || '#000000'
                          }}
                        >
                          {cellContent}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      default:
        return null;
    }
  };

  // If no elements, show a message
  if (!elements || elements.length === 0) {
    return (
      <div
        style={{
          width: '210mm',
          height: '297mm',
          backgroundColor: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '2px dashed #ccc',
          borderRadius: '8px',
          margin: '0 auto'
        }}
      >
        <div style={{ textAlign: 'center', color: '#666', padding: '20px' }}>
          <svg style={{ width: '64px', height: '64px', marginBottom: '16px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>Template Has No Elements</p>
          <p style={{ fontSize: '14px' }}>The template appears to be empty. Please contact your administrator.</p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '210mm', // A4 width
        height: '297mm', // A4 height
        transform: `scale(${zoom})`,
        transformOrigin: 'top left',
        backgroundColor: '#ffffff',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        margin: '0 auto',
        border: '1px solid #e5e7eb'
      }}
    >
      {elements.map(renderElement)}
    </div>
  );
};

export default TemplateRenderer;
