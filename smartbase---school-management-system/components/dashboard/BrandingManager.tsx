import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { useBranding } from '../../src/context/BrandingContext';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { toast } from 'react-hot-toast';
import {
  SwatchIcon,
  PaintBrushIcon,
  SparklesIcon,
  EyeIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  PhotoIcon,
  AdjustmentsHorizontalIcon,
  BeakerIcon
} from '@heroicons/react/24/outline';

interface BrandingManagerProps {
  currentUser: User;
}

interface ColorScheme {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
  borderColor: string;
  successColor: string;
  warningColor: string;
  errorColor: string;
  infoColor: string;
}

interface PresetTheme {
  name: string;
  description: string;
  icon: string;
  colors: ColorScheme;
}

const presetThemes: PresetTheme[] = [
  {
    name: 'Ocean Blue',
    description: 'Professional and calming',
    icon: '🌊',
    colors: {
      primaryColor: '#0284c7',
      secondaryColor: '#0ea5e9',
      accentColor: '#06b6d4',
      backgroundColor: '#f0f9ff',
      surfaceColor: '#ffffff',
      textPrimaryColor: '#0c4a6e',
      textSecondaryColor: '#64748b',
      borderColor: '#bae6fd',
      successColor: '#10b981',
      warningColor: '#f59e0b',
      errorColor: '#ef4444',
      infoColor: '#3b82f6'
    }
  },
  {
    name: 'Royal Purple',
    description: 'Creative and elegant',
    icon: '👑',
    colors: {
      primaryColor: '#7c3aed',
      secondaryColor: '#8b5cf6',
      accentColor: '#a78bfa',
      backgroundColor: '#faf5ff',
      surfaceColor: '#ffffff',
      textPrimaryColor: '#581c87',
      textSecondaryColor: '#64748b',
      borderColor: '#e9d5ff',
      successColor: '#10b981',
      warningColor: '#f59e0b',
      errorColor: '#ef4444',
      infoColor: '#3b82f6'
    }
  },
  {
    name: 'Forest Green',
    description: 'Natural and sustainable',
    icon: '🌲',
    colors: {
      primaryColor: '#059669',
      secondaryColor: '#10b981',
      accentColor: '#34d399',
      backgroundColor: '#f0fdf4',
      surfaceColor: '#ffffff',
      textPrimaryColor: '#064e3b',
      textSecondaryColor: '#64748b',
      borderColor: '#bbf7d0',
      successColor: '#10b981',
      warningColor: '#f59e0b',
      errorColor: '#ef4444',
      infoColor: '#3b82f6'
    }
  },
  {
    name: 'Sunset Orange',
    description: 'Energetic and warm',
    icon: '🌅',
    colors: {
      primaryColor: '#ea580c',
      secondaryColor: '#f97316',
      accentColor: '#fb923c',
      backgroundColor: '#fff7ed',
      surfaceColor: '#ffffff',
      textPrimaryColor: '#7c2d12',
      textSecondaryColor: '#64748b',
      borderColor: '#fed7aa',
      successColor: '#10b981',
      warningColor: '#f59e0b',
      errorColor: '#ef4444',
      infoColor: '#3b82f6'
    }
  },
  {
    name: 'Midnight Blue',
    description: 'Professional and modern',
    icon: '🌙',
    colors: {
      primaryColor: '#1e40af',
      secondaryColor: '#3b82f6',
      accentColor: '#60a5fa',
      backgroundColor: '#eff6ff',
      surfaceColor: '#ffffff',
      textPrimaryColor: '#1e3a8a',
      textSecondaryColor: '#64748b',
      borderColor: '#bfdbfe',
      successColor: '#10b981',
      warningColor: '#f59e0b',
      errorColor: '#ef4444',
      infoColor: '#3b82f6'
    }
  },
  {
    name: 'Cherry Red',
    description: 'Bold and confident',
    icon: '🍒',
    colors: {
      primaryColor: '#dc2626',
      secondaryColor: '#ef4444',
      accentColor: '#f87171',
      backgroundColor: '#fef2f2',
      surfaceColor: '#ffffff',
      textPrimaryColor: '#7f1d1d',
      textSecondaryColor: '#64748b',
      borderColor: '#fecaca',
      successColor: '#10b981',
      warningColor: '#f59e0b',
      errorColor: '#ef4444',
      infoColor: '#3b82f6'
    }
  },
  {
    name: 'Indigo Classic',
    description: 'Default SmartBase theme',
    icon: '⭐',
    colors: {
      primaryColor: '#6366f1',
      secondaryColor: '#818cf8',
      accentColor: '#a5b4fc',
      backgroundColor: '#f5f5f5',
      surfaceColor: '#ffffff',
      textPrimaryColor: '#1f2937',
      textSecondaryColor: '#6b7280',
      borderColor: '#e5e7eb',
      successColor: '#10b981',
      warningColor: '#f59e0b',
      errorColor: '#ef4444',
      infoColor: '#3b82f6'
    }
  },
  {
    name: 'Rose Gold',
    description: 'Sophisticated and premium',
    icon: '🌹',
    colors: {
      primaryColor: '#e11d48',
      secondaryColor: '#f43f5e',
      accentColor: '#fb7185',
      backgroundColor: '#fff1f2',
      surfaceColor: '#ffffff',
      textPrimaryColor: '#881337',
      textSecondaryColor: '#64748b',
      borderColor: '#fecdd3',
      successColor: '#10b981',
      warningColor: '#f59e0b',
      errorColor: '#ef4444',
      infoColor: '#3b82f6'
    }
  }
];

const BrandingManager: React.FC<BrandingManagerProps> = ({ currentUser }) => {
  const { branding, loadBranding } = useBranding();
  const [activeTab, setActiveTab] = useState<'presets' | 'custom' | 'preview'>('presets');
  const [saving, setSaving] = useState(false);
  const [colorScheme, setColorScheme] = useState<ColorScheme>({
    primaryColor: '#6366f1',
    secondaryColor: '#818cf8',
    accentColor: '#a5b4fc',
    backgroundColor: '#f5f5f5',
    surfaceColor: '#ffffff',
    textPrimaryColor: '#1f2937',
    textSecondaryColor: '#6b7280',
    borderColor: '#e5e7eb',
    successColor: '#10b981',
    warningColor: '#f59e0b',
    errorColor: '#ef4444',
    infoColor: '#3b82f6'
  });
  const [logoUrl, setLogoUrl] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [motto, setMotto] = useState('');

  // Load existing branding on mount
  useEffect(() => {
    if (currentUser.schoolId) {
      loadExistingBranding();
    }
  }, [currentUser.schoolId]);

  const loadExistingBranding = async () => {
    if (!currentUser.schoolId) return;

    try {
      const schoolDoc = await getDoc(doc(db, 'schools', currentUser.schoolId));
      if (schoolDoc.exists()) {
        const data = schoolDoc.data();
        setSchoolName(data.name || '');
        setMotto(data.motto || '');
        setLogoUrl(data.logo || '');
        
        // Load color scheme if exists
        if (data.colorScheme) {
          setColorScheme(data.colorScheme);
        } else if (data.primaryColor) {
          // Backward compatibility
          setColorScheme(prev => ({
            ...prev,
            primaryColor: data.primaryColor,
            secondaryColor: data.secondaryColor || prev.secondaryColor
          }));
        }
      }
    } catch (error) {
      console.error('Error loading branding:', error);
      toast.error('Failed to load current branding');
    }
  };

  const handleApplyPreset = (theme: PresetTheme) => {
    setColorScheme(theme.colors);
    toast.success(`Applied ${theme.name} theme`);
  };

  const handleSaveBranding = async () => {
    if (!currentUser.schoolId) {
      toast.error('No school ID found');
      return;
    }

    setSaving(true);
    try {
      const schoolRef = doc(db, 'schools', currentUser.schoolId);
      await updateDoc(schoolRef, {
        name: schoolName,
        motto: motto,
        logo: logoUrl,
        primaryColor: colorScheme.primaryColor,
        secondaryColor: colorScheme.secondaryColor,
        colorScheme: colorScheme,
        updatedAt: new Date().toISOString(),
        updatedBy: currentUser.id
      });

      // Apply colors to CSS variables immediately
      applyColorsToDOM(colorScheme);

      // Reload branding context
      await loadBranding(currentUser.schoolId);

      toast.success('🎨 Branding updated successfully! All users will see the new theme.');
    } catch (error) {
      console.error('Error saving branding:', error);
      toast.error('Failed to save branding changes');
    } finally {
      setSaving(false);
    }
  };

  const applyColorsToDOM = (colors: ColorScheme) => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', colors.primaryColor);
    root.style.setProperty('--secondary-color', colors.secondaryColor);
    root.style.setProperty('--accent-color', colors.accentColor);
    root.style.setProperty('--background-color', colors.backgroundColor);
    root.style.setProperty('--surface-color', colors.surfaceColor);
    root.style.setProperty('--text-primary', colors.textPrimaryColor);
    root.style.setProperty('--text-secondary', colors.textSecondaryColor);
    root.style.setProperty('--border-color', colors.borderColor);
    root.style.setProperty('--success-color', colors.successColor);
    root.style.setProperty('--warning-color', colors.warningColor);
    root.style.setProperty('--error-color', colors.errorColor);
    root.style.setProperty('--info-color', colors.infoColor);
  };

  const handleColorChange = (colorKey: keyof ColorScheme, value: string) => {
    setColorScheme(prev => ({
      ...prev,
      [colorKey]: value
    }));
  };

  const handleResetToDefault = () => {
    const defaultTheme = presetThemes.find(t => t.name === 'Indigo Classic');
    if (defaultTheme) {
      setColorScheme(defaultTheme.colors);
      toast.success('Reset to default theme');
    }
  };

  return (
    <div className="space-y-4 md:space-y-6 pb-24">
      {/* Header - Uses School's Branding */}
      <div 
        className="rounded-xl p-4 md:p-6 text-white shadow-lg"
        style={{
          background: branding.colorScheme 
            ? `linear-gradient(135deg, ${branding.colorScheme.primaryColor}, ${branding.colorScheme.secondaryColor})`
            : `linear-gradient(135deg, ${branding.primaryColor}, ${branding.secondaryColor})`
        }}
      >
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <PaintBrushIcon className="w-6 h-6 md:w-8 md:h-8" />
              <h1 className="text-xl md:text-3xl font-bold">School Branding</h1>
            </div>
            <p className="text-white/90 text-sm md:text-base">
              Customize your school's colors and identity
            </p>
            <p className="text-white/80 text-xs md:text-sm mt-1">
              Changes apply to all users instantly
            </p>
          </div>
        </div>
      </div>

      {/* Compact Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 md:p-4">
        <div className="flex items-start space-x-2">
          <SparklesIcon className="w-4 h-4 md:w-5 md:h-5 text-blue-600 shrink-0 mt-0.5" />
          <p className="text-xs md:text-sm text-blue-700 leading-relaxed">
            Choose a preset theme or customize colors. All changes are saved and applied to all users automatically.
          </p>
        </div>
      </div>

      {/* Compact Mobile-Friendly Tabs */}
      <div className="flex space-x-1 overflow-x-auto border-b border-gray-200 scrollbar-hide">
        <button
          onClick={() => setActiveTab('presets')}
          className={`px-3 md:px-6 py-2 md:py-3 font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'presets'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
          }`}
        >
          <div className="flex items-center space-x-1 md:space-x-2">
            <SwatchIcon className="w-4 h-4 md:w-5 md:h-5" />
            <span className="text-sm md:text-base">Presets</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('custom')}
          className={`px-3 md:px-6 py-2 md:py-3 font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'custom'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
          }`}
        >
          <div className="flex items-center space-x-1 md:space-x-2">
            <AdjustmentsHorizontalIcon className="w-4 h-4 md:w-5 md:h-5" />
            <span className="text-sm md:text-base">Custom</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('preview')}
          className={`px-3 md:px-6 py-2 md:py-3 font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'preview'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
          }`}
        >
          <div className="flex items-center space-x-1 md:space-x-2">
            <EyeIcon className="w-4 h-4 md:w-5 md:h-5" />
            <span className="text-sm md:text-base">Preview</span>
          </div>
        </button>
      </div>

      {/* Content */}
      <div>
        {/* Preset Themes Tab */}
        {activeTab === 'presets' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
              {presetThemes.map((theme) => (
                <div
                  key={theme.name}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all cursor-pointer overflow-hidden group"
                  onClick={() => handleApplyPreset(theme)}
                >
                  <div
                    className="h-16 md:h-20 flex items-center justify-center text-2xl md:text-3xl"
                    style={{
                      background: `linear-gradient(135deg, ${theme.colors.primaryColor}, ${theme.colors.secondaryColor})`
                    }}
                  >
                    {theme.icon}
                  </div>
                  <div className="p-2 md:p-3">
                    <h3 className="font-bold text-sm md:text-base mb-1">{theme.name}</h3>
                    <p className="text-xs text-gray-600 mb-2 line-clamp-1">
                      {theme.description}
                    </p>
                    <div className="flex space-x-1 mb-2">
                      <div
                        className="w-5 h-5 md:w-6 md:h-6 rounded-full border-2 border-white shadow-sm"
                        style={{ backgroundColor: theme.colors.primaryColor }}
                        title="Primary"
                      />
                      <div
                        className="w-5 h-5 md:w-6 md:h-6 rounded-full border-2 border-white shadow-sm"
                        style={{ backgroundColor: theme.colors.secondaryColor }}
                        title="Secondary"
                      />
                      <div
                        className="w-5 h-5 md:w-6 md:h-6 rounded-full border-2 border-white shadow-sm"
                        style={{ backgroundColor: theme.colors.accentColor }}
                        title="Accent"
                      />
                    </div>
                    <button className="w-full bg-gray-100 hover:bg-gray-200 rounded-lg px-3 py-1.5 text-xs md:text-sm font-semibold transition-colors">
                      Apply
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Custom Colors Tab */}
        {activeTab === 'custom' && (
          <div className="space-y-4">
            {/* School Identity Section */}
            <div className="bg-white rounded-xl shadow-md p-4 md:p-6">
              <div className="flex items-center space-x-2 mb-3">
                <PhotoIcon className="w-5 h-5 text-primary-500" />
                <h3 className="text-base md:text-lg font-bold">School Identity</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                <div>
                  <label className="block text-xs md:text-sm font-medium mb-1.5">School Name</label>
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="w-full px-3 py-2 md:py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Your School Name"
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-medium mb-1.5">School Motto</label>
                  <input
                    type="text"
                    value={motto}
                    onChange={(e) => setMotto(e.target.value)}
                    className="w-full px-3 py-2 md:py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Excellence in Education"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs md:text-sm font-medium mb-1.5">Logo URL</label>
                  <input
                    type="url"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    className="w-full px-3 py-2 md:py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="https://example.com/logo.png"
                  />
                  {logoUrl && (
                    <div className="mt-2">
                      <img src={logoUrl} alt="Logo preview" className="w-12 h-12 md:w-14 md:h-14 rounded-lg object-cover border-2 border-gray-200" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Brand Colors Section */}
            <div className="bg-white rounded-xl shadow-md p-4 md:p-6">
              <div className="flex items-center space-x-2 mb-3">
                <BeakerIcon className="w-5 h-5 text-primary-500" />
                <h3 className="text-base md:text-lg font-bold">Brand Colors</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { key: 'primaryColor', label: 'Primary Color', description: 'Main brand color' },
                  { key: 'secondaryColor', label: 'Secondary Color', description: 'Complementary color' },
                  { key: 'accentColor', label: 'Accent Color', description: 'Highlight color' }
                ].map((color) => (
                  <div key={color.key} className="space-y-1.5">
                    <label className="block text-xs md:text-sm font-medium">{color.label}</label>
                    <p className="text-xs text-gray-500">{color.description}</p>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={colorScheme[color.key as keyof ColorScheme]}
                        onChange={(e) => handleColorChange(color.key as keyof ColorScheme, e.target.value)}
                        className="w-12 h-12 md:w-14 md:h-14 rounded-lg cursor-pointer border-2 border-gray-300"
                      />
                      <input
                        type="text"
                        value={colorScheme[color.key as keyof ColorScheme]}
                        onChange={(e) => handleColorChange(color.key as keyof ColorScheme, e.target.value)}
                        className="flex-1 px-2 py-1.5 md:px-3 md:py-2 rounded-lg border border-gray-300 text-xs md:text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Background & Surface Colors */}
            <div className="bg-white rounded-xl shadow-md p-4 md:p-6">
              <h3 className="text-base md:text-lg font-bold mb-3">Background & Surface</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { key: 'backgroundColor', label: 'Background Color', description: 'Page background' },
                  { key: 'surfaceColor', label: 'Surface Color', description: 'Cards and panels' },
                  { key: 'borderColor', label: 'Border Color', description: 'Element borders' }
                ].map((color) => (
                  <div key={color.key} className="space-y-2">
                    <label className="block text-sm font-medium">{color.label}</label>
                    <p className="text-xs text-gray-500">{color.description}</p>
                    <div className="flex items-center space-x-3">
                      <input
                        type="color"
                        value={colorScheme[color.key as keyof ColorScheme]}
                        onChange={(e) => handleColorChange(color.key as keyof ColorScheme, e.target.value)}
                        className="w-16 h-16 rounded-lg cursor-pointer border-2 border-gray-300"
                      />
                      <input
                        type="text"
                        value={colorScheme[color.key as keyof ColorScheme]}
                        onChange={(e) => handleColorChange(color.key as keyof ColorScheme, e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Text Colors */}
            <div className="bg-white rounded-xl shadow-md p-4 md:p-6">
              <h3 className="text-base md:text-lg font-bold mb-3">Text Colors</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { key: 'textPrimaryColor', label: 'Primary Text', description: 'Main text color' },
                  { key: 'textSecondaryColor', label: 'Secondary Text', description: 'Muted text' }
                ].map((color) => (
                  <div key={color.key} className="space-y-2">
                    <label className="block text-sm font-medium">{color.label}</label>
                    <p className="text-xs text-gray-500">{color.description}</p>
                    <div className="flex items-center space-x-3">
                      <input
                        type="color"
                        value={colorScheme[color.key as keyof ColorScheme]}
                        onChange={(e) => handleColorChange(color.key as keyof ColorScheme, e.target.value)}
                        className="w-16 h-16 rounded-lg cursor-pointer border-2 border-gray-300"
                      />
                      <input
                        type="text"
                        value={colorScheme[color.key as keyof ColorScheme]}
                        onChange={(e) => handleColorChange(color.key as keyof ColorScheme, e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Status Colors */}
            <div className="bg-white rounded-xl shadow-md p-4 md:p-6">
              <h3 className="text-base md:text-lg font-bold mb-3">Status Colors</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                {[
                  { key: 'successColor', label: 'Success', description: 'Positive actions' },
                  { key: 'warningColor', label: 'Warning', description: 'Caution states' },
                  { key: 'errorColor', label: 'Error', description: 'Error states' },
                  { key: 'infoColor', label: 'Info', description: 'Information' }
                ].map((color) => (
                  <div key={color.key} className="space-y-1.5">
                    <label className="block text-xs md:text-sm font-medium">{color.label}</label>
                    <p className="text-xs text-gray-500">{color.description}</p>
                    <div className="space-y-1.5">
                      <input
                        type="color"
                        value={colorScheme[color.key as keyof ColorScheme]}
                        onChange={(e) => handleColorChange(color.key as keyof ColorScheme, e.target.value)}
                        className="w-full h-12 md:h-14 rounded-lg cursor-pointer border-2 border-gray-300"
                      />
                      <input
                        type="text"
                        value={colorScheme[color.key as keyof ColorScheme]}
                        onChange={(e) => handleColorChange(color.key as keyof ColorScheme, e.target.value)}
                        className="w-full px-2 py-1.5 md:px-3 md:py-2 rounded-lg border border-gray-300 text-xs md:text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Preview Tab */}
        {activeTab === 'preview' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-md p-4 md:p-6">
              <h3 className="text-base md:text-lg font-bold mb-2">Live Preview</h3>
              <p className="text-xs md:text-sm text-gray-600 mb-4">
                Preview how your branding will look
              </p>

              {/* Preview Content */}
              <div className="space-y-4" style={{ backgroundColor: colorScheme.backgroundColor, padding: '1rem', borderRadius: '0.5rem' }}>
                {/* Header Preview */}
                <div className="rounded-lg p-3 md:p-4 text-white" style={{ background: `linear-gradient(135deg, ${colorScheme.primaryColor}, ${colorScheme.secondaryColor})` }}>
                  <h2 className="text-base md:text-xl font-bold">{schoolName || 'Your School Name'}</h2>
                  <p className="text-xs md:text-sm opacity-90">{motto || 'Your School Motto'}</p>
                </div>

                {/* Card Preview */}
                <div className="rounded-lg p-3 md:p-4 shadow-lg" style={{ backgroundColor: colorScheme.surfaceColor, borderColor: colorScheme.borderColor, borderWidth: '1px' }}>
                  <h3 className="text-sm md:text-base font-bold mb-2" style={{ color: colorScheme.textPrimaryColor }}>
                    Sample Card
                  </h3>
                  <p className="text-xs md:text-sm mb-3" style={{ color: colorScheme.textSecondaryColor }}>
                    This is how your content will look
                  </p>
                  
                  {/* Buttons */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      className="px-3 py-1.5 md:px-4 md:py-2 rounded-lg text-xs md:text-sm font-semibold text-white"
                      style={{ backgroundColor: colorScheme.primaryColor }}
                    >
                      Primary
                    </button>
                    <button
                      className="px-3 py-1.5 md:px-4 md:py-2 rounded-lg text-xs md:text-sm font-semibold text-white"
                      style={{ backgroundColor: colorScheme.secondaryColor }}
                    >
                      Secondary
                    </button>
                    <button
                      className="px-3 py-1.5 md:px-4 md:py-2 rounded-lg text-xs md:text-sm font-semibold text-white"
                      style={{ backgroundColor: colorScheme.accentColor }}
                    >
                      Accent
                    </button>
                  </div>
                </div>

                {/* Status Badges */}
                <div className="rounded-lg p-3 md:p-4 shadow-lg" style={{ backgroundColor: colorScheme.surfaceColor }}>
                  <h3 className="text-sm md:text-base font-bold mb-2" style={{ color: colorScheme.textPrimaryColor }}>
                    Status Colors
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 md:px-4 md:py-1.5 rounded-full text-white text-xs md:text-sm font-semibold" style={{ backgroundColor: colorScheme.successColor }}>
                      Success
                    </span>
                    <span className="px-3 py-1 md:px-4 md:py-1.5 rounded-full text-white text-xs md:text-sm font-semibold" style={{ backgroundColor: colorScheme.warningColor }}>
                      Warning
                    </span>
                    <span className="px-3 py-1 md:px-4 md:py-1.5 rounded-full text-white text-xs md:text-sm font-semibold" style={{ backgroundColor: colorScheme.errorColor }}>
                      Error
                    </span>
                    <span className="px-3 py-1 md:px-4 md:py-1.5 rounded-full text-white text-xs md:text-sm font-semibold" style={{ backgroundColor: colorScheme.infoColor }}>
                      Info
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Compact Mobile-Friendly Action Buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t border-gray-200 p-3 md:p-4 z-50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3">
          <button
            onClick={handleResetToDefault}
            className="flex items-center justify-center space-x-2 px-4 py-2.5 md:px-5 md:py-3 bg-gray-200 hover:bg-gray-300 rounded-lg text-xs md:text-base font-semibold transition-colors"
          >
            <ArrowPathIcon className="w-4 h-4 md:w-5 md:h-5" />
            <span>Reset</span>
          </button>
          <button
            onClick={handleSaveBranding}
            disabled={saving}
            className="flex items-center justify-center space-x-2 px-6 py-2.5 md:px-8 md:py-3 bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white rounded-lg text-sm md:text-base font-semibold shadow-lg transition-all disabled:opacity-50"
            style={{
              background: saving ? undefined : `linear-gradient(135deg, ${colorScheme.primaryColor}, ${colorScheme.secondaryColor})`
            }}
          >
            {saving ? (
              <>
                <ArrowPathIcon className="w-4 h-4 md:w-5 md:h-5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <CheckCircleIcon className="w-4 h-4 md:w-5 md:h-5" />
                <span>Save & Apply</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BrandingManager;
