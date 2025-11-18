import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import { collection, query, orderBy, getDocs, where } from 'firebase/firestore';
import { db } from '../../src/config/firebase';

interface PromotionRecord {
  id: string;
  schoolId: string;
  academicYear: string;
  newAcademicYear: string;
  executedBy: string;
  executedByName?: string;
  executedAt: string;
  totalStudents: number;
  promotedCount: number;
  retainedCount: number;
  successCount: number;
  failureCount: number;
  grades: number[];
  criteria?: {
    minGPA?: number;
    minAttendance?: number;
  };
  errors?: string[];
}

interface PromotionHistoryProps {
  currentUser: User;
}

export const PromotionHistory: React.FC<PromotionHistoryProps> = ({ currentUser }) => {
  const [promotions, setPromotions] = useState<PromotionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    loadPromotionHistory();
  }, [currentUser.schoolId]);

  const loadPromotionHistory = async () => {
    if (!currentUser.schoolId) return;

    setLoading(true);
    try {
      const historyRef = collection(db, 'schools', currentUser.schoolId, 'promotionHistory');
      const q = query(historyRef, orderBy('executedAt', 'desc'));

      const snapshot = await getDocs(q);
      const history: PromotionRecord[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as PromotionRecord));

      setPromotions(history);
    } catch (error) {
      console.error('Error loading promotion history:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get unique years and grades for filtering
  const years = Array.from(new Set(promotions.map(p => p.academicYear))).sort().reverse();
  const allGrades = Array.from(new Set(promotions.flatMap(p => p.grades))).sort((a, b) => a - b);

  // Filter promotions
  const filteredPromotions = promotions.filter(promotion => {
    if (selectedYear !== 'all' && promotion.academicYear !== selectedYear) return false;
    if (selectedGrade !== null && !promotion.grades.includes(selectedGrade)) return false;
    return true;
  });

  // Calculate totals
  const totalPromotions = promotions.length;
  const totalStudentsPromoted = promotions.reduce((sum, p) => sum + p.promotedCount, 0);
  const totalStudentsRetained = promotions.reduce((sum, p) => sum + p.retainedCount, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (promotions.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="text-6xl mb-4">📊</div>
        <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          No Promotion History
        </h3>
        <p style={{ color: 'var(--text-secondary)' }}>
          Student promotion records will appear here once you execute your first promotion.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Promotion History & Audit Trail
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Complete history of all student promotion activities
          </p>
        </div>

        {/* Summary Stats */}
        <div className="flex gap-4">
          <Card className="p-4">
            <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
              Total Promotions
            </p>
            <p className="text-2xl font-bold" style={{ color: 'var(--primary-color)' }}>
              {totalPromotions}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
              Students Promoted
            </p>
            <p className="text-2xl font-bold text-green-600">
              {totalStudentsPromoted}
            </p>
          </Card>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
              Academic Year
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border"
              style={{ 
                borderColor: 'var(--border-color)', 
                backgroundColor: 'var(--surface-color)',
                color: 'var(--text-primary)'
              }}
            >
              <option value="all">All Years</option>
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
              Grade
            </label>
            <select
              value={selectedGrade ?? 'all'}
              onChange={(e) => setSelectedGrade(e.target.value === 'all' ? null : Number(e.target.value))}
              className="w-full px-4 py-2 rounded-lg border"
              style={{ 
                borderColor: 'var(--border-color)', 
                backgroundColor: 'var(--surface-color)',
                color: 'var(--text-primary)'
              }}
            >
              <option value="all">All Grades</option>
              {allGrades.map(grade => (
                <option key={grade} value={grade}>Grade {grade}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Promotion Records */}
      {filteredPromotions.length === 0 ? (
        <Card className="p-12 text-center">
          <p style={{ color: 'var(--text-secondary)' }}>
            No promotion records found for the selected filters.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredPromotions.map(promotion => (
            <Card key={promotion.id} className="p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                {/* Left: Promotion Info */}
                <div className="flex items-start gap-4 flex-1">
                  <div className="text-4xl">🎓</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                        {promotion.academicYear} → {promotion.newAcademicYear}
                      </h3>
                      {promotion.successCount === promotion.totalStudents ? (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                          ✓ Success
                        </span>
                      ) : promotion.failureCount > 0 ? (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
                          ⚠ Partial
                        </span>
                      ) : null}
                    </div>
                    
                    <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                      Grades: {promotion.grades.join(', ')} • Executed by {promotion.executedByName || promotion.executedBy}
                    </p>
                    
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {new Date(promotion.executedAt).toLocaleString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>

                {/* Right: Stats */}
                <div className="flex items-center gap-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div 
                      className="p-3 rounded-lg text-center min-w-[80px]"
                      style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}
                    >
                      <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                        Total
                      </p>
                      <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                        {promotion.totalStudents}
                      </p>
                    </div>
                    <div 
                      className="p-3 rounded-lg text-center min-w-[80px]"
                      style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}
                    >
                      <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                        Promoted
                      </p>
                      <p className="text-lg font-bold text-green-600">
                        {promotion.promotedCount}
                      </p>
                    </div>
                    <div 
                      className="p-3 rounded-lg text-center min-w-[80px]"
                      style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}
                    >
                      <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                        Retained
                      </p>
                      <p className="text-lg font-bold text-orange-600">
                        {promotion.retainedCount}
                      </p>
                    </div>
                  </div>

                  {/* Expand/Collapse Button */}
                  <button
                    onClick={() => setExpandedId(expandedId === promotion.id ? null : promotion.id)}
                    className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <svg 
                      className={`w-5 h-5 transition-transform ${expandedId === promotion.id ? 'rotate-180' : ''}`}
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Expandable Details */}
              {expandedId === promotion.id && (
                <div className="mt-6 pt-6 border-t space-y-4" style={{ borderColor: 'var(--border-color)' }}>
                  {/* Criteria */}
                  {promotion.criteria && (
                    <div>
                      <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                        Promotion Criteria
                      </h4>
                      <div className="grid grid-cols-2 gap-3">
                        {promotion.criteria.minGPA !== undefined && (
                          <div 
                            className="p-3 rounded-lg"
                            style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}
                          >
                            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Minimum GPA</p>
                            <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{promotion.criteria.minGPA}%</p>
                          </div>
                        )}
                        {promotion.criteria.minAttendance !== undefined && (
                          <div 
                            className="p-3 rounded-lg"
                            style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}
                          >
                            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Minimum Attendance</p>
                            <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{promotion.criteria.minAttendance}%</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Execution Results */}
                  <div>
                    <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                      Execution Results
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div 
                        className="p-3 rounded-lg"
                        style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}
                      >
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Successful Operations</p>
                        <p className="text-lg font-bold text-green-600">{promotion.successCount}</p>
                      </div>
                      <div 
                        className="p-3 rounded-lg"
                        style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}
                      >
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Failed Operations</p>
                        <p className="text-lg font-bold text-red-600">{promotion.failureCount}</p>
                      </div>
                    </div>
                  </div>

                  {/* Errors */}
                  {promotion.errors && promotion.errors.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                        Errors Encountered ({promotion.errors.length})
                      </h4>
                      <div 
                        className="p-4 rounded-lg max-h-40 overflow-y-auto"
                        style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}
                      >
                        <ul className="text-sm space-y-1" style={{ color: 'var(--text-secondary)' }}>
                          {promotion.errors.map((error, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-red-600 mt-0.5">•</span>
                              <span>{error}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Actions Performed */}
                  <div 
                    className="p-4 rounded-lg"
                    style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}
                  >
                    <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                      Actions Performed
                    </h4>
                    <ul className="text-sm space-y-2" style={{ color: 'var(--text-secondary)' }}>
                      <li className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span>Archived {promotion.promotedCount} report cards as PDFs</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span>Archived payment records for all students</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span>Updated student grades and profiles</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span>Sent {promotion.totalStudents} notifications to students</span>
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default PromotionHistory;
