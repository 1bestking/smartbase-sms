import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../../src/config/firebase';
import { getAllClassAssignments, ClassTemplateAssignment } from '../../../services/studentGradeSheetService';
import toast from 'react-hot-toast';

interface GradeSheetSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  schoolId: string;
  onSelectClasses: (selectedClasses: SchoolClass[]) => void;
}

interface SchoolClass {
  id: string;
  name: string;
  gradeLevel?: number;
  section?: string;
  assignedTemplate?: {
    templateId: string;
    templateName: string;
  };
}

export const GradeSheetSelectorModal: React.FC<GradeSheetSelectorModalProps> = ({
  isOpen,
  onClose,
  schoolId,
  onSelectClasses,
}) => {
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [selectedClassIds, setSelectedClassIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (isOpen && schoolId) {
      loadClasses();
    }
  }, [isOpen, schoolId]);

  const loadClasses = async () => {
    try {
      setLoading(true);

      // Load all classes from Firebase
      const classesRef = collection(db, `schools/${schoolId}/classes`);
      const classesSnap = await getDocs(classesRef);

      const classList = classesSnap.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name || 'Unnamed Class',
        gradeLevel: doc.data().gradeLevel || doc.data().grade || 0,
        section: doc.data().section,
        ...doc.data(),
      })) as SchoolClass[];

      // Sort by grade level
      classList.sort((a, b) => (a.gradeLevel || 0) - (b.gradeLevel || 0));

      // Load existing template assignments
      const assignments = await getAllClassAssignments(schoolId);
      const assignmentMap = new Map<string, ClassTemplateAssignment>();
      assignments.forEach(assignment => {
        assignmentMap.set(assignment.classId, assignment);
      });

      // Attach template info to classes
      const enrichedClasses = classList.map(cls => {
        const assignment = assignmentMap.get(cls.id);
        if (assignment) {
          return {
            ...cls,
            assignedTemplate: {
              templateId: assignment.templateId,
              templateName: assignment.templateName,
            },
          };
        }
        return cls;
      });

      setClasses(enrichedClasses);
    } catch (error) {
      console.error('Error loading classes:', error);
      toast.error('Failed to load classes');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleClass = (classId: string) => {
    const newSelected = new Set(selectedClassIds);
    if (newSelected.has(classId)) {
      newSelected.delete(classId);
    } else {
      newSelected.add(classId);
    }
    setSelectedClassIds(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedClassIds.size === filteredClasses.length) {
      setSelectedClassIds(new Set());
    } else {
      setSelectedClassIds(new Set(filteredClasses.map(c => c.id)));
    }
  };

  const handleProceedToTemplates = () => {
    if (selectedClassIds.size === 0) {
      toast.error('Please select at least one class');
      return;
    }

    const selectedClasses = classes.filter(c => selectedClassIds.has(c.id));
    onSelectClasses(selectedClasses);
  };

  const filteredClasses = classes.filter(cls =>
    cls.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (cls.gradeLevel?.toString() || '').includes(searchQuery)
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Grade Sheet Selector
              </h2>
              <p className="text-blue-100 text-sm mt-1">
                Select classes to assign a grade sheet template
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Search and Select All */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search classes..."
                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <svg className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {/* Select All */}
            <button
              onClick={handleSelectAll}
              className="px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors whitespace-nowrap"
            >
              {selectedClassIds.size === filteredClasses.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          {/* Selection Count */}
          {selectedClassIds.size > 0 && (
            <div className="mt-3 px-4 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <p className="text-sm font-medium text-blue-900 dark:text-blue-200">
                {selectedClassIds.size} {selectedClassIds.size === 1 ? 'class' : 'classes'} selected
              </p>
            </div>
          )}
        </div>

        {/* Classes List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-gray-300 border-t-blue-600"></div>
              <p className="text-gray-600 dark:text-gray-400 mt-4">Loading classes...</p>
            </div>
          ) : filteredClasses.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <p className="text-gray-600 dark:text-gray-400 font-medium">No classes found</p>
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                {searchQuery ? 'Try adjusting your search' : 'Create classes first to assign templates'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredClasses.map(cls => (
                <button
                  key={cls.id}
                  onClick={() => handleToggleClass(cls.id)}
                  className={`text-left p-4 rounded-xl border-2 transition-all ${
                    selectedClassIds.has(cls.id)
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Checkbox */}
                    <div className={`flex-shrink-0 w-5 h-5 mt-0.5 rounded border-2 flex items-center justify-center transition-colors ${
                      selectedClassIds.has(cls.id)
                        ? 'bg-blue-600 border-blue-600'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}>
                      {selectedClassIds.has(cls.id) && (
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>

                    {/* Class Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                          {cls.name}
                        </h3>
                        {cls.gradeLevel && (
                          <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 text-xs font-medium rounded-full whitespace-nowrap">
                            Grade {cls.gradeLevel}
                          </span>
                        )}
                      </div>

                      {/* Current Template Assignment */}
                      {cls.assignedTemplate ? (
                        <div className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400 mt-2">
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <span className="truncate">{cls.assignedTemplate.templateName}</span>
                        </div>
                      ) : (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                          No template assigned
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg font-medium transition-colors"
          >
            Cancel
          </button>

          <button
            onClick={handleProceedToTemplates}
            disabled={selectedClassIds.size === 0}
            className="px-8 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <span>Proceed to Templates</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
