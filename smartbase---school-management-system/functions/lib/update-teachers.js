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
exports.updateAllTeachersWithDefaults = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const db = admin.firestore();
/**
 * One-time function to update all existing teachers with subjects and gradesAssigned
 * Call this via Firebase Console or HTTP
 */
exports.updateAllTeachersWithDefaults = functions.https.onCall(async (data, context) => {
    // Only super admins can run this
    if (!context.auth || context.auth.token.role !== 'superAdmin') {
        throw new functions.https.HttpsError('permission-denied', 'Only super admins can run this function');
    }
    console.log('Starting teacher update process...');
    try {
        // Get all teachers
        const teachersSnapshot = await db.collection('users')
            .where('role', '==', 'teacher')
            .get();
        if (teachersSnapshot.empty) {
            return {
                success: true,
                message: 'No teachers found',
                updated: 0
            };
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
            if (!hasSubjects) {
                updates.subjects = defaultSubjects;
            }
            if (!hasGrades) {
                updates.gradesAssigned = defaultGrades;
            }
            batch.update(doc.ref, updates);
            updatedCount++;
            batchCount++;
            // Commit every 500 operations (Firestore limit)
            if (batchCount >= 500) {
                await batch.commit();
                batchCount = 0;
            }
        }
        // Commit remaining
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
//# sourceMappingURL=update-teachers.js.map