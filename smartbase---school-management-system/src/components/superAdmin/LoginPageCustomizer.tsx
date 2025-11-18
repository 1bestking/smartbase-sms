import React, { useState, useEffect } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../config/firebase';
import { showToast } from '../../utils/toast';

interface LoginCustomization {
  layout: 'split' | 'centered' | 'overlay' | 'minimalist' | 'fullscreen-bg' | 'floating';
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  backgroundImages: string[];
  slideshowInterval: number;
  welcomeText: string;
  showLogo: boolean;
  logoPosition: 'top' | 'center' | 'left';
  showMotto: boolean;
  customCSS: string;
  // Enhanced customization options
  mobileLayout: 'same' | 'stacked' | 'overlay-only';
  slideshowEffect: 'fade' | 'slide' | 'zoom' | 'ken-burns';
  formStyle: 'card' | 'glass' | 'minimal' | 'elevated';
  formAlignment: 'left' | 'center' | 'right';
  animationsEnabled: boolean;
  showSocialLogin: boolean;
  customButtonText: string;
  customForgotPasswordText: string;
  footerText: string;
  gradientAngle: number;
  formShadow: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

interface LoginPageCustomizerProps {
  schoolId: string;
  schoolName: string;
  schoolLogo?: string;
  schoolMotto?: string;
  onClose: () => void;
}

export const LoginPageCustomizer: React.FC<LoginPageCustomizerProps> = ({
  schoolId,
  schoolName,
  schoolLogo,
  schoolMotto,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'layout' | 'colors' | 'images' | 'mobile' | 'style' | 'advanced'>('layout');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [customization, setCustomization] = useState<LoginCustomization>({
    layout: 'split',
    primaryColor: '#6366f1',
    secondaryColor: '#818cf8',
    backgroundColor: '#ffffff',
    backgroundImages: [],
    slideshowInterval: 5000,
    welcomeText: `Welcome to ${schoolName}`,
    showLogo: true,
    logoPosition: 'top',
    showMotto: true,
    customCSS: '',
    // Enhanced options
    mobileLayout: 'overlay-only',
    slideshowEffect: 'fade',
    formStyle: 'card',
    formAlignment: 'center',
    animationsEnabled: true,
    showSocialLogin: false,
    customButtonText: 'Login',
    customForgotPasswordText: 'Forgot password?',
    footerText: '',
    gradientAngle: 135,
    formShadow: 'xl',
    borderRadius: 'lg'
  });

  useEffect(() => {
    loadCustomization();
  }, [schoolId]);

  const loadCustomization = async () => {
    try {
      setLoading(true);
      const schoolDoc = await getDoc(doc(db, 'schools', schoolId));
      if (schoolDoc.exists() && schoolDoc.data().loginCustomization) {
        setCustomization(schoolDoc.data().loginCustomization);
      }
    } catch (error) {
      console.error('Error loading customization:', error);
      showToast.error('Failed to load customization');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setLoading(true);
      const uploadPromises = Array.from(files).map(async (file) => {
        if (file.size > 5 * 1024 * 1024) {
          showToast.error(`${file.name} is too large (max 5MB)`);
          return null;
        }

        const imageRef = ref(storage, `schools/${schoolId}/login-backgrounds/${Date.now()}-${file.name}`);
        await uploadBytes(imageRef, file);
        return await getDownloadURL(imageRef);
      });

      const urls = await Promise.all(uploadPromises);
      const validUrls = urls.filter(url => url !== null) as string[];
      
      setCustomization(prev => ({
        ...prev,
        backgroundImages: [...prev.backgroundImages, ...validUrls]
      }));

      showToast.success(`${validUrls.length} image(s) uploaded successfully`);
    } catch (error) {
      console.error('Error uploading images:', error);
      showToast.error('Failed to upload images');
    } finally {
      setLoading(false);
    }
  };

  const removeImage = (index: number) => {
    setCustomization(prev => ({
      ...prev,
      backgroundImages: prev.backgroundImages.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await updateDoc(doc(db, 'schools', schoolId), {
        loginCustomization: customization,
        updatedAt: new Date()
      });
      showToast.success('Login page customization saved successfully!');
    } catch (error) {
      console.error('Error saving customization:', error);
      showToast.error('Failed to save customization');
    } finally {
      setSaving(false);
    }
  };

  const layoutOptions = [
    { value: 'split', label: 'Split Screen', description: 'Slideshow on left, form on right (mobile: overlay)', icon: '⚡' },
    { value: 'centered', label: 'Centered', description: 'Form centered with background image', icon: '🎯' },
    { value: 'overlay', label: 'Overlay', description: 'Form overlays full-screen slideshow', icon: '🌟' },
    { value: 'minimalist', label: 'Minimalist', description: 'Clean white background, no images', icon: '✨' },
    { value: 'fullscreen-bg', label: 'Fullscreen Background', description: 'Static background with centered form', icon: '🖼️' },
    { value: 'floating', label: 'Floating Card', description: 'Elevated card over gradient', icon: '💎' }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold">Login Page Customizer</h2>
            <p className="text-gray-600 mt-1">Design the perfect login experience for {schoolName}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Left Panel - Settings */}
          <div className="w-1/2 border-r flex flex-col">
            {/* Tabs */}
            <div className="flex border-b">
              <button
                onClick={() => setActiveTab('layout')}
                className={`flex-1 px-4 py-3 text-sm font-medium ${
                  activeTab === 'layout'
                    ? 'border-b-2 border-purple-600 text-purple-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Layout
              </button>
              <button
                onClick={() => setActiveTab('colors')}
                className={`flex-1 px-4 py-3 text-sm font-medium ${
                  activeTab === 'colors'
                    ? 'border-b-2 border-purple-600 text-purple-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Colors
              </button>
              <button
                onClick={() => setActiveTab('images')}
                className={`flex-1 px-4 py-3 text-sm font-medium ${
                  activeTab === 'images'
                    ? 'border-b-2 border-purple-600 text-purple-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Images
              </button>
              <button
                onClick={() => setActiveTab('mobile')}
                className={`flex-1 px-4 py-3 text-sm font-medium ${
                  activeTab === 'mobile'
                    ? 'border-b-2 border-purple-600 text-purple-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Mobile
              </button>
              <button
                onClick={() => setActiveTab('style')}
                className={`flex-1 px-4 py-3 text-sm font-medium ${
                  activeTab === 'style'
                    ? 'border-b-2 border-purple-600 text-purple-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Style
              </button>
              <button
                onClick={() => setActiveTab('advanced')}
                className={`flex-1 px-4 py-3 text-sm font-medium ${
                  activeTab === 'advanced'
                    ? 'border-b-2 border-purple-600 text-purple-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Advanced
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {activeTab === 'layout' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Choose Layout
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      {layoutOptions.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setCustomization(prev => ({ ...prev, layout: option.value as any }))}
                          className={`p-4 border-2 rounded-lg text-left transition-colors ${
                            customization.layout === option.value
                              ? 'border-purple-600 bg-purple-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg">{option.icon}</span>
                            <div className="font-medium">{option.label}</div>
                          </div>
                          <div className="text-xs text-gray-500">{option.description}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Welcome Text
                    </label>
                    <input
                      type="text"
                      value={customization.welcomeText}
                      onChange={(e) => setCustomization(prev => ({ ...prev, welcomeText: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Welcome to Your School"
                    />
                  </div>

                  <div>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={customization.showLogo}
                        onChange={(e) => setCustomization(prev => ({ ...prev, showLogo: e.target.checked }))}
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                      />
                      <span className="text-sm font-medium text-gray-700">Show School Logo</span>
                    </label>
                  </div>

                  {customization.showLogo && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Logo Position
                      </label>
                      <select
                        value={customization.logoPosition}
                        onChange={(e) => setCustomization(prev => ({ ...prev, logoPosition: e.target.value as any }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="top">Top</option>
                        <option value="center">Center</option>
                        <option value="left">Left</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={customization.showMotto}
                        onChange={(e) => setCustomization(prev => ({ ...prev, showMotto: e.target.checked }))}
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                      />
                      <span className="text-sm font-medium text-gray-700">Show School Motto</span>
                    </label>
                  </div>
                </>
              )}

              {activeTab === 'colors' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Primary Color
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="color"
                        value={customization.primaryColor}
                        onChange={(e) => setCustomization(prev => ({ ...prev, primaryColor: e.target.value }))}
                        className="w-16 h-10 rounded border border-gray-300"
                      />
                      <input
                        type="text"
                        value={customization.primaryColor}
                        onChange={(e) => setCustomization(prev => ({ ...prev, primaryColor: e.target.value }))}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder="#6366f1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Secondary Color
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="color"
                        value={customization.secondaryColor}
                        onChange={(e) => setCustomization(prev => ({ ...prev, secondaryColor: e.target.value }))}
                        className="w-16 h-10 rounded border border-gray-300"
                      />
                      <input
                        type="text"
                        value={customization.secondaryColor}
                        onChange={(e) => setCustomization(prev => ({ ...prev, secondaryColor: e.target.value }))}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder="#818cf8"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Background Color
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="color"
                        value={customization.backgroundColor}
                        onChange={(e) => setCustomization(prev => ({ ...prev, backgroundColor: e.target.value }))}
                        className="w-16 h-10 rounded border border-gray-300"
                      />
                      <input
                        type="text"
                        value={customization.backgroundColor}
                        onChange={(e) => setCustomization(prev => ({ ...prev, backgroundColor: e.target.value }))}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder="#ffffff"
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-2">Color Preview</h4>
                    <div className="flex gap-2">
                      <div className="flex-1 h-20 rounded" style={{ backgroundColor: customization.primaryColor }}></div>
                      <div className="flex-1 h-20 rounded" style={{ backgroundColor: customization.secondaryColor }}></div>
                      <div className="flex-1 h-20 rounded border border-gray-200" style={{ backgroundColor: customization.backgroundColor }}></div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'images' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Background Images (Slideshow)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                      id="background-images"
                    />
                    <label
                      htmlFor="background-images"
                      className="cursor-pointer flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg hover:border-gray-400 transition-colors"
                    >
                      <div className="text-center">
                        <svg className="mx-auto w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <p className="mt-2 text-sm text-gray-600">Click to upload images</p>
                        <p className="text-xs text-gray-500">PNG, JPG up to 5MB each</p>
                      </div>
                    </label>
                  </div>

                  {customization.backgroundImages.length > 0 && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Slideshow Interval (milliseconds)
                        </label>
                        <input
                          type="number"
                          value={customization.slideshowInterval}
                          onChange={(e) => setCustomization(prev => ({ ...prev, slideshowInterval: parseInt(e.target.value) || 5000 }))}
                          min="1000"
                          step="1000"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                          Uploaded Images ({customization.backgroundImages.length})
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                          {customization.backgroundImages.map((url, index) => (
                            <div key={index} className="relative group">
                              <img
                                src={url}
                                alt={`Background ${index + 1}`}
                                className="w-full h-24 object-cover rounded-lg"
                              />
                              <button
                                onClick={() => removeImage(index)}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}

              {activeTab === 'mobile' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Mobile Layout Behavior
                    </label>
                    <div className="space-y-3">
                      <button
                        onClick={() => setCustomization(prev => ({ ...prev, mobileLayout: 'same' }))}
                        className={`w-full p-4 border-2 rounded-lg text-left transition-colors ${
                          customization.mobileLayout === 'same'
                            ? 'border-purple-600 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium mb-1">Same as Desktop</div>
                        <div className="text-xs text-gray-500">Keep split layout on mobile (not recommended)</div>
                      </button>
                      <button
                        onClick={() => setCustomization(prev => ({ ...prev, mobileLayout: 'stacked' }))}
                        className={`w-full p-4 border-2 rounded-lg text-left transition-colors ${
                          customization.mobileLayout === 'stacked'
                            ? 'border-purple-600 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium mb-1">⭐ Stacked (Recommended)</div>
                        <div className="text-xs text-gray-500">Slideshow at top, form below - scroll to see all</div>
                      </button>
                      <button
                        onClick={() => setCustomization(prev => ({ ...prev, mobileLayout: 'overlay-only' }))}
                        className={`w-full p-4 border-2 rounded-lg text-left transition-colors ${
                          customization.mobileLayout === 'overlay-only'
                            ? 'border-purple-600 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium mb-1">🎨 Overlay (Modern)</div>
                        <div className="text-xs text-gray-500">Form floats over slideshow background - no scroll needed</div>
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <h4 className="font-medium text-gray-900 mb-3">Mobile Preview Tips</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      <p>✅ Fixed viewport - no horizontal/vertical shifting</p>
                      <p>✅ Form always visible and accessible</p>
                      <p>✅ Background images optimized for mobile</p>
                      <p>💡 Test on real devices for best results</p>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'style' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Form Style
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setCustomization(prev => ({ ...prev, formStyle: 'card' }))}
                        className={`p-4 border-2 rounded-lg text-left transition-colors ${
                          customization.formStyle === 'card'
                            ? 'border-purple-600 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium mb-1">Card</div>
                        <div className="text-xs text-gray-500">Solid background</div>
                      </button>
                      <button
                        onClick={() => setCustomization(prev => ({ ...prev, formStyle: 'glass' }))}
                        className={`p-4 border-2 rounded-lg text-left transition-colors ${
                          customization.formStyle === 'glass'
                            ? 'border-purple-600 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium mb-1">Glass</div>
                        <div className="text-xs text-gray-500">Blur effect</div>
                      </button>
                      <button
                        onClick={() => setCustomization(prev => ({ ...prev, formStyle: 'minimal' }))}
                        className={`p-4 border-2 rounded-lg text-left transition-colors ${
                          customization.formStyle === 'minimal'
                            ? 'border-purple-600 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium mb-1">Minimal</div>
                        <div className="text-xs text-gray-500">Clean, simple</div>
                      </button>
                      <button
                        onClick={() => setCustomization(prev => ({ ...prev, formStyle: 'elevated' }))}
                        className={`p-4 border-2 rounded-lg text-left transition-colors ${
                          customization.formStyle === 'elevated'
                            ? 'border-purple-600 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium mb-1">Elevated</div>
                        <div className="text-xs text-gray-500">Strong shadow</div>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Border Radius
                    </label>
                    <select
                      value={customization.borderRadius}
                      onChange={(e) => setCustomization(prev => ({ ...prev, borderRadius: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="none">None (Square)</option>
                      <option value="sm">Small (0.125rem)</option>
                      <option value="md">Medium (0.375rem)</option>
                      <option value="lg">Large (0.5rem)</option>
                      <option value="xl">Extra Large (0.75rem)</option>
                      <option value="full">Full (Rounded)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Form Shadow
                    </label>
                    <select
                      value={customization.formShadow}
                      onChange={(e) => setCustomization(prev => ({ ...prev, formShadow: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="none">None</option>
                      <option value="sm">Small</option>
                      <option value="md">Medium</option>
                      <option value="lg">Large</option>
                      <option value="xl">Extra Large</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Slideshow Effect
                    </label>
                    <select
                      value={customization.slideshowEffect}
                      onChange={(e) => setCustomization(prev => ({ ...prev, slideshowEffect: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="fade">Fade (Smooth)</option>
                      <option value="slide">Slide (Directional)</option>
                      <option value="zoom">Zoom (Scale In)</option>
                      <option value="ken-burns">Ken Burns (Pan & Zoom)</option>
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={customization.animationsEnabled}
                        onChange={(e) => setCustomization(prev => ({ ...prev, animationsEnabled: e.target.checked }))}
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                      />
                      <span className="text-sm font-medium text-gray-700">Enable Animations</span>
                    </label>
                    <p className="mt-1 text-xs text-gray-500 ml-6">Smooth transitions and entrance effects</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Custom Button Text
                    </label>
                    <input
                      type="text"
                      value={customization.customButtonText}
                      onChange={(e) => setCustomization(prev => ({ ...prev, customButtonText: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                      placeholder="Login"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Footer Text (Optional)
                    </label>
                    <input
                      type="text"
                      value={customization.footerText}
                      onChange={(e) => setCustomization(prev => ({ ...prev, footerText: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                      placeholder="© 2024 Your School Name. All rights reserved."
                    />
                  </div>
                </>
              )}

              {activeTab === 'advanced' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gradient Angle (degrees)
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={customization.gradientAngle}
                      onChange={(e) => setCustomization(prev => ({ ...prev, gradientAngle: parseInt(e.target.value) }))}
                      className="w-full"
                    />
                    <div className="text-sm text-gray-600 text-center mt-1">{customization.gradientAngle}°</div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Custom CSS
                    </label>
                    <textarea
                      value={customization.customCSS}
                      onChange={(e) => setCustomization(prev => ({ ...prev, customCSS: e.target.value }))}
                      rows={10}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-purple-500"
                      placeholder=".login-form { /* Your custom styles */ }"
                    />
                    <p className="mt-2 text-xs text-gray-500">
                      Add custom CSS to further customize your login page
                    </p>
                  </div>

                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h4 className="font-medium text-yellow-900 mb-2">⚠️ Advanced Settings</h4>
                    <p className="text-sm text-yellow-800">
                      These settings give you full control but require CSS knowledge. 
                      Always preview changes before saving.
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Panel - Preview */}
          <div className="w-1/2 bg-gray-100 flex items-center justify-center p-6">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-8">
              <div className="text-center mb-6">
                {customization.showLogo && schoolLogo && (
                  <img
                    src={schoolLogo}
                    alt={schoolName}
                    className={`mx-auto mb-4 ${customization.logoPosition === 'center' ? 'w-24 h-24' : 'w-16 h-16'} object-contain`}
                  />
                )}
                <h2 className="text-2xl font-bold" style={{ color: customization.primaryColor }}>
                  {customization.welcomeText}
                </h2>
                {customization.showMotto && schoolMotto && (
                  <p className="text-gray-600 mt-2">{schoolMotto}</p>
                )}
              </div>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Email"
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
                <input
                  type="password"
                  placeholder="Password"
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
                <button
                  disabled
                  className="w-full py-3 rounded-lg text-white font-medium"
                  style={{ backgroundColor: customization.primaryColor }}
                >
                  Login
                </button>
              </div>
              <p className="text-xs text-center text-gray-500 mt-4">
                Layout: {customization.layout}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {saving ? (
              <>
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
