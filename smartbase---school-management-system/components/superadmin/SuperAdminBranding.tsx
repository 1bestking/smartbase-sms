import React, { useState, useEffect } from 'react';
import {
  PaintBrushIcon,
  PhotoIcon,
  SwatchIcon,
  ArrowPathIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import toast from 'react-hot-toast';

interface SuperAdminBrandingProps {
  currentUser: any;
}

interface BrandingConfig {
  platformName: string;
  platformTagline: string;
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  sidebarColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
  successColor: string;
  warningColor: string;
  dangerColor: string;
  infoColor: string;
  borderRadius: string;
  fontFamily: string;
  // Public Feed Customization
  publicFeedHeroTitle: string;
  publicFeedHeroSubtitle: string;
  publicFeedPrimaryColor: string;
  publicFeedSecondaryColor: string;
  publicFeedLogoUrl: string;
  showPublicFeedStats: boolean;
  updatedAt?: string;
  updatedBy?: string;
}

const defaultBranding: BrandingConfig = {
  platformName: 'SmartBase',
  platformTagline: 'Smart Education Management',
  logoUrl: '',
  faviconUrl: '',
  primaryColor: '#6366f1',
  secondaryColor: '#8b5cf6',
  accentColor: '#ec4899',
  backgroundColor: '#f9fafb',
  sidebarColor: '#1f2937',
  textPrimaryColor: '#111827',
  textSecondaryColor: '#6b7280',
  successColor: '#10b981',
  warningColor: '#f59e0b',
  dangerColor: '#ef4444',
  infoColor: '#3b82f6',
  borderRadius: '0.5rem',
  fontFamily: 'Inter, system-ui, sans-serif',
  // Public Feed Defaults
  publicFeedHeroTitle: 'Welcome to SmartBase Community',
  publicFeedHeroSubtitle: 'Connecting Schools, Students, and Excellence Across the Nation',
  publicFeedPrimaryColor: '#4f46e5',
  publicFeedSecondaryColor: '#7c3aed',
  publicFeedLogoUrl: '',
  showPublicFeedStats: true
};

const SuperAdminBranding: React.FC<SuperAdminBrandingProps> = ({ currentUser }) => {
  const [branding, setBranding] = useState<BrandingConfig>(defaultBranding);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [faviconPreview, setFaviconPreview] = useState<string>('');
  const [publicFeedLogoPreview, setPublicFeedLogoPreview] = useState<string>('');

  useEffect(() => {
    fetchBranding();
  }, []);

  const fetchBranding = async () => {
    setLoading(true);
    try {
      const brandingRef = doc(db, 'superadmin_config', 'branding');
      const brandingDoc = await getDoc(brandingRef);
      
      if (brandingDoc.exists()) {
        setBranding({
          ...defaultBranding,
          ...brandingDoc.data(),
          updatedAt: brandingDoc.data().updatedAt?.toDate?.()?.toISOString()
        });
      }
    } catch (error) {
      console.error('Error fetching branding:', error);
      toast.error('Failed to load branding configuration');
    }
    setLoading(false);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setLogoPreview(result);
        setBranding({ ...branding, logoUrl: result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFaviconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFaviconFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setFaviconPreview(result);
        setBranding({ ...branding, faviconUrl: result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePublicFeedLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setPublicFeedLogoPreview(result);
        setBranding({ ...branding, publicFeedLogoUrl: result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const brandingRef = doc(db, 'superadmin_config', 'branding');
      
      await setDoc(brandingRef, {
        ...branding,
        updatedBy: currentUser.id,
        updatedAt: Timestamp.now()
      });

      // Apply branding to CSS variables
      applyBranding(branding);
      
      toast.success('Branding saved successfully!');
      fetchBranding();
    } catch (error) {
      console.error('Error saving branding:', error);
      toast.error('Failed to save branding configuration');
    }
    setSaving(false);
  };

  const applyBranding = (config: BrandingConfig) => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', config.primaryColor);
    root.style.setProperty('--secondary-color', config.secondaryColor);
    root.style.setProperty('--accent-color', config.accentColor);
    root.style.setProperty('--background-color', config.backgroundColor);
    root.style.setProperty('--sidebar-color', config.sidebarColor);
    root.style.setProperty('--text-primary', config.textPrimaryColor);
    root.style.setProperty('--text-secondary', config.textSecondaryColor);
    root.style.setProperty('--success-color', config.successColor);
    root.style.setProperty('--warning-color', config.warningColor);
    root.style.setProperty('--danger-color', config.dangerColor);
    root.style.setProperty('--info-color', config.infoColor);
    root.style.setProperty('--border-radius', config.borderRadius);
    
    if (config.fontFamily) {
      root.style.setProperty('--font-family', config.fontFamily);
    }
  };

  const handleReset = () => {
    if (confirm('Reset to default branding? This will discard all custom settings.')) {
      setBranding(defaultBranding);
      setLogoPreview('');
      setFaviconPreview('');
      setPublicFeedLogoPreview('');
      setLogoFile(null);
      setFaviconFile(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <ArrowPathIcon className="w-12 h-12 animate-spin text-indigo-600" />
        <span className="ml-3 text-gray-600">Loading branding configuration...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-6 text-white">
        <div className="flex items-center space-x-3 mb-2">
          <PaintBrushIcon className="w-8 h-8" />
          <h1 className="text-3xl font-bold">Super Admin Branding</h1>
        </div>
        <p className="text-purple-100">Customize the look and feel of the Super Admin interface</p>
      </div>

      {/* Save/Reset Actions */}
      <div className="flex justify-end space-x-3">
        <button
          onClick={handleReset}
          className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-semibold"
        >
          Reset to Default
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center space-x-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold disabled:bg-gray-400"
        >
          {saving ? (
            <>
              <ArrowPathIcon className="w-5 h-5 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <CheckCircleIcon className="w-5 h-5" />
              <span>Save Changes</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Platform Identity */}
        <div className="bg-white rounded-xl p-6 shadow-lg border">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <SwatchIcon className="w-6 h-6 mr-2 text-indigo-600" />
            Platform Identity
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Platform Name</label>
              <input
                type="text"
                value={branding.platformName}
                onChange={(e) => setBranding({ ...branding, platformName: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="SmartBase"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Platform Tagline</label>
              <input
                type="text"
                value={branding.platformTagline}
                onChange={(e) => setBranding({ ...branding, platformTagline: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="Smart Education Management"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Font Family</label>
              <select
                value={branding.fontFamily}
                onChange={(e) => setBranding({ ...branding, fontFamily: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Inter, system-ui, sans-serif">Inter (Default)</option>
                <option value="'Roboto', sans-serif">Roboto</option>
                <option value="'Open Sans', sans-serif">Open Sans</option>
                <option value="'Poppins', sans-serif">Poppins</option>
                <option value="'Montserrat', sans-serif">Montserrat</option>
                <option value="system-ui, sans-serif">System UI</option>
              </select>
            </div>
          </div>
        </div>

        {/* Logo & Favicon */}
        <div className="bg-white rounded-xl p-6 shadow-lg border">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <PhotoIcon className="w-6 h-6 mr-2 text-indigo-600" />
            Logo & Favicon
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Platform Logo</label>
              {(logoPreview || branding.logoUrl) && (
                <div className="mb-3 p-4 bg-gray-50 rounded-lg flex items-center justify-center">
                  <img
                    src={logoPreview || branding.logoUrl}
                    alt="Logo Preview"
                    className="max-h-20 max-w-full object-contain"
                  />
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="w-full px-4 py-2 border rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
              <p className="text-xs text-gray-500 mt-1">Recommended: PNG or SVG, max 2MB</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Favicon</label>
              {(faviconPreview || branding.faviconUrl) && (
                <div className="mb-3 p-4 bg-gray-50 rounded-lg flex items-center justify-center">
                  <img
                    src={faviconPreview || branding.faviconUrl}
                    alt="Favicon Preview"
                    className="w-8 h-8 object-contain"
                  />
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleFaviconUpload}
                className="w-full px-4 py-2 border rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
              <p className="text-xs text-gray-500 mt-1">Recommended: 32x32px or 64x64px PNG/ICO</p>
            </div>
          </div>
        </div>

        {/* Primary Colors */}
        <div className="bg-white rounded-xl p-6 shadow-lg border">
          <h2 className="text-xl font-bold mb-4">Primary Colors</h2>
          <div className="space-y-4">
            <ColorInput
              label="Primary Color"
              value={branding.primaryColor}
              onChange={(value) => setBranding({ ...branding, primaryColor: value })}
            />
            <ColorInput
              label="Secondary Color"
              value={branding.secondaryColor}
              onChange={(value) => setBranding({ ...branding, secondaryColor: value })}
            />
            <ColorInput
              label="Accent Color"
              value={branding.accentColor}
              onChange={(value) => setBranding({ ...branding, accentColor: value })}
            />
          </div>
        </div>

        {/* Background Colors */}
        <div className="bg-white rounded-xl p-6 shadow-lg border">
          <h2 className="text-xl font-bold mb-4">Background & Sidebar</h2>
          <div className="space-y-4">
            <ColorInput
              label="Background Color"
              value={branding.backgroundColor}
              onChange={(value) => setBranding({ ...branding, backgroundColor: value })}
            />
            <ColorInput
              label="Sidebar Color"
              value={branding.sidebarColor}
              onChange={(value) => setBranding({ ...branding, sidebarColor: value })}
            />
          </div>
        </div>

        {/* Text Colors */}
        <div className="bg-white rounded-xl p-6 shadow-lg border">
          <h2 className="text-xl font-bold mb-4">Text Colors</h2>
          <div className="space-y-4">
            <ColorInput
              label="Primary Text Color"
              value={branding.textPrimaryColor}
              onChange={(value) => setBranding({ ...branding, textPrimaryColor: value })}
            />
            <ColorInput
              label="Secondary Text Color"
              value={branding.textSecondaryColor}
              onChange={(value) => setBranding({ ...branding, textSecondaryColor: value })}
            />
          </div>
        </div>

        {/* Status Colors */}
        <div className="bg-white rounded-xl p-6 shadow-lg border">
          <h2 className="text-xl font-bold mb-4">Status Colors</h2>
          <div className="space-y-4">
            <ColorInput
              label="Success Color"
              value={branding.successColor}
              onChange={(value) => setBranding({ ...branding, successColor: value })}
            />
            <ColorInput
              label="Warning Color"
              value={branding.warningColor}
              onChange={(value) => setBranding({ ...branding, warningColor: value })}
            />
            <ColorInput
              label="Danger Color"
              value={branding.dangerColor}
              onChange={(value) => setBranding({ ...branding, dangerColor: value })}
            />
            <ColorInput
              label="Info Color"
              value={branding.infoColor}
              onChange={(value) => setBranding({ ...branding, infoColor: value })}
            />
          </div>
        </div>
      </div>

      {/* Public Feed Customization Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">🌍 Public Feed Customization</h2>
        <p className="text-blue-100">Customize the public posting feed that visitors see before logging in</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Public Feed Content */}
        <div className="bg-white rounded-xl p-6 shadow-lg border lg:col-span-2">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <PhotoIcon className="w-6 h-6 mr-2 text-indigo-600" />
            Hero Section Content
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hero Title</label>
              <input
                type="text"
                value={branding.publicFeedHeroTitle}
                onChange={(e) => setBranding({ ...branding, publicFeedHeroTitle: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="Welcome to SmartBase Community"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hero Subtitle</label>
              <input
                type="text"
                value={branding.publicFeedHeroSubtitle}
                onChange={(e) => setBranding({ ...branding, publicFeedHeroSubtitle: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="Connecting Schools, Students, and Excellence Across the Nation"
              />
            </div>
            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={branding.showPublicFeedStats}
                  onChange={(e) => setBranding({ ...branding, showPublicFeedStats: e.target.checked })}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Show Platform Statistics (Schools, Students, Teachers)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Public Feed Colors */}
        <div className="bg-white rounded-xl p-6 shadow-lg border">
          <h2 className="text-xl font-bold mb-4">Public Feed Colors</h2>
          <div className="space-y-4">
            <ColorInput
              label="Primary Color"
              value={branding.publicFeedPrimaryColor}
              onChange={(value) => setBranding({ ...branding, publicFeedPrimaryColor: value })}
            />
            <ColorInput
              label="Secondary Color"
              value={branding.publicFeedSecondaryColor}
              onChange={(value) => setBranding({ ...branding, publicFeedSecondaryColor: value })}
            />
          </div>
        </div>

        {/* Public Feed Logo */}
        <div className="bg-white rounded-xl p-6 shadow-lg border">
          <h2 className="text-xl font-bold mb-4">Public Feed Logo</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Logo for Public Feed Header
            </label>
            {(publicFeedLogoPreview || branding.publicFeedLogoUrl) && (
              <div className="mb-3 p-4 bg-gray-50 rounded-lg flex items-center justify-center">
                <img
                  src={publicFeedLogoPreview || branding.publicFeedLogoUrl}
                  alt="Public Feed Logo Preview"
                  className="max-h-20 max-w-full object-contain"
                />
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handlePublicFeedLogoUpload}
              className="w-full px-4 py-2 border rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />
            <p className="text-xs text-gray-500 mt-1">
              This logo will appear in the public feed header. Leave empty to use platform name only.
            </p>
          </div>
        </div>
      </div>

      {/* Live Preview */}
      <div className="bg-white rounded-xl p-6 shadow-lg border">
        <h2 className="text-xl font-bold mb-4">Live Preview</h2>
        <div
          className="border-2 border-dashed rounded-lg p-8"
          style={{ backgroundColor: branding.backgroundColor }}
        >
          <div className="flex items-center space-x-4 mb-6">
            {(logoPreview || branding.logoUrl) && (
              <img
                src={logoPreview || branding.logoUrl}
                alt="Logo"
                className="h-12"
              />
            )}
            <div>
              <h2
                className="text-2xl font-bold"
                style={{ color: branding.primaryColor, fontFamily: branding.fontFamily }}
              >
                {branding.platformName}
              </h2>
              <p style={{ color: branding.textSecondaryColor, fontFamily: branding.fontFamily }}>
                {branding.platformTagline}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div
              className="p-4 rounded-lg text-white"
              style={{ backgroundColor: branding.primaryColor }}
            >
              <p className="text-sm opacity-90">Primary</p>
              <p className="text-xl font-bold">Button</p>
            </div>
            <div
              className="p-4 rounded-lg text-white"
              style={{ backgroundColor: branding.successColor }}
            >
              <p className="text-sm opacity-90">Success</p>
              <p className="text-xl font-bold">Alert</p>
            </div>
            <div
              className="p-4 rounded-lg text-white"
              style={{ backgroundColor: branding.warningColor }}
            >
              <p className="text-sm opacity-90">Warning</p>
              <p className="text-xl font-bold">Alert</p>
            </div>
            <div
              className="p-4 rounded-lg text-white"
              style={{ backgroundColor: branding.dangerColor }}
            >
              <p className="text-sm opacity-90">Danger</p>
              <p className="text-xl font-bold">Alert</p>
            </div>
          </div>

          <div
            className="p-4 rounded-lg"
            style={{ backgroundColor: branding.sidebarColor }}
          >
            <p className="text-white font-medium mb-2">Sidebar Preview</p>
            <div className="space-y-2">
              <div
                className="px-4 py-2 rounded-lg"
                style={{ backgroundColor: branding.primaryColor }}
              >
                <p className="text-white text-sm">Active Menu Item</p>
              </div>
              <div className="px-4 py-2">
                <p className="text-gray-300 text-sm">Inactive Menu Item</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {branding.updatedAt && (
        <div className="text-sm text-gray-500 text-center">
          Last updated: {new Date(branding.updatedAt).toLocaleString()}
        </div>
      )}
    </div>
  );
};

const ColorInput: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
}> = ({ label, value, onChange }) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="flex items-center space-x-3">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-16 h-10 rounded-lg border cursor-pointer"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
          placeholder="#000000"
        />
      </div>
    </div>
  );
};

export default SuperAdminBranding;
