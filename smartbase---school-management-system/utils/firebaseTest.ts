import React from 'react';
import { db, auth, storage } from '../config/firebase';
import { collection, addDoc, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

/**
 * Firebase Connection Test Utility
 * 
 * Run this to verify all Firebase services are properly configured
 */

interface TestResult {
  service: string;
  status: 'success' | 'error';
  message: string;
  details?: any;
}

export class FirebaseConnectionTester {
  private results: TestResult[] = [];

  /**
   * Run all Firebase connection tests
   */
  async runAllTests(): Promise<TestResult[]> {
    console.log('🔥 Starting Firebase Connection Tests...\n');
    
    this.results = [];
    
    await this.testFirestoreConnection();
    await this.testFirestoreReadWrite();
    await this.testAuthConnection();
    await this.testStorageConnection();
    
    this.printResults();
    return this.results;
  }

  /**
   * Test basic Firestore connection
   */
  private async testFirestoreConnection(): Promise<void> {
    try {
      const testCollection = collection(db, 'connection_test');
      await getDocs(testCollection);
      
      this.addResult({
        service: 'Firestore Connection',
        status: 'success',
        message: 'Successfully connected to Firestore'
      });
    } catch (error: any) {
      this.addResult({
        service: 'Firestore Connection',
        status: 'error',
        message: 'Failed to connect to Firestore',
        details: error.message
      });
    }
  }

  /**
   * Test Firestore read/write operations
   */
  private async testFirestoreReadWrite(): Promise<void> {
    try {
      const testCollection = collection(db, 'connection_test');
      const testData = {
        test: true,
        timestamp: new Date().toISOString(),
        message: 'Firebase connection test'
      };
      
      // Write test
      const docRef = await addDoc(testCollection, testData);
      
      // Read test
      const snapshot = await getDocs(testCollection);
      const foundDoc = snapshot.docs.find(d => d.id === docRef.id);
      
      // Cleanup
      await deleteDoc(doc(db, 'connection_test', docRef.id));
      
      if (foundDoc) {
        this.addResult({
          service: 'Firestore Read/Write',
          status: 'success',
          message: 'Successfully wrote and read from Firestore',
          details: { documentId: docRef.id }
        });
      } else {
        throw new Error('Document not found after write');
      }
    } catch (error: any) {
      this.addResult({
        service: 'Firestore Read/Write',
        status: 'error',
        message: 'Failed Firestore read/write test',
        details: error.message
      });
    }
  }

  /**
   * Test Firebase Auth connection
   */
  private async testAuthConnection(): Promise<void> {
    try {
      const currentUser = auth.currentUser;
      
      this.addResult({
        service: 'Firebase Auth',
        status: 'success',
        message: currentUser 
          ? `Authenticated as: ${currentUser.email}` 
          : 'Auth initialized (no user signed in)',
        details: {
          userId: currentUser?.uid,
          email: currentUser?.email
        }
      });
    } catch (error: any) {
      this.addResult({
        service: 'Firebase Auth',
        status: 'error',
        message: 'Failed to check auth status',
        details: error.message
      });
    }
  }

  /**
   * Test Firebase Storage connection
   */
  private async testStorageConnection(): Promise<void> {
    try {
      const testPath = 'test/connection_test.txt';
      const storageRef = ref(storage, testPath);
      const testContent = new Blob(['Firebase Storage Test'], { type: 'text/plain' });
      
      // Upload test
      await uploadBytes(storageRef, testContent);
      
      // Download URL test
      const downloadURL = await getDownloadURL(storageRef);
      
      // Cleanup
      await deleteObject(storageRef);
      
      this.addResult({
        service: 'Firebase Storage',
        status: 'success',
        message: 'Successfully uploaded and retrieved file from Storage',
        details: { testPath, downloadURL }
      });
    } catch (error: any) {
      this.addResult({
        service: 'Firebase Storage',
        status: 'error',
        message: 'Failed Storage connection test',
        details: error.message
      });
    }
  }

  /**
   * Test specific collection access with role-based rules
   */
  async testCollectionAccess(collectionName: string, userRole: string): Promise<TestResult> {
    try {
      const testCollection = collection(db, collectionName);
      const snapshot = await getDocs(testCollection);
      
      return {
        service: `Collection Access: ${collectionName}`,
        status: 'success',
        message: `Successfully accessed ${collectionName} as ${userRole}`,
        details: { 
          documentCount: snapshot.size,
          userRole 
        }
      };
    } catch (error: any) {
      return {
        service: `Collection Access: ${collectionName}`,
        status: 'error',
        message: `Failed to access ${collectionName} as ${userRole}`,
        details: error.message
      };
    }
  }

  /**
   * Add result to results array
   */
  private addResult(result: TestResult): void {
    this.results.push(result);
  }

  /**
   * Print formatted test results
   */
  private printResults(): void {
    console.log('\n📊 Firebase Connection Test Results:\n');
    console.log('='.repeat(60));
    
    this.results.forEach((result, index) => {
      const icon = result.status === 'success' ? '✅' : '❌';
      console.log(`\n${index + 1}. ${icon} ${result.service}`);
      console.log(`   Status: ${result.status.toUpperCase()}`);
      console.log(`   Message: ${result.message}`);
      
      if (result.details) {
        console.log(`   Details: ${JSON.stringify(result.details, null, 2)}`);
      }
    });
    
    console.log('\n' + '='.repeat(60));
    
    const successCount = this.results.filter(r => r.status === 'success').length;
    const totalCount = this.results.length;
    
    console.log(`\n✨ Tests Passed: ${successCount}/${totalCount}\n`);
  }

  /**
   * Get summary of test results
   */
  getSummary(): { total: number; passed: number; failed: number } {
    const passed = this.results.filter(r => r.status === 'success').length;
    const failed = this.results.filter(r => r.status === 'error').length;
    
    return {
      total: this.results.length,
      passed,
      failed
    };
  }
}

/**
 * Quick test function for development
 */
export async function quickFirebaseTest(): Promise<boolean> {
  const tester = new FirebaseConnectionTester();
  await tester.runAllTests();
  const summary = tester.getSummary();
  return summary.failed === 0;
}

/**
 * Test hook for React components
 */
export function useFirebaseConnectionTest() {
  const [testing, setTesting] = React.useState(false);
  const [results, setResults] = React.useState<TestResult[]>([]);
  
  const runTests = async () => {
    setTesting(true);
    const tester = new FirebaseConnectionTester();
    const testResults = await tester.runAllTests();
    setResults(testResults);
    setTesting(false);
  };
  
  return { testing, results, runTests };
}
