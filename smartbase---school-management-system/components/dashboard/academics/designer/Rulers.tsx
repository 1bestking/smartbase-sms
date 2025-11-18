import React from 'react';

interface RulersProps {
  paperWidth: number;
  paperHeight: number;
  zoom: number;
  showGuides?: boolean;
}

export const Rulers: React.FC<RulersProps> = ({ 
  paperWidth, 
  paperHeight, 
  zoom,
  showGuides = true 
}) => {
  const rulerSize = 30; // Size of ruler in pixels
  const pixelsPerInch = 96; // Standard web DPI
  const pixelsPerCm = pixelsPerInch / 2.54;
  
  // Generate ruler marks for horizontal ruler
  const generateHorizontalMarks = () => {
    const marks: JSX.Element[] = [];
    const totalPixels = paperWidth;
    const markInterval = 50; // Major marks every 50px (approximately 0.5 inch)
    
    for (let i = 0; i <= totalPixels; i += markInterval) {
      const isMajor = i % 100 === 0; // Major mark every 100px (approximately 1 inch)
      const height = isMajor ? 15 : 8;
      const label = isMajor ? `${Math.round(i / pixelsPerCm)}` : null;
      
      marks.push(
        <div
          key={`h-${i}`}
          className="absolute"
          style={{
            left: i * zoom,
            top: rulerSize - height,
            width: 1,
            height: height,
            backgroundColor: '#64748b'
          }}
        >
          {label && (
            <span 
              className="absolute text-[9px] text-slate-600 font-mono"
              style={{
                left: 2,
                top: -14,
                whiteSpace: 'nowrap'
              }}
            >
              {label}
            </span>
          )}
        </div>
      );
      
      // Minor marks (every 10px)
      if (i + 10 <= totalPixels) {
        for (let j = 10; j < markInterval; j += 10) {
          marks.push(
            <div
              key={`h-${i}-${j}`}
              className="absolute"
              style={{
                left: (i + j) * zoom,
                top: rulerSize - 4,
                width: 1,
                height: 4,
                backgroundColor: '#94a3b8'
              }}
            />
          );
        }
      }
    }
    
    return marks;
  };
  
  // Generate ruler marks for vertical ruler
  const generateVerticalMarks = () => {
    const marks: JSX.Element[] = [];
    const totalPixels = paperHeight;
    const markInterval = 50; // Major marks every 50px
    
    for (let i = 0; i <= totalPixels; i += markInterval) {
      const isMajor = i % 100 === 0;
      const width = isMajor ? 15 : 8;
      const label = isMajor ? `${Math.round(i / pixelsPerCm)}` : null;
      
      marks.push(
        <div
          key={`v-${i}`}
          className="absolute"
          style={{
            top: i * zoom,
            left: rulerSize - width,
            height: 1,
            width: width,
            backgroundColor: '#64748b'
          }}
        >
          {label && (
            <span 
              className="absolute text-[9px] text-slate-600 font-mono"
              style={{
                left: -25,
                top: -4,
                whiteSpace: 'nowrap',
                transform: 'rotate(-90deg)',
                transformOrigin: 'left center'
              }}
            >
              {label}
            </span>
          )}
        </div>
      );
      
      // Minor marks (every 10px)
      if (i + 10 <= totalPixels) {
        for (let j = 10; j < markInterval; j += 10) {
          marks.push(
            <div
              key={`v-${i}-${j}`}
              className="absolute"
              style={{
                top: (i + j) * zoom,
                left: rulerSize - 4,
                height: 1,
                width: 4,
                backgroundColor: '#94a3b8'
              }}
            />
          );
        }
      }
    }
    
    return marks;
  };
  
  return (
    <>
      {/* Corner Square */}
      <div 
        className="absolute top-0 left-0 bg-slate-200 border-r border-b border-slate-300 flex items-center justify-center"
        style={{
          width: rulerSize,
          height: rulerSize,
          zIndex: 100
        }}
      >
        <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      </div>
      
      {/* Horizontal Ruler */}
      <div 
        className="absolute top-0 bg-slate-100 border-b border-slate-300 overflow-hidden"
        style={{
          left: rulerSize,
          width: paperWidth * zoom,
          height: rulerSize,
          zIndex: 99
        }}
      >
        <div className="relative w-full h-full">
          {generateHorizontalMarks()}
          
          {/* CM label */}
          <div className="absolute top-1 right-2 text-[8px] text-slate-400 font-semibold">
            cm
          </div>
        </div>
      </div>
      
      {/* Vertical Ruler */}
      <div 
        className="absolute left-0 bg-slate-100 border-r border-slate-300 overflow-hidden"
        style={{
          top: rulerSize,
          width: rulerSize,
          height: paperHeight * zoom,
          zIndex: 99
        }}
      >
        <div className="relative w-full h-full">
          {generateVerticalMarks()}
          
          {/* CM label */}
          <div 
            className="absolute bottom-2 left-1 text-[8px] text-slate-400 font-semibold"
            style={{
              transform: 'rotate(-90deg)',
              transformOrigin: 'left bottom'
            }}
          >
            cm
          </div>
        </div>
      </div>
      
      {/* Center Guide Lines */}
      {showGuides && (
        <>
          {/* Vertical center line */}
          <div
            className="absolute pointer-events-none"
            style={{
              left: rulerSize + (paperWidth * zoom) / 2,
              top: rulerSize,
              width: 1,
              height: paperHeight * zoom,
              background: 'linear-gradient(to bottom, transparent 0%, transparent 40%, #3b82f6 40%, #3b82f6 60%, transparent 60%, transparent 100%)',
              backgroundSize: '1px 10px',
              opacity: 0.4,
              zIndex: 5
            }}
          />
          
          {/* Horizontal center line */}
          <div
            className="absolute pointer-events-none"
            style={{
              left: rulerSize,
              top: rulerSize + (paperHeight * zoom) / 2,
              width: paperWidth * zoom,
              height: 1,
              background: 'linear-gradient(to right, transparent 0%, transparent 40%, #3b82f6 40%, #3b82f6 60%, transparent 60%, transparent 100%)',
              backgroundSize: '10px 1px',
              opacity: 0.4,
              zIndex: 5
            }}
          />
          
          {/* Sheet boundary indicator */}
          <div
            className="absolute pointer-events-none border-2 border-orange-400 opacity-20"
            style={{
              left: rulerSize,
              top: rulerSize,
              width: paperWidth * zoom,
              height: paperHeight * zoom,
              zIndex: 4
            }}
          />
        </>
      )}
    </>
  );
};
