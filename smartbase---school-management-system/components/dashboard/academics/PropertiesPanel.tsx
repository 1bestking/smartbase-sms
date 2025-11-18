import React from 'react';
import { CanvasElement, TextElementProps, ImageElementProps, LineElementProps, QRElementProps, TableElementProps, ShapeElementProps, ChartElementProps, CustomFont } from '../../../types/academics';
import { DEFAULT_FONTS } from '../../../constants/academics';
import { CollapsibleSection } from './designer/CollapsibleSection';

interface PropertiesPanelProps {
  selectedElements: CanvasElement[];
  onUpdateElement: (id: string, updates: Partial<CanvasElement>) => void;
  onDeleteElement: () => void;
  onDuplicateElement?: () => void;
  customFonts: CustomFont[];
  onLayerChange: (direction: 'front' | 'back' | 'forward' | 'backward') => void;
  onAlign: (edge: 'left'|'h-center'|'right'|'top'|'v-center'|'bottom') => void;
  tableCellSelections: Record<string, { row: number; col: number }[]>;
  onTableCellSelectionChange: (elementId: string, selection: { row: number; col: number }[], anchor: { row: number; col: number } | null) => void;
  isOpen?: boolean;
  setIsOpen?: (open: boolean) => void;
}

const PropInput: React.FC<{ label: string, children: React.ReactNode }> = ({ label, children }) => (
    <div className="mb-2 sm:mb-3">
        <label className="block text-[10px] sm:text-xs font-semibold text-slate-700 dark:text-neutral-300 mb-1.5 sm:mb-2">{label}</label>
        {children}
    </div>
);

const TextInput: React.FC<{ value: string | number, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, type?: string}> = ({ value, onChange, type="text" }) => (
    <input type={type} value={value} onChange={onChange} className="w-full px-2 sm:px-3 py-1.5 sm:py-2 bg-slate-50 dark:bg-neutral-700 border border-slate-200 dark:border-neutral-600 rounded-lg text-xs sm:text-sm text-slate-900 dark:text-neutral-100 focus:ring-2 focus:ring-purple-500 dark:focus:ring-blue-500 focus:border-transparent transition-all"/>
);

const ColorInput: React.FC<{ value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }> = ({ value, onChange }) => (
    <div className="relative">
      <TextInput value={value} onChange={onChange} />
      <input type="color" value={value} onChange={onChange} className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 p-0 border-none cursor-pointer" style={{backgroundColor: 'transparent'}}/>
    </div>
);

const renderProperties = (element: CanvasElement, onUpdate: (updates: Partial<CanvasElement>) => void, customFonts: CustomFont[], props: PropertiesPanelProps) => {
    const commonProps = (
      <>
        <CollapsibleSection title="Position & Size">
          <div className="grid grid-cols-2 gap-2">
              <PropInput label="X"><TextInput value={Math.round(element.x)} onChange={e => onUpdate({x: parseInt(e.target.value) || 0})} type="number"/></PropInput>
              <PropInput label="Y"><TextInput value={Math.round(element.y)} onChange={e => onUpdate({y: parseInt(e.target.value) || 0})} type="number"/></PropInput>
          </div>
          <div className="grid grid-cols-2 gap-2">
              <PropInput label="Width"><TextInput value={Math.round(element.width)} onChange={e => onUpdate({width: Math.max(1, parseInt(e.target.value) || 0)})} type="number"/></PropInput>
              <PropInput label="Height"><TextInput value={Math.round(element.height)} onChange={e => onUpdate({height: Math.max(1, parseInt(e.target.value) || 0)})} type="number"/></PropInput>
          </div>
        </CollapsibleSection>

        <CollapsibleSection title="Transform">
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <PropInput label="Rotation (°)">
                <div className="flex items-center gap-2">
                  <input 
                    type="range" 
                    min="0" 
                    max="360" 
                    value={element.rotation || 0} 
                    onChange={e => onUpdate({rotation: parseInt(e.target.value)})} 
                    className="flex-1 h-2 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <input 
                    type="number" 
                    value={element.rotation || 0} 
                    onChange={e => onUpdate({rotation: parseInt(e.target.value) % 361})} 
                    className="w-16 px-2 py-1 bg-slate-50 dark:bg-neutral-700 border border-slate-200 dark:border-neutral-600 text-slate-900 dark:text-neutral-100 rounded text-xs text-center focus:ring-2 focus:ring-purple-500 dark:focus:ring-blue-500"
                  />
                </div>
              </PropInput>
            </div>
          </div>
          {element.rotation !== 0 && (
            <button
              onClick={() => onUpdate({rotation: 0})}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium mt-1"
            >
              Reset Rotation
            </button>
          )}
        </CollapsibleSection>

        <CollapsibleSection title="Appearance">
          <PropInput label={`Opacity: ${Math.round((element.opacity !== undefined ? element.opacity : 1) * 100)}%`}>
            <div className="flex items-center gap-3">
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01"
                value={element.opacity !== undefined ? element.opacity : 1} 
                onChange={e => onUpdate({opacity: parseFloat(e.target.value)})} 
                className="flex-1 h-2 bg-gradient-to-r from-transparent via-slate-300 to-slate-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <input 
                type="number" 
                min="0" 
                max="100" 
                value={Math.round((element.opacity !== undefined ? element.opacity : 1) * 100)} 
                onChange={e => onUpdate({opacity: Math.max(0, Math.min(100, parseInt(e.target.value) || 0)) / 100})} 
                className="w-16 px-2 py-1 bg-slate-50 dark:bg-neutral-700 border border-slate-200 dark:border-neutral-600 text-slate-900 dark:text-neutral-100 rounded text-xs text-center focus:ring-2 focus:ring-purple-500 dark:focus:ring-blue-500"
              />
            </div>
          </PropInput>
        </CollapsibleSection>
      </>
    );

    switch(element.type) {
        case 'text': {
            const el = element as TextElementProps;
            return <>
                {commonProps}
                <CollapsibleSection title="Content">
                  <PropInput label="Text"><textarea value={el.content} onChange={e => onUpdate({content: e.target.value})} className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-700 border border-slate-200 dark:border-neutral-600 rounded-lg text-sm text-slate-900 dark:text-neutral-100 h-24 focus:ring-2 focus:ring-purple-500 dark:focus:ring-blue-500 focus:border-transparent transition-all" /></PropInput>
                </CollapsibleSection>
                <CollapsibleSection title="Formatting">
                  <div className="grid grid-cols-4 gap-2 mb-3">
                    <button
                      onClick={() => onUpdate({fontWeight: el.fontWeight >= 600 ? 400 : 700})}
                      className={`p-2 rounded-lg font-bold text-sm transition-all ${el.fontWeight >= 600 ? 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-200 ring-2 ring-purple-500 dark:ring-purple-400' : 'bg-slate-100 dark:bg-neutral-700 text-slate-700 dark:text-neutral-300 hover:bg-slate-200 dark:hover:bg-neutral-600'}`}
                      title="Bold"
                    >
                      B
                    </button>
                    <button
                      onClick={() => onUpdate({fontStyle: el.fontStyle === 'italic' ? 'normal' : 'italic'})}
                      className={`p-2 rounded-lg italic text-sm transition-all ${el.fontStyle === 'italic' ? 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-200 ring-2 ring-purple-500 dark:ring-purple-400' : 'bg-slate-100 dark:bg-neutral-700 text-slate-700 dark:text-neutral-300 hover:bg-slate-200 dark:hover:bg-neutral-600'}`}
                      title="Italic"
                    >
                      I
                    </button>
                    <button
                      onClick={() => onUpdate({textDecoration: el.textDecoration === 'underline' ? 'none' : 'underline'})}
                      className={`p-2 rounded-lg underline text-sm transition-all ${el.textDecoration === 'underline' ? 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-200 ring-2 ring-purple-500 dark:ring-purple-400' : 'bg-slate-100 dark:bg-neutral-700 text-slate-700 dark:text-neutral-300 hover:bg-slate-200 dark:hover:bg-neutral-600'}`}
                      title="Underline"
                    >
                      U
                    </button>
                    <button
                      onClick={() => onUpdate({textDecoration: el.textDecoration === 'line-through' ? 'none' : 'line-through'})}
                      className={`p-2 rounded-lg line-through text-sm transition-all ${el.textDecoration === 'line-through' ? 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-200 ring-2 ring-purple-500 dark:ring-purple-400' : 'bg-slate-100 dark:bg-neutral-700 text-slate-700 dark:text-neutral-300 hover:bg-slate-200 dark:hover:bg-neutral-600'}`}
                      title="Strikethrough"
                    >
                      S
                    </button>
                  </div>
                </CollapsibleSection>
            </>
        }
        case 'image': return <>{commonProps}<CollapsibleSection title="Image"><PropInput label="Image URL"><TextInput value={(element as ImageElementProps).src} onChange={e => onUpdate({src: e.target.value})} /></PropInput></CollapsibleSection></>;
        case 'line': return <>{commonProps}<CollapsibleSection title="Line"><PropInput label="Color"><ColorInput value={(element as LineElementProps).color} onChange={e => onUpdate({color: e.target.value})} /></PropInput></CollapsibleSection></>;
        case 'qr': return <>{commonProps}<CollapsibleSection title="QR Code"><PropInput label="QR Code Data"><TextInput value={(element as QRElementProps).data} onChange={e => onUpdate({data: e.target.value})} /></PropInput></CollapsibleSection></>;
        case 'shape': {
          const el = element as ShapeElementProps;
          return <>
            {commonProps}
            <CollapsibleSection title="Shape">
              <PropInput label="Type">
                <select value={el.shapeType} onChange={e => onUpdate({ shapeType: e.target.value as ShapeElementProps['shapeType'] })} className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-700 border border-slate-200 dark:border-neutral-600 rounded-lg text-sm text-slate-900 dark:text-neutral-100 focus:ring-2 focus:ring-purple-500 dark:focus:ring-blue-500 focus:border-transparent transition-all">
                  <option value="rectangle">Rectangle</option>
                  <option value="circle">Circle</option>
                  <option value="ellipse">Ellipse</option>
                  <option value="triangle">Triangle</option>
                  <option value="star">Star</option>
                  <option value="arrow">Arrow</option>
                  <option value="polygon">Polygon</option>
                </select>
              </PropInput>
              {el.shapeType === 'polygon' && (
                <PropInput label="Sides">
                  <TextInput value={el.sides || 6} onChange={e => onUpdate({sides: Math.max(3, Math.min(12, parseInt(e.target.value) || 6))})} type="number"/>
                </PropInput>
              )}
            </CollapsibleSection>
          </>
        }
        case 'table': {
          const el = element as TableElementProps;
          return <>
            {commonProps}
            <CollapsibleSection title="Table Style">
              <PropInput label="Header Background Color">
                <ColorInput value={el.headerColor} onChange={e => onUpdate({headerColor: e.target.value})} />
              </PropInput>
              <PropInput label="Header Text Color">
                <ColorInput value={el.headerTextColor} onChange={e => onUpdate({headerTextColor: e.target.value})} />
              </PropInput>
              <PropInput label="Border Color">
                <ColorInput value={el.borderColor} onChange={e => onUpdate({borderColor: e.target.value})} />
              </PropInput>
              <PropInput label="Font Size">
                <TextInput value={el.fontSize} onChange={e => onUpdate({fontSize: Math.max(8, Math.min(48, parseInt(e.target.value) || 12))})} type="number"/>
              </PropInput>
            </CollapsibleSection>
          </>
        }
        case 'chart': {
          const el = element as ChartElementProps;
          return <>
            {commonProps}
            <CollapsibleSection title="Chart">
              <PropInput label="Chart Type">
                <select value={el.chartType} onChange={e => onUpdate({ chartType: e.target.value as ChartElementProps['chartType'] })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all">
                  <option value="bar">Bar</option>
                  <option value="line">Line</option>
                  <option value="pie">Pie</option>
                </select>
              </PropInput>
            </CollapsibleSection>
          </>
        }
        default: return null;
    }
};

export const PropertiesPanel: React.FC<PropertiesPanelProps> = (props) => {
  const { selectedElements, onUpdateElement, onDeleteElement, onDuplicateElement, customFonts, onLayerChange, onAlign, isOpen, setIsOpen } = props;
  const selectedElement = selectedElements.length === 1 ? selectedElements[0] : null;

  return (
    <div className="w-full md:w-72 lg:w-80 xl:w-96 bg-gradient-to-br from-white via-slate-50 to-purple-50 shadow-2xl lg:shadow-xl border-l border-slate-200 flex-shrink-0 flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-2 sm:p-3 md:p-4 pb-6">
        {selectedElements.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                {onDuplicateElement && (
                  <button 
                    onClick={onDuplicateElement} 
                    className="flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 transition-all shadow-sm hover:shadow text-xs sm:text-sm font-medium"
                    title="Duplicate (Ctrl+D)"
                  >
                    <span className="hidden sm:inline">Duplicate</span>
                    <span className="sm:hidden">Copy</span>
                  </button>
                )}
                <button 
                  onClick={onDeleteElement} 
                  className="flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 transition-all shadow-sm hover:shadow text-xs sm:text-sm font-medium"
                  title="Delete (Del)"
                >
                  Delete
                </button>
              </div>
              {selectedElement ? renderProperties(selectedElement, (updates) => onUpdateElement(selectedElement.id, updates), customFonts, props) :
               <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                 <p className="text-sm text-blue-700 font-medium">Multiple elements selected</p>
               </div>}
            </>
        ) : (
          <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg p-4 sm:p-6 md:p-8 text-center">
            <p className="text-xs sm:text-sm text-slate-600 font-medium">No element selected</p>
          </div>
        )}
      </div>
    </div>
  );
};
