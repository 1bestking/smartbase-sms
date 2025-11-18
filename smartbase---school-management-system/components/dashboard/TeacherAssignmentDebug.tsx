import React, { useEffect, useState } from 'react';
import { useAuth } from '../../src/context/AuthContext';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../src/config/firebase';

/**
 * Diagnostic component to check teacher assignments
 * Add this to your teacher dashboard temporarily to see the data structure
 */
export const TeacherAssignmentDebug: React.FC = () => {
  const { user } = useAuth();
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDebugInfo = async () => {
      if (!user?.uid) {
        setDebugInfo({ error: 'No user ID found' });
        setLoading(false);
        return;
      }

      try {
        const info: any = {
          userId: user.uid,
          userEmail: user.email,
          userRole: user.role,
          schoolId: user.schoolId || (user as any).school,
        };

        // 1. Check user document
        const userRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
          const userData = userDoc.data();
          info.userDocument = {
            exists: true,
            schoolId: userData.schoolId,
            assignedClasses: userData.assignedClasses,
            allFields: Object.keys(userData)
          };
        } else {
          info.userDocument = { exists: false };
        }

        // 2. Check teacherClassSubjects collection
        const junctionRef = collection(db, 'teacherClassSubjects');
        const junctionQuery = query(
          junctionRef,
          where('teacherId', '==', user.uid)
        );
        
        const junctionSnapshot = await getDocs(junctionQuery);
        info.teacherClassSubjects = {
          count: junctionSnapshot.docs.length,
          records: junctionSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }))
        };

        // 3. Check if schoolId matches in junction table
        if (info.schoolId) {
          const schoolJunctionQuery = query(
            junctionRef,
            where('teacherId', '==', user.uid),
            where('schoolId', '==', info.schoolId)
          );
          const schoolJunctionSnapshot = await getDocs(schoolJunctionQuery);
          info.teacherClassSubjectsWithSchool = {
            count: schoolJunctionSnapshot.docs.length,
            records: schoolJunctionSnapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            }))
          };
        }

        setDebugInfo(info);
      } catch (error) {
        setDebugInfo({ error: error.message });
      } finally {
        setLoading(false);
      }
    };

    fetchDebugInfo();
  }, [user]);

  if (loading) {
    return (
      <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-6 m-4">
        <h3 className="text-xl font-bold text-yellow-900 mb-2">🔍 Loading Debug Info...</h3>
      </div>
    );
  }

  return (
    <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-6 m-4">
      <h3 className="text-xl font-bold text-yellow-900 mb-4">🔍 Teacher Assignment Debug Info</h3>
      
      <div className="bg-white rounded-lg p-4 mb-4">
        <h4 className="font-bold text-lg mb-2">Basic Info</h4>
        <pre className="text-xs overflow-auto max-h-40 bg-gray-100 p-2 rounded">
          {JSON.stringify({
            userId: debugInfo?.userId,
            userEmail: debugInfo?.userEmail,
            userRole: debugInfo?.userRole,
            schoolId: debugInfo?.schoolId,
          }, null, 2)}
        </pre>
      </div>

      <div className="bg-white rounded-lg p-4 mb-4">
        <h4 className="font-bold text-lg mb-2">User Document (users/{debugInfo?.userId})</h4>
        <pre className="text-xs overflow-auto max-h-60 bg-gray-100 p-2 rounded">
          {JSON.stringify(debugInfo?.userDocument, null, 2)}
        </pre>
      </div>

      <div className="bg-white rounded-lg p-4 mb-4">
        <h4 className="font-bold text-lg mb-2">
          teacherClassSubjects Collection (all records for this teacher)
        </h4>
        <pre className="text-xs overflow-auto max-h-60 bg-gray-100 p-2 rounded">
          {JSON.stringify(debugInfo?.teacherClassSubjects, null, 2)}
        </pre>
      </div>

      {debugInfo?.teacherClassSubjectsWithSchool && (
        <div className="bg-white rounded-lg p-4">
          <h4 className="font-bold text-lg mb-2">
            teacherClassSubjects (filtered by schoolId)
          </h4>
          <pre className="text-xs overflow-auto max-h-60 bg-gray-100 p-2 rounded">
            {JSON.stringify(debugInfo?.teacherClassSubjectsWithSchool, null, 2)}
          </pre>
        </div>
      )}

      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-bold text-blue-900 mb-2">📝 Instructions:</h4>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Check if "User Document exists" is true</li>
          <li>Check if "assignedClasses" field exists in user document</li>
          <li>Check the count of "teacherClassSubjects" records</li>
          <li>Verify that schoolId matches in both locations</li>
          <li>Copy this entire output and share it for debugging</li>
        </ol>
      </div>
    </div>
  );
};

export default TeacherAssignmentDebug;
