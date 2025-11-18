import React, { useState } from 'react';
import { ShapeElementProps } from '../../../../types/academics';

interface ShapePickerModalProps {
  onClose: () => void;
  onSelect: (shape: Partial<ShapeElementProps>) => void;
}

type ShapeType = 'rectangle' | 'circle' | 'ellipse' | 'triangle' | 'star' | 'arrow' | 'polygon';

const shapes: { type: ShapeType; name: string; icon: React.ReactNode }[] = [
  {
    type: 'rectangle',
    name: 'Rectangle',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-full h-full">
        <rect x="3" y="6" width="18" height="12" strokeWidth="2" rx="2" />
      </svg>
    ),
  },
  {
    type: 'circle',
    name: 'Circle',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-full h-full">
        <circle cx="12" cy="12" r="8" strokeWidth="2" />
      </svg>
    ),
  },
  {
    type: 'ellipse',
    name: 'Ellipse',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-full h-full">
        <ellipse cx="12" cy="12" rx="9" ry="6" strokeWidth="2" />
      </svg>
    ),
  },
  {
    type: 'triangle',
    name: 'Triangle',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-full h-full">
        <path d="M12 4 L20 20 L4 20 Z" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    type: 'star',
    name: 'Star',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-full h-full">
        <path d="M12 2 L15 9 L22 10 L17 15 L18 22 L12 18 L6 22 L7 15 L2 10 L9 9 Z" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    type: 'arrow',
    name: 'Arrow',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-full h-full">
        <path d="M5 12 L19 12 M15 8 L19 12 L15 16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    type: 'polygon',
    name: 'Hexagon',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-full h-full">
        <path d="M12 3 L20 8 L20 16 L12 21 L4 16 L4 8 Z" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export const ShapePickerModal: React.FC<ShapePickerModalProps> = ({ onClose, onSelect }) => {
  const [selectedType, setSelectedType] = useState<ShapeType>('rectangle');
  const [backgroundColor, setBackgroundColor] = useState('#3B82F6');
  const [borderColor, setBorderColor] = useState('#1E3A8A');
  const [borderWidth, setBorderWidth] = useState(2);
  const [borderRadius, setBorderRadius] = useState(0);
  const [shadowEnabled, setShadowEnabled] = useState(false);
  const [shadowX, setShadowX] = useState(2);
  const [shadowY, setShadowY] = useState(2);
  const [shadowBlur, setShadowBlur] = useState(4);
  const [shadowColor, setShadowColor] = useState('#000000');
  const [shadowOpacity, setShadowOpacity] = useState(0.3);
  const [gradientEnabled, setGradientEnabled] = useState(false);
  const [gradientType, setGradientType] = useState<'linear' | 'radial'>('linear');
  const [gradientStartColor, setGradientStartColor] = useState('#3B82F6');
  const [gradientEndColor, setGradientEndColor] = useState('#8B5CF6');
  const [gradientAngle, setGradientAngle] = useState(90);
  const [polygonSides, setPolygonSides] = useState(6);

  const handleCreate = () => {
    const shape: Partial<ShapeElementProps> = {
      type: 'shape',
      shapeType: selectedType,
      backgroundColor: gradientEnabled ? 'transparent' : backgroundColor,
      borderColor,
      borderWidth,
      ...(selectedType === 'rectangle' && { borderRadius }),
      ...(selectedType === 'polygon' && { sides: polygonSides }),
      ...(shadowEnabled && {
        shadowX,
        shadowY,
        shadowBlur,
        shadowColor,
        shadowOpacity,
      }),
      ...(gradientEnabled && {
        gradientType,
        gradientStartColor,
        gradientEndColor,
        gradientAngle: gradientType === 'linear' ? gradientAngle : undefined,
      }),
    };

    onSelect(shape);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Add Shape</h2>
            <p className="text-blue-100 text-sm mt-1">Choose a shape and customize it</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/20 transition-colors text-white"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Shape Selection */}
          <div className="mb-6">
            <h3 className="text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Select Shape</h3>
            <div className="grid grid-cols-4 gap-3">
              {shapes.map((shape) => (
                <button
                  key={shape.type}
                  onClick={() => setSelectedType(shape.type)}
                  className={`
                    p-4 rounded-xl border-2 transition-all hover:shadow-lg
                    ${selectedType === shape.type
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-slate-200 hover:border-blue-300 bg-white'
                    }
                  `}
                >
                  <div className="w-12 h-12 mx-auto mb-2 text-slate-700">
                    {shape.icon}
                  </div>
                  <p className="text-xs font-medium text-center text-slate-700">{shape.name}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Fill & Stroke */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Fill & Stroke</h3>
              
              {/* Gradient Toggle */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <label className="text-sm font-medium text-slate-700">Use Gradient</label>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gradientEnabled}
                    onChange={(e) => setGradientEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {!gradientEnabled ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Background Color</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="w-full px-3 py-2 pr-12 border border-slate-300 rounded-lg text-sm"
                    />
                    <input
                      type="color"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 cursor-pointer rounded"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">Gradient Type</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setGradientType('linear')}
                        className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                          gradientType === 'linear' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        Linear
                      </button>
                      <button
                        onClick={() => setGradientType('radial')}
                        className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                          gradientType === 'radial' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        Radial
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">Start Color</label>
                    <input
                      type="color"
                      value={gradientStartColor}
                      onChange={(e) => setGradientStartColor(e.target.value)}
                      className="w-full h-10 cursor-pointer rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">End Color</label>
                    <input
                      type="color"
                      value={gradientEndColor}
                      onChange={(e) => setGradientEndColor(e.target.value)}
                      className="w-full h-10 cursor-pointer rounded-lg"
                    />
                  </div>
                  {gradientType === 'linear' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-2">Angle: {gradientAngle}°</label>
                      <input
                        type="range"
                        min="0"
                        max="360"
                        value={gradientAngle}
                        onChange={(e) => setGradientAngle(parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  )}
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2">Border Color</label>
                <input
                  type="color"
                  value={borderColor}
                  onChange={(e) => setBorderColor(e.target.value)}
                  className="w-full h-10 cursor-pointer rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2">Border Width: {borderWidth}px</label>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={borderWidth}
                  onChange={(e) => setBorderWidth(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
              {selectedType === 'rectangle' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Border Radius: {borderRadius}px</label>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    value={borderRadius}
                    onChange={(e) => setBorderRadius(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              )}
              {selectedType === 'polygon' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Sides: {polygonSides}</label>
                  <input
                    type="range"
                    min="3"
                    max="12"
                    value={polygonSides}
                    onChange={(e) => setPolygonSides(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* Shadow */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Shadow</h3>
              
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <label className="text-sm font-medium text-slate-700">Enable Shadow</label>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shadowEnabled}
                    onChange={(e) => setShadowEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {shadowEnabled && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">X Offset: {shadowX}px</label>
                    <input
                      type="range"
                      min="-20"
                      max="20"
                      value={shadowX}
                      onChange={(e) => setShadowX(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">Y Offset: {shadowY}px</label>
                    <input
                      type="range"
                      min="-20"
                      max="20"
                      value={shadowY}
                      onChange={(e) => setShadowY(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">Blur: {shadowBlur}px</label>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      value={shadowBlur}
                      onChange={(e) => setShadowBlur(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">Opacity: {Math.round(shadowOpacity * 100)}%</label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={shadowOpacity}
                      onChange={(e) => setShadowOpacity(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">Shadow Color</label>
                    <input
                      type="color"
                      value={shadowColor}
                      onChange={(e) => setShadowColor(e.target.value)}
                      className="w-full h-10 cursor-pointer rounded-lg"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 p-6 bg-slate-50 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg font-semibold"
          >
            Add Shape
          </button>
        </div>
      </div>
    </div>
  );
};
