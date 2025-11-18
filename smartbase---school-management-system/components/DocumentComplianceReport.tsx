import React, { useState } from 'react';
import {
  DocumentComplianceReport as ReportType,
  Document,
  DocumentType,
  DocumentStatus,
} from '../types/documentManagement';
import {
  FileText,
  Download,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle,
  Calendar,
  Users,
  Printer,
  BarChart3,
} from 'lucide-react';
import { getDocumentTypeLabel } from '../utils/documentManagement';

interface DocumentComplianceReportProps {
  report: ReportType;
  onExportPDF: () => void;
  onExportCSV: () => void;
  onPrint: () => void;
}

export default function DocumentComplianceReport({
  report,
  onExportPDF,
  onExportCSV,
  onPrint,
}: DocumentComplianceReportProps) {
  const [selectedView, setSelectedView] = useState<'overview' | 'details' | 'recommendations'>('overview');

  const getComplianceColor = (rate: number) => {
    if (rate >= 90) return 'text-green-600';
    if (rate >= 75) return 'text-blue-600';
    if (rate >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getComplianceBadge = (rate: number) => {
    if (rate >= 90) return { label: 'Excellent', color: 'bg-green-500' };
    if (rate >= 75) return { label: 'Good', color: 'bg-blue-500' };
    if (rate >= 50) return { label: 'Fair', color: 'bg-yellow-500' };
    return { label: 'Poor', color: 'bg-red-500' };
  };

  const badge = getComplianceBadge(report.complianceRate);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <BarChart3 className="w-7 h-7 text-purple-600" />
              Document Compliance Report
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Generated on {new Date(report.generatedAt).toLocaleString()} by {report.generatedBy.userName}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Period: {new Date(report.reportPeriod.startDate).toLocaleDateString()} -{' '}
              {new Date(report.reportPeriod.endDate).toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onPrint}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
            <button
              onClick={onExportCSV}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              CSV
            </button>
            <button
              onClick={onExportPDF}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              PDF
            </button>
          </div>
        </div>

        {/* Overall Compliance Score */}
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm font-medium text-gray-600 mb-1">Overall Compliance Rate</div>
              <div className={`text-5xl font-bold ${getComplianceColor(report.complianceRate)}`}>
                {report.complianceRate.toFixed(1)}%
              </div>
            </div>
            <div className="text-right">
              <span className={`px-4 py-2 ${badge.color} text-white rounded-full text-sm font-bold`}>
                {badge.label}
              </span>
              <div className="mt-2 text-sm text-gray-600">
                {report.studentsWithCompleteDocuments} of {report.totalStudents} students complete
              </div>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                report.complianceRate >= 90
                  ? 'bg-green-500'
                  : report.complianceRate >= 75
                  ? 'bg-blue-500'
                  : report.complianceRate >= 50
                  ? 'bg-yellow-500'
                  : 'bg-red-500'
              }`}
              style={{ width: `${report.complianceRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* View Tabs */}
      <div className="bg-white border border-gray-200 rounded-lg p-2 shadow-sm">
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedView('overview')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedView === 'overview'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setSelectedView('details')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedView === 'details'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Detailed Breakdown
          </button>
          <button
            onClick={() => setSelectedView('recommendations')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedView === 'recommendations'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Recommendations
          </button>
        </div>
      </div>

      {/* Content Area */}
      {selectedView === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">Total Students</span>
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-3xl font-bold text-gray-800">{report.totalStudents}</div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">Complete</span>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-3xl font-bold text-green-600">
                {report.studentsWithCompleteDocuments}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {((report.studentsWithCompleteDocuments / report.totalStudents) * 100).toFixed(1)}%
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">Incomplete</span>
                <AlertCircle className="w-5 h-5 text-yellow-600" />
              </div>
              <div className="text-3xl font-bold text-yellow-600">
                {report.studentsWithIncompleteDocuments}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {((report.studentsWithIncompleteDocuments / report.totalStudents) * 100).toFixed(1)}%
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">Expiring Soon</span>
                <Calendar className="w-5 h-5 text-orange-600" />
              </div>
              <div className="text-3xl font-bold text-orange-600">
                {report.expiringDocuments.length}
              </div>
              <div className="text-xs text-gray-500 mt-1">Within 30 days</div>
            </div>
          </div>

          {/* Document Status Breakdown */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Documents by Status</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {Object.entries(report.documentsByStatus).map(([status, count]) => (
                <div key={status} className="text-center">
                  <div className="text-2xl font-bold text-gray-800">{count}</div>
                  <div className="text-xs text-gray-600 mt-1 capitalize">
                    {status.replace('_', ' ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedView === 'details' && (
        <div className="space-y-6">
          {/* Missing Documents by Type */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Missing Documents by Type
            </h3>
            <div className="space-y-3">
              {Object.entries(report.missingDocumentsByType)
                .filter(([_, count]) => count > 0)
                .sort(([_, a], [__, b]) => b - a)
                .map(([type, count]) => {
                  const percentage = (count / report.totalStudents) * 100;
                  return (
                    <div key={type} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">
                          {getDocumentTypeLabel(type as DocumentType)}
                        </span>
                        <span className="text-sm font-bold text-red-600">
                          {count} missing ({percentage.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-full bg-red-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Expiring Documents */}
          {report.expiringDocuments.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-600" />
                Documents Expiring Soon
              </h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {report.expiringDocuments.map((doc) => {
                  const daysUntil = doc.expiryDate
                    ? Math.ceil(
                        (new Date(doc.expiryDate).getTime() - new Date().getTime()) /
                          (1000 * 60 * 60 * 24)
                      )
                    : 0;

                  return (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="font-medium text-gray-800">{doc.name}</div>
                        <div className="text-xs text-gray-600">
                          Student: {doc.studentId} • {getDocumentTypeLabel(doc.type)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-orange-600">
                          {daysUntil} days
                        </div>
                        <div className="text-xs text-gray-500">
                          {doc.expiryDate && new Date(doc.expiryDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {selectedView === 'recommendations' && (
        <div className="space-y-4">
          {report.recommendations.map((recommendation, index) => (
            <div
              key={index}
              className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3"
            >
              <div className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 font-bold text-sm">
                {index + 1}
              </div>
              <div className="flex-1">
                <p className="text-gray-800">{recommendation}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary Footer */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <h3 className="font-semibold text-gray-800 mb-3">Report Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
          <div>
            <div className="font-medium mb-2">Compliance Status:</div>
            <ul className="space-y-1 ml-4">
              <li>
                • {report.studentsWithCompleteDocuments} students have complete documentation
              </li>
              <li>
                • {report.studentsWithIncompleteDocuments} students have incomplete documentation
              </li>
              <li>
                • {report.documentsByStatus.pending_review} documents pending review
              </li>
            </ul>
          </div>
          <div>
            <div className="font-medium mb-2">Action Items:</div>
            <ul className="space-y-1 ml-4">
              <li>• {report.expiringDocuments.length} documents expiring within 30 days</li>
              <li>
                • {Object.values(report.missingDocumentsByType).reduce((a, b) => a + b, 0)} total
                missing documents
              </li>
              <li>• {report.documentsByStatus.rejected} rejected documents need resubmission</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
