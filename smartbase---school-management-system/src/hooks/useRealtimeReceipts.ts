import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { GeneratedReceipt } from '../services/receiptGenerationService';

interface UseRealtimeReceiptsOptions {
  studentId?: string;
  parentId?: string;
  schoolId: string;
  limit?: number;
  autoRefresh?: boolean;
}

interface UseRealtimeReceiptsReturn {
  receipts: GeneratedReceipt[];
  loading: boolean;
  error: string | null;
  unreadCount: number;
  latestReceipt: GeneratedReceipt | null;
}

/**
 * Real-time hook for fetching receipts with instant updates
 * Listens to Firestore changes and updates immediately when new receipts are generated
 * 
 * @param options - Configuration options for filtering receipts
 * @returns Real-time receipt data, loading state, and error handling
 */
export function useRealtimeReceipts(
  options: UseRealtimeReceiptsOptions
): UseRealtimeReceiptsReturn {
  const { studentId, parentId, schoolId, limit = 50, autoRefresh = true } = options;
  
  const [receipts, setReceipts] = useState<GeneratedReceipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [latestReceipt, setLatestReceipt] = useState<GeneratedReceipt | null>(null);

  useEffect(() => {
    if (!schoolId || (!studentId && !parentId)) {
      setLoading(false);
      return;
    }

    console.log('📡 Setting up real-time receipt listener...');
    console.log('  Student ID:', studentId);
    console.log('  Parent ID:', parentId);
    console.log('  School ID:', schoolId);

    try {
      // Build query based on user type
      const receiptsRef = collection(db, 'officialReceipts');
      let q;

      if (studentId) {
        // Query for student receipts
        q = query(
          receiptsRef,
          where('schoolId', '==', schoolId),
          where('studentId', '==', studentId),
          where('status', '==', 'valid'),
          orderBy('issuedAt', 'desc')
        );
      } else if (parentId) {
        // Query for parent receipts (includes all their children)
        q = query(
          receiptsRef,
          where('schoolId', '==', schoolId),
          where('parentId', '==', parentId),
          where('status', '==', 'valid'),
          orderBy('issuedAt', 'desc')
        );
      } else {
        setLoading(false);
        return;
      }

      // Set up real-time listener
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          console.log('🔔 Receipt snapshot received:', snapshot.docs.length, 'receipts');

          const receiptsList: GeneratedReceipt[] = [];
          const now = Date.now();
          const fiveMinutesAgo = now - 5 * 60 * 1000; // 5 minutes in milliseconds
          let newReceiptsCount = 0;

          snapshot.forEach((doc) => {
            const receiptData = {
              id: doc.id,
              ...doc.data(),
            } as GeneratedReceipt;

            receiptsList.push(receiptData);

            // Count receipts from last 5 minutes as "new"
            const issuedTime = receiptData.issuedAt instanceof Timestamp 
              ? receiptData.issuedAt.toMillis() 
              : 0;
            
            if (issuedTime > fiveMinutesAgo) {
              newReceiptsCount++;
            }
          });

          // Apply limit if specified
          const limitedReceipts = limit ? receiptsList.slice(0, limit) : receiptsList;

          setReceipts(limitedReceipts);
          setUnreadCount(newReceiptsCount);
          setLatestReceipt(limitedReceipts[0] || null);
          setLoading(false);
          setError(null);

          // Log the latest receipt for debugging
          if (limitedReceipts[0]) {
            console.log('✅ Latest receipt:', limitedReceipts[0].receiptNumber);
          }

          // Show notification for new receipts (only if not initial load)
          if (!loading && newReceiptsCount > 0 && limitedReceipts[0]) {
            const latest = limitedReceipts[0];
            console.log('🎉 New receipt generated:', latest.receiptNumber);
            
            // You can trigger a notification here
            if (autoRefresh && 'Notification' in window && Notification.permission === 'granted') {
              new Notification('New Receipt Generated', {
                body: `Receipt ${latest.receiptNumber} for ${latest.feeName} - ${latest.currency} ${latest.amount}`,
                icon: '/receipt-icon.png',
              });
            }
          }
        },
        (err) => {
          console.error('❌ Error in receipt listener:', err);
          setError(err.message);
          setLoading(false);
        }
      );

      // Cleanup listener on unmount
      return () => {
        console.log('🧹 Cleaning up receipt listener');
        unsubscribe();
      };
    } catch (err) {
      console.error('❌ Error setting up receipt listener:', err);
      setError(err instanceof Error ? err.message : 'Failed to load receipts');
      setLoading(false);
    }
  }, [studentId, parentId, schoolId, limit, autoRefresh, loading]);

  return {
    receipts,
    loading,
    error,
    unreadCount,
    latestReceipt,
  };
}

/**
 * Hook to monitor for new receipts and trigger actions
 * Useful for showing toast notifications or updating UI
 */
export function useReceiptNotifications(
  studentId: string | undefined,
  schoolId: string
) {
  const [newReceiptAlert, setNewReceiptAlert] = useState<GeneratedReceipt | null>(null);

  useEffect(() => {
    if (!studentId || !schoolId) return;

    const receiptsRef = collection(db, 'officialReceipts');
    const q = query(
      receiptsRef,
      where('schoolId', '==', schoolId),
      where('studentId', '==', studentId),
      where('status', '==', 'valid'),
      orderBy('issuedAt', 'desc')
    );

    let isFirstSnapshot = true;

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (isFirstSnapshot) {
        isFirstSnapshot = false;
        return; // Skip first snapshot (initial load)
      }

      // Check for new documents
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const receipt = {
            id: change.doc.id,
            ...change.doc.data(),
          } as GeneratedReceipt;

          console.log('🔔 New receipt notification:', receipt.receiptNumber);
          setNewReceiptAlert(receipt);

          // Clear alert after 10 seconds
          setTimeout(() => {
            setNewReceiptAlert(null);
          }, 10000);
        }
      });
    });

    return () => unsubscribe();
  }, [studentId, schoolId]);

  return { newReceiptAlert };
}
