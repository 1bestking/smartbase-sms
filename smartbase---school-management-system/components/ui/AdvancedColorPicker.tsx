import React, { useState, useEffect, useRef } from 'react';
import Button from './Button';

interface AdvancedColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  onClose?: () => void;
  showGradientEditor?: boolean;
  showAlpha?: boolean;
}

const AdvancedColorPicker: React.FC<AdvancedColorPickerProps> = ({
  value,
  onChange,
  onClose,
  showGradientEditor = false,
  showAlpha = true,
}) => {
  const [currentColor, setCurrentColor] = useState(value);
  const [recentColors, setRecentColors] = useState<string[]>([]);
  const [savedPalettes, setSavedPalettes] = useState<string[][]>([]);
  const [currentPalette, setCurrentPalette] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'solid' | 'gradient'>('solid');
  const [isEyedropper, setIsEyedropper] = useState(false);
  
  // Color presets
  const colorPresets = [
    ['#000000', '#FFFFFF', '#808080', '#C0C0C0'],
    ['#FF0000', '#00FF00', '#0000FF', '#FFFF00'],
    ['#FF00FF', '#00FFFF', '#FFA500', '#800080'],
    ['#EF4444', '#F59E0B', '#10B981', '#3B82F6'],
    ['#8B5CF6', '#EC4899', '#F97316', '#14B8A6'],
    ['#1F2937', '#374151', '#6B7280', '#9CA3AF'],
    ['#FEE2E2', '#FEF3C7', '#D1FAE5', '#DBEAFE'],
  ];

  useEffect(() => {
    // Load recent colors and palettes from localStorage
    const stored = localStorage.getItem('colorPickerRecent');
    if (stored) {
      setRecentColors(JSON.parse(stored));
    }

    const storedPalettes = localStorage.getItem('colorPickerPalettes');
    if (storedPalettes) {
      setSavedPalettes(JSON.parse(storedPalettes));
    }
  }, []);

  const handleColorChange = (newColor: string) => {
    setCurrentColor(newColor);
    onChange(newColor);

    // Add to recent colors
    const updated = [newColor, ...recentColors.filter(c => c !== newColor)].slice(0, 12);
    setRecentColors(updated);
    localStorage.setItem('colorPickerRecent', JSON.stringify(updated));
  };

  const addToPalette = (color: string) => {
    if (!currentPalette.includes(color) && currentPalette.length < 12) {
      setCurrentPalette([...currentPalette, color]);
    }
  };

  const savePalette = () => {
    if (currentPalette.length > 0) {
      const updated = [...savedPalettes, currentPalette];
      setSavedPalettes(updated);
      localStorage.setItem('colorPickerPalettes', JSON.stringify(updated));
      setCurrentPalette([]);
    }
  };

  const loadPalette = (palette: string[]) => {
    setCurrentPalette(palette);
  };

  const deletePalette = (index: number) => {
    const updated = savedPalettes.filter((_, i) => i !== index);
    setSavedPalettes(updated);
    localStorage.setItem('colorPickerPalettes', JSON.stringify(updated));
  };

  const startEyedropper = async () => {
    // @ts-ignore - EyeDropper API is experimental
    if ('EyeDropper' in window) {
      try {
        // @ts-ignore
        const eyeDropper = new EyeDropper();
        const result = await eyeDropper.open();
        handleColorChange(result.sRGBHex);
      } catch (e) {
        console.log('Eyedropper cancelled or failed');
      }
    } else {
      alert('Eyedropper API is not supported in your browser. Try Chrome 95+ or Edge 95+');
    }
  };

  // Convert hex to RGB
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  // Convert RGB to hex
  const rgbToHex = (r: number, g: number, b: number) => {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
  };

  const rgb = hexToRgb(currentColor);

  return (
    <div className="w-80 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg shadow-xl p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          Advanced Color Picker
        </h3>
        {onClose && (
          <button
            onClick={onClose}
            className="text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
          >
            ✕
          </button>
        )}
      </div>

      {/* Tabs */}
      {showGradientEditor && (
        <div className="flex border-b border-neutral-200 dark:border-neutral-700">
          <button
            onClick={() => setActiveTab('solid')}
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === 'solid'
                ? 'border-b-2 border-primary-500 text-primary-600'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Solid
          </button>
          <button
            onClick={() => setActiveTab('gradient')}
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === 'gradient'
                ? 'border-b-2 border-primary-500 text-primary-600'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Gradient
          </button>
        </div>
      )}

      {activeTab === 'solid' && (
        <>
          {/* Current Color Display */}
          <div className="flex gap-3">
            <div
              className="w-20 h-20 rounded border-2 border-neutral-300 dark:border-neutral-600"
              style={{ backgroundColor: currentColor }}
            />
            <div className="flex-1 space-y-2">
              <div>
                <label className="block text-xs font-medium mb-1">HEX</label>
                <input
                  type="text"
                  value={currentColor}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="w-full px-2 py-1 text-sm border rounded font-mono uppercase"
                  placeholder="#000000"
                />
              </div>
              <Button
                onClick={startEyedropper}
                size="sm"
                variant="secondary"
                className="w-full"
              >
                💧 Eyedropper
              </Button>
            </div>
          </div>

          {/* RGB Inputs */}
          {rgb && (
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-medium mb-1">R</label>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={rgb.r}
                  onChange={(e) => handleColorChange(rgbToHex(Number(e.target.value), rgb.g, rgb.b))}
                  className="w-full px-2 py-1 text-sm border rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">G</label>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={rgb.g}
                  onChange={(e) => handleColorChange(rgbToHex(rgb.r, Number(e.target.value), rgb.b))}
                  className="w-full px-2 py-1 text-sm border rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">B</label>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={rgb.b}
                  onChange={(e) => handleColorChange(rgbToHex(rgb.r, rgb.g, Number(e.target.value)))}
                  className="w-full px-2 py-1 text-sm border rounded"
                />
              </div>
            </div>
          )}

          {/* Color Slider */}
          <div>
            <label className="block text-xs font-medium mb-2">Pick Color</label>
            <input
              type="color"
              value={currentColor}
              onChange={(e) => handleColorChange(e.target.value)}
              className="w-full h-12 cursor-pointer rounded border border-neutral-300"
            />
          </div>

          {/* Color Presets */}
          <div>
            <label className="block text-xs font-medium mb-2">Color Presets</label>
            <div className="space-y-1">
              {colorPresets.map((row, rowIdx) => (
                <div key={rowIdx} className="flex gap-1">
                  {row.map((color) => (
                    <button
                      key={color}
                      onClick={() => handleColorChange(color)}
                      className="w-full h-8 rounded border border-neutral-300 hover:scale-105 transition-transform"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Recent Colors */}
          {recentColors.length > 0 && (
            <div>
              <label className="block text-xs font-medium mb-2">Recent Colors</label>
              <div className="grid grid-cols-6 gap-1">
                {recentColors.map((color, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleColorChange(color)}
                    className="w-full aspect-square rounded border border-neutral-300 hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Current Palette */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-medium">Custom Palette</label>
              <div className="flex gap-1">
                <Button
                  onClick={() => addToPalette(currentColor)}
                  size="sm"
                  variant="secondary"
                  disabled={currentPalette.length >= 12}
                >
                  + Add
                </Button>
                <Button
                  onClick={savePalette}
                  size="sm"
                  disabled={currentPalette.length === 0}
                >
                  Save
                </Button>
              </div>
            </div>
            {currentPalette.length > 0 ? (
              <div className="grid grid-cols-6 gap-1 p-2 bg-neutral-50 dark:bg-neutral-900 rounded">
                {currentPalette.map((color, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleColorChange(color)}
                    className="w-full aspect-square rounded border border-neutral-300 hover:scale-110 transition-transform relative group"
                    style={{ backgroundColor: color }}
                    title={color}
                  >
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentPalette(currentPalette.filter((_, i) => i !== idx));
                      }}
                      className="absolute inset-0 bg-black bg-opacity-50 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      ✕
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-xs text-neutral-500 text-center py-4 bg-neutral-50 dark:bg-neutral-900 rounded">
                Click "+ Add" to build a custom palette
              </div>
            )}
          </div>

          {/* Saved Palettes */}
          {savedPalettes.length > 0 && (
            <div>
              <label className="block text-xs font-medium mb-2">Saved Palettes</label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {savedPalettes.map((palette, paletteIdx) => (
                  <div key={paletteIdx} className="flex items-center gap-2 p-2 bg-neutral-50 dark:bg-neutral-900 rounded">
                    <div className="flex-1 grid grid-cols-6 gap-1">
                      {palette.map((color, colorIdx) => (
                        <button
                          key={colorIdx}
                          onClick={() => handleColorChange(color)}
                          className="w-full aspect-square rounded border border-neutral-300 hover:scale-110 transition-transform"
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                    <div className="flex flex-col gap-1">
                      <Button
                        onClick={() => loadPalette(palette)}
                        size="sm"
                        variant="secondary"
                        className="text-xs px-2 py-1"
                      >
                        Load
                      </Button>
                      <Button
                        onClick={() => deletePalette(paletteIdx)}
                        size="sm"
                        variant="danger"
                        className="text-xs px-2 py-1"
                      >
                        Del
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {activeTab === 'gradient' && (
        <div className="space-y-4">
          <div className="text-center text-sm text-neutral-500 py-8">
            <p className="mb-2">🎨 Gradient Editor</p>
            <p className="text-xs">Coming in Phase 4!</p>
            <p className="text-xs mt-2">
              Will support linear & radial gradients with multiple color stops
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedColorPicker;
