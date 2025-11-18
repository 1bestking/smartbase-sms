import React, { useState } from 'react';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { PaintBrushIcon } from '../icons/PaintBrushIcon';

interface SchoolBrandingProps {
  currentColor: string;
  onColorChange: (color: string) => void;
  currentBackgroundColor: string;
  onBackgroundColorChange: (color: string) => void;
}

const SchoolBranding: React.FC<SchoolBrandingProps> = ({ currentColor, onColorChange, currentBackgroundColor, onBackgroundColorChange }) => {
  const [primaryColor, setPrimaryColor] = useState(currentColor);
  const [backgroundColor, setBackgroundColor] = useState(currentBackgroundColor);

  const handleSave = () => {
    onColorChange(primaryColor);
    onBackgroundColorChange(backgroundColor);
    alert('Branding colors saved!');
  };

  return (
    <Card className="p-8 max-w-lg mx-auto">
        <div className="flex items-center mb-6">
            <PaintBrushIcon className="w-8 h-8 text-primary-500 mr-4" />
            <div>
                <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">School Branding</h2>
                <p className="text-neutral-500 dark:text-neutral-400 mt-1">
                    Customize the colors for your school's platform.
                </p>
            </div>
        </div>

        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">Primary Color</label>
                <div className="flex items-center space-x-3">
                    <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="p-1 h-10 w-14 block bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md cursor-pointer"
                    />
                    <Input
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                    />
                </div>
                 <div className="mt-2 p-4 rounded-lg" style={{ backgroundColor: primaryColor }}>
                    <p className="text-white font-semibold">This is a preview of the primary color.</p>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">Background Color (for Custom Theme)</label>
                <div className="flex items-center space-x-3">
                    <input
                        type="color"
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                        className="p-1 h-10 w-14 block bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md cursor-pointer"
                    />
                    <Input
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                    />
                </div>
                 <div className="mt-2 p-4 rounded-lg border dark:border-neutral-700" style={{ backgroundColor: backgroundColor }}>
                    <p className="font-semibold" style={{ color: primaryColor }}>This is a preview of the custom background.</p>
                </div>
            </div>
            
             <div className="pt-4 flex justify-end">
                <Button onClick={handleSave}>Save Changes</Button>
            </div>
        </div>
    </Card>
  );
};

export default SchoolBranding;