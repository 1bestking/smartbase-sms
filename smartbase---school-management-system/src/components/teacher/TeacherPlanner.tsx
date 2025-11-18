import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { collection, addDoc, query, where, getDocs, serverTimestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { showToast } from '../../utils/toast';

interface LessonPlan {
  id: string;
  title: string;
  subject: string;
  grade: number;
  date: string;
  duration: number; // minutes
  objectives: string;
  materials: string;
  activities: string;
  assessment: string;
  notes: string;
  createdBy: string;
  createdAt: any;
}

export const TeacherPlanner: React.FC = () => {
  const { user } = useAuth();
  const [lessonPlans, setLessonPlans] = useState<LessonPlan[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    grade: 0,
    date: new Date().toISOString().split('T')[0],
    duration: 60,
    objectives: '',
    materials: '',
    activities: '',
    assessment: '',
    notes: '',
  });

  useEffect(() => {
    loadLessonPlans();
  }, [user?.schoolId, user?.uid, selectedDate]);

  const loadLessonPlans = async () => {
    if (!user?.schoolId || !user?.uid) return;
    try {
      setLoading(true);
      const plansRef = collection(db, 'lessonPlans');
      const plansQuery = query(
        plansRef,
        where('schoolId', '==', user.schoolId),
        where('createdById', '==', user.uid)
      );
      const snapshot = await getDocs(plansQuery);
      const plans = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as LessonPlan[];
      setLessonPlans(plans.sort((a, b) => a.date.localeCompare(b.date)));
    } catch (e) {
      console.error('Error loading lesson plans', e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.schoolId) return;
    try {
      const plansRef = collection(db, 'lessonPlans');
      await addDoc(plansRef, {
        ...formData,
        schoolId: user.schoolId,
        createdBy: `${user.firstName} ${user.lastName}`,
        createdById: user.uid,
        createdAt: serverTimestamp(),
      });
      setFormData({
        title: '',
        subject: '',
        grade: 0,
        date: new Date().toISOString().split('T')[0],
        duration: 60,
        objectives: '',
        materials: '',
        activities: '',
        assessment: '',
        notes: '',
      });
      setShowCreateModal(false);
      await loadLessonPlans();
      showToast.success('Lesson plan created successfully!');
    } catch (e) {
      console.error('Failed to create lesson plan', e);
      showToast.error('Failed to create lesson plan');
    }
  };

  const plansForDate = lessonPlans.filter((p) => p.date === selectedDate);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Lesson Planner</h2>
          <p className="text-gray-600 mt-1">Plan and organize your lessons</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Create Lesson Plan
        </button>
      </div>

      {/* Date Selector */}
      <div className="bg-white rounded-lg shadow p-6">
        <label className="block text-sm font-medium mb-2">Select Date</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="px-3 py-2 border rounded-lg"
        />
      </div>

      {/* Lesson Plans */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">
          Lessons for {new Date(selectedDate).toLocaleDateString()}
        </h3>
        {loading ? (
          <div className="text-gray-600">Loading...</div>
        ) : plansForDate.length === 0 ? (
          <div className="text-gray-500">No lessons planned for this date</div>
        ) : (
          <div className="space-y-4">
            {plansForDate.map((plan) => (
              <div key={plan.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-lg">{plan.title}</h4>
                  <span className="text-sm px-2 py-1 bg-blue-100 text-blue-800 rounded">
                    {plan.duration} min
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                  <div>
                    <span className="text-gray-600">Subject:</span> {plan.subject}
                  </div>
                  <div>
                    <span className="text-gray-600">Grade:</span> {plan.grade}
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Objectives:</span>
                    <p className="text-gray-600">{plan.objectives}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Activities:</span>
                    <p className="text-gray-600">{plan.activities}</p>
                  </div>
                  {plan.materials && (
                    <div>
                      <span className="font-medium text-gray-700">Materials:</span>
                      <p className="text-gray-600">{plan.materials}</p>
                    </div>
                  )}
                  {plan.assessment && (
                    <div>
                      <span className="font-medium text-gray-700">Assessment:</span>
                      <p className="text-gray-600">{plan.assessment}</p>
                    </div>
                  )}
                  {plan.notes && (
                    <div>
                      <span className="font-medium text-gray-700">Notes:</span>
                      <p className="text-gray-600">{plan.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h3 className="text-xl font-bold mb-4">Create Lesson Plan</h3>
            <form onSubmit={handleCreatePlan}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Subject *</label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                      required
                    >
                      <option value="">Select</option>
                      {user?.subjects?.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Grade *</label>
                    <select
                      value={formData.grade}
                      onChange={(e) => setFormData({ ...formData, grade: Number(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg"
                      required
                    >
                      <option value={0}>Select</option>
                      {user?.gradesAssigned?.map((g) => (
                        <option key={g} value={g}>
                          Grade {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Date *</label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Duration (min) *</label>
                    <input
                      type="number"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg"
                      min={15}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Learning Objectives *</label>
                  <textarea
                    value={formData.objectives}
                    onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    rows={3}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Materials</label>
                  <textarea
                    value={formData.materials}
                    onChange={(e) => setFormData({ ...formData, materials: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Activities *</label>
                  <textarea
                    value={formData.activities}
                    onChange={(e) => setFormData({ ...formData, activities: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    rows={4}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Assessment</label>
                  <textarea
                    value={formData.assessment}
                    onChange={(e) => setFormData({ ...formData, assessment: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    rows={2}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Create Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherPlanner;
