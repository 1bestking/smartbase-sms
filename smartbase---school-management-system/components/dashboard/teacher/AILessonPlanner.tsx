import React, { useState, useCallback } from 'react';
import { User } from '../../../types';
import Card from '../../ui/Card';
import Button from '../../ui/Button';

interface AILessonPlannerProps {
  currentUser: User;
}

interface LessonPlan {
  title: string;
  subject: string;
  grade: number;
  duration: string;
  objectives: string[];
  materials: string[];
  activities: {
    title: string;
    duration: string;
    description: string;
  }[];
  assessment: string[];
  differentiation: string[];
  homework: string;
}

const AILessonPlanner: React.FC<AILessonPlannerProps> = ({ currentUser }) => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lessonPlan, setLessonPlan] = useState<LessonPlan | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [selectedGrade, setSelectedGrade] = useState(9);
  const [selectedSubject, setSelectedSubject] = useState('');

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/csv', 'text/plain'];
      if (validTypes.includes(file.type)) {
        setUploadedFile(file);
      } else {
        alert('Please upload a PDF, DOCX, CSV, or TXT file');
      }
    }
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setUploadedFile(file);
    }
  };

  const generateLessonPlan = async () => {
    if (!uploadedFile && !customPrompt) {
      alert('Please upload a file or enter a custom prompt');
      return;
    }

    setIsGenerating(true);

    // Simulate AI generation (replace with actual API call)
    setTimeout(() => {
      const mockPlan: LessonPlan = {
        title: uploadedFile ? `Lesson Plan from ${uploadedFile.name}` : 'Custom Lesson Plan',
        subject: selectedSubject || 'Science',
        grade: selectedGrade,
        duration: '45 minutes',
        objectives: [
          'Students will understand the main concepts presented in the document',
          'Students will be able to apply knowledge through hands-on activities',
          'Students will demonstrate critical thinking skills'
        ],
        materials: [
          'Textbook or handout',
          'Whiteboard and markers',
          'Student worksheets',
          'Multimedia presentation'
        ],
        activities: [
          {
            title: 'Introduction & Warm-up',
            duration: '10 minutes',
            description: 'Begin with an engaging question or activity to activate prior knowledge. Review key concepts from previous lessons.'
          },
          {
            title: 'Main Instruction',
            duration: '20 minutes',
            description: 'Present new material using multiple teaching methods: direct instruction, visual aids, and real-world examples. Encourage student questions and participation.'
          },
          {
            title: 'Guided Practice',
            duration: '10 minutes',
            description: 'Students work through examples with teacher guidance. Check for understanding and provide immediate feedback.'
          },
          {
            title: 'Closure & Assessment',
            duration: '5 minutes',
            description: 'Summarize key points. Quick formative assessment to gauge understanding. Preview next lesson.'
          }
        ],
        assessment: [
          'Formative: Question and answer during lesson',
          'Exit ticket: 3-2-1 (3 things learned, 2 questions, 1 application)',
          'Homework assignment for reinforcement'
        ],
        differentiation: [
          'Advanced learners: Additional challenge problems',
          'Struggling learners: Simplified materials and extra support',
          'Visual learners: Diagrams and graphic organizers',
          'Kinesthetic learners: Hands-on activities'
        ],
        homework: 'Complete worksheet pages 12-15. Review vocabulary terms. Prepare for mini-quiz next class.'
      };

      setLessonPlan(mockPlan);
      setIsGenerating(false);
    }, 3000);
  };

  const exportToPDF = () => {
    alert('Export to PDF functionality coming soon!');
  };

  const saveToLibrary = () => {
    alert('Saved to your lesson plan library!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          AI Lesson Planner
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Upload your materials or describe your lesson, and let AI create a comprehensive lesson plan
        </p>
      </div>

      {!lessonPlan ? (
        <>
          {/* File Upload Section */}
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Step 1: Upload Your Content
            </h2>
            
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className="border-2 border-dashed rounded-lg p-12 text-center transition-colors hover:border-primary-500"
              style={{ borderColor: uploadedFile ? 'var(--primary-color)' : 'var(--border-color)' }}
            >
              {uploadedFile ? (
                <div>
                  <div className="text-6xl mb-4">📄</div>
                  <p className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                    {uploadedFile.name}
                  </p>
                  <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                    {(uploadedFile.size / 1024).toFixed(2)} KB
                  </p>
                  <Button variant="secondary" onClick={() => setUploadedFile(null)}>
                    Remove File
                  </Button>
                </div>
              ) : (
                <div>
                  <div className="text-6xl mb-4">☁️</div>
                  <p className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                    Drag & drop your file here
                  </p>
                  <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                    or click to browse
                  </p>
                  <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    accept=".pdf,.docx,.csv,.txt"
                    onChange={handleFileUpload}
                  />
                  <label htmlFor="file-upload">
                    <Button as="span">
                      Choose File
                    </Button>
                  </label>
                  <p className="text-xs mt-4" style={{ color: 'var(--text-secondary)' }}>
                    Supported: PDF, DOCX, CSV, TXT (Max 10MB)
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Custom Prompt */}
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Step 2: Customize Your Lesson
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                  Subject
                </label>
                <input
                  type="text"
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  placeholder="e.g., Mathematics, Science, English"
                  className="w-full px-4 py-2 rounded-lg border"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                  Grade Level
                </label>
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(Number(e.target.value))}
                  className="w-full px-4 py-2 rounded-lg border"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)' }}
                >
                  {[7, 8, 9, 10, 11, 12].map(grade => (
                    <option key={grade} value={grade}>Grade {grade}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                Additional Instructions (Optional)
              </label>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g., Focus on hands-on activities, include group work, emphasize real-world applications..."
                rows={4}
                className="w-full px-4 py-2 rounded-lg border"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)' }}
              />
            </div>
          </Card>

          {/* Generate Button */}
          <div className="flex justify-center">
            <Button
              onClick={generateLessonPlan}
              disabled={isGenerating}
              size="lg"
              className="px-12"
            >
              {isGenerating ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating Lesson Plan...
                </>
              ) : (
                <>
                  ✨ Generate Lesson Plan with AI
                </>
              )}
            </Button>
          </div>
        </>
      ) : (
        /* Lesson Plan Display */
        <div className="space-y-6">
          {/* Header Actions */}
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Generated Lesson Plan
            </h2>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setLessonPlan(null)}>
                Generate New
              </Button>
              <Button variant="secondary" onClick={exportToPDF}>
                📄 Export PDF
              </Button>
              <Button onClick={saveToLibrary}>
                💾 Save to Library
              </Button>
            </div>
          </div>

          {/* Lesson Plan Content */}
          <Card className="p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                {lessonPlan.title}
              </h1>
              <div className="flex gap-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
                <span>📚 {lessonPlan.subject}</span>
                <span>🎓 Grade {lessonPlan.grade}</span>
                <span>⏱️ {lessonPlan.duration}</span>
              </div>
            </div>

            {/* Learning Objectives */}
            <section className="mb-8">
              <h2 className="text-xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                Learning Objectives
              </h2>
              <ul className="space-y-2">
                {lessonPlan.objectives.map((obj, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-primary-500">•</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{obj}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Materials Needed */}
            <section className="mb-8">
              <h2 className="text-xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                Materials Needed
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {lessonPlan.materials.map((material, idx) => (
                  <div key={idx} className="px-3 py-2 rounded-lg" style={{ backgroundColor: 'var(--surface-color)' }}>
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{material}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Lesson Activities */}
            <section className="mb-8">
              <h2 className="text-xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                Lesson Activities
              </h2>
              <div className="space-y-4">
                {lessonPlan.activities.map((activity, idx) => (
                  <div key={idx} className="p-4 rounded-lg" style={{ backgroundColor: 'var(--surface-color)' }}>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>
                        {idx + 1}. {activity.title}
                      </h3>
                      <span className="text-sm px-2 py-1 rounded" style={{ backgroundColor: 'var(--background-color)', color: 'var(--text-secondary)' }}>
                        {activity.duration}
                      </span>
                    </div>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {activity.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Assessment */}
            <section className="mb-8">
              <h2 className="text-xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                Assessment Strategies
              </h2>
              <ul className="space-y-2">
                {lessonPlan.assessment.map((assess, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-green-500">✓</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{assess}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Differentiation */}
            <section className="mb-8">
              <h2 className="text-xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                Differentiation Strategies
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {lessonPlan.differentiation.map((diff, idx) => (
                  <div key={idx} className="p-3 rounded-lg" style={{ backgroundColor: 'var(--surface-color)' }}>
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{diff}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Homework */}
            <section>
              <h2 className="text-xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                Homework Assignment
              </h2>
              <div className="p-4 rounded-lg" style={{ backgroundColor: 'var(--surface-color)' }}>
                <p style={{ color: 'var(--text-secondary)' }}>{lessonPlan.homework}</p>
              </div>
            </section>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AILessonPlanner;
