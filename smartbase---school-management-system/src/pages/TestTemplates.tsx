import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

export default function TestTemplates() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTemplates() {
      if (!user?.schoolId) {
        console.log('❌ No schoolId found');
        return;
      }

      try {
        console.log('🔍 Fetching templates...');
        console.log('SchoolId:', user.schoolId);
        
        const templatesRef = collection(db, 'spreadsheetTemplates');
        const q = query(templatesRef, where('schoolId', '==', user.schoolId));
        
        const snapshot = await getDocs(q);
        console.log('📦 Found', snapshot.size, 'templates');
        
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        console.log('✅ Templates:', data);
        setTemplates(data);
        setLoading(false);
      } catch (err: any) {
        console.error('❌ Error:', err);
        setError(err.message);
        setLoading(false);
      }
    }

    fetchTemplates();
  }, [user?.schoolId]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Template Test Page</h1>
      
      <div className="bg-blue-50 p-4 rounded mb-4">
        <p><strong>School ID:</strong> {user?.schoolId || 'Not found'}</p>
        <p><strong>User Role:</strong> {user?.role || 'Not found'}</p>
      </div>

      {loading && <p>Loading templates...</p>}
      {error && <p className="text-red-600">Error: {error}</p>}
      
      <div className="mb-4">
        <h2 className="text-xl font-semibold">Templates Found: {templates.length}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {templates.map((template) => (
          <div key={template.id} className="border p-4 rounded">
            <h3 className="font-bold">{template.name}</h3>
            <p className="text-sm text-gray-600">Type: {template.type}</p>
            <p className="text-sm text-gray-600">Active: {template.isActive ? 'Yes' : 'No'}</p>
            <p className="text-sm text-gray-600">Visibility: {template.visibility || 'N/A'}</p>
            <p className="text-sm text-gray-600">Elements: {template.elements?.length || 0}</p>
          </div>
        ))}
      </div>

      {templates.length === 0 && !loading && (
        <div className="bg-yellow-50 p-4 rounded">
          <p className="font-semibold">No templates found!</p>
          <p className="text-sm">Check the browser console (F12) for details.</p>
        </div>
      )}
    </div>
  );
}
