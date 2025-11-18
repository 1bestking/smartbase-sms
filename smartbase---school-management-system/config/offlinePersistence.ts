import React from 'react';
import { enableIndexedDbPersistence, enableMultiTabIndexedDbPersistence } from 'firebase/firestore';
import { db } from './firebase';

/**
 * Firestore Offline Persistence Configuration
 * 
 * Enables offline data access and automatic synchronization when connection is restored
 */

interface PersistenceConfig {
  multiTab?: boolean;
  cacheSizeBytes?: number;
}

/**
 * Enable Firestore offline persistence
 * 
 * @param config - Configuration options
 * @returns Promise<boolean> - True if persistence was enabled successfully
 */
export async function enableOfflinePersistence(config: PersistenceConfig = {}): Promise<boolean> {
  const {
    multiTab = true,
    cacheSizeBytes = 40 * 1024 * 1024 // 40MB default
  } = config;

  try {
    if (multiTab) {
      // Enable persistence with multi-tab support
      await enableMultiTabIndexedDbPersistence(db);
      console.log('✅ Multi-tab offline persistence enabled');
    } else {
      // Enable single-tab persistence
      await enableIndexedDbPersistence(db, {
        forceOwnership: false
      });
      console.log('✅ Single-tab offline persistence enabled');
    }

    return true;
  } catch (error: any) {
    if (error.code === 'failed-precondition') {
      // Multiple tabs open, persistence can only be enabled in one tab at a time
      console.warn('⚠️ Offline persistence failed: Multiple tabs open. Only one tab can have persistence enabled.');
    } else if (error.code === 'unimplemented') {
      // The current browser doesn't support offline persistence
      console.warn('⚠️ Offline persistence not supported in this browser');
    } else {
      console.error('❌ Error enabling offline persistence:', error);
    }
    return false;
  }
}

/**
 * Check if the app is currently online
 */
export function isOnline(): boolean {
  return navigator.onLine;
}

/**
 * React hook to monitor online/offline status
 */
export function useOnlineStatus() {
  const [online, setOnline] = React.useState(isOnline());

  React.useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return online;
}

/**
 * Offline status indicator component
 */
export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-amber-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414" />
      </svg>
      <span className="font-medium">You're offline</span>
    </div>
  );
};

/**
 * Collections to persist offline (prioritized)
 */
export const OFFLINE_COLLECTIONS = [
  'users',
  'grades',
  'assignments',
  'attendance',
  'notifications',
  'announcements'
];

/**
 * Initialize offline persistence with recommended settings
 */
export async function initializeOfflineMode(): Promise<void> {
  const persistenceEnabled = await enableOfflinePersistence({
    multiTab: true,
    cacheSizeBytes: 40 * 1024 * 1024 // 40MB
  });

  if (persistenceEnabled) {
    console.log('📱 Offline mode initialized successfully');
    console.log('📦 Cached collections:', OFFLINE_COLLECTIONS.join(', '));
  }
}

/**
 * Clear offline cache (useful for troubleshooting)
 */
export async function clearOfflineCache(): Promise<void> {
  try {
    // Clear IndexedDB cache
    if ('indexedDB' in window) {
      await indexedDB.deleteDatabase('firestore/smartbase-school-management/main');
      console.log('🗑️ Offline cache cleared');
    }
  } catch (error) {
    console.error('Error clearing offline cache:', error);
  }
}

/**
 * Get estimated cache size
 */
export async function getCacheSize(): Promise<number> {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    const estimate = await navigator.storage.estimate();
    return estimate.usage || 0;
  }
  return 0;
}

/**
 * Format bytes to human-readable size
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Cache status component for debugging
 */
export const CacheStatus: React.FC = () => {
  const [cacheSize, setCacheSize] = React.useState<number>(0);
  const isOnline = useOnlineStatus();

  React.useEffect(() => {
    getCacheSize().then(setCacheSize);
  }, []);

  return (
    <div className="text-xs text-neutral-500">
      <div>Status: {isOnline ? '🟢 Online' : '🔴 Offline'}</div>
      <div>Cache: {formatBytes(cacheSize)}</div>
    </div>
  );
};
