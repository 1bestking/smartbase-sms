import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { OfficialReceipt } from '../../types/financialAudit';
import { ReceiptTemplate } from '../../types/receiptTemplate';
import {
  searchReceipts,
  voidReceipt,
  getSchoolReceiptTemplates,
} from '../../services/receiptTemplateService';
import { doc, updateDoc, collection, query, where, getDocs, addDoc, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { getReceiptSettings } from '../../services/receiptSettingsService';
import { ReceiptSettings } from '../../types/receiptSettings';
import ReceiptSettingsModal from './ReceiptSettingsModal';
import ReceiptTemplatePreview from './ReceiptTemplatePreview';
import { 
  generateReceiptsForPastPayments, 
  countPaymentsMissingReceipts 
} from '../../services/bulkReceiptGenerationService';
import toast from 'react-hot-toast';

interface ReceiptFilters {
  searchTerm: string;
  dateFrom: string;
  dateTo: string;
  feeCategory: string;
  paymentMethod: string;
  status: 'valid' | 'voided' | 'replaced' | '';
  minAmount: string;
  maxAmount: string;
}

interface ReceiptsDashboardProps {
  onSelectTemplate: () => void;
  selectedTemplate: { id: string; name: string; elements: any[] } | null;
  onClearSelectedTemplate: () => void;
}

const ReceiptsDashboard: React.FC<ReceiptsDashboardProps> = ({
  onSelectTemplate,
  selectedTemplate,
  onClearSelectedTemplate
}) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [receipts, setReceipts] = useState<OfficialReceipt[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<OfficialReceipt | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showVoidModal, setShowVoidModal] = useState(false);
  const [voidReason, setVoidReason] = useState('');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [receiptSettings, setReceiptSettings] = useState<ReceiptSettings | null>(null);
  const [showBulkGenerateModal, setShowBulkGenerateModal] = useState(false);
  const [bulkGenerationProgress, setBulkGenerationProgress] = useState<{
    current: number;
    total: number;
    status: string;
  } | null>(null);
  const [missingReceiptsCount, setMissingReceiptsCount] = useState<number | null>(null);

  const [filters, setFilters] = useState<ReceiptFilters>({
    searchTerm: '',
    dateFrom: '',
    dateTo: '',
    feeCategory: '',
    paymentMethod: '',
    status: '',
    minAmount: '',
    maxAmount: '',
  });

  // Statistics
  const [stats, setStats] = useState({
    totalReceipts: 0,
    totalAmount: 0,
    validReceipts: 0,
    voidedReceipts: 0,
  });

  const feeCategories = ['tuition', 'exam', 'uniform', 'transport', 'library', 'sports', 'other'];
  const availableClasses = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  useEffect(() => {
    if (user?.schoolId) {
      // Don't call loadReceipts() here - let the real-time listener handle it
      loadSettings();
      checkMissingReceipts();
      
      // Set up real-time listener for new receipts
      console.log('\n='.repeat(50));
      console.log('📡 Setting up real-time receipt listener for admin dashboard...');
      console.log('School ID:', user.schoolId);
      console.log('User ID:', user.uid || user.id);
      console.log('Timestamp:', new Date().toISOString());
      console.log('='.repeat(50) + '\n');
      
      const receiptsRef = collection(db, 'officialReceipts');
      const receiptsQuery = query(
        receiptsRef,
        where('schoolId', '==', user.schoolId)
        // orderBy('createdAt', 'desc')  // Commented out until index is created
        // Uncomment the line above AFTER creating the Firestore index
        // Receipts are sorted in JavaScript for now (see line ~125)
      );
      
      let isFirstLoad = true;
      const receiptsUnsubscribe = onSnapshot(receiptsQuery, (snapshot) => {
        console.log('\n' + '✨'.repeat(30));
        console.log('🔔 RECEIPT UPDATE DETECTED!');
        console.log('Timestamp:', new Date().toISOString());
        console.log('Total documents in snapshot:', snapshot.size);
        console.log('Is first load:', isFirstLoad);
        console.log('Snapshot metadata - fromCache:', snapshot.metadata.fromCache);
        console.log('Snapshot metadata - hasPendingWrites:', snapshot.metadata.hasPendingWrites);
        console.log('✨'.repeat(30) + '\n');
        
        // Set loading only on first load
        if (isFirstLoad) {
          setLoading(true);
        }
        
        // Convert snapshot to receipts array directly for instant updates
        const receiptsList: OfficialReceipt[] = [];
        let docIndex = 0;
        snapshot.forEach((doc) => {
          const data = doc.data();
          docIndex++;
          console.log(`📦 Receipt ${docIndex}/${snapshot.size}:`, {
            id: doc.id,
            receiptNumber: data.receiptNumber,
            studentName: data.studentName,
            amount: data.amount,
            createdAt: data.createdAt?.toDate?.()?.toISOString() || 'N/A',
          });
          
          receiptsList.push({
            id: doc.id,
            ...data,
            issuedAt: data.issuedAt,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          } as OfficialReceipt);
        });
        
        // Sort by createdAt descending (newest first) in JavaScript
        receiptsList.sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() || 0;
          const bTime = b.createdAt?.toMillis?.() || 0;
          return bTime - aTime; // Descending order
        });
        
        console.log('\n📋 FINAL RECEIPTS LIST:');
        console.log('Total receipts after processing:', receiptsList.length);
        console.log('Newest receipt:', receiptsList[0]?.receiptNumber, '-', receiptsList[0]?.studentName);
        console.log('Oldest receipt:', receiptsList[receiptsList.length - 1]?.receiptNumber, '-', receiptsList[receiptsList.length - 1]?.studentName);
        
        // Update receipts state immediately
        setReceipts(receiptsList);
        
        // Calculate statistics
        calculateStatistics(receiptsList);
        
        // Also check for missing receipts
        checkMissingReceipts();
        
        // Show notification for new receipts (but not on first load)
        if (!isFirstLoad && receiptsList.length > receipts.length) {
          const newCount = receiptsList.length - receipts.length;
          toast.success(
            `🎉 ${newCount} new receipt${newCount > 1 ? 's' : ''} generated!`,
            { 
              duration: 3000,
              position: 'top-right'
            }
          );
        }
        
        // Turn off loading after first load
        if (isFirstLoad) {
          setLoading(false);
          isFirstLoad = false;
          console.log('✅ Initial receipts load complete');
        }
      }, (error) => {
        console.error('❌ Error in receipt listener:', error);
        setLoading(false);
        // Fallback to manual load if listener fails
        loadReceipts();
      });
      
      // Set up real-time listener for settings changes
      console.log('⚙️ Setting up real-time settings listener for admin dashboard...');
      const settingsRef = collection(db, 'receiptSettings');
      const settingsQuery = query(
        settingsRef,
        where('schoolId', '==', user.schoolId),
        where('isActive', '==', true)
      );
      
      const settingsUnsubscribe = onSnapshot(settingsQuery, (snapshot) => {
        if (!snapshot.empty) {
          const doc = snapshot.docs[0];
          const newSettings = {
            id: doc.id,
            ...doc.data(),
          } as ReceiptSettings;
          
          console.log('🔧 Settings updated in real-time!', newSettings);
          setReceiptSettings(newSettings);
          
          // Show subtle notification
          toast(
            'Receipt settings updated',
            { 
              duration: 2000,
              icon: '⚙️',
              position: 'bottom-right'
            }
          );
        }
      }, (error) => {
        console.error('❌ Error in settings listener:', error);
      });
      
      return () => {
        console.log('🧹 Cleaning up receipt and settings listeners');
        receiptsUnsubscribe();
        settingsUnsubscribe();
      };
    }
  }, [user?.schoolId]);

  const loadSettings = async () => {
    if (!user?.schoolId) return;
    
    try {
      const settings = await getReceiptSettings(user.schoolId);
      setReceiptSettings(settings);
    } catch (error) {
      console.error('Error loading receipt settings:', error);
    }
  };

  const checkMissingReceipts = async () => {
    if (!user?.schoolId) return;
    
    try {
      const counts = await countPaymentsMissingReceipts(user.schoolId);
      setMissingReceiptsCount(counts.paymentsMissingReceipts);
    } catch (error) {
      console.error('Error checking missing receipts:', error);
    }
  };

  const handleBulkGenerate = async () => {
    const userId = user?.uid || user?.id;
    
    if (!user?.schoolId || !userId) {
      toast.error('Unable to generate receipts: Missing user information');
      console.error('User object:', user);
      return;
    }

    try {
      setBulkGenerationProgress({ current: 0, total: 0, status: 'Starting...' });
      
      const result = await generateReceiptsForPastPayments(
        user.schoolId,
        userId,
        {
          onProgress: (current, total, status) => {
            setBulkGenerationProgress({ current, total, status });
          },
        }
      );

      setBulkGenerationProgress(null);
      setShowBulkGenerateModal(false);
      
      if (result.receiptsGenerated > 0) {
        toast.success(
          `✅ Successfully generated ${result.receiptsGenerated} receipt(s)!` +
          (result.receiptsSkipped > 0 ? ` (${result.receiptsSkipped} already had receipts)` : ''),
          { duration: 5000 }
        );
      } else if (result.receiptsSkipped > 0) {
        toast.success('All payments already have receipts!', { duration: 3000 });
      } else {
        toast.success('No payments found to generate receipts for.', { duration: 3000 });
      }

      if (result.errors.length > 0) {
        toast.error(
          `⚠️ ${result.errors.length} receipt(s) failed to generate. Check console for details.`,
          { duration: 5000 }
        );
        console.error('Bulk generation errors:', result.errors);
      }

      // Real-time listener will automatically update receipts
      // No need to manually reload
      checkMissingReceipts();
      
    } catch (error) {
      console.error('Error during bulk generation:', error);
      toast.error('Failed to generate receipts: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setBulkGenerationProgress(null);
    }
  };


  const loadReceipts = async () => {
    if (!user?.schoolId) return;

    try {
      setLoading(true);
      const results = await searchReceipts({
        schoolId: user.schoolId,
        searchTerm: filters.searchTerm || undefined,
        dateFrom: filters.dateFrom ? new Date(filters.dateFrom) : undefined,
        dateTo: filters.dateTo ? new Date(filters.dateTo) : undefined,
        feeCategory: filters.feeCategory || undefined,
        paymentMethod: filters.paymentMethod || undefined,
        status: filters.status || undefined,
        minAmount: filters.minAmount ? parseFloat(filters.minAmount) : undefined,
        maxAmount: filters.maxAmount ? parseFloat(filters.maxAmount) : undefined,
        limitResults: 100,
      });

      setReceipts(results);
      calculateStatistics(results);
    } catch (error) {
      console.error('Error loading receipts:', error);
      alert('Failed to load receipts');
    } finally {
      setLoading(false);
    }
  };

  const calculateStatistics = (receipts: OfficialReceipt[]) => {
    const totalReceipts = receipts.length;
    const totalAmount = receipts.reduce((sum, r) => sum + r.amount, 0);
    const validReceipts = receipts.filter((r) => r.status === 'valid').length;
    const voidedReceipts = receipts.filter((r) => r.status === 'voided').length;

    setStats({
      totalReceipts,
      totalAmount,
      validReceipts,
      voidedReceipts,
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadReceipts();
  };

  const handleVoidReceipt = async () => {
    const userId = user?.uid || user?.id;
    if (!selectedReceipt || !voidReason.trim() || !userId) return;

    try {
      await voidReceipt(selectedReceipt.id!, userId, voidReason);
      toast.success('Receipt voided successfully');
      setShowVoidModal(false);
      setVoidReason('');
      setSelectedReceipt(null);
      // Real-time listener will automatically update the receipt list
    } catch (error) {
      console.error('Error voiding receipt:', error);
      alert('Failed to void receipt');
    }
  };


  const handlePrintReceipt = (receipt: OfficialReceipt) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(generateReceiptHTML(receipt));
      printWindow.document.close();
      printWindow.print();
    }
  };

  const generateReceiptHTML = (receipt: OfficialReceipt): string => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt ${receipt.receiptNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          .header { text-align: center; margin-bottom: 20px; }
          .content { margin: 20px 0; }
          .row { display: flex; justify-content: space-between; margin: 10px 0; }
          .footer { margin-top: 40px; text-align: center; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${receipt.schoolName || 'School Receipt'}</h1>
          <h2>Official Receipt</h2>
          <p>Receipt No: ${receipt.receiptNumber}</p>
        </div>
        <div class="content">
          <div class="row"><strong>Student:</strong> ${receipt.studentName}</div>
          <div class="row"><strong>Date:</strong> ${receipt.issuedAt?.toDate?.()?.toLocaleDateString() || ''}</div>
          <div class="row"><strong>Fee Category:</strong> ${receipt.feeCategory}</div>
          <div class="row"><strong>Fee Name:</strong> ${receipt.feeName}</div>
          <div class="row"><strong>Payment Method:</strong> ${receipt.paymentMethod}</div>
          <div class="row"><strong>Amount:</strong> ${receipt.currency} ${receipt.amount.toFixed(2)}</div>
          <div class="row"><strong>Issued By:</strong> ${receipt.issuedByName}</div>
        </div>
        <div class="footer">
          <p>Verification Code: ${receipt.verificationCode}</p>
          <p>This is an official receipt. Thank you for your payment.</p>
        </div>
      </body>
      </html>
    `;
  };

  const handleExportToCSV = () => {
    const headers = ['Receipt Number', 'Student Name', 'Date', 'Fee Category', 'Amount', 'Status'];
    const rows = receipts.map((r) => [
      r.receiptNumber,
      r.studentName,
      r.issuedAt?.toDate?.()?.toLocaleDateString() || '',
      r.feeCategory,
      `${r.currency} ${r.amount.toFixed(2)}`,
      r.status,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipts-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const clearFilters = () => {
    setFilters({
      searchTerm: '',
      dateFrom: '',
      dateTo: '',
      feeCategory: '',
      paymentMethod: '',
      status: '',
      minAmount: '',
      maxAmount: '',
    });
  };


  return (
    <div className="space-y-6">
      {/* Header with Template Selection */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Receipts Management</h2>
            <p className="text-sm text-gray-600 mt-1">
              View, search, and manage receipt records
            </p>
          </div>
          <div className="flex gap-3">
            {missingReceiptsCount !== null && missingReceiptsCount > 0 && (
              <button
                onClick={() => setShowBulkGenerateModal(true)}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors font-medium flex items-center gap-2 shadow-md"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Generate Missing Receipts ({missingReceiptsCount})
              </button>
            )}
            <button
              onClick={() => setShowSettingsModal(true)}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Settings
            </button>
            <button
              onClick={onSelectTemplate}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg transition-all shadow-md hover:shadow-lg font-semibold flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Select Receipt Template
            </button>
          </div>
        </div>
      </div>

      {/* Auto-Generation Status Bar */}
      <div className={`rounded-lg p-4 border-2 transition-all ${
        receiptSettings?.autoGenerateEnabled
          ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300'
          : 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-300'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Status Indicator */}
            <div className={`rounded-full p-2.5 ${
              receiptSettings?.autoGenerateEnabled ? 'bg-green-600' : 'bg-gray-500'
            }`}>
              {receiptSettings?.autoGenerateEnabled ? (
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </div>
            
            {/* Status Text */}
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-gray-700">Auto-Generation Status</p>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  receiptSettings?.autoGenerateEnabled
                    ? 'bg-green-200 text-green-800'
                    : 'bg-gray-200 text-gray-700'
                }`}>
                  {receiptSettings?.autoGenerateEnabled ? '✓ ENABLED' : '✗ DISABLED'}
                </span>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                {receiptSettings?.autoGenerateEnabled ? (
                  <>
                    Receipts will be generated automatically • Mode: <span className="font-medium">{receiptSettings?.generationMode || 'all'}</span>
                    {receiptSettings?.selectedTemplateName && (
                      <> • Template: <span className="font-medium">{receiptSettings.selectedTemplateName}</span></>
                    )}
                  </>
                ) : (
                  'Enable auto-generation in Settings to automatically create receipts for payments'
                )}
              </p>
            </div>
          </div>
          
          {/* Quick Action Button */}
          <button
            onClick={() => setShowSettingsModal(true)}
            className="px-4 py-2 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg transition-colors text-sm font-medium text-gray-700 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Configure
          </button>
        </div>
      </div>

      {/* Selected Template Banner */}
      {selectedTemplate && (
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-300 rounded-lg p-4 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-purple-600 rounded-full p-2">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-purple-900">Selected Template</p>
                <p className="text-lg font-bold text-purple-800">{selectedTemplate.name}</p>
                <p className="text-xs text-purple-700 mt-0.5">
                  This template will be used for new receipts • {selectedTemplate.elements?.length || 0} elements
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowPreviewModal(true)}
                className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors font-medium text-sm flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                Preview
              </button>
              <button
                onClick={onClearSelectedTemplate}
                className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors font-medium text-sm"
              >
                Clear Selection
              </button>
            </div>
          </div>
        </div>
      )}
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Receipts</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalReceipts}</p>
                </div>
                <div className="bg-blue-100 rounded-full p-3">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Amount</p>
                  <p className="text-2xl font-bold text-gray-900">${stats.totalAmount.toFixed(2)}</p>
                </div>
                <div className="bg-green-100 rounded-full p-3">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Valid Receipts</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.validReceipts}</p>
                </div>
                <div className="bg-emerald-100 rounded-full p-3">
                  <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Voided Receipts</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.voidedReceipts}</p>
                </div>
                <div className="bg-red-100 rounded-full p-3">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-lg shadow p-6">
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="flex gap-3">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Search by receipt number, student name, or fee name..."
                    value={filters.searchTerm}
                    onChange={(e) => setFilters({ ...filters, searchTerm: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50 flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                  Filters
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={handleExportToCSV}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Export
                </button>
              </div>

              {/* Advanced Filters */}
              {showFilters && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date From</label>
                    <input
                      type="date"
                      value={filters.dateFrom}
                      onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date To</label>
                    <input
                      type="date"
                      value={filters.dateTo}
                      onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fee Category</label>
                    <select
                      value={filters.feeCategory}
                      onChange={(e) => setFilters({ ...filters, feeCategory: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">All Categories</option>
                      {feeCategories.map(cat => (
                        <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                    <select
                      value={filters.paymentMethod}
                      onChange={(e) => setFilters({ ...filters, paymentMethod: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">All Methods</option>
                      <option value="cash">Cash</option>
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="cheque">Cheque</option>
                      <option value="mobile_money">Mobile Money</option>
                      <option value="card">Card</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      value={filters.status}
                      onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">All Statuses</option>
                      <option value="valid">Valid</option>
                      <option value="voided">Voided</option>
                      <option value="replaced">Replaced</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Amount Range</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={filters.minAmount}
                        onChange={(e) => setFilters({ ...filters, minAmount: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="number"
                        placeholder="Max"
                        value={filters.maxAmount}
                        onChange={(e) => setFilters({ ...filters, maxAmount: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div className="md:col-span-3 flex justify-end">
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800"
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Receipts Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading receipts...</p>
              </div>
            ) : receipts.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="mt-2">No receipts found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Receipt Number
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Student
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fee Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {receipts.map((receipt) => (
                      <tr key={receipt.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{receipt.receiptNumber}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{receipt.studentName}</div>
                          {receipt.grade && <div className="text-xs text-gray-500">Grade {receipt.grade}</div>}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {receipt.issuedAt?.toDate?.()?.toLocaleDateString() || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{receipt.feeCategory}</div>
                          <div className="text-xs text-gray-500">{receipt.feeName}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {receipt.currency} {receipt.amount.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              receipt.status === 'valid'
                                ? 'bg-green-100 text-green-800'
                                : receipt.status === 'voided'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}
                          >
                            {receipt.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handlePrintReceipt(receipt)}
                              className="text-blue-600 hover:text-blue-900"
                              title="Print Receipt"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                              </svg>
                            </button>
                            {receipt.status === 'valid' && (
                              <button
                                onClick={() => {
                                  setSelectedReceipt(receipt);
                                  setShowVoidModal(true);
                                }}
                                className="text-red-600 hover:text-red-900"
                                title="Void Receipt"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

      {/* Void Receipt Modal */}
      {showVoidModal && selectedReceipt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Void Receipt</h3>
            <p className="text-sm text-gray-600 mb-4">
              Are you sure you want to void receipt <strong>{selectedReceipt.receiptNumber}</strong>? This action cannot be undone.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for voiding <span className="text-red-500">*</span>
              </label>
              <textarea
                value={voidReason}
                onChange={(e) => setVoidReason(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Enter reason..."
                required
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowVoidModal(false);
                  setVoidReason('');
                  setSelectedReceipt(null);
                }}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleVoidReceipt}
                disabled={!voidReason.trim()}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Void Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Settings Modal */}
      {showSettingsModal && receiptSettings && (
        <ReceiptSettingsModal
          isOpen={showSettingsModal}
          onClose={() => setShowSettingsModal(false)}
          currentSettings={receiptSettings}
          onSettingsSaved={() => {
            loadSettings();
            setShowSettingsModal(false);
          }}
        />
      )}

      {/* Template Preview Modal */}
      {showPreviewModal && selectedTemplate && (
        <ReceiptTemplatePreview
          isOpen={showPreviewModal}
          onClose={() => setShowPreviewModal(false)}
          template={selectedTemplate}
        />
      )}

      {/* Bulk Receipt Generation Modal */}
      {showBulkGenerateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Generate Missing Receipts
            </h3>
            
            {bulkGenerationProgress ? (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-4 border-orange-500 mb-4"></div>
                  <p className="text-lg font-medium text-gray-900">
                    {bulkGenerationProgress.status}
                  </p>
                  <p className="text-sm text-gray-600 mt-2">
                    Processing: {bulkGenerationProgress.current} / {bulkGenerationProgress.total}
                  </p>
                  <div className="w-full bg-gray-200 rounded-full h-3 mt-4">
                    <div
                      className="bg-gradient-to-r from-orange-500 to-pink-500 h-3 rounded-full transition-all duration-300"
                      style={{
                        width: bulkGenerationProgress.total > 0
                          ? `${(bulkGenerationProgress.current / bulkGenerationProgress.total) * 100}%`
                          : '0%',
                      }}
                    ></div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 text-center mt-4">
                  Please wait... This may take a few minutes depending on the number of payments.
                </p>
              </div>
            ) : (
              <>
                <div className="mb-6 space-y-3">
                  <p className="text-gray-700">
                    This will generate receipts for all past payments that don't have receipts yet.
                  </p>
                  <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-blue-700">
                          <strong>Estimated payments to process: {missingReceiptsCount}</strong>
                        </p>
                        <p className="text-xs text-blue-600 mt-1">
                          Receipts will use the currently selected template and appear immediately in student/parent accounts.
                        </p>
                      </div>
                    </div>
                  </div>
                  {!receiptSettings?.selectedTemplateId && (
                    <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <p className="text-sm text-red-700 font-medium">
                            No template selected! Please select a receipt template first.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setShowBulkGenerateModal(false)}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBulkGenerate}
                    disabled={!receiptSettings?.selectedTemplateId}
                    className="px-6 py-2 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-lg hover:from-orange-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-md"
                  >
                    Generate Receipts
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReceiptsDashboard;
