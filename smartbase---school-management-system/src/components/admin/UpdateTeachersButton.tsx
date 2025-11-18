import React, { useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../config/firebase';

export const UpdateTeachersButton: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleUpdate = async () => {
    if (!confirm('This will add default subjects (Mathematics, English, Science) and grades (10, 11, 12) to all teachers who don\'t have them. Continue?')) {
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      console.log('Calling updateAllTeachersWithDefaults...');
      const updateTeachers = httpsCallable(functions, 'updateAllTeachersWithDefaults');
      const response = await updateTeachers();
      
      console.log('Update complete:', response.data);
      setResult(response.data);
      
      alert(`✅ Success!\n\nTotal Teachers: ${(response.data as any).totalTeachers}\nUpdated: ${(response.data as any).updated}\nAlready Had Data: ${(response.data as any).alreadyHadData}\n\nRefresh the page to see the changes!`);
    } catch (error: any) {
      console.error('Error updating teachers:', error);
      alert(`❌ Error: ${error.message}\n\nMake sure you're logged in as Super Admin.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-lg p-6 border border-blue-200">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </div>
        
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">🔧 Fix Existing Teachers</h3>
          <p className="text-sm text-gray-600 mb-4">
            Click the button below to automatically add subjects and grades to all existing teachers. 
            This will enable the "Assign Template" feature to work properly.
          </p>
          
          <div className="bg-white rounded-lg p-4 mb-4 border border-gray-200">
            <p className="text-xs font-medium text-gray-700 mb-2">Default values that will be added:</p>
            <ul className="text-xs text-gray-600 space-y-1">
              <li>📚 <strong>Subjects:</strong> Mathematics, English, Science</li>
              <li>🎓 <strong>Grades:</strong> 10, 11, 12</li>
            </ul>
          </div>

          <button
            onClick={handleUpdate}
            disabled={loading}
            className="w-full sm:w-auto px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Updating Teachers...
              </span>
            ) : (
              '✨ Update All Teachers Now'
            )}
          </button>

          {result && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg animate-fade-in">
              <div className="flex items-start">
                <svg className="w-5 h-5 text-green-600 mr-2 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <div className="text-sm">
                  <p className="font-semibold text-green-800 mb-1">✅ Update Complete!</p>
                  <p className="text-green-700">
                    <strong>Total Teachers:</strong> {result.totalTeachers}<br/>
                    <strong>Updated:</strong> {result.updated}<br/>
                    <strong>Already Had Data:</strong> {result.alreadyHadData}
                  </p>
                  <p className="text-xs text-green-600 mt-2">
                    🎉 Refresh the page and go to "Assign Template" to see the changes!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
