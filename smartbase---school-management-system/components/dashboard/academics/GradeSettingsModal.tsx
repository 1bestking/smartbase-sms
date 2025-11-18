import React, { useState, useEffect } from 'react';
import { db } from '../../../src/config/firebase';
import { doc, getDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { GradeSettings, GradeKeyword, GradeFormula, GradeColorRange, ReportCardKeyword, SubjectKeyword } from '../../../types/academics';
import { ColorRangesUI } from './ColorRangesUI';
import { useDynamicBranding } from '../../../hooks/useDynamicBranding';

interface GradeSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  schoolId: string;
  userId: string; // Admin ID
}

export const GradeSettingsModal: React.FC<GradeSettingsModalProps> = ({
  isOpen,
  onClose,
  schoolId,
  userId
}) => {
  const { styles, colors } = useDynamicBranding();
  const [keywords, setKeywords] = useState<GradeKeyword[]>([]);
  const [formulas, setFormulas] = useState<GradeFormula[]>([]);
  const [globalColorRanges, setGlobalColorRanges] = useState<GradeColorRange[]>([]);
  const [reportCardKeywords, setReportCardKeywords] = useState<ReportCardKeyword[]>([]);
  const [subjectKeywords, setSubjectKeywords] = useState<SubjectKeyword[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'keywords' | 'formulas' | 'colors' | 'reportKeywords' | 'subjectKeywords'>('keywords');
  
  // New keyword form state
  const [newKeyword, setNewKeyword] = useState('');
  const [newMaxPoints, setNewMaxPoints] = useState<number>(0);
  const [newKeywordDesc, setNewKeywordDesc] = useState('');
  
  // New formula form state
  const [newFormulaName, setNewFormulaName] = useState('');
  const [newFormulaExpression, setNewFormulaExpression] = useState('');
  const [newFormulaDesc, setNewFormulaDesc] = useState('');
  const [formulaError, setFormulaError] = useState('');
  
  // Color range form state
  const [newRangeMin, setNewRangeMin] = useState<number>(0);
  const [newRangeMax, setNewRangeMax] = useState<number>(100);
  const [newRangeColor, setNewRangeColor] = useState('#10B981');
  const [newRangeLabel, setNewRangeLabel] = useState('');
  const [editingColorRanges, setEditingColorRanges] = useState<{
    type: 'global' | 'keyword' | 'formula';
    id?: string;
  } | null>(null);
  
  // Report Card Keyword form state
  const [newReportKeyword, setNewReportKeyword] = useState('');
  const [newReportFieldName, setNewReportFieldName] = useState('');
  const [newReportDescription, setNewReportDescription] = useState('');
  const [newReportExample, setNewReportExample] = useState('');
  const [editingReportKeyword, setEditingReportKeyword] = useState<ReportCardKeyword | null>(null);
  
  // Subject Keyword form state
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectCode, setNewSubjectCode] = useState('');
  const [newSubjectPeriods, setNewSubjectPeriods] = useState<string>('1st, 2nd, 3rd, 4th, 5th, 6th');
  const [editingSubjectKeyword, setEditingSubjectKeyword] = useState<SubjectKeyword | null>(null);
  
  
  // Load existing settings from Firebase
  useEffect(() => {
    if (isOpen && schoolId) {
      loadSettings();
    }
  }, [isOpen, schoolId]);
  

  // Default Report Card Keywords
  const getDefaultReportCardKeywords = (): ReportCardKeyword[] => [
    {
      id: 'rck_studentName',
      keyword: '{{studentName}}',
      fieldName: 'studentName',
      description: "Student's Full Name",
      example: 'John Doe',
      isActive: true,
      createdAt: new Date().toISOString()
    },
    {
      id: 'rck_studentId',
      keyword: '{{studentId}}',
      fieldName: 'studentIdNumber',
      description: "Student's ID Number",
      example: 'STU-001',
      isActive: true,
      createdAt: new Date().toISOString()
    },
    {
      id: 'rck_class',
      keyword: '{{class}}',
      fieldName: 'className',
      description: 'Student Class Name',
      example: 'Grade 5 A',
      isActive: true,
      createdAt: new Date().toISOString()
    },
    {
      id: 'rck_grade',
      keyword: '{{grade}}',
      fieldName: 'gradeLevel',
      description: 'Student Grade Level',
      example: 'Grade 5',
      isActive: true,
      createdAt: new Date().toISOString()
    },
    {
      id: 'rck_idNumber',
      keyword: '{{idNumber}}',
      fieldName: 'studentIdNumber',
      description: "Student's ID (Alternative)",
      example: 'STU-001',
      isActive: true,
      createdAt: new Date().toISOString()
    }
  ];

  const toggleReportCardKeywordActive = (id: string) => {
    setReportCardKeywords(reportCardKeywords.map(kw => 
      kw.id === id ? { ...kw, isActive: !kw.isActive } : kw
    ));
  };
  
  const addReportCardKeyword = () => {
    // Validate inputs
    if (!newReportKeyword.trim()) {
      alert('Please enter a keyword (e.g., parentName)');
      return;
    }
    
    // Ensure keyword is wrapped in double curly braces
    let keyword = newReportKeyword.trim();
    if (!keyword.startsWith('{{')) {
      keyword = '{{' + keyword;
    }
    if (!keyword.endsWith('}}')) {
      keyword = keyword + '}}';
    }
    
    // Check for duplicate keywords
    if (reportCardKeywords.some(kw => kw.keyword.toLowerCase() === keyword.toLowerCase())) {
      alert('This keyword already exists!');
      return;
    }
    
    // Auto-generate field name from keyword (remove {{ and }})
    const fieldName = keyword.replace(/^\{\{/, '').replace(/\}\}$/, '');
    
    const newKeyword: ReportCardKeyword = {
      id: `rck_${Date.now()}`,
      keyword,
      fieldName: fieldName,
      description: newReportDescription.trim() || fieldName,
      example: newReportExample.trim() || 'Example value',
      isActive: true,
      createdAt: new Date().toISOString()
    };
    
    setReportCardKeywords([...reportCardKeywords, newKeyword]);
    
    // Clear form
    setNewReportKeyword('');
    setNewReportDescription('');
    setNewReportExample('');
  };
  
  const startEditReportKeyword = (keyword: ReportCardKeyword) => {
    setEditingReportKeyword(keyword);
    // Remove {{ }} for editing
    const cleanKeyword = keyword.keyword.replace(/^\{\{/, '').replace(/\}\}$/, '');
    setNewReportKeyword(cleanKeyword);
    setNewReportDescription(keyword.description);
    setNewReportExample(keyword.example);
  };
  
  const updateReportCardKeyword = () => {
    if (!editingReportKeyword) return;
    
    // Validate inputs
    if (!newReportKeyword.trim()) {
      alert('Please enter a keyword');
      return;
    }
    
    // Ensure keyword is wrapped in double curly braces
    let keyword = newReportKeyword.trim();
    if (!keyword.startsWith('{{')) {
      keyword = '{{' + keyword;
    }
    if (!keyword.endsWith('}}')) {
      keyword = keyword + '}}';
    }
    
    // Check for duplicate keywords (excluding the one being edited)
    if (reportCardKeywords.some(kw => kw.id !== editingReportKeyword.id && kw.keyword.toLowerCase() === keyword.toLowerCase())) {
      alert('This keyword already exists!');
      return;
    }
    
    // Auto-generate field name from keyword (remove {{ and }})
    const fieldName = keyword.replace(/^\{\{/, '').replace(/\}\}$/, '');
    
    setReportCardKeywords(reportCardKeywords.map(kw => 
      kw.id === editingReportKeyword.id 
        ? {
            ...kw,
            keyword,
            fieldName: fieldName,
            description: newReportDescription.trim() || fieldName,
            example: newReportExample.trim() || 'Example value'
          }
        : kw
    ));
    
    // Clear form and editing state
    cancelEditReportKeyword();
  };
  
  const cancelEditReportKeyword = () => {
    setEditingReportKeyword(null);
    setNewReportKeyword('');
    setNewReportDescription('');
    setNewReportExample('');
  };
  
  const deleteReportCardKeyword = (id: string) => {
    if (window.confirm('Are you sure you want to delete this keyword?')) {
      setReportCardKeywords(reportCardKeywords.filter(kw => kw.id !== id));
      // If we were editing this keyword, cancel the edit
      if (editingReportKeyword?.id === id) {
        cancelEditReportKeyword();
      }
    }
  };
  
  // Subject Keywords CRUD functions
  const addSubjectKeyword = () => {
    if (!newSubjectName.trim()) {
      alert('Please enter a subject name');
      return;
    }
    
    // Parse periods from comma-separated string
    const periods = newSubjectPeriods
      .split(',')
      .map(p => p.trim())
      .filter(p => p.length > 0);
    
    if (periods.length === 0) {
      alert('Please enter at least one period (e.g., 1st, 2nd, 3rd)');
      return;
    }
    
    // Check for duplicate subject names
    if (subjectKeywords.some(sk => sk.subjectName.toLowerCase() === newSubjectName.trim().toLowerCase())) {
      alert('A subject with this name already exists!');
      return;
    }
    
    const newSubject: SubjectKeyword = {
      id: `sk_${Date.now()}`,
      subjectName: newSubjectName.trim(),
      subjectCode: newSubjectCode.trim() || undefined,
      periods,
      isActive: true,
      createdAt: new Date().toISOString()
    };
    
    setSubjectKeywords([...subjectKeywords, newSubject]);
    
    // Clear form
    setNewSubjectName('');
    setNewSubjectCode('');
    setNewSubjectPeriods('1st, 2nd, 3rd, 4th, 5th, 6th');
  };
  
  const startEditSubjectKeyword = (subject: SubjectKeyword) => {
    setEditingSubjectKeyword(subject);
    setNewSubjectName(subject.subjectName);
    setNewSubjectCode(subject.subjectCode || '');
    setNewSubjectPeriods(subject.periods.join(', '));
  };
  
  const updateSubjectKeyword = () => {
    if (!editingSubjectKeyword) return;
    
    if (!newSubjectName.trim()) {
      alert('Please enter a subject name');
      return;
    }
    
    const periods = newSubjectPeriods
      .split(',')
      .map(p => p.trim())
      .filter(p => p.length > 0);
    
    if (periods.length === 0) {
      alert('Please enter at least one period');
      return;
    }
    
    // Check for duplicate subject names (excluding current one)
    if (subjectKeywords.some(sk => 
      sk.id !== editingSubjectKeyword.id && 
      sk.subjectName.toLowerCase() === newSubjectName.trim().toLowerCase()
    )) {
      alert('A subject with this name already exists!');
      return;
    }
    
    setSubjectKeywords(subjectKeywords.map(sk => 
      sk.id === editingSubjectKeyword.id
        ? {
            ...sk,
            subjectName: newSubjectName.trim(),
            subjectCode: newSubjectCode.trim() || undefined,
            periods,
            updatedAt: new Date().toISOString()
          }
        : sk
    ));
    
    cancelEditSubjectKeyword();
  };
  
  const cancelEditSubjectKeyword = () => {
    setEditingSubjectKeyword(null);
    setNewSubjectName('');
    setNewSubjectCode('');
    setNewSubjectPeriods('1st, 2nd, 3rd, 4th, 5th, 6th');
  };
  
  const toggleSubjectKeywordActive = (id: string) => {
    setSubjectKeywords(subjectKeywords.map(sk => 
      sk.id === id ? { ...sk, isActive: !sk.isActive } : sk
    ));
  };
  
  const deleteSubjectKeyword = (id: string) => {
    if (window.confirm('Are you sure you want to delete this subject? This will affect report card grade mapping.')) {
      setSubjectKeywords(subjectKeywords.filter(sk => sk.id !== id));
      if (editingSubjectKeyword?.id === id) {
        cancelEditSubjectKeyword();
      }
    }
  };

  const loadSettings = async () => {
    setLoading(true);
    try {
      const settingsRef = doc(db, 'schools', schoolId, 'gradeSettings', 'default');
      const settingsSnap = await getDoc(settingsRef);
      
      if (settingsSnap.exists()) {
        const data = settingsSnap.data() as GradeSettings;
        setKeywords(data.keywords || []);
        setFormulas(data.formulas || []);
        setGlobalColorRanges(data.globalColorRanges || []);
        setReportCardKeywords(data.reportCardKeywords || getDefaultReportCardKeywords());
        setSubjectKeywords(data.subjectKeywords || []);
      } else {
        // Set default report card keywords if no settings exist
        setReportCardKeywords(getDefaultReportCardKeywords());
      }
    } catch (error) {
      console.error('Error loading grade settings:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const addKeyword = () => {
    if (!newKeyword.trim() || newMaxPoints <= 0) {
      alert('Please enter a valid keyword and max points');
      return;
    }
    
    const keyword: GradeKeyword = {
      id: `kw_${Date.now()}`,
      keyword: newKeyword.trim(),
      maxPoints: newMaxPoints,
      ...(newKeywordDesc.trim() && { description: newKeywordDesc.trim() }),
      isActive: true,
      createdAt: new Date().toISOString()
    };
    
    setKeywords([...keywords, keyword]);
    setNewKeyword('');
    setNewMaxPoints(0);
    setNewKeywordDesc('');
  };
  
  const removeKeyword = (id: string) => {
    setKeywords(keywords.filter(k => k.id !== id));
  };
  
  const toggleKeywordActive = (id: string) => {
    setKeywords(keywords.map(k => 
      k.id === id ? { ...k, isActive: !k.isActive } : k
    ));
  };
  
  // Validate formula syntax
  const validateFormula = (expr: string): { valid: boolean; error?: string } => {
    try {
      // Check for allowed characters only: letters, numbers, spaces, +, -, *, /, %, ^, (, ), .
      const allowedPattern = /^[a-zA-Z0-9\s+\-*/%^().]+$/;
      if (!allowedPattern.test(expr)) {
        return { valid: false, error: 'Formula contains invalid characters. Only letters, numbers, spaces, +, -, *, /, %, ^, and parentheses are allowed.' };
      }
      
      // Check balanced parentheses
      let parenCount = 0;
      for (const char of expr) {
        if (char === '(') parenCount++;
        if (char === ')') parenCount--;
        if (parenCount < 0) {
          return { valid: false, error: 'Unbalanced parentheses: closing parenthesis without matching opening parenthesis.' };
        }
      }
      if (parenCount !== 0) {
        return { valid: false, error: 'Unbalanced parentheses: missing closing parenthesis.' };
      }
      
      // Check for consecutive operators
      if (/[+\-*/%^]{2,}/.test(expr.replace(/\s/g, ''))) {
        return { valid: false, error: 'Invalid syntax: consecutive operators detected.' };
      }
      
      // Check operators not at start/end (except - for negation)
      const trimmed = expr.trim();
      if (trimmed.length > 0) {
        const lastChar = trimmed[trimmed.length - 1];
        if (['+', '-', '*', '/', '%', '^'].includes(lastChar)) {
          return { valid: false, error: 'Formula cannot end with an operator.' };
        }
      }
      
      return { valid: true };
    } catch (error) {
      return { valid: false, error: 'Unknown validation error occurred.' };
    }
  };
  
  const addFormula = () => {
    if (!newFormulaName.trim() || !newFormulaExpression.trim()) {
      setFormulaError('Please enter a valid formula name and expression');
      return;
    }
    
    // Validate formula syntax
    const validation = validateFormula(newFormulaExpression.trim());
    if (!validation.valid) {
      setFormulaError(validation.error || 'Invalid formula syntax');
      return;
    }
    
    const formula: GradeFormula = {
      id: `fm_${Date.now()}`,
      name: newFormulaName.trim(),
      formula: newFormulaExpression.trim(),
      ...(newFormulaDesc.trim() && { description: newFormulaDesc.trim() }),
      isActive: true,
      createdAt: new Date().toISOString()
    };
    
    setFormulas([...formulas, formula]);
    setNewFormulaName('');
    setNewFormulaExpression('');
    setNewFormulaDesc('');
    setFormulaError('');
  };
  
  const removeFormula = (id: string) => {
    setFormulas(formulas.filter(f => f.id !== id));
  };
  
  const toggleFormulaActive = (id: string) => {
    setFormulas(formulas.map(f => 
      f.id === id ? { ...f, isActive: !f.isActive } : f
    ));
  };
  
  // Color range management
  const addGlobalColorRange = () => {
    if (!newRangeLabel.trim() || newRangeMin > newRangeMax) {
      alert('Please enter valid range values');
      return;
    }
    
    const newRange: GradeColorRange = {
      id: `cr_${Date.now()}`,
      minValue: newRangeMin,
      maxValue: newRangeMax,
      color: newRangeColor,
      label: newRangeLabel.trim()
    };
    
    setGlobalColorRanges([...globalColorRanges, newRange]);
    setNewRangeMin(0);
    setNewRangeMax(100);
    setNewRangeColor('#10B981');
    setNewRangeLabel('');
  };
  
  const removeGlobalColorRange = (id: string) => {
    setGlobalColorRanges(globalColorRanges.filter(r => r.id !== id));
  };
  
  const addKeywordColorRange = (keywordId: string) => {
    if (!newRangeLabel.trim() || newRangeMin > newRangeMax) {
      alert('Please enter valid range values');
      return;
    }
    
    const newRange: GradeColorRange = {
      id: `cr_${Date.now()}`,
      minValue: newRangeMin,
      maxValue: newRangeMax,
      color: newRangeColor,
      label: newRangeLabel.trim()
    };
    
    setKeywords(keywords.map(kw => {
      if (kw.id === keywordId) {
        const existing = kw.colorRanges || [];
        return { ...kw, colorRanges: [...existing, newRange] };
      }
      return kw;
    }));
    
    setNewRangeMin(0);
    setNewRangeMax(100);
    setNewRangeColor('#10B981');
    setNewRangeLabel('');
  };
  
  const addFormulaColorRange = (formulaId: string) => {
    if (!newRangeLabel.trim() || newRangeMin > newRangeMax) {
      alert('Please enter valid range values');
      return;
    }
    
    const newRange: GradeColorRange = {
      id: `cr_${Date.now()}`,
      minValue: newRangeMin,
      maxValue: newRangeMax,
      color: newRangeColor,
      label: newRangeLabel.trim()
    };
    
    setFormulas(formulas.map(fm => {
      if (fm.id === formulaId) {
        const existing = fm.colorRanges || [];
        return { ...fm, colorRanges: [...existing, newRange] };
      }
      return fm;
    }));
    
    setNewRangeMin(0);
    setNewRangeMax(100);
    setNewRangeColor('#10B981');
    setNewRangeLabel('');
  };
  
  const saveSettings = async () => {
    setSaving(true);
    try {
      // Clean keywords and formulas to remove undefined values and ensure valid data
      const cleanKeywords = keywords.map(kw => {
        const clean: any = {
          id: kw.id,
          keyword: kw.keyword,
          maxPoints: kw.maxPoints,
          isActive: kw.isActive !== undefined ? kw.isActive : true,
          createdAt: kw.createdAt || new Date().toISOString()
        };
        if (kw.description) clean.description = kw.description;
        if (kw.colorRanges && kw.colorRanges.length > 0) {
          clean.colorRanges = kw.colorRanges.filter(cr => cr && cr.id); // Remove any undefined ranges
        }
        return clean;
      });
      
      const cleanFormulas = formulas.map(fm => {
        const clean: any = {
          id: fm.id,
          name: fm.name,
          formula: fm.formula,
          isActive: fm.isActive !== undefined ? fm.isActive : true,
          createdAt: fm.createdAt || new Date().toISOString()
        };
        if (fm.description) clean.description = fm.description;
        if (fm.colorRanges && fm.colorRanges.length > 0) {
          clean.colorRanges = fm.colorRanges.filter(cr => cr && cr.id); // Remove any undefined ranges
        }
        return clean;
      });
      
      // Clean report card keywords - remove undefined values
      const cleanReportCardKeywords = (reportCardKeywords || []).filter(kw => kw && kw.id && kw.keyword).map(kw => {
        const clean: any = {
          id: kw.id,
          keyword: kw.keyword,
          fieldName: kw.fieldName,
          description: kw.description,
          example: kw.example,
          isActive: kw.isActive !== undefined ? kw.isActive : true,
          createdAt: kw.createdAt || new Date().toISOString()
        };
        if (kw.updatedAt) clean.updatedAt = kw.updatedAt;
        return clean;
      });
      
      // Clean subject keywords - remove undefined values
      const cleanSubjectKeywords = (subjectKeywords || []).filter(sk => sk && sk.id && sk.subjectName).map(sk => {
        const clean: any = {
          id: sk.id,
          subjectName: sk.subjectName,
          periods: sk.periods || [],
          isActive: sk.isActive !== undefined ? sk.isActive : true,
          createdAt: sk.createdAt || new Date().toISOString()
        };
        if (sk.subjectCode) clean.subjectCode = sk.subjectCode;
        if (sk.updatedAt) clean.updatedAt = sk.updatedAt;
        return clean;
      });
      
      // Clean global color ranges - remove undefined values
      const cleanGlobalColorRanges = (globalColorRanges || []).filter(cr => cr && cr.id && cr.label).map(cr => ({
        id: cr.id,
        minValue: cr.minValue,
        maxValue: cr.maxValue,
        color: cr.color,
        label: cr.label
      }));
      
      const settingsData: any = {
        id: 'default',
        schoolId,
        keywords: cleanKeywords,
        formulas: cleanFormulas,
        reportCardKeywords: cleanReportCardKeywords,
        subjectKeywords: cleanSubjectKeywords,
        globalColorRanges: cleanGlobalColorRanges,
        updatedAt: new Date().toISOString()
      };
      
      // Only add updatedBy if userId is provided
      if (userId) {
        settingsData.updatedBy = userId;
      }
      
      const settingsRef = doc(db, 'schools', schoolId, 'gradeSettings', 'default');
      await setDoc(settingsRef, settingsData);
      
      alert('Grade settings saved successfully!');
      onClose();
    } catch (error) {
      console.error('Error saving grade settings:', error);
      alert('Failed to save grade settings');
    } finally {
      setSaving(false);
    }
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto" style={styles.surfaceBg}>
        {/* Header */}
        <div className="sticky top-0 border-b px-6 py-4 flex justify-between items-center" style={{ ...styles.gradient, borderColor: colors.primaryColor + '30' }}>
          <h2 className="text-2xl font-bold" style={{ color: 'white' }}>Grade Settings</h2>
          <button
            onClick={onClose}
            className="text-2xl font-bold transition-all hover:scale-110"
            style={{ color: 'white' }}
          >
            ×
          </button>
        </div>
        
        {loading ? (
          <div className="p-8 text-center" style={styles.surfaceBg}>
            <p style={styles.textSecondary}>Loading settings...</p>
          </div>
        ) : (
          <div className="p-6 space-y-8" style={styles.surfaceBg}>
            {/* Tab Navigation */}
            <div className="flex gap-2 border-b mb-6" style={{ borderColor: colors.primaryColor + '30' }}>
              <button
                onClick={() => setActiveTab('keywords')}
                className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${
                  activeTab === 'keywords'
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                Keywords
              </button>
              <button
                onClick={() => setActiveTab('formulas')}
                className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${
                  activeTab === 'formulas'
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                Formulas
              </button>
              <button
                onClick={() => setActiveTab('colors')}
                className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${
                  activeTab === 'colors'
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                🎨 Color Ranges
              </button>
              <button
                onClick={() => setActiveTab('reportKeywords')}
                className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${
                  activeTab === 'reportKeywords'
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                📝 Report Card Keywords
              </button>
              <button
                onClick={() => setActiveTab('subjectKeywords')}
                className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${
                  activeTab === 'subjectKeywords'
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                📚 Subject Keywords
              </button>
            </div>

            {/* Keywords Tab */}
            {activeTab === 'keywords' && (
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Grade Keywords
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Define keywords that automatically set point limits when used in column headers.
              </p>
              
              {/* Add New Keyword Form */}
              <div className=" p-4 rounded-lg mb-4" style={{ backgroundColor: colors.primaryColor + '10' }}>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <input
                    type="text"
                    placeholder="Keyword (e.g., Assignment)"
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-branded-surface text-gray-900 dark:text-white"
                  />
                  <input
                    type="number"
                    placeholder="Max Points"
                    value={newMaxPoints || ''}
                    onChange={(e) => setNewMaxPoints(parseInt(e.target.value) || 0)}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-branded-surface text-gray-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Description (optional)"
                    value={newKeywordDesc}
                    onChange={(e) => setNewKeywordDesc(e.target.value)}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-branded-surface text-gray-900 dark:text-white"
                  />
                  <button
                    onClick={addKeyword}
                    className="px-4 py-2 bg-branded-primary text-white rounded-lg hover:bg-blue-700 font-semibold"
                  >
                    Add Keyword
                  </button>
                </div>
              </div>
              
              {/* Keywords List */}
              <div className="space-y-2">
                {keywords.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400 text-sm italic">No keywords defined yet</p>
                ) : (
                  keywords.map(kw => (
                    <div
                      key={kw.id}
                      className={`flex items-center justify-between p-3 rounded-lg border ${
                        kw.isActive
                          ? 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600'
                          : 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-500 opacity-60'
                      }`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {kw.keyword}
                          </span>
                          <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full font-medium">
                            {kw.maxPoints} pts
                          </span>
                          {!kw.isActive && (
                            <span className="text-xs text-gray-500 dark:text-gray-400">(Inactive)</span>
                          )}
                        </div>
                        {kw.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {kw.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleKeywordActive(kw.id)}
                          className={`px-3 py-1 text-xs rounded ${
                            kw.isActive
                              ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                              : 'bg-green-100 text-green-800 hover:bg-green-200'
                          }`}
                        >
                          {kw.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => removeKeyword(kw.id)}
                          className="px-3 py-1 bg-red-100 text-red-800 hover:bg-red-200 text-xs rounded"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            )}
            
            {/* Formulas Tab */}
            {activeTab === 'formulas' && (
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Grade Formulas
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Define calculation formulas for columns (e.g., Average, Total). Use keyword names in formulas.
              </p>
              
              {/* Formula Examples */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
                <h4 className="font-semibold text-blue-900 dark:text-blue-200 mb-2 text-sm">
                  📚 Formula Examples
                </h4>
                <div className="space-y-2 text-xs text-blue-800 dark:text-blue-300">
                  <div>
                    <strong>Simple Average:</strong>
                    <code className="ml-2 px-2 py-1 bg-branded-surface rounded">
                      (Assignment + Quiz + Exam) / 3
                    </code>
                  </div>
                  <div>
                    <strong>Weighted Average:</strong>
                    <code className="ml-2 px-2 py-1 bg-branded-surface rounded">
                      Assignment * 0.3 + Quiz * 0.2 + Exam * 0.5
                    </code>
                  </div>
                  <div>
                    <strong>Complex Calculation:</strong>
                    <code className="ml-2 px-2 py-1 bg-branded-surface rounded">
                      (Assignment + Quiz + PubQuiz + GroupWork + Test) / 5 + Exam / 2
                    </code>
                  </div>
                  <div>
                    <strong>With Parentheses:</strong>
                    <code className="ml-2 px-2 py-1 bg-branded-surface rounded">
                      ((Assignment + Quiz) / 2 + Exam) / 2
                    </code>
                  </div>
                  <div className="mt-2 pt-2 border-t border-blue-200 dark:border-blue-800">
                    <strong>Supported operators:</strong> + (add), - (subtract), * (multiply), / (divide), % (modulo), ^ (exponent), ( ) (parentheses)
                  </div>
                </div>
              </div>
              
              {/* Add New Formula Form */}
              <div className=" p-4 rounded-lg mb-4" style={{ backgroundColor: colors.primaryColor + '10' }}>
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Formula Name (e.g., Average)"
                      value={newFormulaName}
                      onChange={(e) => {
                        setNewFormulaName(e.target.value);
                        setFormulaError('');
                      }}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-branded-surface text-gray-900 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Formula (e.g., (Assignment + Exam + Quiz) / 3)"
                      value={newFormulaExpression}
                      onChange={(e) => {
                        setNewFormulaExpression(e.target.value);
                        setFormulaError('');
                      }}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-branded-surface text-gray-900 dark:text-white"
                    />
                  </div>
                  {formulaError && (
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <p className="text-sm text-red-800 dark:text-red-200">
                        ⚠️ {formulaError}
                      </p>
                    </div>
                  )}
                  <div className="flex gap-3">
                    <input
                      type="text"
                      placeholder="Description (optional)"
                      value={newFormulaDesc}
                      onChange={(e) => setNewFormulaDesc(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-branded-surface text-gray-900 dark:text-white"
                    />
                    <button
                      onClick={addFormula}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
                    >
                      Add Formula
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Formulas List */}
              <div className="space-y-2">
                {formulas.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400 text-sm italic">No formulas defined yet</p>
                ) : (
                  formulas.map(fm => (
                    <div
                      key={fm.id}
                      className={`flex items-center justify-between p-3 rounded-lg border ${
                        fm.isActive
                          ? 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600'
                          : 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-500 opacity-60'
                      }`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {fm.name}
                          </span>
                          <code className="px-2 py-1 bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 text-xs rounded font-mono">
                            {fm.formula}
                          </code>
                          {!fm.isActive && (
                            <span className="text-xs text-gray-500 dark:text-gray-400">(Inactive)</span>
                          )}
                        </div>
                        {fm.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {fm.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleFormulaActive(fm.id)}
                          className={`px-3 py-1 text-xs rounded ${
                            fm.isActive
                              ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                              : 'bg-green-100 text-green-800 hover:bg-green-200'
                          }`}
                        >
                          {fm.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => removeFormula(fm.id)}
                          className="px-3 py-1 bg-red-100 text-red-800 hover:bg-red-200 text-xs rounded"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            )}

            {/* Color Ranges Tab */}
            {activeTab === 'colors' && (
              <ColorRangesUI
                globalColorRanges={globalColorRanges}
                onAddRange={addGlobalColorRange}
                onRemoveRange={removeGlobalColorRange}
                newRangeMin={newRangeMin}
                newRangeMax={newRangeMax}
                newRangeColor={newRangeColor}
                newRangeLabel={newRangeLabel}
                setNewRangeMin={setNewRangeMin}
                setNewRangeMax={setNewRangeMax}
                setNewRangeColor={setNewRangeColor}
                setNewRangeLabel={setNewRangeLabel}
              />
            )}

            {/* Report Card Keywords Tab */}
            {activeTab === 'reportKeywords' && (
              <div>
                <div className="mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    Report Card Keywords
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Add keywords to templates (like <code className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">{'{{studentName}}'}</code>) and they'll automatically fill with each student's data.
                  </p>
                </div>
                
                {/* Add/Edit Keyword Form */}
                <div className="bg-branded-surface border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-6">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                    {editingReportKeyword ? 'Edit Keyword' : 'Add New Keyword'}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                    <input
                      type="text"
                      placeholder="Keyword (e.g., parentName)"
                      value={newReportKeyword}
                      onChange={(e) => setNewReportKeyword(e.target.value)}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-branded-surface text-sm text-gray-900 dark:text-white placeholder-gray-400"
                    />
                    <input
                      type="text"
                      placeholder="Description (optional)"
                      value={newReportDescription}
                      onChange={(e) => setNewReportDescription(e.target.value)}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-branded-surface text-sm text-gray-900 dark:text-white placeholder-gray-400"
                    />
                    <input
                      type="text"
                      placeholder="Example (optional)"
                      value={newReportExample}
                      onChange={(e) => setNewReportExample(e.target.value)}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-branded-surface text-sm text-gray-900 dark:text-white placeholder-gray-400"
                    />
                  </div>
                  <div className="flex gap-2">
                    {editingReportKeyword ? (
                      <>
                        <button
                          onClick={updateReportCardKeyword}
                          className="px-4 py-2 bg-branded-primary text-white text-sm rounded-md hover:bg-blue-700"
                        >
                          Update
                        </button>
                        <button
                          onClick={cancelEditReportKeyword}
                          className="px-4 py-2 bg-gray-400 text-white text-sm rounded-md hover:bg-gray-500"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={addReportCardKeyword}
                        className="px-4 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
                      >
                        + Add Keyword
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Keywords List */}
                <div className="space-y-2">
                  {reportCardKeywords.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 text-sm italic text-center py-8">No keywords yet. Add one above to get started.</p>
                  ) : (
                    <div className="bg-branded-surface border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                      <table className="w-full">
                        <thead className="" style={{ backgroundColor: colors.primaryColor + '10' }}>
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Keyword</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Description</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Example</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Status</th>
                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                          {reportCardKeywords.map(kw => (
                            <tr key={kw.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 ${
                              !kw.isActive ? 'opacity-50' : ''
                            }`}>
                              <td className="px-4 py-3">
                                <code className="px-2 py-1 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-mono rounded">
                                  {kw.keyword}
                                </code>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                                {kw.description}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                                {kw.example}
                              </td>
                              <td className="px-4 py-3">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                  kw.isActive 
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                                    : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                }`}>
                                  {kw.isActive ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => startEditReportKeyword(kw)}
                                    className="text-branded-primary hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm"
                                    title="Edit"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => toggleReportCardKeywordActive(kw.id)}
                                    className="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300 text-sm"
                                  >
                                    {kw.isActive ? 'Disable' : 'Enable'}
                                  </button>
                                  <button
                                    onClick={() => deleteReportCardKeyword(kw.id)}
                                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 text-sm"
                                    title="Delete"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
                
                {/* Quick Help */}
                <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <span className="font-medium">💡 Tip:</span> Use keywords in your templates like <code className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-xs">{'{{studentName}}'}</code> and they automatically become <strong>John Doe</strong> for each student.
                  </p>
                </div>
              </div>
            )}

            {/* Subject Keywords Tab */}
            {activeTab === 'subjectKeywords' && (
              <div>
                <div className="mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    Subject Keywords
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Define subjects and their periods for automatic grade mapping to student report cards. When teachers publish grades for a subject and period, they automatically fill the matching cells in report cards.
                  </p>
                </div>
                
                {/* Example Box */}
                <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-200 mb-2 text-sm">
                    📖 How it works
                  </h4>
                  <div className="space-y-2 text-xs text-blue-800 dark:text-blue-300">
                    <p><strong>1.</strong> Define subjects (Mathematics, English, Science) and periods (1st, 2nd, 3rd...)</p>
                    <p><strong>2.</strong> In report card templates, place keywords like <code className="px-1.5 py-0.5 bg-branded-surface rounded">{`{{mathematics_1st}}`}</code></p>
                    <p><strong>3.</strong> When teachers publish Mathematics grades for 1st period, all matching students' report cards are automatically updated</p>
                    <p><strong>4.</strong> System generates all period combinations: <code className="px-1.5 py-0.5 bg-branded-surface rounded">{`{{mathematics_1st}}`}</code>, <code className="px-1.5 py-0.5 bg-branded-surface rounded">{`{{mathematics_2nd}}`}</code>, etc.</p>
                  </div>
                </div>
                
                {/* Add/Edit Subject Form */}
                <div className="bg-branded-surface border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-6">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                    {editingSubjectKeyword ? 'Edit Subject' : 'Add New Subject'}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                    <input
                      type="text"
                      placeholder="Subject Name (e.g., Mathematics)"
                      value={newSubjectName}
                      onChange={(e) => setNewSubjectName(e.target.value)}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-branded-surface text-sm text-gray-900 dark:text-white placeholder-gray-400"
                    />
                    <input
                      type="text"
                      placeholder="Subject Code (optional, e.g., MATH)"
                      value={newSubjectCode}
                      onChange={(e) => setNewSubjectCode(e.target.value)}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-branded-surface text-sm text-gray-900 dark:text-white placeholder-gray-400"
                    />
                    <input
                      type="text"
                      placeholder="Periods (e.g., 1st, 2nd, 3rd)"
                      value={newSubjectPeriods}
                      onChange={(e) => setNewSubjectPeriods(e.target.value)}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-branded-surface text-sm text-gray-900 dark:text-white placeholder-gray-400"
                    />
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Separate periods with commas (e.g., "1st, 2nd, 3rd, Exam, Average")</p>
                  <div className="flex gap-2">
                    {editingSubjectKeyword ? (
                      <>
                        <button
                          onClick={updateSubjectKeyword}
                          className="px-4 py-2 bg-branded-primary text-white text-sm rounded-md hover:bg-blue-700"
                        >
                          Update Subject
                        </button>
                        <button
                          onClick={cancelEditSubjectKeyword}
                          className="px-4 py-2 bg-gray-400 text-white text-sm rounded-md hover:bg-gray-500"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={addSubjectKeyword}
                        className="px-4 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
                      >
                        + Add Subject
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Subjects List */}
                <div className="space-y-4">
                  {subjectKeywords.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 text-sm italic text-center py-8">No subjects yet. Add one above to get started.</p>
                  ) : (
                    subjectKeywords.map(subject => (
                      <div key={subject.id} className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 ${
                        !subject.isActive ? 'opacity-50' : ''
                      }`}>
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-1">
                              <h5 className="font-semibold text-gray-900 dark:text-white">{subject.subjectName}</h5>
                              {subject.subjectCode && (
                                <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded">
                                  {subject.subjectCode}
                                </span>
                              )}
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                subject.isActive 
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                                  : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                              }`}>
                                {subject.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {subject.periods.length} periods configured
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => startEditSubjectKeyword(subject)}
                              className="text-branded-primary hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => toggleSubjectKeywordActive(subject.id)}
                              className="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300 text-sm"
                            >
                              {subject.isActive ? 'Disable' : 'Enable'}
                            </button>
                            <button
                              onClick={() => deleteSubjectKeyword(subject.id)}
                              className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 text-sm"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        
                        {/* Generated Keywords Preview */}
                        <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                          <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Generated Keywords:</p>
                          <div className="flex flex-wrap gap-2">
                            {subject.periods.map((period, idx) => {
                              const cleanSubject = subject.subjectName.toLowerCase().replace(/\s+/g, '_');
                              const cleanPeriod = period.toLowerCase().replace(/\s+/g, '_');
                              const keyword = `{{${cleanSubject}_${cleanPeriod}}}`;
                              return (
                                <code key={idx} className="px-2 py-1 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-mono rounded">
                                  {keyword}
                                </code>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

          </div>
        )}

        
        {/* Footer - Show different buttons based on active tab */}
        <div className="sticky bottom-0  border-t border-gray-200 dark:border-gray-600 px-6 py-4 flex justify-end gap-3" style={{ backgroundColor: colors.primaryColor + '10' }}>
          <button
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 disabled:opacity-50"
          >
            Close
          </button>
          <button
            onClick={saveSettings}
            disabled={saving}
            className="px-6 py-2 bg-branded-primary text-white rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
};
