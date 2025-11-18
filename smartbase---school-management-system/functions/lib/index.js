"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateReportCard = exports.updateAllTeachersWithDefaults = exports.updateSchoolUser = exports.deleteSchoolUser = exports.toggleUserStatus = exports.createSchoolUser = exports.createSchoolAdmin = exports.setUserRole = exports.ensureCustomClaims = exports.sendBulkNotifications = exports.updateStudentGPA = exports.onSchoolCreated = exports.onUserDeleted = exports.cleanupTempFiles = exports.sendPaymentReminders = exports.onAttendanceMarked = exports.onAssignmentCreated = exports.onGradeCreated = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
// Initialize Firebase Admin
admin.initializeApp();
const db = admin.firestore();
// ============================================
// HELPER FUNCTIONS
// ============================================
/**
 * Get the current academic year in format "2024-2025"
 */
const getCurrentAcademicYear = () => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    // Academic year typically starts in August/September
    if (currentMonth >= 7) { // August or later
        return `${currentYear}-${currentYear + 1}`;
    }
    else {
        return `${currentYear - 1}-${currentYear}`;
    }
};
// ============================================
// NOTIFICATION TRIGGERS
// ============================================
/**
 * Send notification when a new grade is posted
 */
exports.onGradeCreated = functions.firestore
    .document('grades/{gradeId}')
    .onCreate(async (snapshot, context) => {
    const grade = snapshot.data();
    const studentId = grade.studentId;
    const subject = grade.subject;
    const gradeValue = grade.grade;
    try {
        // Create notification for student
        await db.collection('notifications').add({
            userId: studentId,
            type: 'grade',
            title: `New Grade Posted: ${subject}`,
            message: `Your grade for ${subject} is ${gradeValue}%`,
            isRead: false,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            link: `/grades`,
            data: {
                gradeId: context.params.gradeId,
                subject,
                grade: gradeValue
            }
        });
        // Get student's parents
        const studentDoc = await db.collection('users').doc(studentId).get();
        const student = studentDoc.data();
        if ((student === null || student === void 0 ? void 0 : student.parentIds) && student.parentIds.length > 0) {
            const batch = db.batch();
            student.parentIds.forEach((parentId) => {
                const notificationRef = db.collection('notifications').doc();
                batch.set(notificationRef, {
                    userId: parentId,
                    type: 'grade',
                    title: `Grade Posted for ${student.name}`,
                    message: `${student.name}'s grade for ${subject} is ${gradeValue}%`,
                    isRead: false,
                    createdAt: admin.firestore.FieldValue.serverTimestamp(),
                    link: `/grades`,
                    data: {
                        gradeId: context.params.gradeId,
                        studentId,
                        subject,
                        grade: gradeValue
                    }
                });
            });
            await batch.commit();
        }
        console.log(`Notifications sent for grade ${context.params.gradeId}`);
    }
    catch (error) {
        console.error('Error sending grade notification:', error);
    }
});
/**
 * Send notification when a new assignment is created
 */
exports.onAssignmentCreated = functions.firestore
    .document('assignments/{assignmentId}')
    .onCreate(async (snapshot, context) => {
    const assignment = snapshot.data();
    const classId = assignment.classId;
    const title = assignment.title;
    const dueDate = assignment.dueDate;
    try {
        // Get all students in the class
        const studentsSnapshot = await db.collection('users')
            .where('classId', '==', classId)
            .where('role', '==', 'student')
            .get();
        if (studentsSnapshot.empty) {
            console.log('No students found in class:', classId);
            return;
        }
        // Batch write notifications (500 limit per batch)
        const batches = [];
        let currentBatch = db.batch();
        let operationCount = 0;
        studentsSnapshot.forEach((studentDoc) => {
            const notificationRef = db.collection('notifications').doc();
            currentBatch.set(notificationRef, {
                userId: studentDoc.id,
                type: 'assignment',
                title: `New Assignment: ${title}`,
                message: `Due date: ${dueDate}`,
                isRead: false,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                link: `/assignments`,
                data: {
                    assignmentId: context.params.assignmentId,
                    title,
                    dueDate
                }
            });
            operationCount++;
            // Commit batch every 400 operations (safe margin)
            if (operationCount === 400) {
                batches.push(currentBatch.commit());
                currentBatch = db.batch();
                operationCount = 0;
            }
        });
        // Commit remaining operations
        if (operationCount > 0) {
            batches.push(currentBatch.commit());
        }
        await Promise.all(batches);
        console.log(`Notifications sent for assignment ${context.params.assignmentId}`);
    }
    catch (error) {
        console.error('Error sending assignment notification:', error);
    }
});
/**
 * Send notification when attendance is marked absent
 */
exports.onAttendanceMarked = functions.firestore
    .document('attendance/{attendanceId}')
    .onCreate(async (snapshot, context) => {
    const attendance = snapshot.data();
    // Only notify if absent
    if (attendance.status !== 'Absent') {
        return;
    }
    const studentId = attendance.studentId;
    const date = attendance.date;
    const subject = attendance.subject || 'class';
    try {
        // Notify student
        await db.collection('notifications').add({
            userId: studentId,
            type: 'attendance',
            title: 'Absence Recorded',
            message: `You were marked absent for ${subject} on ${date}`,
            isRead: false,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            link: `/attendance`,
            data: {
                attendanceId: context.params.attendanceId,
                date,
                subject
            }
        });
        // Get student's parents and notify them
        const studentDoc = await db.collection('users').doc(studentId).get();
        const student = studentDoc.data();
        if ((student === null || student === void 0 ? void 0 : student.parentIds) && student.parentIds.length > 0) {
            const batch = db.batch();
            student.parentIds.forEach((parentId) => {
                const notificationRef = db.collection('notifications').doc();
                batch.set(notificationRef, {
                    userId: parentId,
                    type: 'attendance',
                    title: `${student.name} Absent`,
                    message: `${student.name} was marked absent for ${subject} on ${date}`,
                    isRead: false,
                    createdAt: admin.firestore.FieldValue.serverTimestamp(),
                    link: `/attendance`,
                    data: {
                        attendanceId: context.params.attendanceId,
                        studentId,
                        date,
                        subject
                    }
                });
            });
            await batch.commit();
        }
        console.log(`Absence notifications sent for ${context.params.attendanceId}`);
    }
    catch (error) {
        console.error('Error sending attendance notification:', error);
    }
});
// ============================================
// SCHEDULED FUNCTIONS
// ============================================
/**
 * Send payment reminders for overdue payments (runs daily)
 */
exports.sendPaymentReminders = functions.pubsub
    .schedule('every day 09:00')
    .timeZone('America/New_York')
    .onRun(async (context) => {
    console.log('Running payment reminder function');
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        // Get overdue payments
        const overduePayments = await db.collection('payments')
            .where('status', '==', 'pending')
            .where('dueDate', '<', today.toISOString())
            .get();
        if (overduePayments.empty) {
            console.log('No overdue payments found');
            return;
        }
        const batch = db.batch();
        let count = 0;
        for (const paymentDoc of overduePayments.docs) {
            const payment = paymentDoc.data();
            const studentId = payment.studentId;
            const amount = payment.amount;
            const dueDate = payment.dueDate;
            // Create notification
            const notificationRef = db.collection('notifications').doc();
            batch.set(notificationRef, {
                userId: studentId,
                type: 'payment',
                title: 'Payment Overdue',
                message: `Payment of $${amount} was due on ${dueDate}`,
                isRead: false,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                link: `/payments`,
                data: {
                    paymentId: paymentDoc.id,
                    amount,
                    dueDate
                }
            });
            count++;
            // Commit every 400 operations
            if (count % 400 === 0) {
                await batch.commit();
            }
        }
        // Commit remaining
        if (count % 400 !== 0) {
            await batch.commit();
        }
        console.log(`Sent ${count} payment reminder notifications`);
    }
    catch (error) {
        console.error('Error sending payment reminders:', error);
    }
});
/**
 * Clean up temporary files older than 24 hours (runs daily)
 */
exports.cleanupTempFiles = functions.pubsub
    .schedule('every day 03:00')
    .timeZone('America/New_York')
    .onRun(async (context) => {
    console.log('Running temp file cleanup function');
    try {
        const bucket = admin.storage().bucket();
        const twentyFourHoursAgo = Date.now() - (24 * 60 * 60 * 1000);
        // List all files in temp folder
        const [files] = await bucket.getFiles({ prefix: 'temp/' });
        let deleteCount = 0;
        for (const file of files) {
            const [metadata] = await file.getMetadata();
            const createdTime = metadata.timeCreated ? new Date(metadata.timeCreated).getTime() : Date.now();
            if (createdTime < twentyFourHoursAgo) {
                await file.delete();
                deleteCount++;
            }
        }
        console.log(`Deleted ${deleteCount} temporary files`);
    }
    catch (error) {
        console.error('Error cleaning up temp files:', error);
    }
});
// ============================================
// AUDIT LOG TRIGGERS
// ============================================
/**
 * Create audit log when admin performs critical action
 */
exports.onUserDeleted = functions.firestore
    .document('users/{userId}')
    .onDelete(async (snapshot, context) => {
    const deletedUser = snapshot.data();
    try {
        await db.collection('audit_logs').add({
            action: 'USER_DELETED',
            targetUserId: context.params.userId,
            targetUserName: deletedUser.name,
            targetUserRole: deletedUser.role,
            schoolId: deletedUser.schoolId,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            metadata: {
                email: deletedUser.email,
                grade: deletedUser.grade
            }
        });
        console.log(`Audit log created for user deletion: ${context.params.userId}`);
    }
    catch (error) {
        console.error('Error creating audit log:', error);
    }
});
/**
 * Create audit log when school is created
 */
exports.onSchoolCreated = functions.firestore
    .document('schools/{schoolId}')
    .onCreate(async (snapshot, context) => {
    const school = snapshot.data();
    try {
        await db.collection('audit_logs').add({
            action: 'SCHOOL_CREATED',
            schoolId: context.params.schoolId,
            schoolName: school.name,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            metadata: {
                address: school.address,
                adminId: school.adminId
            }
        });
        console.log(`Audit log created for school creation: ${context.params.schoolId}`);
    }
    catch (error) {
        console.error('Error creating audit log:', error);
    }
});
// ============================================
// AGGREGATION FUNCTIONS
// ============================================
/**
 * Calculate and update student GPA when grades change
 */
exports.updateStudentGPA = functions.firestore
    .document('grades/{gradeId}')
    .onWrite(async (change, context) => {
    const grade = change.after.exists ? change.after.data() : null;
    if (!grade)
        return; // Grade was deleted
    const studentId = grade.studentId;
    const academicYear = grade.academicYear;
    try {
        // Get all grades for this student in this academic year
        const gradesSnapshot = await db.collection('grades')
            .where('studentId', '==', studentId)
            .where('academicYear', '==', academicYear)
            .get();
        if (gradesSnapshot.empty)
            return;
        let totalGrade = 0;
        let count = 0;
        gradesSnapshot.forEach((doc) => {
            const gradeData = doc.data();
            if (gradeData.grade) {
                totalGrade += gradeData.grade;
                count++;
            }
        });
        const gpa = count > 0 ? (totalGrade / count).toFixed(2) : 0;
        // Update or create GPA record
        await db.collection('users').doc(studentId).update({
            [`gpa.${academicYear}`]: parseFloat(gpa),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        console.log(`Updated GPA for student ${studentId}: ${gpa}`);
    }
    catch (error) {
        console.error('Error updating student GPA:', error);
    }
});
// ============================================
// HTTP CALLABLE FUNCTIONS
// ============================================
/**
 * Bulk send notifications (callable from client)
 */
exports.sendBulkNotifications = functions.https.onCall(async (data, context) => {
    // Verify authentication
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }
    // Verify admin role
    const callerRole = context.auth.token.role;
    if (!['admin', 'superAdmin', 'teacher'].includes(callerRole)) {
        throw new functions.https.HttpsError('permission-denied', 'Insufficient permissions');
    }
    const { userIds, type, title, message, link, notificationData } = data;
    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
        throw new functions.https.HttpsError('invalid-argument', 'userIds must be a non-empty array');
    }
    try {
        const batches = [];
        let currentBatch = db.batch();
        let operationCount = 0;
        userIds.forEach((userId) => {
            const notificationRef = db.collection('notifications').doc();
            currentBatch.set(notificationRef, {
                userId,
                type: type || 'general',
                title,
                message,
                isRead: false,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                link: link || null,
                data: notificationData || null
            });
            operationCount++;
            if (operationCount === 400) {
                batches.push(currentBatch.commit());
                currentBatch = db.batch();
                operationCount = 0;
            }
        });
        if (operationCount > 0) {
            batches.push(currentBatch.commit());
        }
        await Promise.all(batches);
        return { success: true, count: userIds.length };
    }
    catch (error) {
        console.error('Error sending bulk notifications:', error);
        throw new functions.https.HttpsError('internal', 'Failed to send notifications');
    }
});
/**
 * Ensure user has custom claims set
 * Called automatically after user signs in
 */
exports.ensureCustomClaims = functions.https.onCall(async (data, context) => {
    // Must be authenticated
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }
    const userId = context.auth.uid;
    try {
        // Get user data from Firestore
        const userDoc = await db.collection('users').doc(userId).get();
        if (!userDoc.exists) {
            throw new functions.https.HttpsError('not-found', 'User document not found in Firestore');
        }
        const userData = userDoc.data();
        if (!userData) {
            throw new functions.https.HttpsError('not-found', 'User data is empty');
        }
        // Prepare custom claims
        const customClaims = {
            role: userData.role,
            schoolId: userData.schoolId || null
        };
        // If role is superAdmin, set the superAdmin claim to true
        if (userData.role === 'superAdmin') {
            customClaims.superAdmin = true;
        }
        // Set custom claims
        await admin.auth().setCustomUserClaims(userId, customClaims);
        console.log(`✅ Custom claims set for user ${userData.email}:`, customClaims);
        return {
            success: true,
            claims: customClaims,
            message: 'Custom claims set successfully'
        };
    }
    catch (error) {
        console.error('Error setting custom claims:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});
/**
 * Set user role and custom claims
 * This allows creating the first super admin or setting roles for other users
 */
exports.setUserRole = functions.https.onCall(async (data, context) => {
    const { email, role, schoolId, isFirstSuperAdmin } = data;
    // Allow first super admin creation without authentication
    if (!isFirstSuperAdmin) {
        // Verify authentication
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
        }
        // Only super admins can set roles
        if (context.auth.token.role !== 'superAdmin') {
            throw new functions.https.HttpsError('permission-denied', 'Only super admins can set user roles');
        }
    }
    if (!email || !role) {
        throw new functions.https.HttpsError('invalid-argument', 'Email and role are required');
    }
    try {
        // Get user by email
        const user = await admin.auth().getUserByEmail(email);
        // Prepare custom claims
        const customClaims = {
            role: role,
            schoolId: schoolId || null
        };
        // If role is superAdmin, set the superAdmin claim to true
        if (role === 'superAdmin') {
            customClaims.superAdmin = true;
        }
        // Set custom claims
        await admin.auth().setCustomUserClaims(user.uid, customClaims);
        // Also update user document in Firestore
        const userData = {
            email: user.email,
            role: role,
            schoolId: schoolId || null,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };
        // Add firstName and lastName if available
        if (user.displayName) {
            const nameParts = user.displayName.split(' ');
            userData.firstName = nameParts[0] || 'User';
            userData.lastName = nameParts[1] || '';
        }
        await db.collection('users').doc(user.uid).set(userData, { merge: true });
        console.log(`Set role ${role} for user ${email}`, customClaims);
        return {
            success: true,
            message: `Successfully set ${email} as ${role}`,
            uid: user.uid,
            customClaims: customClaims
        };
    }
    catch (error) {
        console.error('Error setting user role:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});
/**
 * Create a school admin user (Super Admin only)
 */
exports.createSchoolAdmin = functions.https.onCall(async (data, context) => {
    // Verify authentication
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }
    // Only super admins can create school admins
    if (context.auth.token.superAdmin !== true) {
        throw new functions.https.HttpsError('permission-denied', 'Only super admins can create school admins');
    }
    const { email, password, firstName, lastName, schoolId, phoneNumber } = data;
    if (!email || !password || !firstName || !lastName || !schoolId) {
        throw new functions.https.HttpsError('invalid-argument', 'Email, password, firstName, lastName, and schoolId are required');
    }
    try {
        // Create user in Firebase Auth
        const userRecord = await admin.auth().createUser({
            email: email,
            password: password,
            displayName: `${firstName} ${lastName}`,
            emailVerified: false
        });
        // Set custom claims for admin role
        await admin.auth().setCustomUserClaims(userRecord.uid, {
            role: 'admin',
            schoolId: schoolId
        });
        // Create user document in Firestore
        await db.collection('users').doc(userRecord.uid).set({
            email: email,
            firstName: firstName,
            lastName: lastName,
            role: 'admin',
            schoolId: schoolId,
            phoneNumber: phoneNumber || null,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            createdBy: context.auth.uid
        });
        // Create audit log
        await db.collection('audit_logs').add({
            action: 'ADMIN_CREATED',
            performedBy: context.auth.uid,
            targetUserId: userRecord.uid,
            targetUserEmail: email,
            schoolId: schoolId,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            metadata: {
                firstName: firstName,
                lastName: lastName
            }
        });
        console.log(`School admin created: ${email} for school ${schoolId}`);
        return {
            success: true,
            message: `School admin ${email} created successfully`,
            uid: userRecord.uid
        };
    }
    catch (error) {
        console.error('Error creating school admin:', error);
        if (error.code === 'auth/email-already-exists') {
            throw new functions.https.HttpsError('already-exists', 'A user with this email already exists');
        }
        throw new functions.https.HttpsError('internal', error.message);
    }
});
/**
 * Create school users (teachers, students, parents, reg operators)
 * Can be called by school admins or registration operators
 */
exports.createSchoolUser = functions.https.onCall(async (data, context) => {
    // Verify authentication
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }
    // Check if user is admin or regOperator
    const callerRole = context.auth.token.role;
    const callerSchoolId = context.auth.token.schoolId;
    console.log('createSchoolUser called by:', context.auth.uid);
    console.log('Caller role:', callerRole);
    console.log('Caller schoolId:', callerSchoolId);
    if (!['admin', 'regOperator', 'superAdmin'].includes(callerRole)) {
        throw new functions.https.HttpsError('permission-denied', 'Only admins, registration operators, and super admins can create users');
    }
    const { email, password, firstName, lastName, role, schoolId, phoneNumber, avatar, address, 
    // Student fields
    grade, previousSchool, dateOfBirth, age, additionalInfo, 
    // Teacher fields  
    subjects, gradesAssigned, degree, experience, 
    // Staff fields
    jobTitle, credentials, 
    // Parent fields
    occupation, workplace, relationship, linkedStudentId, childrenIds, parentIds, studentIds, 
    // Registration Operator fields
    loginId, operatorPermissions } = data;
    console.log('Target schoolId:', schoolId);
    console.log('Avatar URL received:', avatar);
    console.log('Role-specific data received:', {
        subjects, gradesAssigned, jobTitle, occupation, loginId
    });
    // Verify required fields
    if (!email || !password || !firstName || !lastName || !role || !schoolId) {
        throw new functions.https.HttpsError('invalid-argument', 'Email, password, firstName, lastName, role, and schoolId are required');
    }
    // Verify role is allowed
    const allowedRoles = ['teacher', 'student', 'parent', 'regOperator', 'staff'];
    if (!allowedRoles.includes(role)) {
        throw new functions.https.HttpsError('invalid-argument', 'Invalid role. Allowed roles: teacher, student, parent, staff, regOperator');
    }
    // Special validation for Registration Operator
    // Note: Multiple regOperators can exist for a school, but only admin can create them
    if (role === 'regOperator') {
        if (callerRole !== 'admin' && callerRole !== 'superAdmin') {
            throw new functions.https.HttpsError('permission-denied', 'Only admins can create registration operators');
        }
        console.log('Creating registration operator for school:', schoolId);
    }
    // Verify school access
    // superAdmin can create for any school
    // regOperator can create for any school (or optionally restrict to their school)
    // admin can only create for their own school
    if (callerRole === 'admin') {
        if (!callerSchoolId) {
            throw new functions.https.HttpsError('failed-precondition', 'Admin user does not have a schoolId set in custom claims. Please contact support.');
        }
        if (callerSchoolId !== schoolId) {
            throw new functions.https.HttpsError('permission-denied', `You can only create users for your own school (${callerSchoolId}). Attempted schoolId: ${schoolId}`);
        }
    }
    try {
        // Generate sequential public ID for students and teachers
        let publicId = null;
        if (role === 'student' || role === 'teacher') {
            const counterDocRef = db.collection('schools').doc(schoolId).collection('counters').doc(role + 'Counter');
            // Use transaction to ensure sequential IDs
            await db.runTransaction(async (transaction) => {
                var _a;
                const counterDoc = await transaction.get(counterDocRef);
                let nextNumber = 1;
                if (counterDoc.exists) {
                    nextNumber = (((_a = counterDoc.data()) === null || _a === void 0 ? void 0 : _a.nextId) || 1);
                }
                // Generate public ID with proper prefix
                const prefix = role === 'student' ? 'STU' : 'TEA';
                publicId = `${prefix}${String(nextNumber).padStart(3, '0')}`;
                // Update counter for next user
                transaction.set(counterDocRef, { nextId: nextNumber + 1 }, { merge: true });
            });
            console.log(`Generated public ID: ${publicId} for ${role}`);
        }
        // Create user in Firebase Auth
        const userRecord = await admin.auth().createUser({
            email: email,
            password: password,
            displayName: `${firstName} ${lastName}`,
            emailVerified: false
        });
        // Set custom claims
        await admin.auth().setCustomUserClaims(userRecord.uid, {
            role: role,
            schoolId: schoolId
        });
        // Prepare comprehensive user document data
        const userData = {
            email: email,
            firstName: firstName,
            lastName: lastName,
            role: role,
            schoolId: schoolId,
            phoneNumber: phoneNumber || null,
            avatar: avatar || null,
            address: address || null,
            status: 'active',
            emailVerified: false,
            lastLogin: admin.firestore.FieldValue.serverTimestamp(),
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            createdBy: context.auth.uid,
            publicId: publicId || null, // STU001, STU002 for students; TEA001, TEA002 for teachers
            studentId: role === 'student' ? publicId : null, // For backward compatibility
            teacherId: role === 'teacher' ? publicId : null // For backward compatibility
        };
        console.log('Saving user to Firestore with avatar:', userData.avatar);
        // Add role-specific fields - PERMANENTLY STORED
        if (role === 'student') {
            userData.grade = grade || null;
            userData.previousSchool = previousSchool || null;
            userData.dateOfBirth = dateOfBirth || null;
            userData.age = age || null;
            userData.additionalInfo = additionalInfo || null;
            userData.parentIds = parentIds || [];
        }
        if (role === 'teacher') {
            // PERMANENT ASSIGNMENT: These fields are permanently stored and used in teacher dashboard
            userData.subjects = subjects || []; // Array of subject names
            userData.gradesAssigned = gradesAssigned || []; // Array of grade/class numbers
            userData.degree = degree || null;
            userData.experience = experience || null;
            console.log('Teacher data stored:', {
                subjects: userData.subjects,
                gradesAssigned: userData.gradesAssigned
            });
        }
        if (role === 'staff') {
            userData.jobTitle = jobTitle || null;
            userData.credentials = credentials || null;
        }
        if (role === 'parent') {
            userData.occupation = occupation || null;
            userData.workplace = workplace || null;
            userData.relationship = relationship || null;
            userData.linkedStudentId = linkedStudentId || null; // Primary child
            userData.childrenIds = childrenIds || (linkedStudentId ? [linkedStudentId] : []);
            userData.studentIds = studentIds || []; // Legacy support
        }
        if (role === 'regOperator') {
            userData.loginId = loginId || null;
            userData.operatorPermissions = operatorPermissions || ['create_users', 'view_payments', 'manage_students'];
            console.log('Registration Operator created with loginId:', loginId);
        }
        // Create user document in Firestore
        await db.collection('users').doc(userRecord.uid).set(userData);
        // AUTO-CREATE CLASS FOR STUDENT
        // When a student is registered with a grade, automatically create/get the class and assign student
        if (role === 'student' && grade) {
            try {
                const academicYear = getCurrentAcademicYear();
                const className = `Grade ${grade}`;
                // Check if class exists
                const classesRef = db.collection(`schools/${schoolId}/classes`);
                const existingClassQuery = await classesRef
                    .where('gradeLevel', '==', parseInt(grade))
                    .where('academicYear', '==', academicYear)
                    .limit(1)
                    .get();
                let classId;
                if (existingClassQuery.empty) {
                    // Create new class
                    const newClassRef = classesRef.doc();
                    classId = newClassRef.id;
                    await newClassRef.set({
                        name: className,
                        gradeLevel: parseInt(grade),
                        section: null,
                        schoolId: schoolId,
                        academicYear: academicYear,
                        studentIds: [userRecord.uid],
                        teacherIds: [],
                        createdAt: admin.firestore.FieldValue.serverTimestamp(),
                        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                        createdBy: context.auth.uid
                    });
                    console.log(`✅ Auto-created class: ${className} (${classId})`);
                }
                else {
                    // Add student to existing class
                    const existingClass = existingClassQuery.docs[0];
                    classId = existingClass.id;
                    await existingClass.ref.update({
                        studentIds: admin.firestore.FieldValue.arrayUnion(userRecord.uid),
                        updatedAt: admin.firestore.FieldValue.serverTimestamp()
                    });
                    console.log(`✅ Added student to existing class: ${className} (${classId})`);
                }
                // Update student document with classId
                await db.collection('users').doc(userRecord.uid).update({
                    classId: classId,
                    className: className
                });
                console.log(`✅ Student ${firstName} ${lastName} assigned to ${className}`);
            }
            catch (classError) {
                console.error('Error auto-creating/assigning class:', classError);
                // Don't fail the entire user creation if class assignment fails
            }
        }
        // Create audit log
        await db.collection('audit_logs').add({
            action: 'USER_CREATED',
            performedBy: context.auth.uid,
            performedByRole: callerRole,
            targetUserId: userRecord.uid,
            targetUserEmail: email,
            targetUserRole: role,
            schoolId: schoolId,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            metadata: {
                firstName: firstName,
                lastName: lastName
            }
        });
        console.log(`User created: ${email} (${role}) for school ${schoolId}`);
        return {
            success: true,
            message: `User ${email} created successfully as ${role}`,
            uid: userRecord.uid
        };
    }
    catch (error) {
        console.error('Error creating school user:', error);
        if (error.code === 'auth/email-already-exists') {
            throw new functions.https.HttpsError('already-exists', 'A user with this email already exists');
        }
        throw new functions.https.HttpsError('internal', error.message);
    }
});
/**
 * Toggle user status (block/unblock)
 */
exports.toggleUserStatus = functions.https.onCall(async (data, context) => {
    // Verify authentication
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }
    const callerRole = context.auth.token.role;
    const callerSchoolId = context.auth.token.schoolId;
    // Only admins, regOperators, and superAdmins can toggle user status
    if (!['admin', 'regOperator', 'superAdmin'].includes(callerRole)) {
        throw new functions.https.HttpsError('permission-denied', 'Insufficient permissions');
    }
    const { userId, status } = data;
    if (!userId || !status) {
        throw new functions.https.HttpsError('invalid-argument', 'userId and status are required');
    }
    if (!['active', 'blocked'].includes(status)) {
        throw new functions.https.HttpsError('invalid-argument', 'Invalid status. Must be "active" or "blocked"');
    }
    try {
        // Get target user
        const userDoc = await db.collection('users').doc(userId).get();
        if (!userDoc.exists) {
            throw new functions.https.HttpsError('not-found', 'User not found');
        }
        const targetUser = userDoc.data();
        const targetSchoolId = targetUser === null || targetUser === void 0 ? void 0 : targetUser.schoolId;
        // Verify school access (admins can only manage their own school)
        if (callerRole === 'admin' && callerSchoolId !== targetSchoolId) {
            throw new functions.https.HttpsError('permission-denied', 'You can only manage users in your own school');
        }
        // Prevent blocking super admins
        if ((targetUser === null || targetUser === void 0 ? void 0 : targetUser.role) === 'superAdmin') {
            throw new functions.https.HttpsError('permission-denied', 'Cannot block super admin users');
        }
        // Update user status in Firestore
        await db.collection('users').doc(userId).update({
            status: status,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedBy: context.auth.uid
        });
        // Disable/enable Firebase Auth account
        await admin.auth().updateUser(userId, {
            disabled: status === 'blocked'
        });
        // Create audit log
        await db.collection('audit_logs').add({
            action: status === 'blocked' ? 'USER_BLOCKED' : 'USER_UNBLOCKED',
            performedBy: context.auth.uid,
            performedByRole: callerRole,
            targetUserId: userId,
            targetUserEmail: targetUser === null || targetUser === void 0 ? void 0 : targetUser.email,
            targetUserRole: targetUser === null || targetUser === void 0 ? void 0 : targetUser.role,
            schoolId: targetSchoolId,
            timestamp: admin.firestore.FieldValue.serverTimestamp()
        });
        console.log(`User ${userId} status changed to ${status} by ${context.auth.uid}`);
        return {
            success: true,
            message: `User ${status === 'blocked' ? 'blocked' : 'unblocked'} successfully`
        };
    }
    catch (error) {
        console.error('Error toggling user status:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});
/**
 * Delete user (soft delete - marks as deleted)
 */
exports.deleteSchoolUser = functions.https.onCall(async (data, context) => {
    // Verify authentication
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }
    const callerRole = context.auth.token.role;
    const callerSchoolId = context.auth.token.schoolId;
    // Only admins, regOperators, and superAdmins can delete users
    if (!['admin', 'regOperator', 'superAdmin'].includes(callerRole)) {
        throw new functions.https.HttpsError('permission-denied', 'Only admins, registration operators, and super admins can delete users');
    }
    const { userId } = data;
    if (!userId) {
        throw new functions.https.HttpsError('invalid-argument', 'userId is required');
    }
    try {
        // Get target user
        const userDoc = await db.collection('users').doc(userId).get();
        if (!userDoc.exists) {
            throw new functions.https.HttpsError('not-found', 'User not found');
        }
        const targetUser = userDoc.data();
        const targetSchoolId = targetUser === null || targetUser === void 0 ? void 0 : targetUser.schoolId;
        // Verify school access (admins can only manage their own school)
        if (callerRole === 'admin' && callerSchoolId !== targetSchoolId) {
            throw new functions.https.HttpsError('permission-denied', 'You can only delete users in your own school');
        }
        // Prevent deleting super admins
        if ((targetUser === null || targetUser === void 0 ? void 0 : targetUser.role) === 'superAdmin') {
            throw new functions.https.HttpsError('permission-denied', 'Cannot delete super admin users');
        }
        // Prevent deleting yourself
        if (userId === context.auth.uid) {
            throw new functions.https.HttpsError('permission-denied', 'Cannot delete your own account');
        }
        // Soft delete: mark as deleted in Firestore (don't actually delete)
        await db.collection('users').doc(userId).update({
            status: 'deleted',
            deletedAt: admin.firestore.FieldValue.serverTimestamp(),
            deletedBy: context.auth.uid
        });
        // Disable Firebase Auth account
        await admin.auth().updateUser(userId, {
            disabled: true
        });
        // Create audit log
        await db.collection('audit_logs').add({
            action: 'USER_DELETED',
            performedBy: context.auth.uid,
            performedByRole: callerRole,
            targetUserId: userId,
            targetUserEmail: targetUser === null || targetUser === void 0 ? void 0 : targetUser.email,
            targetUserRole: targetUser === null || targetUser === void 0 ? void 0 : targetUser.role,
            schoolId: targetSchoolId,
            timestamp: admin.firestore.FieldValue.serverTimestamp()
        });
        console.log(`User ${userId} deleted by ${context.auth.uid}`);
        return {
            success: true,
            message: 'User deleted successfully'
        };
    }
    catch (error) {
        console.error('Error deleting user:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});
/**
 * Update user information
 */
exports.updateSchoolUser = functions.https.onCall(async (data, context) => {
    // Verify authentication
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }
    const callerRole = context.auth.token.role;
    const callerSchoolId = context.auth.token.schoolId;
    // Only admins, regOperators, and superAdmins can update users
    if (!['admin', 'regOperator', 'superAdmin'].includes(callerRole)) {
        throw new functions.https.HttpsError('permission-denied', 'Insufficient permissions');
    }
    const { userId, updates } = data;
    if (!userId || !updates) {
        throw new functions.https.HttpsError('invalid-argument', 'userId and updates are required');
    }
    try {
        // Get target user
        const userDoc = await db.collection('users').doc(userId).get();
        if (!userDoc.exists) {
            throw new functions.https.HttpsError('not-found', 'User not found');
        }
        const targetUser = userDoc.data();
        const targetSchoolId = targetUser === null || targetUser === void 0 ? void 0 : targetUser.schoolId;
        // Verify school access (admins can only manage their own school)
        if (callerRole === 'admin' && callerSchoolId !== targetSchoolId) {
            throw new functions.https.HttpsError('permission-denied', 'You can only update users in your own school');
        }
        // Prevent modifying super admins
        if ((targetUser === null || targetUser === void 0 ? void 0 : targetUser.role) === 'superAdmin' && callerRole !== 'superAdmin') {
            throw new functions.https.HttpsError('permission-denied', 'Cannot modify super admin users');
        }
        // Prepare allowed fields for update based on role
        const baseFields = ['firstName', 'lastName', 'phoneNumber', 'avatar', 'address'];
        const roleSpecificFields = {
            student: ['grade', 'section', 'rollNumber', 'dateOfBirth', 'previousSchool', 'age', 'additionalInfo', 'parentIds'],
            teacher: ['subjects', 'gradesAssigned', 'degree', 'experience'],
            parent: ['occupation', 'workplace', 'relationship', 'linkedStudentId', 'childrenIds', 'studentIds'],
            staff: ['jobTitle', 'credentials'],
            regOperator: ['loginId', 'operatorPermissions']
        };
        const allowedFields = [...baseFields, ...(roleSpecificFields[targetUser === null || targetUser === void 0 ? void 0 : targetUser.role] || [])];
        const firestoreUpdates = {
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedBy: context.auth.uid
        };
        // Only include allowed fields
        for (const field of allowedFields) {
            if (updates[field] !== undefined) {
                firestoreUpdates[field] = updates[field];
            }
        }
        // Update Firestore
        await db.collection('users').doc(userId).update(firestoreUpdates);
        // Update Firebase Auth displayName if firstName or lastName changed
        if (updates.firstName || updates.lastName) {
            const firstName = updates.firstName || (targetUser === null || targetUser === void 0 ? void 0 : targetUser.firstName);
            const lastName = updates.lastName || (targetUser === null || targetUser === void 0 ? void 0 : targetUser.lastName);
            await admin.auth().updateUser(userId, {
                displayName: `${firstName} ${lastName}`
            });
        }
        // Create audit log
        await db.collection('audit_logs').add({
            action: 'USER_UPDATED',
            performedBy: context.auth.uid,
            performedByRole: callerRole,
            targetUserId: userId,
            targetUserEmail: targetUser === null || targetUser === void 0 ? void 0 : targetUser.email,
            targetUserRole: targetUser === null || targetUser === void 0 ? void 0 : targetUser.role,
            schoolId: targetSchoolId,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            metadata: {
                updatedFields: Object.keys(firestoreUpdates).filter(k => k !== 'updatedAt' && k !== 'updatedBy')
            }
        });
        console.log(`User ${userId} updated by ${context.auth.uid}`);
        return {
            success: true,
            message: 'User updated successfully'
        };
    }
    catch (error) {
        console.error('Error updating user:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});
/**
 * One-time function to update all existing teachers with subjects and gradesAssigned
 */
exports.updateAllTeachersWithDefaults = functions.https.onCall(async (data, context) => {
    // Only super admins can run this
    if (!context.auth || context.auth.token.role !== 'superAdmin') {
        throw new functions.https.HttpsError('permission-denied', 'Only super admins can run this function');
    }
    console.log('Starting teacher update process...');
    try {
        const teachersSnapshot = await db.collection('users').where('role', '==', 'teacher').get();
        if (teachersSnapshot.empty) {
            return { success: true, message: 'No teachers found', updated: 0 };
        }
        const defaultSubjects = ['Mathematics', 'English', 'Science'];
        const defaultGrades = [10, 11, 12];
        let updatedCount = 0;
        let alreadyHasDataCount = 0;
        const batch = db.batch();
        let batchCount = 0;
        for (const doc of teachersSnapshot.docs) {
            const teacherData = doc.data();
            const hasSubjects = Array.isArray(teacherData.subjects) && teacherData.subjects.length > 0;
            const hasGrades = Array.isArray(teacherData.gradesAssigned) && teacherData.gradesAssigned.length > 0;
            if (hasSubjects && hasGrades) {
                alreadyHasDataCount++;
                continue;
            }
            const updates = {};
            if (!hasSubjects)
                updates.subjects = defaultSubjects;
            if (!hasGrades)
                updates.gradesAssigned = defaultGrades;
            batch.update(doc.ref, updates);
            updatedCount++;
            batchCount++;
            if (batchCount >= 500) {
                await batch.commit();
                batchCount = 0;
            }
        }
        if (batchCount > 0) {
            await batch.commit();
        }
        console.log(`Updated ${updatedCount} teachers`);
        return {
            success: true,
            message: `Updated ${updatedCount} teacher(s) successfully`,
            totalTeachers: teachersSnapshot.size,
            updated: updatedCount,
            alreadyHadData: alreadyHasDataCount
        };
    }
    catch (error) {
        console.error('Error updating teachers:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});
/**
 * Generate and send report cards (callable)
 */
exports.generateReportCard = functions.https.onCall(async (data, context) => {
    // Verify authentication
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }
    const { studentId, academicYear, term } = data;
    if (!studentId || !academicYear || !term) {
        throw new functions.https.HttpsError('invalid-argument', 'Missing required parameters');
    }
    try {
        // Get student info
        const studentDoc = await db.collection('users').doc(studentId).get();
        if (!studentDoc.exists) {
            throw new functions.https.HttpsError('not-found', 'Student not found');
        }
        const student = studentDoc.data();
        // Get all grades for the period
        const gradesSnapshot = await db.collection('grades')
            .where('studentId', '==', studentId)
            .where('academicYear', '==', academicYear)
            .where('term', '==', term)
            .get();
        const grades = [];
        gradesSnapshot.forEach((doc) => {
            grades.push(Object.assign({ id: doc.id }, doc.data()));
        });
        // Calculate statistics
        const totalGrade = grades.reduce((sum, g) => sum + (g.grade || 0), 0);
        const averageGrade = grades.length > 0 ? totalGrade / grades.length : 0;
        return {
            success: true,
            reportCard: {
                student: {
                    id: studentId,
                    name: student === null || student === void 0 ? void 0 : student.name,
                    grade: student === null || student === void 0 ? void 0 : student.grade
                },
                academicYear,
                term,
                grades,
                statistics: {
                    totalSubjects: grades.length,
                    averageGrade: averageGrade.toFixed(2),
                    totalGrade
                },
                generatedAt: new Date().toISOString()
            }
        };
    }
    catch (error) {
        console.error('Error generating report card:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});
//# sourceMappingURL=index.js.map