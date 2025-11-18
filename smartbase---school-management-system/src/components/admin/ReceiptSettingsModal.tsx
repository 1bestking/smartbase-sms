import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  ReceiptSettings, 
  DEFAULT_RECEIPT_SETTINGS,
  FEE_CATEGORIES,
  PAYMENT_METHODS 
} from '../../types/receiptSettings';
import { 
  getReceiptSettings, 
  saveReceiptSettings 
} from '../../services/receiptSettingsService';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../../config/firebase';
import toast from 'react-hot-toast';

interface ReceiptSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSettings: ReceiptSettings;
  onSettingsSaved: () => void;
}

export const ReceiptSettingsModal: React.FC<ReceiptSettingsModalProps> = ({
  isOpen,
  onClose,
  currentSettings,
  onSettingsSaved
}) => {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'filters' | 'advanced'>('general');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  const [settings, setSettings] = useState<Partial<ReceiptSettings>>(currentSettings);

  // Load settings when modal opens
  useEffect(() => {
    if (isOpen) {
      setSettings(currentSettings);
      setHasUnsavedChanges(false);
    }
  }, [isOpen, currentSettings]);

  // Real-time listener for settings changes
  useEffect(() => {
    if (!isOpen || !currentSettings.schoolId) return;

    console.log('📡 Setting up real-time settings listener...');

    const settingsRef = collection(db, 'receiptSettings');
    const q = query(
      settingsRef,
      where('schoolId', '==', currentSettings.schoolId),
      where('isActive', '==', true)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const doc = snapshot.docs[0];
        const liveSettings = {
          id: doc.id,
          ...doc.data(),
        } as ReceiptSettings;
        
        console.log('🔔 Settings updated in real-time!', liveSettings);
        
        // Only update if user hasn't made local changes
        if (!hasUnsavedChanges) {
          setSettings(liveSettings);
          toast.success('Settings updated!', {
            duration: 2000,
            icon: '🔄',
          });
        }
      }
    }, (error) => {
      console.error('❌ Real-time settings listener error:', error);
    });

    return () => {
      console.log('🔌 Disconnecting settings listener');
      unsubscribe();
    };
  }, [isOpen, currentSettings.schoolId, hasUnsavedChanges]);

  const handleSave = async () => {
    if (!user?.uid) return;
    
    try {
      setSaving(true);
      console.log('💾 Saving receipt settings...', settings);
      await saveReceiptSettings(settings, user.uid);
      
      // Show success message with details
      const autoGenStatus = settings.autoGenerateEnabled ? 'Enabled ✓' : 'Disabled ✗';
      const mode = settings.generationMode || 'all';
      
      toast.success(
        `Settings saved! Auto-gen: ${autoGenStatus}, Mode: ${mode}`,
        { duration: 3000 }
      );
      
      setHasUnsavedChanges(false);
      onSettingsSaved();
    } catch (error) {
      console.error('❌ Error saving settings:', error);
      toast.error('Failed to save receipt settings');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (key: keyof ReceiptSettings, value: any) => {
    console.log(`📝 Setting changed: ${String(key)} = ${JSON.stringify(value)}`);
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasUnsavedChanges(true);
    
    // Show real-time feedback
    toast(
      `Changed: ${String(key)}`,
      { 
        duration: 1500,
        icon: '✏️',
        position: 'bottom-right'
      }
    );
  };

  const toggleArrayItem = <T,>(key: keyof ReceiptSettings, item: T) => {
    const currentArray = (settings[key] as T[]) || [];
    const newArray = currentArray.includes(item)
      ? currentArray.filter(i => i !== item)
      : [...currentArray, item];
    
    console.log(`🔄 Array toggle: ${String(key)}, item:`, item, 'new array:', newArray);
    setSettings(prev => ({ ...prev, [key]: newArray }));
    setHasUnsavedChanges(true);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full my-8">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-600 to-pink-600">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white rounded-lg p-2">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Receipt Settings</h2>
                <p className="text-sm text-purple-100">Configure automatic receipt generation</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 bg-gray-50">
          <nav className="flex px-6" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('general')}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'general'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              General Settings
            </button>
            <button
              onClick={() => setActiveTab('filters')}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'filters'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Filters & Rules
            </button>
            <button
              onClick={() => setActiveTab('advanced')}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'advanced'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Advanced Options
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="px-6 py-6 max-h-[60vh] overflow-y-auto">
          {/* General Settings Tab */}
          {activeTab === 'general' && (
                <div className="space-y-6">
                  {/* Auto-Generation Toggle */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-4">
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-600 rounded-lg p-2">
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">Enable Auto-Generation</p>
                          <p className="text-sm text-gray-600">Automatically generate receipts for payments</p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.autoGenerateEnabled || false}
                        onChange={(e) => updateSetting('autoGenerateEnabled', e.target.checked)}
                        className="w-12 h-6 rounded-full appearance-none bg-gray-300 relative cursor-pointer transition-colors checked:bg-green-500"
                      />
                    </label>
                  </div>

                  {/* Generation Mode */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Generation Mode
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {[
                        { value: 'all', label: 'All Payments', icon: '🌐', desc: 'Generate for every payment' },
                        { value: 'threshold', label: 'Amount Threshold', icon: '💰', desc: 'Based on amount limits' },
                        { value: 'selective', label: 'Selective', icon: '🎯', desc: 'Based on filters' },
                      ].map((mode) => (
                        <button
                          key={mode.value}
                          type="button"
                          onClick={() => updateSetting('generationMode', mode.value)}
                          className={`p-4 border-2 rounded-xl text-left transition-all ${
                            settings.generationMode === mode.value
                              ? 'border-purple-500 bg-purple-50'
                              : 'border-gray-200 hover:border-gray-300 bg-white'
                          }`}
                        >
                          <div className="text-2xl mb-2">{mode.icon}</div>
                          <div className="font-semibold text-gray-900 mb-1">{mode.label}</div>
                          <div className="text-xs text-gray-600">{mode.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Amount Threshold (shown when threshold mode is selected) */}
                  {settings.generationMode === 'threshold' && (
                    <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
                      <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <span>💵</span> Amount Thresholds
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Minimum Amount
                          </label>
                          <input
                            type="number"
                            value={settings.minimumAmount || ''}
                            onChange={(e) => updateSetting('minimumAmount', parseFloat(e.target.value) || undefined)}
                            placeholder="e.g., 100"
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Maximum Amount
                          </label>
                          <input
                            type="number"
                            value={settings.maximumAmount || ''}
                            onChange={(e) => updateSetting('maximumAmount', parseFloat(e.target.value) || undefined)}
                            placeholder="e.g., 10000"
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                          />
                        </div>
                      </div>
                      <p className="text-xs text-gray-600 mt-2">
                        Receipts will only be generated for payments within this range
                      </p>
                    </div>
                  )}

                  {/* Receipt Numbering */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <span>🔢</span> Receipt Numbering
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Prefix
                        </label>
                        <input
                          type="text"
                          value={settings.receiptNumberPrefix || 'REC-'}
                          onChange={(e) => updateSetting('receiptNumberPrefix', e.target.value)}
                          placeholder="REC-"
                          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Starting Number
                        </label>
                        <input
                          type="number"
                          value={settings.receiptNumberStarting || 1}
                          onChange={(e) => updateSetting('receiptNumberStarting', parseInt(e.target.value) || 1)}
                          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mt-2">
                      Example: {settings.receiptNumberPrefix || 'REC-'}000001, {settings.receiptNumberPrefix || 'REC-'}000002, etc.
                    </p>
                  </div>
                </div>
              )}

              {/* Filters & Rules Tab */}
              {activeTab === 'filters' && settings.generationMode === 'selective' && (
                <div className="space-y-6">
                  {/* Grade/Class Filters */}
                  <div>
                    <label className="flex items-center gap-2 mb-3">
                      <input
                        type="checkbox"
                        checked={settings.enableGradeFilter || false}
                        onChange={(e) => updateSetting('enableGradeFilter', e.target.checked)}
                        className="w-4 h-4 rounded"
                      />
                      <span className="font-semibold">Filter by Grade/Class</span>
                    </label>
                    
                    {settings.enableGradeFilter && (
                      <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-sm text-gray-600 mb-3">Select grades:</p>
                        <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                          {[1,2,3,4,5,6,7,8,9,10,11,12].map(grade => (
                            <button
                              key={grade}
                              type="button"
                              onClick={() => toggleArrayItem('selectedGrades', grade)}
                              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                                settings.selectedGrades?.includes(grade)
                                  ? 'bg-purple-600 text-white'
                                  : 'bg-white border hover:border-purple-300'
                              }`}
                            >
                              Grade {grade}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Fee Category Filters */}
                  <div>
                    <label className="flex items-center gap-2 mb-3">
                      <input
                        type="checkbox"
                        checked={settings.enableCategoryFilter || false}
                        onChange={(e) => updateSetting('enableCategoryFilter', e.target.checked)}
                        className="w-4 h-4 rounded"
                      />
                      <span className="font-semibold">Filter by Fee Category</span>
                    </label>
                    
                    {settings.enableCategoryFilter && (
                      <div className="bg-gray-50 rounded-xl p-4">
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                          {FEE_CATEGORIES.map(category => (
                            <label
                              key={category}
                              className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${
                                settings.selectedCategories?.includes(category)
                                  ? 'border-purple-500 bg-purple-50'
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={settings.selectedCategories?.includes(category)}
                                onChange={() => toggleArrayItem('selectedCategories', category)}
                                className="w-4 h-4 rounded"
                              />
                              <span className="text-sm capitalize">{category}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Payment Method Filters */}
                  <div>
                    <label className="flex items-center gap-2 mb-3">
                      <input
                        type="checkbox"
                        checked={settings.enablePaymentMethodFilter || false}
                        onChange={(e) => updateSetting('enablePaymentMethodFilter', e.target.checked)}
                        className="w-4 h-4 rounded"
                      />
                      <span className="font-semibold">Filter by Payment Method</span>
                    </label>
                    
                    {settings.enablePaymentMethodFilter && (
                      <div className="bg-gray-50 rounded-xl p-4">
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                          {PAYMENT_METHODS.map(method => (
                            <label
                              key={method}
                              className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${
                                settings.selectedPaymentMethods?.includes(method)
                                  ? 'border-purple-500 bg-purple-50'
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={settings.selectedPaymentMethods?.includes(method)}
                                onChange={() => toggleArrayItem('selectedPaymentMethods', method)}
                                className="w-4 h-4 rounded"
                              />
                              <span className="text-sm capitalize">{method.replace('_', ' ')}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {activeTab === 'filters' && settings.generationMode !== 'selective' && (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-4">
                    <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Filters Not Available</h3>
                  <p className="text-gray-600">
                    Filters are only available in Selective generation mode.
                    <br />
                    Switch to Selective mode in General Settings to use filters.
                  </p>
                </div>
              )}

              {/* Advanced Options Tab */}
              {activeTab === 'advanced' && (
                <div className="space-y-6">
                  {/* Additional Generation Options */}
                  <div className="space-y-3">
                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
                      <div>
                        <p className="font-medium text-gray-900">Generate for Partial Payments</p>
                        <p className="text-sm text-gray-600">Create receipts even if payment is partial</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.generateOnPartialPayment || false}
                        onChange={(e) => updateSetting('generateOnPartialPayment', e.target.checked)}
                        className="w-4 h-4 rounded"
                      />
                    </label>

                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
                      <div>
                        <p className="font-medium text-gray-900">Generate Duplicate for Parent</p>
                        <p className="text-sm text-gray-600">Create a separate copy for parents</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.generateDuplicateForParent || false}
                        onChange={(e) => updateSetting('generateDuplicateForParent', e.target.checked)}
                        className="w-4 h-4 rounded"
                      />
                    </label>

                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
                      <div>
                        <p className="font-medium text-gray-900">Email Receipt to Parent</p>
                        <p className="text-sm text-gray-600">Automatically send via email</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.emailReceiptToParent || false}
                        onChange={(e) => updateSetting('emailReceiptToParent', e.target.checked)}
                        className="w-4 h-4 rounded"
                      />
                    </label>

                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
                      <div>
                        <p className="font-medium text-gray-900">SMS Receipt to Parent</p>
                        <p className="text-sm text-gray-600">Send SMS notification with receipt link</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.smsReceiptToParent || false}
                        onChange={(e) => updateSetting('smsReceiptToParent', e.target.checked)}
                        className="w-4 h-4 rounded"
                      />
                    </label>
                  </div>
                </div>
              )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          {/* Unsaved Changes Warning */}
          {hasUnsavedChanges && (
            <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2">
              <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span className="text-sm font-medium text-amber-800">You have unsaved changes</span>
            </div>
          )}
          
          {/* Action Buttons */}
          <div className="flex justify-between items-center">
            {/* Settings Summary */}
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${
                  settings.autoGenerateEnabled ? 'bg-green-500' : 'bg-gray-400'
                }`}></span>
                <span>Auto-gen: {settings.autoGenerateEnabled ? 'On' : 'Off'}</span>
              </div>
              {settings.selectedTemplateId && (
                <div className="flex items-center gap-1.5">
                  <span>📋 Template: {settings.selectedTemplateName || 'Selected'}</span>
                </div>
              )}
            </div>
            
            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                disabled={saving}
                className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !hasUnsavedChanges}
                className={`px-6 py-2.5 rounded-lg transition-all shadow-md hover:shadow-lg font-semibold disabled:opacity-50 flex items-center gap-2 ${
                  hasUnsavedChanges && !saving
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white animate-pulse'
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                }`}
              >
                {saving ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </>
                ) : (
                  <>
                    {hasUnsavedChanges && <span>💾</span>}
                    Save Settings
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceiptSettingsModal;
