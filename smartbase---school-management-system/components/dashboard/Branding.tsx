
import React, { useState } from 'react';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { PaintBrushIcon } from '../icons/PaintBrushIcon';

const Branding: React.FC = () => {
  const [primaryColor, setPrimaryColor] = useState('#0ea5e9');
  const [logo, setLogo] = useState<File | null>(null);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLogo(e.target.files[0]);
    }
  };

  return (
    <Card className="p-8 max-w-2xl mx-auto">
        <div className="flex items-center mb-6">
            <PaintBrushIcon className="w-8 h-8 text-primary-500 mr-4" />
            <div>
                <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">Branding &amp; Theming</h2>
                <p className="text-neutral-500 dark:text-neutral-400 mt-1">
                    Customize the look and feel of the application.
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
                 <div className="mt-4 p-4 rounded-lg" style={{ backgroundColor: primaryColor }}>
                    <p className="text-white font-semibold">This is how the primary color looks.</p>
                </div>
            </div>
             <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">School Logo</label>
                <div className="mt-1 flex items-center space-x-4">
                    <span className="inline-block h-12 w-12 rounded-full overflow-hidden bg-neutral-100 dark:bg-neutral-700">
                        {logo ? (
                            <img src={URL.createObjectURL(logo)} alt="Logo preview" className="h-full w-full object-cover" />
                        ) : (
                            <svg className="h-full w-full text-neutral-300" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                        )}
                    </span>
                    <label htmlFor="logo-upload" className="cursor-pointer bg-white dark:bg-neutral-700 py-2 px-3 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-sm text-sm leading-4 font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-600">
                        <span>Upload a file</span>
                        <input id="logo-upload" name="logo-upload" type="file" className="sr-only" onChange={handleLogoChange} accept="image/*" />
                    </label>
                </div>
            </div>
             <div className="pt-4 flex justify-end">
                <Button>Save Changes</Button>
            </div>
        </div>
    </Card>
  );
};

export default Branding;
