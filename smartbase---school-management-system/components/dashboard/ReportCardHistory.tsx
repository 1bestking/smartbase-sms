import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../../src/config/firebase';

interface ArchivedReportCard {
  id: string;
  studentId: string;
  studentName: string;
  academicYear: string;
  grade: number;
  archivedAt: any;
  pdfUrl: string;
  fileName: string;
  gpa: number;
  attendance: number;
}

interface ReportCardHistoryProps {
  currentUser: User;
}

export const ReportCardHistory: React.FC<ReportCardHistoryProps> = ({ currentUser }) => {
  const [reportCards, setReportCards] = useState<ArchivedReportCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    loadArchivedReportCards();
  }, [currentUser.schoolId, currentUser.id]);

  const loadArchivedReportCards = async () => {
    if (!currentUser.schoolId) return;

    setLoading(true);
    try {
      const archivedRef = collection(db, 'schools', currentUser.schoolId, 'archivedReportCards');
      const q = query(
        archivedRef,
        where('studentId', '==', currentUser.id),
        orderBy('archivedAt', 'desc')
      );

      const snapshot = await getDocs(q);
      const cards: ArchivedReportCard[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as ArchivedReportCard));

      setReportCards(cards);
    } catch (error) {
      console.error('Error loading archived report cards:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (card: ArchivedReportCard) => {
    setDownloadingId(card.id);
    try {
      // Create a temporary link and trigger download
      const link = document.createElement('a');
      link.href = card.pdfUrl;
      link.download = card.fileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading report card:', error);
      alert('Failed to download report card');
    } finally {
      setDownloadingId(null);
    }
  };

  // Get unique years and grades for filtering
  const years = Array.from(new Set(reportCards.map(r => r.academicYear))).sort().reverse();
  const grades = Array.from(new Set(reportCards.map(r => r.grade))).sort((a, b) => a - b);

  // Filter report cards
  const filteredCards = reportCards.filter(card => {
    if (selectedYear !== 'all' && card.academicYear !== selectedYear) return false;
    if (selectedGrade !== null && card.grade !== selectedGrade) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (reportCards.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="text-6xl mb-4">📄</div>
        <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          No Archived Report Cards
        </h3>
        <p style={{ color: 'var(--text-secondary)' }}>
          Your previous report cards will appear here once you are promoted to a new grade.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Report Cards History
        </h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          View and download your archived report cards from previous academic years
        </p>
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
              {grades.map(grade => (
                <option key={grade} value={grade}>Grade {grade}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Report Cards Grid */}
      {filteredCards.length === 0 ? (
        <Card className="p-12 text-center">
          <p style={{ color: 'var(--text-secondary)' }}>
            No report cards found for the selected filters.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCards.map(card => (
            <Card key={card.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex flex-col h-full">
                {/* Icon and Title */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-4xl">📄</div>
                  <div className="flex-1">
                    <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>
                      Grade {card.grade}
                    </h3>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {card.academicYear}
                    </p>
                  </div>
                </div>

                {/* Performance Stats */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div 
                    className="p-3 rounded-lg text-center"
                    style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}
                  >
                    <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                      GPA
                    </p>
                    <p className="text-lg font-bold text-green-600">
                      {card.gpa.toFixed(1)}%
                    </p>
                  </div>
                  <div 
                    className="p-3 rounded-lg text-center"
                    style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}
                  >
                    <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Attendance
                    </p>
                    <p className="text-lg font-bold text-blue-600">
                      {card.attendance.toFixed(0)}%
                    </p>
                  </div>
                </div>

                {/* Archive Date */}
                <p className="text-xs mb-4" style={{ color: 'var(--text-secondary)' }}>
                  Archived on {card.archivedAt?.toDate ? card.archivedAt.toDate().toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  }) : 'N/A'}
                </p>

                {/* Actions */}
                <div className="mt-auto flex gap-2">
                  <Button
                    onClick={() => handleDownload(card)}
                    disabled={downloadingId === card.id}
                    className="flex-1"
                    size="sm"
                  >
                    {downloadingId === card.id ? (
                      <>
                        <Spinner size="sm" className="mr-2" />
                        Downloading...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Download PDF
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={() => window.open(card.pdfUrl, '_blank')}
                    variant="secondary"
                    size="sm"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReportCardHistory;
