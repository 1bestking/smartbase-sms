import React, { useState, useCallback } from 'react';
import { User } from '../../../types';
import Card from '../../ui/Card';
import Button from '../../ui/Button';

interface AIQuizGeneratorProps {
  currentUser: User;
}

type QuestionType = 'multiple-choice' | 'true-false' | 'short-answer' | 'fill-blank';
type Difficulty = 'easy' | 'medium' | 'hard';

interface Question {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation?: string;
  points: number;
}

interface Quiz {
  title: string;
  subject: string;
  grade: number;
  difficulty: Difficulty;
  totalPoints: number;
  questions: Question[];
}

const AIQuizGenerator: React.FC<AIQuizGeneratorProps> = ({ currentUser }) => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedGrade, setSelectedGrade] = useState(9);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [numQuestions, setNumQuestions] = useState(10);
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>(['multiple-choice']);
  const [customInstructions, setCustomInstructions] = useState('');

  const questionTypes: { value: QuestionType; label: string; icon: string }[] = [
    { value: 'multiple-choice', label: 'Multiple Choice', icon: '🔘' },
    { value: 'true-false', label: 'True/False', icon: '✓✗' },
    { value: 'short-answer', label: 'Short Answer', icon: '✍️' },
    { value: 'fill-blank', label: 'Fill in the Blank', icon: '___' }
  ];

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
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

  const toggleQuestionType = (type: QuestionType) => {
    if (selectedTypes.includes(type)) {
      if (selectedTypes.length > 1) {
        setSelectedTypes(selectedTypes.filter(t => t !== type));
      }
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const generateQuiz = async () => {
    if (!uploadedFile && !selectedSubject) {
      alert('Please upload a file or specify a subject');
      return;
    }

    setIsGenerating(true);

    // Mock quiz generation (replace with actual API call)
    setTimeout(() => {
      const mockQuestions: Question[] = Array.from({ length: numQuestions }, (_, i) => {
        const type = selectedTypes[Math.floor(Math.random() * selectedTypes.length)];
        
        if (type === 'multiple-choice') {
          return {
            id: `q${i + 1}`,
            type: 'multiple-choice',
            question: `What is the main concept discussed in topic ${i + 1}?`,
            options: [
              'This is the correct answer with detailed explanation',
              'This is an incorrect but plausible option',
              'Another incorrect option that tests understanding',
              'A common misconception that students might have'
            ],
            correctAnswer: 'This is the correct answer with detailed explanation',
            explanation: 'This concept is important because it demonstrates the fundamental principle.',
            points: difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3
          };
        } else if (type === 'true-false') {
          return {
            id: `q${i + 1}`,
            type: 'true-false',
            question: `The statement about concept ${i + 1} is factually accurate.`,
            options: ['True', 'False'],
            correctAnswer: Math.random() > 0.5 ? 'True' : 'False',
            explanation: 'This is true/false because of the following reasoning.',
            points: 1
          };
        } else if (type === 'fill-blank') {
          return {
            id: `q${i + 1}`,
            type: 'fill-blank',
            question: `The key term for this concept is _____.`,
            correctAnswer: 'photosynthesis',
            explanation: 'This term refers to the process described.',
            points: 2
          };
        } else {
          return {
            id: `q${i + 1}`,
            type: 'short-answer',
            question: `Explain the significance of concept ${i + 1} in your own words.`,
            correctAnswer: 'Expected answer should include key points A, B, and C',
            explanation: 'A good answer demonstrates understanding of the main principles.',
            points: 3
          };
        }
      });

      const mockQuiz: Quiz = {
        title: uploadedFile ? `Quiz from ${uploadedFile.name}` : `${selectedSubject} Quiz`,
        subject: selectedSubject || 'General',
        grade: selectedGrade,
        difficulty,
        totalPoints: mockQuestions.reduce((sum, q) => sum + q.points, 0),
        questions: mockQuestions
      };

      setQuiz(mockQuiz);
      setIsGenerating(false);
    }, 3000);
  };

  const exportQuiz = () => {
    alert('Export quiz to PDF functionality coming soon!');
  };

  const publishToStudents = () => {
    alert('Publish to students functionality coming soon!');
  };

  const editQuestion = (questionId: string) => {
    alert(`Edit question ${questionId} - functionality coming soon!`);
  };

  const deleteQuestion = (questionId: string) => {
    if (quiz) {
      setQuiz({
        ...quiz,
        questions: quiz.questions.filter(q => q.id !== questionId)
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          AI Quiz Generator
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Upload documents or specify topics, and let AI create engaging quizzes automatically
        </p>
      </div>

      {!quiz ? (
        <>
          {/* File Upload */}
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Step 1: Upload Content (Optional)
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
                  <div className="text-6xl mb-4">📚</div>
                  <p className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                    Drag & drop your document here
                  </p>
                  <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                    or click to browse
                  </p>
                  <input
                    type="file"
                    id="quiz-file-upload"
                    className="hidden"
                    accept=".pdf,.docx,.csv,.txt"
                    onChange={handleFileUpload}
                  />
                  <label htmlFor="quiz-file-upload">
                    <Button as="span">
                      Choose File
                    </Button>
                  </label>
                  <p className="text-xs mt-4" style={{ color: 'var(--text-secondary)' }}>
                    AI will generate questions based on your document content
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Quiz Configuration */}
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Step 2: Configure Quiz Settings
            </h2>

            {/* Subject & Grade */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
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

            {/* Difficulty & Number of Questions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                  Difficulty Level
                </label>
                <div className="flex gap-2">
                  {(['easy', 'medium', 'hard'] as Difficulty[]).map(level => (
                    <button
                      key={level}
                      onClick={() => setDifficulty(level)}
                      className={`flex-1 px-4 py-2 rounded-lg border-2 font-medium transition-colors ${
                        difficulty === level ? 'border-primary-500' : 'border-gray-300 dark:border-gray-600'
                      }`}
                      style={{
                        backgroundColor: difficulty === level ? 'var(--primary-color)' : 'var(--surface-color)',
                        color: difficulty === level ? 'white' : 'var(--text-primary)'
                      }}
                    >
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                  Number of Questions: {numQuestions}
                </label>
                <input
                  type="range"
                  min="5"
                  max="50"
                  step="5"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Number(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <span>5</span>
                  <span>50</span>
                </div>
              </div>
            </div>

            {/* Question Types */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-3" style={{ color: 'var(--text-secondary)' }}>
                Question Types (Select at least one)
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {questionTypes.map(type => (
                  <button
                    key={type.value}
                    onClick={() => toggleQuestionType(type.value)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      selectedTypes.includes(type.value)
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <div className="text-3xl mb-2">{type.icon}</div>
                    <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                      {type.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Instructions */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                Custom Instructions (Optional)
              </label>
              <textarea
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                placeholder="e.g., Focus on chapter 5, include real-world applications, avoid overly technical terms..."
                rows={3}
                className="w-full px-4 py-2 rounded-lg border"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)' }}
              />
            </div>
          </Card>

          {/* Generate Button */}
          <div className="flex justify-center">
            <Button
              onClick={generateQuiz}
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
                  Generating Quiz...
                </>
              ) : (
                <>
                  ✨ Generate Quiz with AI
                </>
              )}
            </Button>
          </div>
        </>
      ) : (
        /* Quiz Display */
        <div className="space-y-6">
          {/* Header Actions */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {quiz.title}
              </h2>
              <div className="flex gap-4 text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>
                <span>📚 {quiz.subject}</span>
                <span>🎓 Grade {quiz.grade}</span>
                <span className={`px-2 py-1 rounded ${
                  quiz.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                  quiz.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {quiz.difficulty.toUpperCase()}
                </span>
                <span>📝 {quiz.questions.length} Questions</span>
                <span>🏆 {quiz.totalPoints} Points</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setQuiz(null)}>
                Generate New
              </Button>
              <Button variant="secondary" onClick={exportQuiz}>
                📄 Export PDF
              </Button>
              <Button onClick={publishToStudents}>
                📤 Publish to Students
              </Button>
            </div>
          </div>

          {/* Questions List */}
          <div className="space-y-4">
            {quiz.questions.map((question, idx) => (
              <Card key={question.id} className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                        Question {idx + 1}
                      </span>
                      <span className="px-2 py-1 text-xs rounded" style={{ backgroundColor: 'var(--surface-color)', color: 'var(--text-secondary)' }}>
                        {question.type.replace('-', ' ').toUpperCase()}
                      </span>
                      <span className="px-2 py-1 text-xs rounded bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                        {question.points} {question.points === 1 ? 'point' : 'points'}
                      </span>
                    </div>
                    <p className="text-lg mb-3" style={{ color: 'var(--text-primary)' }}>
                      {question.question}
                    </p>

                    {/* Options for multiple choice and true/false */}
                    {(question.type === 'multiple-choice' || question.type === 'true-false') && question.options && (
                      <div className="space-y-2 mb-3">
                        {question.options.map((option, optIdx) => (
                          <div
                            key={optIdx}
                            className={`p-3 rounded-lg border ${
                              option === question.correctAnswer
                                ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                : 'border-gray-300 dark:border-gray-600'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{String.fromCharCode(65 + optIdx)}.</span>
                              <span style={{ color: 'var(--text-primary)' }}>{option}</span>
                              {option === question.correctAnswer && (
                                <span className="ml-auto text-green-600 font-bold">✓ Correct</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Correct answer for other types */}
                    {(question.type === 'short-answer' || question.type === 'fill-blank') && (
                      <div className="p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-500 mb-3">
                        <p className="text-sm font-medium text-green-800 dark:text-green-400">
                          ✓ Expected Answer: {question.correctAnswer}
                        </p>
                      </div>
                    )}

                    {/* Explanation */}
                    {question.explanation && (
                      <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--surface-color)' }}>
                        <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                          💡 Explanation:
                        </p>
                        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                          {question.explanation}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => editQuestion(question.id)}
                      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                      title="Edit"
                    >
                      <svg className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => deleteQuestion(question.id)}
                      className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20"
                      title="Delete"
                    >
                      <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Answer Key Summary */}
          <Card className="p-6">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Answer Key
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {quiz.questions.map((q, idx) => (
                <div key={q.id} className="p-3 rounded-lg text-center" style={{ backgroundColor: 'var(--surface-color)' }}>
                  <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                    Q{idx + 1}
                  </p>
                  <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {q.type === 'multiple-choice' && q.options
                      ? String.fromCharCode(65 + q.options.indexOf(q.correctAnswer as string))
                      : q.correctAnswer.toString().substring(0, 20) + (q.correctAnswer.toString().length > 20 ? '...' : '')}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AIQuizGenerator;
