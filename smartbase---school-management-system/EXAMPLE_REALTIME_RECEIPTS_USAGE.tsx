import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useRealtimeReceipts, useReceiptNotifications } from '../hooks/useRealtimeReceipts';
import toast from 'react-hot-toast';

/**
 * EXAMPLE: Student/Parent Receipt Page with Real-Time Updates
 * 
 * This component demonstrates how to use the real-time receipt system
 * to show receipts instantly when they're generated.
 */
export function StudentReceiptsPage() {
  const { user } = useAuth();

  // ⚡ REAL-TIME RECEIPT LISTENER
  // Automatically updates when new receipts are generated
  const { 
    receipts, 
    loading, 
    error, 
    unreadCount, 
    latestReceipt 
  } = useRealtimeReceipts({
    studentId: user?.role === 'student' ? user.id : undefined,
    parentId: user?.role === 'parent' ? user.id : undefined,
    schoolId: user?.schoolId || '',
    limit: 50,
    autoRefresh: true, // Enable browser notifications
  });

  // 🔔 INSTANT NOTIFICATION HOOK
  // Shows toast when new receipt arrives
  const { newReceiptAlert } = useReceiptNotifications(
    user?.role === 'student' ? user?.id : undefined,
    user?.schoolId || ''
  );

  // Show toast notification when new receipt is generated
  useEffect(() => {
    if (newReceiptAlert) {
      toast.success(
        `New Receipt: ${newReceiptAlert.receiptNumber}`,
        {
          duration: 5000,
          icon: '🧾',
        }
      );
    }
  }, [newReceiptAlert]);

  // Request browser notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="ml-4 text-gray-600">Loading receipts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error loading receipts: {error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header with Unread Badge */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <h1 className="text-3xl font-bold text-gray-900">My Receipts</h1>
          {unreadCount > 0 && (
            <span className="ml-3 px-3 py-1 bg-blue-600 text-white text-sm font-semibold rounded-full animate-pulse">
              {unreadCount} New
            </span>
          )}
        </div>
        
        {/* Real-Time Indicator */}
        <div className="flex items-center text-sm text-gray-600">
          <span className="relative flex h-3 w-3 mr-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </span>
          Live Updates
        </div>
      </div>

      {/* Latest Receipt Banner */}
      {latestReceipt && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4 mb-6 shadow-sm">
          <div className="flex items-center">
            <span className="text-2xl mr-3">🎉</span>
            <div>
              <p className="font-semibold text-gray-900">Latest Receipt</p>
              <p className="text-sm text-gray-600">
                {latestReceipt.receiptNumber} • {latestReceipt.feeName} • 
                {latestReceipt.currency} {latestReceipt.amount.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Receipt List */}
      {receipts.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📄</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Receipts Yet</h3>
          <p className="text-gray-600">
            When payments are recorded, receipts will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {receipts.map((receipt, index) => {
            const isNew = index === 0 && unreadCount > 0;
            const receiptDate = receipt.issuedAt?.toDate?.() || new Date();
            
            return (
              <div
                key={receipt.id}
                className={`
                  bg-white rounded-lg border p-6 shadow-sm hover:shadow-md transition-all
                  ${isNew ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200'}
                `}
              >
                {/* New Receipt Badge */}
                {isNew && (
                  <div className="inline-block px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-full mb-3">
                    NEW
                  </div>
                )}

                {/* Receipt Header */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {receipt.receiptNumber}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {receiptDate.toLocaleDateString()} at {receiptDate.toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">
                      {receipt.currency} {receipt.amount.toFixed(2)}
                    </p>
                    <span className={`
                      inline-block px-2 py-1 text-xs font-semibold rounded
                      ${receipt.status === 'valid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}
                    `}>
                      {receipt.status.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Receipt Details */}
                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <p className="text-gray-600">Student</p>
                    <p className="font-semibold text-gray-900">{receipt.studentName}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Fee Category</p>
                    <p className="font-semibold text-gray-900">{receipt.feeName}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Payment Method</p>
                    <p className="font-semibold text-gray-900">{receipt.paymentMethod}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Verification Code</p>
                    <p className="font-mono text-xs text-gray-900">{receipt.verificationCode}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t border-gray-200">
                  <button 
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    onClick={() => window.open(`/receipts/${receipt.id}/view`, '_blank')}
                  >
                    View Receipt
                  </button>
                  <button 
                    className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                    onClick={() => window.print()}
                  >
                    Print
                  </button>
                  <button 
                    className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                    onClick={() => {/* Download as PDF */}}
                  >
                    Download
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Auto-refresh Indicator */}
      <div className="mt-8 text-center text-sm text-gray-500">
        <p>
          🔄 Receipts update automatically • No refresh needed
        </p>
      </div>
    </div>
  );
}

/**
 * EXAMPLE: Integration in Existing Receipt Component
 * 
 * If you already have a receipt component, simply replace your
 * data fetching logic with the useRealtimeReceipts hook
 */
export function ExistingReceiptComponent() {
  const { user } = useAuth();

  // BEFORE (Static loading):
  // const [receipts, setReceipts] = useState([]);
  // useEffect(() => {
  //   loadReceipts();
  // }, []);

  // AFTER (Real-time):
  const { receipts, loading, latestReceipt } = useRealtimeReceipts({
    studentId: user?.id,
    schoolId: user?.schoolId || '',
  });

  // Rest of your component stays the same!
  // receipts will automatically update when new ones are generated
  
  return (
    <div>
      {/* Your existing receipt display code */}
    </div>
  );
}

/**
 * EXAMPLE: Notification Badge Component
 * 
 * Add this to your navigation to show unread receipt count
 */
export function ReceiptNotificationBadge() {
  const { user } = useAuth();
  const { unreadCount } = useRealtimeReceipts({
    studentId: user?.id,
    schoolId: user?.schoolId || '',
    limit: 10,
  });

  if (unreadCount === 0) return null;

  return (
    <div className="relative">
      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-bounce">
        {unreadCount}
      </span>
    </div>
  );
}

export default StudentReceiptsPage;
