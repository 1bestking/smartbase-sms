import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { collection, getDocs, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import toast from 'react-hot-toast';

interface DiagnosticResult {
  payments: {
    total: number;
    forThisSchool: number;
    withoutSchoolId: number;
    fixed: number;
  };
  receipts: {
    total: number;
    forThisSchool: number;
    withoutSchoolId: number;
    fixed: number;
  };
}

export const DataMigrationUtility: React.FC = () => {
  const { user } = useAuth();
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    setLogs((prev) => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
    console.log(message);
  };

  const runDiagnostic = async () => {
    if (!user?.schoolId) {
      toast.error('School ID not found');
      return;
    }

    setRunning(true);
    setLogs([]);
    addLog('🔍 Starting diagnostic...');

    try {
      // Check Payments
      addLog('📊 Analyzing payments collection...');
      const paymentsRef = collection(db, 'payments');
      const paymentsSnapshot = await getDocs(paymentsRef);
      
      let paymentsForThisSchool = 0;
      let paymentsWithoutSchoolId = 0;

      paymentsSnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.schoolId === user.schoolId) {
          paymentsForThisSchool++;
        } else if (!data.schoolId) {
          paymentsWithoutSchoolId++;
        }
      });

      addLog(`✓ Total payments: ${paymentsSnapshot.size}`);
      addLog(`✓ Payments for your school: ${paymentsForThisSchool}`);
      addLog(`⚠️ Payments missing schoolId: ${paymentsWithoutSchoolId}`);

      // Check Receipts
      addLog('📊 Analyzing receipts collection...');
      const receiptsRef = collection(db, 'officialReceipts');
      const receiptsSnapshot = await getDocs(receiptsRef);
      
      let receiptsForThisSchool = 0;
      let receiptsWithoutSchoolId = 0;

      receiptsSnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.schoolId === user.schoolId) {
          receiptsForThisSchool++;
        } else if (!data.schoolId) {
          receiptsWithoutSchoolId++;
        }
      });

      addLog(`✓ Total receipts: ${receiptsSnapshot.size}`);
      addLog(`✓ Receipts for your school: ${receiptsForThisSchool}`);
      addLog(`⚠️ Receipts missing schoolId: ${receiptsWithoutSchoolId}`);

      setResult({
        payments: {
          total: paymentsSnapshot.size,
          forThisSchool: paymentsForThisSchool,
          withoutSchoolId: paymentsWithoutSchoolId,
          fixed: 0,
        },
        receipts: {
          total: receiptsSnapshot.size,
          forThisSchool: receiptsForThisSchool,
          withoutSchoolId: receiptsWithoutSchoolId,
          fixed: 0,
        },
      });

      addLog('✅ Diagnostic complete');
      toast.success('Diagnostic complete! Check results below.');
    } catch (error: any) {
      addLog(`❌ Error: ${error.message}`);
      toast.error('Diagnostic failed');
    } finally {
      setRunning(false);
    }
  };

  const runMigration = async () => {
    if (!user?.schoolId) {
      toast.error('School ID not found');
      return;
    }

    const confirmed = window.confirm(
      '⚠️ WARNING: This will attempt to add your schoolId to all payments and receipts that are missing it.\n\n' +
      'This operation:\n' +
      '- Will update database records\n' +
      '- Cannot be undone automatically\n' +
      '- May take a few minutes\n\n' +
      'Only proceed if you are sure these records belong to your school!\n\n' +
      'Continue?'
    );

    if (!confirmed) return;

    setRunning(true);
    setLogs([]);
    addLog('🔧 Starting migration...');

    try {
      let paymentsFixed = 0;
      let receiptsFixed = 0;

      // Migrate Payments
      addLog('💰 Migrating payments without schoolId...');
      const paymentsRef = collection(db, 'payments');
      const paymentsSnapshot = await getDocs(paymentsRef);
      
      const paymentPromises: Promise<void>[] = [];
      paymentsSnapshot.forEach((docSnapshot) => {
        const data = docSnapshot.data();
        if (!data.schoolId) {
          const promise = updateDoc(doc(db, 'payments', docSnapshot.id), {
            schoolId: user.schoolId,
            updatedAt: Timestamp.now(),
            migratedAt: Timestamp.now(),
            migratedBy: user.uid || user.id,
          }).then(() => {
            paymentsFixed++;
            addLog(`  ✓ Fixed payment: ${docSnapshot.id}`);
          });
          paymentPromises.push(promise);
        }
      });

      await Promise.all(paymentPromises);
      addLog(`✅ Fixed ${paymentsFixed} payments`);

      // Migrate Receipts
      addLog('🧾 Migrating receipts without schoolId...');
      const receiptsRef = collection(db, 'officialReceipts');
      const receiptsSnapshot = await getDocs(receiptsRef);
      
      const receiptPromises: Promise<void>[] = [];
      receiptsSnapshot.forEach((docSnapshot) => {
        const data = docSnapshot.data();
        if (!data.schoolId) {
          const promise = updateDoc(doc(db, 'officialReceipts', docSnapshot.id), {
            schoolId: user.schoolId,
            updatedAt: Timestamp.now(),
            migratedAt: Timestamp.now(),
            migratedBy: user.uid || user.id,
          }).then(() => {
            receiptsFixed++;
            addLog(`  ✓ Fixed receipt: ${docSnapshot.id}`);
          });
          receiptPromises.push(promise);
        }
      });

      await Promise.all(receiptPromises);
      addLog(`✅ Fixed ${receiptsFixed} receipts`);

      setResult((prev) => prev ? {
        ...prev,
        payments: { ...prev.payments, fixed: paymentsFixed },
        receipts: { ...prev.receipts, fixed: receiptsFixed },
      } : null);

      addLog('🎉 Migration complete!');
      addLog('📱 Refresh your dashboards to see all historical records');
      toast.success(`Migration complete! Fixed ${paymentsFixed} payments and ${receiptsFixed} receipts`);
    } catch (error: any) {
      addLog(`❌ Error: ${error.message}`);
      toast.error('Migration failed');
    } finally {
      setRunning(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          🔧 Data Migration Utility
        </h2>
        <p className="text-gray-600">
          Use this tool to diagnose and fix old payment/receipt records that may not be displaying.
        </p>
      </div>

      <div className="flex gap-4 mb-6">
        <button
          onClick={runDiagnostic}
          disabled={running}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
        >
          {running ? 'Running...' : '🔍 Run Diagnostic'}
        </button>

        {result && result.payments.withoutSchoolId + result.receipts.withoutSchoolId > 0 && (
          <button
            onClick={runMigration}
            disabled={running}
            className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
          >
            {running ? 'Migrating...' : '🔧 Fix Missing Records'}
          </button>
        )}
      </div>

      {result && (
        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-bold text-lg mb-3 flex items-center">
              💰 Payments
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Total in database:</span>
                <span className="font-semibold">{result.payments.total}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">For your school:</span>
                <span className="font-semibold text-green-600">{result.payments.forThisSchool}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Missing schoolId:</span>
                <span className="font-semibold text-orange-600">{result.payments.withoutSchoolId}</span>
              </div>
              {result.payments.fixed > 0 && (
                <div className="flex justify-between pt-2 border-t">
                  <span className="text-gray-600">Fixed by migration:</span>
                  <span className="font-semibold text-blue-600">{result.payments.fixed}</span>
                </div>
              )}
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-bold text-lg mb-3 flex items-center">
              🧾 Receipts
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Total in database:</span>
                <span className="font-semibold">{result.receipts.total}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">For your school:</span>
                <span className="font-semibold text-green-600">{result.receipts.forThisSchool}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Missing schoolId:</span>
                <span className="font-semibold text-orange-600">{result.receipts.withoutSchoolId}</span>
              </div>
              {result.receipts.fixed > 0 && (
                <div className="flex justify-between pt-2 border-t">
                  <span className="text-gray-600">Fixed by migration:</span>
                  <span className="font-semibold text-blue-600">{result.receipts.fixed}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {logs.length > 0 && (
        <div className="bg-gray-900 text-green-400 rounded-lg p-4 font-mono text-xs overflow-auto max-h-96">
          {logs.map((log, index) => (
            <div key={index} className="mb-1">
              {log}
            </div>
          ))}
        </div>
      )}

      {result && (
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-bold text-blue-900 mb-2">📋 What Should Display:</h4>
          <ul className="space-y-1 text-sm text-blue-800">
            <li>• Admin Financial Dashboard: <strong>{result.payments.forThisSchool + result.payments.fixed}</strong> payments</li>
            <li>• Admin Receipts Dashboard: <strong>{result.receipts.forThisSchool + result.receipts.fixed}</strong> receipts</li>
            <li>• Student payment histories will update automatically</li>
          </ul>
          {(result.payments.fixed > 0 || result.receipts.fixed > 0) && (
            <p className="mt-3 text-blue-900 font-medium">
              ✅ Migration complete! Refresh your dashboards to see all historical records.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default DataMigrationUtility;
