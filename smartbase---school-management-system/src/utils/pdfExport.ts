import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface GradeExportData {
  studentName: string;
  score: number | string;
  remarks?: string;
}

interface AttendanceExportData {
  studentName: string;
  status: string;
  date: string;
}

export const exportGradesToPDF = (
  grades: GradeExportData[],
  metadata: {
    schoolName: string;
    teacherName: string;
    subject: string;
    grade: number;
    period: string;
    date: string;
  }
) => {
  const doc = new jsPDF();
  
  // Add header
  doc.setFontSize(18);
  doc.text(metadata.schoolName, 14, 20);
  
  doc.setFontSize(14);
  doc.text('Master Gradesheet Report', 14, 30);
  
  doc.setFontSize(10);
  doc.text(`Teacher: ${metadata.teacherName}`, 14, 40);
  doc.text(`Subject: ${metadata.subject}`, 14, 46);
  doc.text(`Grade: ${metadata.grade}`, 14, 52);
  doc.text(`Period: ${metadata.period}`, 14, 58);
  doc.text(`Generated: ${metadata.date}`, 14, 64);
  
  // Calculate statistics
  const validGrades = grades.filter(g => g.score !== '' && typeof g.score === 'number');
  const scores = validGrades.map(g => Number(g.score));
  const average = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2) : 'N/A';
  const highest = scores.length > 0 ? Math.max(...scores) : 'N/A';
  const lowest = scores.length > 0 ? Math.min(...scores) : 'N/A';
  
  doc.text(`Statistics: Average: ${average}, Highest: ${highest}, Lowest: ${lowest}, Total Students: ${grades.length}`, 14, 70);
  
  // Add table
  autoTable(doc, {
    startY: 78,
    head: [['#', 'Student Name', 'Score', 'Remarks']],
    body: grades.map((grade, index) => [
      (index + 1).toString(),
      grade.studentName,
      grade.score.toString(),
      grade.remarks || '-'
    ]),
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 15 },
      1: { cellWidth: 70 },
      2: { cellWidth: 30 },
      3: { cellWidth: 65 }
    }
  });
  
  // Save PDF
  const filename = `Gradesheet_${metadata.subject}_Grade${metadata.grade}_${metadata.period}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
};

export const exportAttendanceToPDF = (
  attendance: AttendanceExportData[],
  metadata: {
    schoolName: string;
    teacherName: string;
    subject: string;
    grade: number;
    date: string;
    generatedDate: string;
  }
) => {
  const doc = new jsPDF();
  
  // Add header
  doc.setFontSize(18);
  doc.text(metadata.schoolName, 14, 20);
  
  doc.setFontSize(14);
  doc.text('Attendance Report', 14, 30);
  
  doc.setFontSize(10);
  doc.text(`Teacher: ${metadata.teacherName}`, 14, 40);
  doc.text(`Subject: ${metadata.subject}`, 14, 46);
  doc.text(`Grade: ${metadata.grade}`, 14, 52);
  doc.text(`Date: ${metadata.date}`, 14, 58);
  doc.text(`Generated: ${metadata.generatedDate}`, 14, 64);
  
  // Calculate statistics
  const present = attendance.filter(a => a.status === 'present').length;
  const absent = attendance.filter(a => a.status === 'absent').length;
  const late = attendance.filter(a => a.status === 'late').length;
  const excused = attendance.filter(a => a.status === 'excused').length;
  const total = attendance.length;
  const presentRate = total > 0 ? ((present / total) * 100).toFixed(1) : '0';
  
  doc.text(`Summary: Present: ${present}, Absent: ${absent}, Late: ${late}, Excused: ${excused}, Total: ${total}, Attendance Rate: ${presentRate}%`, 14, 70);
  
  // Add table
  autoTable(doc, {
    startY: 78,
    head: [['#', 'Student Name', 'Status']],
    body: attendance.map((record, index) => [
      (index + 1).toString(),
      record.studentName,
      record.status.toUpperCase()
    ]),
    theme: 'striped',
    headStyles: { fillColor: [16, 185, 129] },
    styles: { fontSize: 10 },
    columnStyles: {
      0: { cellWidth: 20 },
      1: { cellWidth: 120 },
      2: { cellWidth: 40 }
    },
    didParseCell: (data: any) => {
      // Color code status cells
      if (data.section === 'body' && data.column.index === 2) {
        const status = data.cell.text[0].toLowerCase();
        if (status === 'present') {
          data.cell.styles.textColor = [16, 185, 129];
        } else if (status === 'absent') {
          data.cell.styles.textColor = [239, 68, 68];
        } else if (status === 'late') {
          data.cell.styles.textColor = [251, 191, 36];
        } else if (status === 'excused') {
          data.cell.styles.textColor = [59, 130, 246];
        }
      }
    }
  });
  
  // Save PDF
  const filename = `Attendance_${metadata.subject}_Grade${metadata.grade}_${metadata.date}.pdf`;
  doc.save(filename);
};

export const exportAssignmentSubmissionsToPDF = (
  submissions: any[],
  metadata: {
    schoolName: string;
    assignmentTitle: string;
    subject: string;
    grade: number;
    dueDate: string;
    generatedDate: string;
  }
) => {
  const doc = new jsPDF();
  
  // Add header
  doc.setFontSize(18);
  doc.text(metadata.schoolName, 14, 20);
  
  doc.setFontSize(14);
  doc.text('Assignment Submissions Report', 14, 30);
  
  doc.setFontSize(10);
  doc.text(`Assignment: ${metadata.assignmentTitle}`, 14, 40);
  doc.text(`Subject: ${metadata.subject}`, 14, 46);
  doc.text(`Grade: ${metadata.grade}`, 14, 52);
  doc.text(`Due Date: ${metadata.dueDate}`, 14, 58);
  doc.text(`Generated: ${metadata.generatedDate}`, 14, 64);
  
  // Calculate statistics
  const submitted = submissions.filter(s => s.status !== 'pending').length;
  const graded = submissions.filter(s => s.status === 'graded' || s.status === 'returned').length;
  const avgGrade = submissions.filter(s => s.grade !== null && s.grade !== undefined)
    .reduce((acc, s, _, arr) => acc + (s.grade || 0) / arr.length, 0);
  
  doc.text(`Summary: Total: ${submissions.length}, Submitted: ${submitted}, Graded: ${graded}, Avg Grade: ${avgGrade.toFixed(1)}`, 14, 70);
  
  // Add table
  autoTable(doc, {
    startY: 78,
    head: [['#', 'Student Name', 'Status', 'Grade', 'Submitted']],
    body: submissions.map((sub, index) => [
      (index + 1).toString(),
      sub.studentName,
      sub.status.toUpperCase(),
      sub.grade !== null && sub.grade !== undefined ? sub.grade.toString() : '-',
      sub.submittedAt ? new Date(sub.submittedAt.seconds * 1000).toLocaleDateString() : '-'
    ]),
    theme: 'striped',
    headStyles: { fillColor: [147, 51, 234] },
    styles: { fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 15 },
      1: { cellWidth: 70 },
      2: { cellWidth: 35 },
      3: { cellWidth: 25 },
      4: { cellWidth: 35 }
    }
  });
  
  // Save PDF
  const filename = `Submissions_${metadata.assignmentTitle.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
};
