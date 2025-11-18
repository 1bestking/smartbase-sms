import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { showToast } from '../../utils/toast';
import { School } from '../../types';

interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  isEnabled: boolean;
  rolloutPercentage: number;
  targetSchools: string[];
  createdAt: any;
}

export const FeatureFlags: React.FC = () => {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);

  const defaultFlags: Omit<FeatureFlag, 'id' | 'createdAt'>[] = [
    { name: 'AI Grading Assistant', description: 'Enable AI-powered grading assistance', isEnabled: false, rolloutPercentage: 0, targetSchools: [] },
    { name: 'Advanced Analytics', description: 'Access to advanced analytics dashboard', isEnabled: true, rolloutPercentage: 100, targetSchools: [] },
    { name: 'Parent Portal', description: 'Allow parents to access student information', isEnabled: true, rolloutPercentage: 100, targetSchools: [] },
    { name: 'Mobile App Access', description: 'Enable mobile app for users', isEnabled: false, rolloutPercentage: 50, targetSchools: [] },
    { name: 'Live Classes', description: 'Integrated live video classes', isEnabled: false, rolloutPercentage: 0, targetSchools: [] },
    { name: 'Automated Attendance', description: 'AI-powered attendance tracking', isEnabled: false, rolloutPercentage: 0, targetSchools: [] },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const schoolsSnapshot = await getDocs(collection(db, 'schools'));
      setSchools(schoolsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as School[]);

      const flagsSnapshot = await getDocs(collection(db, 'featureFlags'));
      
      if (flagsSnapshot.empty) {
        // Initialize default flags
        const flagsData: FeatureFlag[] = [];
        for (const flag of defaultFlags) {
          const docRef = await addDoc(collection(db, 'featureFlags'), {
            ...flag,
            createdAt: Timestamp.now(),
          });
          flagsData.push({ id: docRef.id, ...flag, createdAt: Timestamp.now() });
        }
        setFlags(flagsData);
      } else {
        setFlags(flagsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as FeatureFlag[]);
      }
    } catch (err: any) {
      console.error('Error fetching feature flags:', err);
      showToast.error('Failed to load feature flags');
    } finally {
      setLoading(false);
    }
  };

  const toggleFlag = async (flagId: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'featureFlags', flagId), {
        isEnabled: !currentStatus,
        updatedAt: Timestamp.now(),
      });
      showToast.success(`Feature ${!currentStatus ? 'enabled' : 'disabled'}!`);
      fetchData();
    } catch (err: any) {
      console.error('Error toggling flag:', err);
      showToast.error('Failed to update feature flag');
    }
  };

  const updateRollout = async (flagId: string, percentage: number) => {
    try {
      await updateDoc(doc(db, 'featureFlags', flagId), {
        rolloutPercentage: percentage,
        updatedAt: Timestamp.now(),
      });
      showToast.success('Rollout percentage updated!');
      fetchData();
    } catch (err: any) {
      console.error('Error updating rollout:', err);
      showToast.error('Failed to update rollout');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">Feature Flags Management</h3>
        <p className="text-sm text-gray-600 mt-1">Control feature rollout across the platform</p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Total Features</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{flags.length}</p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Enabled</p>
          <p className="text-2xl font-bold text-green-600 mt-1">
            {flags.filter(f => f.isEnabled).length}
          </p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">In Beta</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {flags.filter(f => f.rolloutPercentage > 0 && f.rolloutPercentage < 100).length}
          </p>
        </div>
      </div>

      {/* Feature Flags List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8">Loading feature flags...</div>
        ) : (
          flags.map((flag) => (
            <div key={flag.id} className="bg-white border rounded-lg p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="text-lg font-semibold text-gray-900">{flag.name}</h4>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      flag.isEnabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {flag.isEnabled ? 'ENABLED' : 'DISABLED'}
                    </span>
                    {flag.rolloutPercentage < 100 && flag.rolloutPercentage > 0 && (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        BETA {flag.rolloutPercentage}%
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-4">{flag.description}</p>
                  
                  {/* Rollout Percentage Slider */}
                  <div className="max-w-md">
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-sm font-medium text-gray-700">Rollout Percentage</label>
                      <span className="text-sm font-semibold text-purple-600">{flag.rolloutPercentage}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="10"
                      value={flag.rolloutPercentage}
                      onChange={(e) => updateRollout(flag.id, parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      disabled={!flag.isEnabled}
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>0%</span>
                      <span>50%</span>
                      <span>100%</span>
                    </div>
                  </div>
                </div>
                
                <div className="ml-4">
                  <button
                    onClick={() => toggleFlag(flag.id, flag.isEnabled)}
                    className={`px-4 py-2 rounded-lg font-medium ${
                      flag.isEnabled
                        ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        : 'bg-purple-600 text-white hover:bg-purple-700'
                    }`}
                  >
                    {flag.isEnabled ? 'Disable' : 'Enable'}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
