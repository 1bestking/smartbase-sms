import { PaperSize, CanvasElement, TableCell } from '../types/academics';

export const PAPER_SIZES: PaperSize[] = [
  { name: 'A4', width: 794, height: 1123 },
  { name: 'A3', width: 1123, height: 1587 },
  { name: 'A5', width: 559, height: 794 },
  { name: 'US Letter', width: 816, height: 1056 },
];

export const DEFAULT_FONTS = [
  { name: 'System Default', family: 'Inter, sans-serif' },
  { name: 'Arial', family: 'Arial, sans-serif' },
  { name: 'Helvetica', family: 'Helvetica, sans-serif' },
  { name: 'Times New Roman', family: 'Times New Roman, serif' },
  { name: 'Georgia', family: 'Georgia, serif' },
  { name: 'Courier New', family: 'Courier New, monospace' },
  { name: 'Verdana', family: 'Verdana, sans-serif' },
];

const createTableData = (data: string[][]): TableCell[][] => {
  return data.map(row => row.map(cell => ({ content: cell, rowspan: 1, colspan: 1 })));
};

export const INITIAL_GRADE_SHEET_TEMPLATE: CanvasElement[] = [
  {
    id: 'school_name', type: 'text', x: 217, y: 50, width: 360, height: 40,
    content: 'SMARTBASE ACADEMY', fontSize: 28, fontWeight: 700, color: '#1E293B', textAlign: 'center', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'school_motto', type: 'text', x: 217, y: 90, width: 360, height: 20,
    content: 'Excellence in Education', fontSize: 14, fontWeight: 400, color: '#475569', textAlign: 'center', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'sheet_title', type: 'text', x: 217, y: 140, width: 360, height: 30,
    content: 'GRADE SHEET', fontSize: 22, fontWeight: 600, color: '#1E293B', textAlign: 'center', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'term_info', type: 'text', x: 217, y: 170, width: 360, height: 20,
    content: 'First Term - 2024/2025', fontSize: 14, fontWeight: 400, color: '#475569', textAlign: 'center', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'student_info_header', type: 'text', x: 50, y: 220, width: 200, height: 20,
    content: 'Student Information', fontSize: 14, fontWeight: 600, color: '#1E293B', textAlign: 'left', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'student_name', type: 'text', x: 50, y: 250, width: 300, height: 20,
    content: 'Name: Alice Johnson', fontSize: 12, fontWeight: 400, color: '#334155', textAlign: 'left', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'published_date', type: 'text', x: 50, y: 270, width: 300, height: 20,
    content: 'Published: 1/20/2025', fontSize: 12, fontWeight: 400, color: '#334155', textAlign: 'left', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'student_id', type: 'text', x: 544, y: 250, width: 200, height: 20,
    content: 'ID: student-001', fontSize: 12, fontWeight: 400, color: '#334155', textAlign: 'right', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'grades_table', type: 'table', x: 50, y: 310, width: 694, height: 200,
    headerColor: '#3B82F6', headerTextColor: '#FFFFFF', borderColor: '#E2E8F0', fontSize: 12,
    data: createTableData([
      ['Subject', '1st Period\n(20%)', '2nd Period\n(20%)', '3rd Period\n(20%)', 'Final Exam\n(40%)', 'Total', 'Average', 'Grade'],
      ['Mathematics', '85', '90', '88', '92', '355', '88.8', 'A'],
      ['English', '78', '82', '85', '88', '333', '83.3', 'B+'],
      ['Science', '82', '86', '84', '90', '342', '85.5', 'A'],
      ['Social Studies', '75', '78', '80', '85', '318', '79.5', 'B'],
    ]),
    colWidths: [150, 80, 80, 80, 80, 70, 70, 70],
    rowHeights: [40, 40, 40, 40, 40],
  },
  {
    id: 'summary_header', type: 'text', x: 50, y: 530, width: 200, height: 20,
    content: 'Summary', fontSize: 14, fontWeight: 600, color: '#1E293B', textAlign: 'left', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'total_score', type: 'text', x: 50, y: 560, width: 200, height: 20,
    content: 'Total Score: 1348', fontSize: 12, fontWeight: 400, color: '#334155', textAlign: 'left', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'average_score', type: 'text', x: 300, y: 560, width: 200, height: 20,
    content: 'Average: 84.25%', fontSize: 12, fontWeight: 400, color: '#334155', textAlign: 'left', fontFamily: 'Inter, sans-serif'
  },
    {
    id: 'final_grade', type: 'text', x: 544, y: 560, width: 200, height: 20,
    content: 'Final Grade: A', fontSize: 12, fontWeight: 600, color: '#1E293B', textAlign: 'right', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'attendance', type: 'text', x: 50, y: 580, width: 300, height: 20,
    content: 'Attendance: 87/90 days (96.7%)', fontSize: 12, fontWeight: 400, color: '#334155', textAlign: 'left', fontFamily: 'Inter, sans-serif'
  },
    {
    id: 'remarks_header', type: 'text', x: 50, y: 620, width: 200, height: 20,
    content: 'Remarks', fontSize: 14, fontWeight: 600, color: '#1E293B', textAlign: 'left', fontFamily: 'Inter, sans-serif'
  },
    {
    id: 'remarks_content', type: 'text', x: 50, y: 650, width: 694, height: 40,
    content: 'Excellent performance throughout the term. Alice shows strong analytical skills and consistent effort in all subjects.', fontSize: 12, fontWeight: 400, color: '#334155', textAlign: 'left', fontFamily: 'Inter, sans-serif'
  },
  { id: 'sig_line_1', type: 'line', x: 50, y: 800, width: 180, height: 1, color: '#9CA3AF'},
  { id: 'sig_title_1', type: 'text', x: 50, y: 810, width: 180, height: 20, content: 'Principal', fontSize: 12, fontWeight: 400, color: '#475569', textAlign: 'center', fontFamily: 'Inter, sans-serif'},
  { id: 'sig_line_2', type: 'line', x: 307, y: 800, width: 180, height: 1, color: '#9CA3AF'},
  { id: 'sig_title_2', type: 'text', x: 307, y: 810, width: 180, height: 20, content: 'Class Teacher', fontSize: 12, fontWeight: 400, color: '#475569', textAlign: 'center', fontFamily: 'Inter, sans-serif'},
  { id: 'sig_line_3', type: 'line', x: 564, y: 800, width: 180, height: 1, color: '#9CA3AF'},
  { id: 'sig_title_3', type: 'text', x: 564, y: 810, width: 180, height: 20, content: 'Registrar', fontSize: 12, fontWeight: 400, color: '#475569', textAlign: 'center', fontFamily: 'Inter, sans-serif'},
  {
    id: 'qr_code', type: 'qr', x: 624, y: 850, width: 120, height: 120,
    data: 'https://example.com/verify/student-001'
  },
  { id: 'qr_text', type: 'text', x: 624, y: 975, width: 120, height: 20, content: 'Scan QR to verify authenticity', fontSize: 10, fontWeight: 400, color: '#475569', textAlign: 'center', fontFamily: 'Inter, sans-serif'},
  { id: 'pin_text', type: 'text', x: 624, y: 990, width: 120, height: 20, content: 'PIN: ABC12345', fontSize: 10, fontWeight: 600, color: '#1E293B', textAlign: 'center', fontFamily: 'Inter, sans-serif'},
  { id: 'footer_text', type: 'text', x: 50, y: 1050, width: 694, height: 20, content: 'This document is digitally verified. Any modification voids its authenticity.', fontSize: 10, fontWeight: 400, color: '#9CA3AF', textAlign: 'center', fontFamily: 'Inter, sans-serif'}
];


export const INITIAL_MASTER_SHEET_TEMPLATE: CanvasElement[] = [
  {
    id: 'master_title', type: 'text', x: 50, y: 50, width: 694, height: 40,
    content: 'MASTER GRADE INPUT SHEET', fontSize: 28, fontWeight: 700, color: '#1E293B', textAlign: 'center', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'master_term', type: 'text', x: 50, y: 90, width: 694, height: 20,
    content: 'First Term - 2024/2025', fontSize: 14, fontWeight: 400, color: '#475569', textAlign: 'center', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'master_teacher', type: 'text', x: 50, y: 130, width: 300, height: 20,
    content: 'Teacher: {teacher_name}', fontSize: 12, fontWeight: 600, color: '#334155', textAlign: 'left', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'master_subject', type: 'text', x: 444, y: 130, width: 300, height: 20,
    content: 'Subject: {subject_name}', fontSize: 12, fontWeight: 600, color: '#334155', textAlign: 'right', fontFamily: 'Inter, sans-serif'
  },
  {
    id: 'master_table', type: 'table', x: 50, y: 170, width: 694, height: 520,
    headerColor: '#10B981', headerTextColor: '#FFFFFF', borderColor: '#E2E8F0', fontSize: 12,
    data: createTableData([
      ['Student ID', 'Student Name', '1st Period (20%)', '2nd Period (20%)', '3rd Period (20%)', 'Final Exam (40%)', 'Comments'],
      ['student-001', 'Alice Johnson', '', '', '', '', ''],
      ['student-002', 'Bob Williams', '', '', '', '', ''],
      ['student-003', 'Charlie Brown', '', '', '', '', ''],
      ['student-004', 'Diana Miller', '', '', '', '', ''],
      ['student-005', 'Ethan Davis', '', '', '', '', ''],
      ['', '', '', '', '', '', ''],
      ['', '', '', '', '', '', ''],
      ['', '', '', '', '', '', ''],
      ['', '', '', '', '', '', ''],
      ['', '', '', '', '', '', ''],
      ['', '', '', '', '', '', ''],
      ['', '', '', '', '', '', ''],
    ]),
    colWidths: [100, 150, 80, 80, 80, 80, 124],
    rowHeights: Array(13).fill(40),
  },
];