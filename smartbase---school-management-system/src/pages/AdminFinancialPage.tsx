import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AdminFinancialDashboard } from '../components/admin/AdminFinancialDashboard';
import AuditTrailViewer from '../components/admin/AuditTrailViewer';
import ReconciliationDashboard from '../components/admin/ReconciliationDashboard';
import FraudAlertsDashboard from '../components/admin/FraudAlertsDashboard';
import DataMigrationUtility from '../components/admin/DataMigrationUtility';

/**
 * Admin Financial Page
 * 
 * Comprehensive financial management with enterprise-grade integrity features:
 * - Financial Overview: Revenue, balances, payment clearing
 * - Audit Trail: Immutable cryptographic logs of all transactions
 * - Reconciliation: Period-based payment matching and discrepancy detection
 * - Fraud Alerts: Real-time fraud monitoring and investigation
 * 
 * Features:
 * - Total revenue tracking
 * - Amount owed display
 * - Completion rate calculation
 * - Class-wise financial breakdown
 * - Individual student balances
 * - Complete payment records
 * - Advanced search and filtering
 * - Account clearing functionality
 * - Cryptographic audit trails
 * - Fraud detection and alerts
 * - Payment reconciliation
 */
export const AdminFinancialPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'audit' | 'reconciliation' | 'fraud' | 'migration'>('overview');

  // Loading state
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Access control - only admin and superAdmin can access
  if (user.role !== 'admin' && user.role !== 'superAdmin') {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-red-100 p-3 rounded-full">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
          </div>
          <h2 className="text-2xl font-bold text-red-600 mb-4 text-center">Access Denied</h2>
          <p className="text-gray-600 text-center">
            You do not have permission to access the financial dashboard. Only administrators can view this page.
          </p>
          <div className="mt-6 text-center">
            <button
              onClick={() => window.history.back()}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render the financial dashboard with tabs
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Financial Management</h1>
          <p className="text-sm text-gray-600 mt-1">
            Enterprise-grade financial integrity and audit system
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex -mb-px space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              📊 Financial Overview
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'audit'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🔐 Audit Trail
            </button>
            <button
              onClick={() => setActiveTab('reconciliation')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'reconciliation'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              ⚖️ Reconciliation
            </button>
            <button
              onClick={() => setActiveTab('fraud')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'fraud'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🚨 Fraud Alerts
            </button>
            <button
              onClick={() => setActiveTab('migration')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'migration'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🔧 Data Migration
            </button>
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {activeTab === 'overview' && <AdminFinancialDashboard />}
        {activeTab === 'audit' && <AuditTrailViewer schoolId={user.schoolId || ''} />}
        {activeTab === 'reconciliation' && <ReconciliationDashboard />}
        {activeTab === 'fraud' && <FraudAlertsDashboard />}
        {activeTab === 'migration' && <DataMigrationUtility />}
      </div>
    </div>
  );
};

export default AdminFinancialPage;
