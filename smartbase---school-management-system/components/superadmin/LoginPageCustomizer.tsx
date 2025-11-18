import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  PhotoIcon,
  SwatchIcon,
  PaintBrushIcon,
  EyeIcon,
  TrashIcon,
  PlusIcon,
  ArrowsPointingOutIcon,
  Squares2X2Icon,
  CloudArrowUpIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  SparklesIcon,
  RectangleStackIcon
} from '@heroicons/react/24/outline';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, getDoc } from 'firebase/firestore';
import { storage, db } from '../../src/config/firebase';
import imageCompression from 'browser-image-compression';

interface LoginPageConfig {
  layout: 'split' | 'centered' | 'overlay' | 'minimalist';
  slideshow: {
    id: string;
    type: 'image' | 'video';
    url: string;
    caption: string;
    duration: number;
  }[];
  branding: {
    logo: string;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    fontFamily: string;
  };
  content: {
    title: string;
    subtitle: string;
    welcomeMessage: string;
    showStats: boolean;
  };
  loginForm: {
    position: 'left' | 'right' | 'center';
    style: 'card' | 'transparent' | 'glassmorphism';
    fieldsLayout: 'stacked' | 'floating';
  };
}

interface LoginPageCustomizerProps {
  schoolId: string;
  schoolName: string;
  onSave: (config: LoginPageConfig) => void;
  onClose: () => void;
}

// 🎨 COLOR PALETTE PRESETS
const colorPalettes = [
  {
    id: 'modern-blue',
    name: 'Modern Blue',
    category: 'Modern',
    colors: { primary: '#3b82f6', secondary: '#06b6d4', accent: '#8b5cf6' }
  },
  {
    id: 'vibrant-purple',
    name: 'Vibrant Purple',
    category: 'Vibrant',
    colors: { primary: '#8b5cf6', secondary: '#ec4899', accent: '#f59e0b' }
  },
  {
    id: 'traditional-navy',
    name: 'Traditional Navy',
    category: 'Traditional',
    colors: { primary: '#1e40af', secondary: '#1e3a8a', accent: '#fbbf24' }
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    category: 'Natural',
    colors: { primary: '#059669', secondary: '#10b981', accent: '#34d399' }
  },
  {
    id: 'sunset-orange',
    name: 'Sunset Orange',
    category: 'Warm',
    colors: { primary: '#ea580c', secondary: '#f97316', accent: '#fb923c' }
  },
  {
    id: 'royal-red',
    name: 'Royal Red',
    category: 'Bold',
    colors: { primary: '#dc2626', secondary: '#ef4444', accent: '#fbbf24' }
  },
  {
    id: 'elegant-black',
    name: 'Elegant Black',
    category: 'Monochrome',
    colors: { primary: '#000000', secondary: '#374151', accent: '#10b981' }
  },
  {
    id: 'soft-pink',
    name: 'Soft Pink',
    category: 'Feminine',
    colors: { primary: '#ec4899', secondary: '#f472b6', accent: '#a855f7' }
  },
  {
    id: 'ocean-teal',
    name: 'Ocean Teal',
    category: 'Cool',
    colors: { primary: '#0891b2', secondary: '#06b6d4', accent: '#22d3ee' }
  },
  {
    id: 'autumn-brown',
    name: 'Autumn Brown',
    category: 'Earth',
    colors: { primary: '#92400e', secondary: '#b45309', accent: '#f59e0b' }
  },
  {
    id: 'lavender-dream',
    name: 'Lavender Dream',
    category: 'Soft',
    colors: { primary: '#9333ea', secondary: '#a855f7', accent: '#c084fc' }
  },
  {
    id: 'corporate-blue',
    name: 'Corporate Blue',
    category: 'Professional',
    colors: { primary: '#1e3a8a', secondary: '#2563eb', accent: '#60a5fa' }
  },
  {
    id: 'sunrise-yellow',
    name: 'Sunrise Yellow',
    category: 'Bright',
    colors: { primary: '#f59e0b', secondary: '#fbbf24', accent: '#fcd34d' }
  },
  {
    id: 'midnight-indigo',
    name: 'Midnight Indigo',
    category: 'Dark',
    colors: { primary: '#4338ca', secondary: '#6366f1', accent: '#818cf8' }
  },
  {
    id: 'fresh-mint',
    name: 'Fresh Mint',
    category: 'Fresh',
    colors: { primary: '#059669', secondary: '#34d399', accent: '#6ee7b7' }
  }
];

// 🎯 STARTER TEMPLATES
const starterTemplates = [
  {
    id: 'modern-tech',
    name: 'Modern Tech',
    category: 'Modern',
    thumbnail: '🚀',
    description: 'Perfect for tech-focused schools',
    config: {
      layout: 'overlay' as const,
      slideshow: [
        {
          id: '1',
          type: 'image' as const,
          url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&h=800&fit=crop',
          caption: 'Innovation in Education',
          duration: 5
        }
      ],
      branding: {
        logo: '',
        primaryColor: '#8b5cf6',
        secondaryColor: '#ec4899',
        accentColor: '#06b6d4',
        fontFamily: 'Poppins'
      },
      content: {
        title: 'Welcome to Innovation',
        subtitle: 'Where Technology Meets Education',
        welcomeMessage: 'Access your digital learning platform',
        showStats: true
      },
      loginForm: {
        position: 'right' as const,
        style: 'glassmorphism' as const,
        fieldsLayout: 'stacked' as const
      }
    }
  },
  {
    id: 'traditional-academic',
    name: 'Traditional Academic',
    category: 'Traditional',
    thumbnail: '🎓',
    description: 'Classic and prestigious',
    config: {
      layout: 'split' as const,
      slideshow: [
        {
          id: '1',
          type: 'image' as const,
          url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&h=800&fit=crop',
          caption: 'Excellence Since 1985',
          duration: 5
        }
      ],
      branding: {
        logo: '',
        primaryColor: '#1e40af',
        secondaryColor: '#1e3a8a',
        accentColor: '#fbbf24',
        fontFamily: 'Merriweather'
      },
      content: {
        title: 'Welcome to Excellence',
        subtitle: 'Honoring Tradition, Embracing Tomorrow',
        welcomeMessage: 'Portal Access for Students & Faculty',
        showStats: true
      },
      loginForm: {
        position: 'right' as const,
        style: 'card' as const,
        fieldsLayout: 'stacked' as const
      }
    }
  },
  {
    id: 'minimalist-clean',
    name: 'Minimalist Clean',
    category: 'Minimalist',
    thumbnail: '✨',
    description: 'Simple and elegant',
    config: {
      layout: 'minimalist' as const,
      slideshow: [],
      branding: {
        logo: '',
        primaryColor: '#000000',
        secondaryColor: '#374151',
        accentColor: '#10b981',
        fontFamily: 'Inter'
      },
      content: {
        title: 'Welcome',
        subtitle: 'Simple. Elegant. Efficient.',
        welcomeMessage: 'Please sign in to continue',
        showStats: false
      },
      loginForm: {
        position: 'center' as const,
        style: 'card' as const,
        fieldsLayout: 'stacked' as const
      }
    }
  },
  {
    id: 'sports-academy',
    name: 'Sports Academy',
    category: 'Sports',
    thumbnail: '🏆',
    description: 'Dynamic and energetic',
    config: {
      layout: 'split' as const,
      slideshow: [
        {
          id: '1',
          type: 'image' as const,
          url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1200&h=800&fit=crop',
          caption: 'Champions in Making',
          duration: 5
        }
      ],
      branding: {
        logo: '',
        primaryColor: '#dc2626',
        secondaryColor: '#ef4444',
        accentColor: '#fbbf24',
        fontFamily: 'Montserrat'
      },
      content: {
        title: 'Train Like Champions',
        subtitle: 'Athletic Excellence & Academic Achievement',
        welcomeMessage: 'Access your training portal',
        showStats: true
      },
      loginForm: {
        position: 'right' as const,
        style: 'card' as const,
        fieldsLayout: 'stacked' as const
      }
    }
  },
  {
    id: 'creative-arts',
    name: 'Creative Arts',
    category: 'Creative',
    thumbnail: '🎨',
    description: 'Vibrant and inspiring',
    config: {
      layout: 'centered' as const,
      slideshow: [
        {
          id: '1',
          type: 'image' as const,
          url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1200&h=800&fit=crop',
          caption: 'Where Creativity Flourishes',
          duration: 5
        }
      ],
      branding: {
        logo: '',
        primaryColor: '#ec4899',
        secondaryColor: '#f472b6',
        accentColor: '#a855f7',
        fontFamily: 'Playfair Display'
      },
      content: {
        title: 'Create. Inspire. Excel.',
        subtitle: 'A Hub for Creative Minds',
        welcomeMessage: 'Enter your creative space',
        showStats: true
      },
      loginForm: {
        position: 'center' as const,
        style: 'glassmorphism' as const,
        fieldsLayout: 'stacked' as const
      }
    }
  }
];

const LoginPageCustomizer: React.FC<LoginPageCustomizerProps> = ({ schoolId, schoolName, onSave, onClose }) => {
  const [config, setConfig] = useState<LoginPageConfig>({
    layout: 'split',
    slideshow: [
      {
        id: '1',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&h=800&fit=crop',
        caption: 'Welcome to Excellence',
        duration: 5
      }
    ],
    branding: {
      logo: '',
      primaryColor: '#6366f1',
      secondaryColor: '#8b5cf6',
      accentColor: '#ec4899',
      fontFamily: 'Inter'
    },
    content: {
      title: `Welcome to ${schoolName}`,
      subtitle: 'Excellence in Education',
      welcomeMessage: 'Login to access your academic portal',
      showStats: true
    },
    loginForm: {
      position: 'right',
      style: 'card',
      fieldsLayout: 'stacked'
    }
  });

  const [activeTab, setActiveTab] = useState<'layout' | 'slideshow' | 'branding' | 'content' | 'preview' | 'templates'>('templates');
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [saveMessage, setSaveMessage] = useState('');
  const logoInputRef = useRef<HTMLInputElement>(null);
  const slideInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  // 🔄 UNDO/REDO STATE MANAGEMENT
  const [history, setHistory] = useState<LoginPageConfig[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showPalettePanel, setShowPalettePanel] = useState(false);

  // Add config to history when it changes
  const addToHistory = useCallback((newConfig: LoginPageConfig) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(newConfig);
      return newHistory.slice(-20); // Keep last 20 states
    });
    setHistoryIndex(prev => Math.min(prev + 1, 19));
  }, [historyIndex]);

  // Undo function
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(prev => prev - 1);
      setConfig(history[historyIndex - 1]);
    }
  }, [historyIndex, history]);

  // Redo function
  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(prev => prev + 1);
      setConfig(history[historyIndex + 1]);
    }
  }, [historyIndex, history]);

  // ⌨️ KEYBOARD SHORTCUTS
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + Z = Undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      // Ctrl/Cmd + Y or Ctrl/Cmd + Shift + Z = Redo
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      }
      // Ctrl/Cmd + S = Save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
      // Esc = Close
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, onClose]);

  // Initialize history with first config
  useEffect(() => {
    if (history.length === 0) {
      setHistory([config]);
      setHistoryIndex(0);
    }
  }, []);

  // Load existing configuration from Firestore
  useEffect(() => {
    const loadConfig = async () => {
      try {
        // Load config from Firestore schools collection
        const schoolRef = doc(db, 'schools', schoolId);
        const schoolDoc = await getDoc(schoolRef);
        
        if (schoolDoc.exists()) {
          const schoolData = schoolDoc.data();
          if (schoolData.loginCustomization) {
            setConfig(schoolData.loginCustomization);
            setHistory([schoolData.loginCustomization]);
            setHistoryIndex(0);
          }
        }
      } catch (error) {
        // Silently use default config if loading fails
        console.warn('Using default login page config:', error);
      }
    };
    loadConfig();
  }, [schoolId]);

  const fontFamilies = [
    { name: 'Inter', value: 'Inter, sans-serif' },
    { name: 'Poppins', value: 'Poppins, sans-serif' },
    { name: 'Roboto', value: 'Roboto, sans-serif' },
    { name: 'Open Sans', value: '"Open Sans", sans-serif' },
    { name: 'Montserrat', value: 'Montserrat, sans-serif' },
    { name: 'Lato', value: 'Lato, sans-serif' },
    { name: 'Playfair Display', value: '"Playfair Display", serif' },
    { name: 'Merriweather', value: 'Merriweather, serif' }
  ];

  const layouts = [
    { id: 'split', name: 'Split Screen', description: 'Slideshow on left, form on right' },
    { id: 'centered', name: 'Centered', description: 'Form centered with background' },
    { id: 'overlay', name: 'Overlay', description: 'Form overlays the slideshow' },
    { id: 'minimalist', name: 'Minimalist', description: 'Clean white background' }
  ];

  const formStyles = [
    { id: 'card', name: 'Card', description: 'Solid card with shadow' },
    { id: 'transparent', name: 'Transparent', description: 'Transparent with blur' },
    { id: 'glassmorphism', name: 'Glass', description: 'Frosted glass effect' }
  ];

  // 📸 IMAGE COMPRESSION & UPLOAD
  const handleImageUpload = async (file: File, type: 'logo' | 'slideshow', slideId?: string) => {
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    setUploading(true);
    try {
      // Compress image
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: type === 'logo' ? 500 : 1920,
        useWebWorker: true
      };
      
      let compressedFile = file;
      if (file.size > 1024 * 1024) { // Compress if larger than 1MB
        try {
          compressedFile = await imageCompression(file, options);
          console.log(`✅ Compressed from ${(file.size / 1024 / 1024).toFixed(2)}MB to ${(compressedFile.size / 1024 / 1024).toFixed(2)}MB`);
        } catch (compressionError) {
          console.warn('Image compression failed, using original:', compressionError);
        }
      }

      const timestamp = Date.now();
      const fileName = `${schoolId}/${type}/${timestamp}_${file.name}`;
      const storageRef = ref(storage, `school_branding/${fileName}`);
      
      const snapshot = await uploadBytes(storageRef, compressedFile);
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      const newConfig = { ...config };
      if (type === 'logo') {
        newConfig.branding = { ...config.branding, logo: downloadURL };
      } else if (type === 'slideshow' && slideId) {
        newConfig.slideshow = config.slideshow.map(s =>
          s.id === slideId ? { ...s, url: downloadURL } : s
        );
      }
      
      setConfig(newConfig);
      addToHistory(newConfig);
      setUploading(false);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Please try again.');
      setUploading(false);
    }
  };

  const handleAddSlide = () => {
    const newSlide = {
      id: Date.now().toString(),
      type: 'image' as const,
      url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200&h=800&fit=crop',
      caption: 'New Slide',
      duration: 5
    };
    const newConfig = { ...config, slideshow: [...config.slideshow, newSlide] };
    setConfig(newConfig);
    addToHistory(newConfig);
  };

  const handleRemoveSlide = (id: string) => {
    const newConfig = { ...config, slideshow: config.slideshow.filter(s => s.id !== id) };
    setConfig(newConfig);
    addToHistory(newConfig);
  };

  const handleDragStart = (id: string) => {
    setDraggedItem(id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetId: string) => {
    if (!draggedItem) return;

    const items = [...config.slideshow];
    const draggedIndex = items.findIndex(item => item.id === draggedItem);
    const targetIndex = items.findIndex(item => item.id === targetId);

    const [removed] = items.splice(draggedIndex, 1);
    items.splice(targetIndex, 0, removed);

    const newConfig = { ...config, slideshow: items };
    setConfig(newConfig);
    addToHistory(newConfig);
    setDraggedItem(null);
  };

  // 🎨 APPLY COLOR PALETTE
  const applyColorPalette = (palette: typeof colorPalettes[0]) => {
    const newConfig = {
      ...config,
      branding: {
        ...config.branding,
        primaryColor: palette.colors.primary,
        secondaryColor: palette.colors.secondary,
        accentColor: palette.colors.accent
      }
    };
    setConfig(newConfig);
    addToHistory(newConfig);
    setShowPalettePanel(false);
  };

  // 🎯 APPLY TEMPLATE
  const applyTemplate = (template: typeof starterTemplates[0]) => {
    const newConfig = {
      ...template.config,
      content: {
        ...template.config.content,
        title: `Welcome to ${schoolName}`
      }
    };
    setConfig(newConfig);
    setHistory([newConfig]);
    setHistoryIndex(0);
  };

  // Save configuration to backend
  const handleSave = async () => {
    setSaveStatus('saving');
    setSaveMessage('Saving configuration...');

    try {
      const response = await fetch(`/api/superadmin/schools/${schoolId}/login-page`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          config,
          superAdminId: 'SA001'
        })
      });

      if (response.ok) {
        setSaveStatus('success');
        setSaveMessage('Configuration saved successfully!');
        onSave(config);
        setTimeout(() => {
          setSaveStatus('idle');
          setSaveMessage('');
        }, 3000);
      } else {
        throw new Error('Failed to save configuration');
      }
    } catch (error) {
      console.error('Error saving config:', error);
      setSaveStatus('error');
      setSaveMessage('Failed to save. Please try again.');
      setTimeout(() => {
        setSaveStatus('idle');
        setSaveMessage('');
      }, 3000);
    }
  };

  const renderPreview = () => {
    const { layout, slideshow, branding, content, loginForm } = config;
    const fontStyle = { fontFamily: branding.fontFamily };

    const LoginForm = ({ className = '' }: { className?: string }) => (
      <div className={`max-w-md w-full ${className}`} style={fontStyle}>
        <div className="text-center mb-8">
          {branding.logo && (
            <div className="w-20 h-20 mx-auto mb-4">
              <img src={branding.logo} alt="Logo" className="w-full h-full object-contain" />
            </div>
          )}
          <h1 className="text-3xl font-bold mb-2" style={{ color: branding.primaryColor }}>{content.title}</h1>
          <p className="text-gray-600">{content.subtitle}</p>
        </div>
        <div className="space-y-4">
          <div>
            <input type="email" placeholder="Email" className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2" style={{ borderColor: branding.primaryColor + '40' }} />
          </div>
          <div>
            <input type="password" placeholder="Password" className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2" style={{ borderColor: branding.primaryColor + '40' }} />
          </div>
          <button className="w-full py-3 rounded-lg text-white font-semibold hover:opacity-90 transition-opacity" style={{ backgroundColor: branding.primaryColor }}>
            Login
          </button>
        </div>
      </div>
    );

    if (layout === 'split') {
      return (
        <div className="flex h-full">
          <div className="w-1/2 relative bg-gray-900">
            {slideshow[0] && (
              <>
                <img src={slideshow[0].url} alt="" className="w-full h-full object-cover opacity-80" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-8 left-8 right-8 text-white">
                  <h2 className="text-3xl font-bold mb-2" style={fontStyle}>{slideshow[0].caption}</h2>
                  <div className="flex space-x-2 mt-4">
                    {slideshow.map((_, i) => (
                      <div key={i} className={`h-1 rounded-full ${i === 0 ? 'w-12 bg-white' : 'w-8 bg-white/50'}`} />
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
          <div className="w-1/2 flex items-center justify-center p-8" style={{ backgroundColor: branding.primaryColor + '10' }}>
            <LoginForm className={loginForm.style === 'card' ? 'bg-white p-8 rounded-2xl shadow-xl' : loginForm.style === 'glassmorphism' ? 'bg-white/80 backdrop-blur-lg p-8 rounded-2xl border border-white/20' : 'p-8'} />
          </div>
        </div>
      );
    }

    if (layout === 'centered') {
      return (
        <div className="h-full relative" style={{ background: `linear-gradient(135deg, ${branding.primaryColor}, ${branding.secondaryColor})` }}>
          {slideshow[0] && (
            <>
              <img src={slideshow[0].url} alt="" className="w-full h-full object-cover opacity-20" />
              <div className="absolute inset-0 bg-black/30" />
            </>
          )}
          <div className="absolute inset-0 flex items-center justify-center p-8">
            <LoginForm className="bg-white p-8 rounded-2xl shadow-2xl" />
          </div>
        </div>
      );
    }

    if (layout === 'overlay') {
      return (
        <div className="h-full relative">
          {slideshow[0] && (
            <>
              <img src={slideshow[0].url} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-br from-black/50 to-black/30" />
            </>
          )}
          <div className="absolute inset-0 flex items-center justify-end p-16">
            <LoginForm className="bg-white/95 backdrop-blur-sm p-8 rounded-2xl shadow-2xl" />
          </div>
        </div>
      );
    }

    if (layout === 'minimalist') {
      return (
        <div className="h-full flex items-center justify-center bg-gray-50">
          <LoginForm className="p-8" />
        </div>
      );
    }

    return <div>Preview for {layout} layout</div>;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-7xl h-[90vh] flex flex-col shadow-2xl">
        {/* Header with Undo/Redo */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 border-b gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold">Login Page Customizer</h2>
            <p className="text-sm sm:text-base text-gray-600">Design the perfect login experience for {schoolName}</p>
          </div>
          <div className="flex items-center space-x-3 w-full sm:w-auto">
            {/* Undo/Redo Buttons */}
            <div className="flex items-center space-x-1 border rounded-lg p-1">
              <button
                onClick={undo}
                disabled={historyIndex <= 0}
                className="p-2 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                title="Undo (Ctrl+Z)"
              >
                <ArrowUturnLeftIcon className="w-5 h-5" />
              </button>
              <button
                onClick={redo}
                disabled={historyIndex >= history.length - 1}
                className="p-2 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                title="Redo (Ctrl+Y)"
              >
                <ArrowUturnRightIcon className="w-5 h-5" />
              </button>
            </div>

            {saveStatus !== 'idle' && (
              <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                saveStatus === 'success' ? 'bg-green-50 text-green-700' :
                saveStatus === 'error' ? 'bg-red-50 text-red-700' :
                'bg-blue-50 text-blue-700'
              }`}>
                {saveStatus === 'success' ? <CheckCircleIcon className="w-5 h-5" /> :
                 saveStatus === 'error' ? <ExclamationCircleIcon className="w-5 h-5" /> :
                 <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />}
                <span className="text-sm font-medium">{saveMessage}</span>
              </div>
            )}
            <button
              onClick={handleSave}
              disabled={saveStatus === 'saving'}
              className="px-4 sm:px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold disabled:opacity-50 transition-all"
              title="Save (Ctrl+S)"
            >
              Save Changes
            </button>
            <button
              onClick={onClose}
              className="px-4 sm:px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all"
              title="Close (Esc)"
            >
              Cancel
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Sidebar - Settings */}
          <div className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r overflow-y-auto">
            {/* Tabs */}
            <div className="flex lg:flex-col p-2 lg:p-4 space-x-2 lg:space-x-0 lg:space-y-2 overflow-x-auto lg:overflow-x-visible">
              {[
                { id: 'templates', icon: RectangleStackIcon, label: 'Templates' },
                { id: 'layout', icon: Squares2X2Icon, label: 'Layout' },
                { id: 'slideshow', icon: PhotoIcon, label: 'Slideshow' },
                { id: 'branding', icon: SwatchIcon, label: 'Branding' },
                { id: 'content', icon: PaintBrushIcon, label: 'Content' },
                { id: 'preview', icon: EyeIcon, label: 'Preview' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-indigo-50 text-indigo-600 font-semibold'
                      : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <tab.icon className="w-5 h-5 flex-shrink-0" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Settings Content */}
            <div className="p-4 border-t">
              {activeTab === 'templates' && (
                <div className="space-y-4">
                  <h3 className="font-bold text-lg mb-4">🎯 Starter Templates</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Start with a professional template and customize it to match your school's brand
                  </p>
                  
                  {starterTemplates.map(template => (
                    <button
                      key={template.id}
                      onClick={() => applyTemplate(template)}
                      className="w-full p-4 border-2 border-gray-200 rounded-xl text-left transition-all hover:border-indigo-500 hover:bg-indigo-50 group"
                    >
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="text-3xl">{template.thumbnail}</div>
                        <div className="flex-1">
                          <h4 className="font-semibold group-hover:text-indigo-600">{template.name}</h4>
                          <p className="text-xs text-gray-500">{template.category}</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600">{template.description}</p>
                    </button>
                  ))}
                </div>
              )}

              {activeTab === 'layout' && (
                <div className="space-y-4">
                  <h3 className="font-bold text-lg mb-4">Choose Layout</h3>
                  {layouts.map(layout => (
                    <button
                      key={layout.id}
                      onClick={() => {
                        const newConfig = { ...config, layout: layout.id as any };
                        setConfig(newConfig);
                        addToHistory(newConfig);
                      }}
                      className={`w-full p-4 border-2 rounded-xl text-left transition-all ${
                        config.layout === layout.id
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200 hover:border-indigo-300'
                      }`}
                    >
                      <h4 className="font-semibold mb-1">{layout.name}</h4>
                      <p className="text-sm text-gray-600">{layout.description}</p>
                    </button>
                  ))}

                  <h3 className="font-bold text-lg mt-6 mb-4">Form Style</h3>
                  {formStyles.map(style => (
                    <button
                      key={style.id}
                      onClick={() => {
                        const newConfig = { ...config, loginForm: { ...config.loginForm, style: style.id as any } };
                        setConfig(newConfig);
                        addToHistory(newConfig);
                      }}
                      className={`w-full p-4 border-2 rounded-xl text-left transition-all ${
                        config.loginForm.style === style.id
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200 hover:border-indigo-300'
                      }`}
                    >
                      <h4 className="font-semibold mb-1">{style.name}</h4>
                      <p className="text-sm text-gray-600">{style.description}</p>
                    </button>
                  ))}
                </div>
              )}

              {activeTab === 'slideshow' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg">Slideshow Images</h3>
                    <button
                      onClick={handleAddSlide}
                      className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                    >
                      <PlusIcon className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {config.slideshow.map(slide => (
                      <div
                        key={slide.id}
                        draggable
                        onDragStart={() => handleDragStart(slide.id)}
                        onDragOver={handleDragOver}
                        onDrop={() => handleDrop(slide.id)}
                        className="p-4 border-2 border-gray-200 rounded-xl hover:border-indigo-300 cursor-move"
                      >
                        <div className="flex items-center space-x-3 mb-3">
                          <ArrowsPointingOutIcon className="w-5 h-5 text-gray-400" />
                          <img src={slide.url} alt="" className="w-16 h-16 object-cover rounded-lg" />
                          <div className="flex-1">
                            <input
                              type="text"
                              value={slide.caption}
                              onChange={(e) => {
                                const newConfig = {
                                  ...config,
                                  slideshow: config.slideshow.map(s =>
                                    s.id === slide.id ? { ...s, caption: e.target.value } : s
                                  )
                                };
                                setConfig(newConfig);
                              }}
                              onBlur={() => addToHistory(config)}
                              className="w-full px-2 py-1 border rounded"
                              placeholder="Caption"
                            />
                          </div>
                          <button
                            onClick={() => handleRemoveSlide(slide.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <TrashIcon className="w-5 h-5" />
                          </button>
                        </div>
                        
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={slide.url}
                            onChange={(e) => {
                              const newConfig = {
                                ...config,
                                slideshow: config.slideshow.map(s =>
                                  s.id === slide.id ? { ...s, url: e.target.value } : s
                                )
                              };
                              setConfig(newConfig);
                            }}
                            onBlur={() => addToHistory(config)}
                            className="w-full px-2 py-1 border rounded text-sm"
                            placeholder="Image URL"
                          />
                          <div className="flex items-center space-x-2">
                            <input
                              ref={el => slideInputRefs.current[slide.id] = el}
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleImageUpload(file, 'slideshow', slide.id);
                              }}
                              className="hidden"
                            />
                            <button
                              onClick={() => slideInputRefs.current[slide.id]?.click()}
                              disabled={uploading}
                              className="flex items-center space-x-2 px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm disabled:opacity-50"
                            >
                              <CloudArrowUpIcon className="w-4 h-4" />
                              <span>Upload {uploading ? '...' : 'Image'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'branding' && (
                <div className="space-y-4">
                  <h3 className="font-bold text-lg mb-4">Brand Identity</h3>
                  
                  {/* Color Palette Presets */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium">Color Palettes</label>
                      <button
                        onClick={() => setShowPalettePanel(!showPalettePanel)}
                        className="flex items-center space-x-1 text-sm text-indigo-600 hover:text-indigo-700"
                      >
                        <SparklesIcon className="w-4 h-4" />
                        <span>Quick Apply</span>
                      </button>
                    </div>
                    
                    {showPalettePanel && (
                      <div className="grid grid-cols-3 gap-2 p-3 bg-gray-50 rounded-lg border max-h-64 overflow-y-auto">
                        {colorPalettes.map(palette => (
                          <button
                            key={palette.id}
                            onClick={() => applyColorPalette(palette)}
                            className="flex flex-col items-center p-2 hover:bg-white rounded transition-all group"
                            title={palette.name}
                          >
                            <div className="flex space-x-1 mb-1">
                              <div className="w-6 h-6 rounded" style={{ backgroundColor: palette.colors.primary }} />
                              <div className="w-6 h-6 rounded" style={{ backgroundColor: palette.colors.secondary }} />
                              <div className="w-6 h-6 rounded" style={{ backgroundColor: palette.colors.accent }} />
                            </div>
                            <span className="text-xs text-gray-600 group-hover:text-gray-900 text-center">{palette.name}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Logo Upload */}
                  <div>
                    <label className="block text-sm font-medium mb-2">School Logo</label>
                    <div className="flex items-center space-x-4">
                      {config.branding.logo && (
                        <img src={config.branding.logo} alt="Logo" className="w-20 h-20 object-contain border rounded-lg" />
                      )}
                      <div className="flex-1">
                        <input
                          ref={logoInputRef}
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleImageUpload(file, 'logo');
                          }}
                          className="hidden"
                        />
                        <button
                          onClick={() => logoInputRef.current?.click()}
                          disabled={uploading}
                          className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg transition-colors disabled:opacity-50"
                        >
                          <CloudArrowUpIcon className="w-5 h-5" />
                          <span>{uploading ? 'Uploading...' : 'Upload Logo'}</span>
                        </button>
                        <input
                          type="text"
                          value={config.branding.logo}
                          onChange={(e) => {
                            const newConfig = {
                              ...config,
                              branding: { ...config.branding, logo: e.target.value }
                            };
                            setConfig(newConfig);
                          }}
                          onBlur={() => addToHistory(config)}
                          className="w-full mt-2 px-3 py-2 border rounded-lg text-sm"
                          placeholder="Or paste logo URL"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Font Family */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Font Family</label>
                    <select
                      value={config.branding.fontFamily}
                      onChange={(e) => {
                        const newConfig = {
                          ...config,
                          branding: { ...config.branding, fontFamily: e.target.value }
                        };
                        setConfig(newConfig);
                        addToHistory(newConfig);
                      }}
                      className="w-full px-3 py-2 border rounded-lg"
                    >
                      {fontFamilies.map(font => (
                        <option key={font.name} value={font.name} style={{ fontFamily: font.value }}>
                          {font.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  {/* Colors */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Primary Color</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={config.branding.primaryColor}
                        onChange={(e) => {
                          const newConfig = {
                            ...config,
                            branding: { ...config.branding, primaryColor: e.target.value }
                          };
                          setConfig(newConfig);
                        }}
                        onBlur={() => addToHistory(config)}
                        className="w-12 h-12 rounded-lg border-2 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={config.branding.primaryColor}
                        onChange={(e) => {
                          const newConfig = {
                            ...config,
                            branding: { ...config.branding, primaryColor: e.target.value }
                          };
                          setConfig(newConfig);
                        }}
                        onBlur={() => addToHistory(config)}
                        className="flex-1 px-3 py-2 border rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Secondary Color</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={config.branding.secondaryColor}
                        onChange={(e) => {
                          const newConfig = {
                            ...config,
                            branding: { ...config.branding, secondaryColor: e.target.value }
                          };
                          setConfig(newConfig);
                        }}
                        onBlur={() => addToHistory(config)}
                        className="w-12 h-12 rounded-lg border-2 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={config.branding.secondaryColor}
                        onChange={(e) => {
                          const newConfig = {
                            ...config,
                            branding: { ...config.branding, secondaryColor: e.target.value }
                          };
                          setConfig(newConfig);
                        }}
                        onBlur={() => addToHistory(config)}
                        className="flex-1 px-3 py-2 border rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Accent Color</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={config.branding.accentColor}
                        onChange={(e) => {
                          const newConfig = {
                            ...config,
                            branding: { ...config.branding, accentColor: e.target.value }
                          };
                          setConfig(newConfig);
                        }}
                        onBlur={() => addToHistory(config)}
                        className="w-12 h-12 rounded-lg border-2 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={config.branding.accentColor}
                        onChange={(e) => {
                          const newConfig = {
                            ...config,
                            branding: { ...config.branding, accentColor: e.target.value }
                          };
                          setConfig(newConfig);
                        }}
                        onBlur={() => addToHistory(config)}
                        className="flex-1 px-3 py-2 border rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'content' && (
                <div className="space-y-4">
                  <h3 className="font-bold text-lg mb-4">Login Page Content</h3>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Title</label>
                    <input
                      type="text"
                      value={config.content.title}
                      onChange={(e) => {
                        const newConfig = {
                          ...config,
                          content: { ...config.content, title: e.target.value }
                        };
                        setConfig(newConfig);
                      }}
                      onBlur={() => addToHistory(config)}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Subtitle</label>
                    <input
                      type="text"
                      value={config.content.subtitle}
                      onChange={(e) => {
                        const newConfig = {
                          ...config,
                          content: { ...config.content, subtitle: e.target.value }
                        };
                        setConfig(newConfig);
                      }}
                      onBlur={() => addToHistory(config)}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Welcome Message</label>
                    <textarea
                      value={config.content.welcomeMessage}
                      onChange={(e) => {
                        const newConfig = {
                          ...config,
                          content: { ...config.content, welcomeMessage: e.target.value }
                        };
                        setConfig(newConfig);
                      }}
                      onBlur={() => addToHistory(config)}
                      className="w-full px-3 py-2 border rounded-lg"
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'preview' && (
                <div className="space-y-4">
                  <h3 className="font-bold text-lg mb-4">Live Preview</h3>
                  <p className="text-sm text-gray-600">
                    View your customizations in real-time on the right panel. Changes are applied instantly.
                  </p>
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-800">
                      💡 <strong>Tip:</strong> Use Ctrl+Z to undo and Ctrl+Y to redo changes. Press Ctrl+S to save.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Preview Area */}
          <div className="flex-1 bg-gray-100 overflow-hidden">
            <div className="h-full border-4 border-gray-300 rounded-lg m-2 lg:m-4 overflow-hidden bg-white">
              {renderPreview()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPageCustomizer;
