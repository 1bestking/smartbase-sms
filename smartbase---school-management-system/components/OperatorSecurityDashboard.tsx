import React, { useState } from 'react';
import { 
  Shield, 
  DollarSign, 
  Clock, 
  AlertCircle, 
  CheckCircle, 
  Activity,
  TrendingUp,
  Lock,
  Bell
} from 'lucide-react';
import { OperatorSession, OperatorLimits } from '../types/paymentSecurity';

interface OperatorSecurityDashboardProps {
  session: OperatorSession | null;
  limits: OperatorLimits;
  dailyStats: {
    totalAmount: number;
    remainingLimit: number;
    percentUsed: number;
    paymentCount: number;
  };
  pendingApprovalsCount: number;
  onViewAuditLog: () => void;
  onViewApprovals: () => void;
}

export default function OperatorSecurityDashboard({
  session,
  limits,
  dailyStats,
  pendingApprovalsCount,
  onViewAuditLog,
  onViewApprovals,
}: OperatorSecurityDashboardProps) {
  const getPercentageColor = (percent: number) => {
    if (percent >= 90) return 'text-red-600 bg-red-50';
    if (percent >= 75) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  const getProgressBarColor = (percent: number) => {
    if (percent >= 90) return 'bg-red-500';
    if (percent >= 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const sessionDuration = session
    ? Math.floor((new Date().getTime() - new Date(session.startTime).getTime()) / 1000 / 60)
    : 0;

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Shield className="w-7 h-7 text-blue-600" />
            Security Dashboard
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Monitor your session, limits, and security status
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onViewAuditLog}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Activity className="w-4 h-4" />
            View Audit Log
          </button>
        </div>
      </div>

      {/* Pending Approvals Alert */}
      {pendingApprovalsCount > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-6 h-6 text-yellow-600" />
              <div>
                <div className="font-semibold text-yellow-800">
                  {pendingApprovalsCount} Pending Approval{pendingApprovalsCount > 1 ? 's' : ''}
                </div>
                <div className="text-sm text-yellow-700">
                  You have payment requests waiting for supervisor approval
                </div>
              </div>
            </div>
            <button
              onClick={onViewApprovals}
              className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors font-medium"
            >
              View Approvals
            </button>
          </div>
        </div>
      )}

      {/* Session Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Session */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              Current Session
            </h3>
            {session ? (
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                Active
              </span>
            ) : (
              <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold">
                No Session
              </span>
            )}
          </div>

          {session ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-600">Operator</span>
                <span className="font-semibold">{session.operatorName}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-600">Started At</span>
                <span className="font-semibold">
                  {new Date(session.startTime).toLocaleTimeString()}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-600">Duration</span>
                <span className="font-semibold">{formatDuration(sessionDuration)}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-600">Payments Processed</span>
                <span className="font-semibold">{session.paymentsProcessed}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">Total Processed</span>
                <span className="font-bold text-lg text-green-600">
                  ${session.totalAmountProcessed.toFixed(2)}
                </span>
              </div>
              {session.currentCashBalance > 0 && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-blue-700 font-medium">Cash on Hand</span>
                    <span className="font-bold text-blue-700">
                      ${session.currentCashBalance.toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No active session</p>
            </div>
          )}
        </div>

        {/* Daily Limits */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              Daily Limits
            </h3>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getPercentageColor(dailyStats.percentUsed)}`}>
              {dailyStats.percentUsed.toFixed(1)}% Used
            </span>
          </div>

          <div className="space-y-4">
            {/* Daily Limit Progress */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Daily Limit</span>
                <span className="font-semibold">
                  ${dailyStats.totalAmount.toFixed(2)} / ${limits.dailyLimit.toFixed(2)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${getProgressBarColor(dailyStats.percentUsed)}`}
                  style={{ width: `${Math.min(dailyStats.percentUsed, 100)}%` }}
                />
              </div>
              <div className="mt-1 text-right">
                <span className="text-xs text-gray-500">
                  ${dailyStats.remainingLimit.toFixed(2)} remaining
                </span>
              </div>
            </div>

            {/* Limits Info */}
            <div className="grid grid-cols-1 gap-3 pt-3 border-t border-gray-100">
              <div className="flex items-center justify-between py-2 bg-gray-50 rounded px-3">
                <span className="text-sm text-gray-600">Max Single Transaction</span>
                <span className="font-semibold">${limits.maxSingleTransaction.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between py-2 bg-gray-50 rounded px-3">
                <span className="text-sm text-gray-600">Approval Required Above</span>
                <span className="font-semibold">${limits.requireApprovalAbove.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between py-2 bg-gray-50 rounded px-3">
                <span className="text-sm text-gray-600">Payments Today</span>
                <span className="font-semibold">{dailyStats.paymentCount}</span>
              </div>
            </div>

            {/* Warning if approaching limit */}
            {dailyStats.percentUsed >= 75 && dailyStats.percentUsed < 90 && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-yellow-800">
                  <div className="font-semibold">Approaching Daily Limit</div>
                  <div>You've used {dailyStats.percentUsed.toFixed(1)}% of your daily limit.</div>
                </div>
              </div>
            )}

            {dailyStats.percentUsed >= 90 && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-red-800">
                  <div className="font-semibold">Daily Limit Nearly Reached</div>
                  <div>Only ${dailyStats.remainingLimit.toFixed(2)} remaining today.</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Security Features */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-green-600" />
          Active Security Features
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="font-semibold text-green-800">Audit Trail</span>
            </div>
            <p className="text-xs text-green-700">All actions are logged and traceable</p>
          </div>
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="font-semibold text-green-800">Duplicate Detection</span>
            </div>
            <p className="text-xs text-green-700">Automatic warning for similar payments</p>
          </div>
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="font-semibold text-green-800">Payment Limits</span>
            </div>
            <p className="text-xs text-green-700">Daily and per-transaction limits enforced</p>
          </div>
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Lock className="w-5 h-5 text-green-600" />
              <span className="font-semibold text-green-800">24hr Lock</span>
            </div>
            <p className="text-xs text-green-700">Payments locked after 24 hours</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Security Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={onViewAuditLog}
            className="p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow text-left"
          >
            <Activity className="w-5 h-5 text-blue-600 mb-2" />
            <div className="font-semibold text-gray-800">View Audit Log</div>
            <div className="text-xs text-gray-600 mt-1">Review all recent actions</div>
          </button>
          <button
            onClick={onViewApprovals}
            className="p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow text-left relative"
          >
            <Bell className="w-5 h-5 text-yellow-600 mb-2" />
            {pendingApprovalsCount > 0 && (
              <span className="absolute top-2 right-2 px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
                {pendingApprovalsCount}
              </span>
            )}
            <div className="font-semibold text-gray-800">Pending Approvals</div>
            <div className="text-xs text-gray-600 mt-1">Check approval requests</div>
          </button>
          <button
            className="p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow text-left"
            disabled
          >
            <Shield className="w-5 h-5 text-gray-400 mb-2" />
            <div className="font-semibold text-gray-500">Generate Report</div>
            <div className="text-xs text-gray-400 mt-1">Coming soon</div>
          </button>
        </div>
      </div>
    </div>
  );
}
