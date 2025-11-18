import { db, storage } from '../src/config/firebase';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  writeBatch,
  query,
  where,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export interface PromotionCriteria {
  minGPA?: number;
  minAttendance?: number;
  customRules?: string[];
}

export interface StudentPromotionData {
  studentId: string;
  studentName: string;
  currentGrade: number;
  gpa: number;
  attendance: number;
  shouldPromote: boolean;
  manualOverride?: boolean;
  reason?: string;
}

export interface PromotionExecution {
  schoolId: string;
  academicYear: string;
  newAcademicYear: string;
  executedBy: string;
  students: StudentPromotionData[];
  notificationMessage: {
    promoted: string;
    retained: string;
  };
}

/**
 * Generate PDF from report card canvas element
 */
export const generateReportCardPDF = async (
  canvasElement: HTMLElement,
  studentName: string,
  academicYear: string,
  grade: number
): Promise<Blob> => {
  try {
    // Convert canvas to image
    const canvas = await html2canvas(canvasElement, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff'
    });

    // Create PDF
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'px',
      format: [canvas.width, canvas.height]
    });

    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
    
    // Add metadata
    pdf.setProperties({
      title: `Report Card - ${studentName} - Grade ${grade}`,
      subject: `Academic Year ${academicYear}`,
      author: 'SmartBase School Management',
      keywords: 'report card, grades, academic',
      creator: 'SmartBase'
    });

    return pdf.output('blob');
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate report card PDF');
  }
};

/**
 * Archive report card to Firebase Storage and Firestore
 */
export const archiveReportCard = async (
  studentId: string,
  schoolId: string,
  academicYear: string,
  grade: number,
  pdfBlob: Blob,
  reportCardData: any
): Promise<string> => {
  try {
    // Upload PDF to Firebase Storage
    // Replace slash in academic year for valid file name
    const sanitizedYear = academicYear.replace(/\//g, '-');
    const fileName = `${studentId}_${sanitizedYear}_grade${grade}.pdf`;
    const storageRef = ref(storage, `reportCards/archives/${schoolId}/${studentId}/${fileName}`);
    
    await uploadBytes(storageRef, pdfBlob);
    const pdfUrl = await getDownloadURL(storageRef);

    // Save metadata to Firestore (reuse sanitizedYear from above)
    const archiveRef = doc(
      db,
      'schools',
      schoolId,
      'archivedReportCards',
      `${studentId}_${sanitizedYear}`
    );

    await setDoc(archiveRef, {
      studentId,
      academicYear,
      grade,
      pdfUrl,
      reportCardData,
      archivedAt: serverTimestamp(),
      fileName
    });

    console.log(`✅ Archived report card for student ${studentId}`);
    return pdfUrl;
  } catch (error) {
    console.error('Error archiving report card:', error);
    throw new Error('Failed to archive report card');
  }
};

/**
 * Archive payment records for a student
 */
export const archivePaymentRecords = async (
  studentId: string,
  schoolId: string,
  academicYear: string,
  grade: number
): Promise<void> => {
  try {
    // Get current payment data from root payments collection
    // Query for payments where studentId matches
    const paymentsQuery = query(
      collection(db, 'payments'),
      where('studentId', '==', studentId),
      where('schoolId', '==', schoolId)
    );
    
    const paymentsSnap = await getDocs(paymentsQuery);

    if (paymentsSnap.empty) {
      console.log(`No payment records found for student ${studentId}`);
      return;
    }

    // Process all payment records for this student
    const batch = writeBatch(db);
    const allTransactions: any[] = [];
    let totalPaid = 0;
    let balance = 0;

    paymentsSnap.forEach((paymentDoc) => {
      const paymentData = paymentDoc.data();
      totalPaid += paymentData.totalPaid || 0;
      balance += paymentData.balance || 0;
      
      if (paymentData.transactions) {
        allTransactions.push(...paymentData.transactions);
      }
    });

    // Archive to payment history
    // Replace slash in academic year for valid document ID
    const sanitizedYear = academicYear.replace(/\//g, '-');
    const historyRef = doc(
      db,
      'schools',
      schoolId,
      'paymentHistory',
      `${studentId}_${sanitizedYear}`
    );

    await setDoc(historyRef, {
      studentId,
      schoolId,
      academicYear,
      grade,
      totalPaid,
      balance,
      transactions: allTransactions,
      archivedAt: serverTimestamp()
    });

    // Reset each payment document
    const newAcademicYear = academicYear.split('/')[1] + '/' + (parseInt(academicYear.split('/')[1]) + 1);
    
    for (const paymentDoc of paymentsSnap.docs) {
      batch.update(paymentDoc.ref, {
        academicYear: newAcademicYear,
        totalDue: 0,
        totalPaid: 0,
        balance: 0,
        transactions: [],
        lastResetAt: serverTimestamp()
      });
    }
    
    await batch.commit();

    console.log(`✅ Archived payments for student ${studentId}`);
  } catch (error) {
    console.error('Error archiving payments:', error);
    throw new Error('Failed to archive payment records');
  }
};

/**
 * Send promotion notification to student
 */
export const sendPromotionNotification = async (
  studentId: string,
  schoolId: string,
  promoted: boolean,
  oldGrade: number,
  newGrade: number,
  message: string,
  gpa?: number,
  attendance?: number
): Promise<void> => {
  try {
    const notificationRef = doc(collection(db, 'notifications'));
    
    await setDoc(notificationRef, {
      userId: studentId,
      schoolId,
      type: promoted ? 'promotion' : 'retention',
      title: promoted ? '🎉 Congratulations! You\'ve Been Promoted' : '📢 Academic Year Update',
      message: message
        .replace('{oldGrade}', oldGrade.toString())
        .replace('{newGrade}', newGrade.toString())
        .replace('{gpa}', gpa?.toFixed(1) || 'N/A')
        .replace('{attendance}', attendance?.toFixed(0) || 'N/A'),
      read: false,
      createdAt: serverTimestamp(),
      data: {
        promoted,
        oldGrade,
        newGrade,
        gpa,
        attendance
      }
    });

    console.log(`✅ Sent ${promoted ? 'promotion' : 'retention'} notification to student ${studentId}`);
  } catch (error) {
    console.error('Error sending notification:', error);
    throw new Error('Failed to send notification');
  }
};

/**
 * Update student profile with new grade
 */
export const updateStudentGrade = async (
  studentId: string,
  schoolId: string,
  newGrade: number,
  oldGrade: number,
  newAcademicYear: string,
  promoted: boolean
): Promise<void> => {
  try {
    const studentRef = doc(db, 'users', studentId);
    
    await updateDoc(studentRef, {
      grade: newGrade,
      academicYear: newAcademicYear,
      promotedAt: serverTimestamp(),
      promotedFrom: oldGrade,
      promotionStatus: promoted ? 'promoted' : 'retained',
      lastUpdated: serverTimestamp()
    });

    console.log(`✅ Updated student ${studentId} to grade ${newGrade}`);
  } catch (error) {
    console.error('Error updating student grade:', error);
    throw new Error('Failed to update student grade');
  }
};

/**
 * Archive current report card data
 */
export const archiveStudentReportCard = async (
  studentId: string,
  schoolId: string,
  academicYear: string
): Promise<void> => {
  try {
    const reportCardRef = doc(db, 'studentReportCards', `${schoolId}_${studentId}`);
    const reportCardSnap = await getDoc(reportCardRef);

    if (!reportCardSnap.exists()) {
      console.log(`No report card found for student ${studentId}`);
      return;
    }

    const reportCardData = reportCardSnap.data();

    // Save snapshot to archives
    // Replace slash in academic year for valid document ID
    const sanitizedYear = academicYear.replace(/\//g, '-');
    const archiveRef = doc(
      db,
      'schools',
      schoolId,
      'reportCardSnapshots',
      `${studentId}_${sanitizedYear}`
    );

    await setDoc(archiveRef, {
      ...reportCardData,
      archivedAt: serverTimestamp(),
      originalAcademicYear: academicYear
    });

    console.log(`✅ Archived report card data for student ${studentId}`);
  } catch (error) {
    console.error('Error archiving report card data:', error);
    // Don't throw - this is not critical
  }
};

/**
 * Execute full promotion for selected students
 */
export const executePromotion = async (
  execution: PromotionExecution,
  onProgress?: (current: number, total: number, studentName: string) => void
): Promise<{
  success: number;
  failed: number;
  errors: string[];
}> => {
  const batch = writeBatch(db);
  const errors: string[] = [];
  let successCount = 0;
  let failedCount = 0;

  console.log('🚀 Starting promotion execution...');
  console.log(`📊 Total students: ${execution.students.length}`);

  for (let i = 0; i < execution.students.length; i++) {
    const student = execution.students[i];
    
    try {
      onProgress?.(i + 1, execution.students.length, student.studentName);

      const newGrade = student.shouldPromote ? student.currentGrade + 1 : student.currentGrade;

      // Archive payment records
      await archivePaymentRecords(
        student.studentId,
        execution.schoolId,
        execution.academicYear,
        student.currentGrade
      );

      // Archive report card data
      await archiveStudentReportCard(
        student.studentId,
        execution.schoolId,
        execution.academicYear
      );

      // Update student grade
      await updateStudentGrade(
        student.studentId,
        execution.schoolId,
        newGrade,
        student.currentGrade,
        execution.newAcademicYear,
        student.shouldPromote
      );

      // Send notification
      const message = student.shouldPromote 
        ? execution.notificationMessage.promoted
        : execution.notificationMessage.retained;

      await sendPromotionNotification(
        student.studentId,
        execution.schoolId,
        student.shouldPromote,
        student.currentGrade,
        newGrade,
        message,
        student.gpa,
        student.attendance
      );

      successCount++;
      console.log(`✅ Processed student ${i + 1}/${execution.students.length}: ${student.studentName}`);
    } catch (error: any) {
      failedCount++;
      const errorMsg = `Failed to process ${student.studentName}: ${error.message}`;
      errors.push(errorMsg);
      console.error(`❌ ${errorMsg}`);
    }
  }

  // Save promotion history with complete audit trail
  try {
    const historyRef = doc(collection(db, 'schools', execution.schoolId, 'promotionHistory'));
    
    // Get unique grades from students
    const grades = Array.from(new Set(execution.students.map(s => s.currentGrade)));
    
    // Get executor name
    let executedByName = 'Unknown';
    try {
      const executorRef = doc(db, 'users', execution.executedBy);
      const executorSnap = await getDoc(executorRef);
      if (executorSnap.exists()) {
        const executorData = executorSnap.data();
        executedByName = executorData.name || `${executorData.firstName} ${executorData.lastName}`;
      }
    } catch (err) {
      console.error('Could not fetch executor name:', err);
    }
    
    await setDoc(historyRef, {
      schoolId: execution.schoolId,
      academicYear: execution.academicYear,
      newAcademicYear: execution.newAcademicYear,
      executedAt: new Date().toISOString(),
      executedBy: execution.executedBy,
      executedByName,
      totalStudents: execution.students.length,
      promotedCount: execution.students.filter(s => s.shouldPromote).length,
      retainedCount: execution.students.filter(s => !s.shouldPromote).length,
      successCount,
      failureCount: failedCount,
      grades: grades.sort((a, b) => a - b),
      errors: errors.length > 0 ? errors : [],
      timestamp: serverTimestamp()
    });
    
    console.log('✅ Promotion history saved to audit trail');
  } catch (error) {
    console.error('Error saving promotion history:', error);
  }

  console.log('✅ Promotion execution complete!');
  console.log(`📈 Success: ${successCount}, Failed: ${failedCount}`);

  return { success: successCount, failed: failedCount, errors };
};

/**
 * Get students by grade for promotion
 */
export const getStudentsByGrade = async (
  schoolId: string,
  grade: number,
  academicYear: string
): Promise<StudentPromotionData[]> => {
  try {
    const usersRef = collection(db, 'users');
    const q = query(
      usersRef,
      where('schoolId', '==', schoolId),
      where('grade', '==', grade),
      where('role', '==', 'student')
    );

    const snapshot = await getDocs(q);
    const students: StudentPromotionData[] = [];

    for (const docSnap of snapshot.docs) {
      const data = docSnap.data();
      
      // Get student's GPA and attendance (you may need to adjust based on your data structure)
      const gpa = data.gpa || 0;
      const attendance = data.attendanceRate || 0;

      students.push({
        studentId: docSnap.id,
        studentName: data.name || `${data.firstName} ${data.lastName}`,
        currentGrade: grade,
        gpa,
        attendance,
        shouldPromote: true, // Default, can be changed by admin
        reason: ''
      });
    }

    console.log(`✅ Found ${students.length} students in grade ${grade}`);
    return students;
  } catch (error) {
    console.error('Error fetching students:', error);
    throw new Error('Failed to fetch students');
  }
};

/**
 * Apply automatic promotion criteria
 */
export const applyPromotionCriteria = (
  students: StudentPromotionData[],
  criteria: PromotionCriteria
): StudentPromotionData[] => {
  return students.map(student => {
    let shouldPromote = true;
    let reason = '';

    if (criteria.minGPA && student.gpa < criteria.minGPA) {
      shouldPromote = false;
      reason += `GPA below minimum (${criteria.minGPA}%). `;
    }

    if (criteria.minAttendance && student.attendance < criteria.minAttendance) {
      shouldPromote = false;
      reason += `Attendance below minimum (${criteria.minAttendance}%). `;
    }

    return {
      ...student,
      shouldPromote: student.manualOverride !== undefined ? student.shouldPromote : shouldPromote,
      reason: reason || 'Meets promotion criteria'
    };
  });
};
