import React, { useState, useEffect } from 'react';
import { User } from '../../../types';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import learnerHubService, { QuizQuestion, DailyChallenge, StudyTopic } from '../../../services/learnerHubService';

interface SuperAdminLearnerHubControlProps {
  currentUser: User;
  onBack: () => void;
}

type AdminView = 'dashboard' | 'questions' | 'challenges' | 'study-resources' | 'analytics' | 'fraud-monitoring';

const SuperAdminLearnerHubControl: React.FC<SuperAdminLearnerHubControlProps> = ({ currentUser, onBack }) => {
  const [activeView, setActiveView] = useState<AdminView>('dashboard');
  const [analytics, setAnalytics] = useState<any>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [challenges, setChallenges] = useState<DailyChallenge[]>([]);
  const [studyTopics, setStudyTopics] = useState<StudyTopic[]>([]);
  const [loading, setLoading] = useState(false);

  // Question Form State
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [questionForm, setQuestionForm] = useState<Partial<QuizQuestion>>({
    subject: 'math',
    difficulty: 'easy',
    gameType: 'solo-quiz',
    question: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
    explanation: '',
    points: 10,
    isActive: true
  });

  // Challenge Form State
  const [showChallengeForm, setShowChallengeForm] = useState(false);
  const [challengeForm, setChallengeForm] = useState<Partial<DailyChallenge>>({
    title: '',
    description: '',
    gameType: 'solo-quiz',
    subject: 'math',
    difficulty: 'easy',
    requirements: {
      questionsToAnswer: 10,
      minimumScore: 70,
      timeLimit: 600
    },
    rewards: {
      xp: 500,
      points: 1000,
      badges: []
    },
    isActive: false
  });

  // Study Topic Form State
  const [showTopicForm, setShowTopicForm] = useState(false);
  const [topicForm, setTopicForm] = useState<Partial<StudyTopic>>({
    subject: 'math',
    title: '',
    description: '',
    content: '',
    difficulty: 'beginner',
    estimatedTime: 30,
    keyPoints: [''],
    examples: [''],
    practiceQuestions: [''],
    isActive: true,
    isAIGenerated: false
  });
  const [generatingWithAI, setGeneratingWithAI] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [analyticsData, questionsData] = await Promise.all([
        learnerHubService.getAdminAnalytics(),
        learnerHubService.getQuestions({ isActive: true, limitCount: 100 })
      ]);
      setAnalytics(analyticsData);
      setQuestions(questionsData);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadQuestions = async (filters?: any) => {
    setLoading(true);
    try {
      const data = await learnerHubService.getQuestions(filters || {});
      setQuestions(data);
    } catch (error) {
      console.error('Error loading questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadChallenges = async () => {
    setLoading(true);
    try {
      const data = await learnerHubService.getActiveDailyChallenges();
      setChallenges(data);
    } catch (error) {
      console.error('Error loading challenges:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStudyTopics = async (filters?: any) => {
    setLoading(true);
    try {
      const data = await learnerHubService.getStudyTopics(filters || {});
      setStudyTopics(data);
    } catch (error) {
      console.error('Error loading study topics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateQuestion = async () => {
    if (!questionForm.question || questionForm.options?.some(o => !o)) {
      alert('Please fill all question fields');
      return;
    }

    try {
      setLoading(true);
      await learnerHubService.createQuestion({
        ...questionForm as any,
        createdBy: currentUser.id
      });
      alert('Question created successfully!');
      setShowQuestionForm(false);
      setQuestionForm({
        subject: 'math',
        difficulty: 'easy',
        gameType: 'solo-quiz',
        question: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        explanation: '',
        points: 10,
        isActive: true
      });
      loadQuestions();
    } catch (error) {
      console.error('Error creating question:', error);
      alert('Failed to create question');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (!confirm('Are you sure you want to delete this question?')) return;

    try {
      setLoading(true);
      await learnerHubService.deleteQuestion(questionId);
      alert('Question deleted successfully!');
      loadQuestions();
    } catch (error) {
      console.error('Error deleting question:', error);
      alert('Failed to delete question');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleQuestion = async (questionId: string, isActive: boolean) => {
    try {
      await learnerHubService.updateQuestion(questionId, { isActive: !isActive });
      loadQuestions();
    } catch (error) {
      console.error('Error toggling question:', error);
    }
  };

  const handleCreateChallenge = async () => {
    if (!challengeForm.title || !challengeForm.description) {
      alert('Please fill all required fields');
      return;
    }

    try {
      setLoading(true);
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 1); // 24 hours

      await learnerHubService.createDailyChallenge({
        ...challengeForm as any,
        startDate,
        endDate,
        createdBy: currentUser.id
      });
      alert('Challenge created successfully!');
      setShowChallengeForm(false);
      loadChallenges();
    } catch (error) {
      console.error('Error creating challenge:', error);
      alert('Failed to create challenge');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleChallenge = async (challengeId: string, isActive: boolean) => {
    try {
      await learnerHubService.updateDailyChallenge(challengeId, { isActive: !isActive });
      loadChallenges();
    } catch (error) {
      console.error('Error toggling challenge:', error);
    }
  };

  const handleGenerateWithAI = async () => {
    if (!topicForm.subject || !topicForm.title || !topicForm.difficulty) {
      alert('Please fill in subject, title, and difficulty first');
      return;
    }

    setGeneratingWithAI(true);
    try {
      const content = await learnerHubService.generateStudyContent(
        topicForm.subject as string,
        topicForm.title as string,
        topicForm.difficulty as 'beginner' | 'intermediate' | 'advanced'
      );

      setTopicForm({
        ...topicForm,
        description: content.description,
        content: content.content,
        keyPoints: content.keyPoints,
        examples: content.examples,
        practiceQuestions: content.practiceQuestions,
        estimatedTime: content.estimatedTime,
        isAIGenerated: true
      });
      alert('AI content generated successfully!');
    } catch (error) {
      console.error('Error generating AI content:', error);
      alert('Failed to generate AI content');
    } finally {
      setGeneratingWithAI(false);
    }
  };

  const handleCreateTopic = async () => {
    if (!topicForm.subject || !topicForm.title || !topicForm.content) {
      alert('Please fill all required fields');
      return;
    }

    try {
      setLoading(true);
      await learnerHubService.createStudyTopic({
        ...topicForm as any,
        createdBy: currentUser.id,
        schoolId: currentUser.schoolId || 'default'
      });
      alert('Study topic created successfully!');
      setShowTopicForm(false);
      setTopicForm({
        subject: 'math',
        title: '',
        description: '',
        content: '',
        difficulty: 'beginner',
        estimatedTime: 30,
        keyPoints: [''],
        examples: [''],
        practiceQuestions: [''],
        isActive: true,
        isAIGenerated: false
      });
      loadStudyTopics();
    } catch (error) {
      console.error('Error creating topic:', error);
      alert('Failed to create topic');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTopic = async (topicId: string) => {
    if (!confirm('Are you sure you want to delete this study topic?')) return;

    try {
      setLoading(true);
      await learnerHubService.deleteStudyTopic(topicId);
      alert('Study topic deleted successfully!');
      loadStudyTopics();
    } catch (error) {
      console.error('Error deleting topic:', error);
      alert('Failed to delete topic');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTopic = async (topicId: string, isActive: boolean) => {
    try {
      await learnerHubService.toggleTopicActive(topicId, !isActive);
      loadStudyTopics();
    } catch (error) {
      console.error('Error toggling topic:', error);
    }
  };

  const addKeyPoint = () => {
    setTopicForm({
      ...topicForm,
      keyPoints: [...(topicForm.keyPoints || ['']), '']
    });
  };

  const removeKeyPoint = (index: number) => {
    const newKeyPoints = topicForm.keyPoints?.filter((_, i) => i !== index) || [];
    setTopicForm({ ...topicForm, keyPoints: newKeyPoints });
  };

  const updateKeyPoint = (index: number, value: string) => {
    const newKeyPoints = [...(topicForm.keyPoints || [])];
    newKeyPoints[index] = value;
    setTopicForm({ ...topicForm, keyPoints: newKeyPoints });
  };

  const addExample = () => {
    setTopicForm({
      ...topicForm,
      examples: [...(topicForm.examples || ['']), '']
    });
  };

  const removeExample = (index: number) => {
    const newExamples = topicForm.examples?.filter((_, i) => i !== index) || [];
    setTopicForm({ ...topicForm, examples: newExamples });
  };

  const updateExample = (index: number, value: string) => {
    const newExamples = [...(topicForm.examples || [])];
    newExamples[index] = value;
    setTopicForm({ ...topicForm, examples: newExamples });
  };

  const addPracticeQuestion = () => {
    setTopicForm({
      ...topicForm,
      practiceQuestions: [...(topicForm.practiceQuestions || ['']), '']
    });
  };

  const removePracticeQuestion = (index: number) => {
    const newQuestions = topicForm.practiceQuestions?.filter((_, i) => i !== index) || [];
    setTopicForm({ ...topicForm, practiceQuestions: newQuestions });
  };

  const updatePracticeQuestion = (index: number, value: string) => {
    const newQuestions = [...(topicForm.practiceQuestions || [])];
    newQuestions[index] = value;
    setTopicForm({ ...topicForm, practiceQuestions: newQuestions });
  };

  // Dashboard View
  if (activeView === 'dashboard') {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              LearnerHub Admin Control 🎮
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Manage all aspects of the student gaming and learning experience
            </p>
          </div>
          <Button variant="secondary" onClick={onBack}>
            ← Back
          </Button>
        </div>

        {/* Analytics Overview */}
        {analytics && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Players', value: analytics.totalPlayers, icon: '👥', color: 'from-blue-500 to-blue-600' },
              { label: 'Active Players', value: analytics.activePlayers, icon: '🎮', color: 'from-green-500 to-green-600' },
              { label: 'Games Played', value: analytics.totalGamesPlayed, icon: '🎯', color: 'from-purple-500 to-purple-600' },
              { label: 'Avg Accuracy', value: `${analytics.averageAccuracy}%`, icon: '📊', color: 'from-orange-500 to-orange-600' },
              { label: 'Active Questions', value: analytics.activeQuestions, icon: '❓', color: 'from-cyan-500 to-cyan-600' },
              { label: 'Active Challenges', value: analytics.activeChallenges, icon: '🏆', color: 'from-pink-500 to-pink-600' },
              { label: 'Fraud Attempts', value: analytics.fraudAttempts, icon: '🚨', color: 'from-red-500 to-red-600' },
              { label: 'Questions Pool', value: questions.length, icon: '📚', color: 'from-indigo-500 to-indigo-600' }
            ].map((stat, idx) => (
              <Card key={idx} className={`p-6 bg-gradient-to-br ${stat.color} text-white`}>
                <div className="text-4xl mb-2">{stat.icon}</div>
                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm opacity-90">{stat.label}</div>
              </Card>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        <Card className="p-6">
          <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Button onClick={() => setActiveView('questions')} className="w-full">
              📝 Manage Questions
            </Button>
            <Button onClick={() => setActiveView('challenges')} className="w-full">
              🎯 Daily Challenges
            </Button>
            <Button onClick={() => setActiveView('study-resources')} className="w-full">
              📚 Study Resources
            </Button>
            <Button onClick={() => setActiveView('analytics')} className="w-full">
              📊 View Analytics
            </Button>
            <Button onClick={() => setActiveView('fraud-monitoring')} className="w-full">
              🚨 Fraud Monitoring
            </Button>
          </div>
        </Card>

        {/* Recent Questions */}
        <Card className="p-6">
          <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Recent Questions ({questions.length})
          </h3>
          <div className="space-y-2">
            {questions.slice(0, 5).map(q => (
              <div key={q.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                <div className="flex-1">
                  <p className="font-medium" style={{ color: 'var(--text-primary)' }}>{q.question}</p>
                  <div className="flex gap-2 text-xs mt-1">
                    <span className="px-2 py-1 rounded bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                      {q.subject}
                    </span>
                    <span className="px-2 py-1 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                      {q.difficulty}
                    </span>
                    <span className="px-2 py-1 rounded bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
                      {q.gameType}
                    </span>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs ${q.isActive ? 'bg-green-500 text-white' : 'bg-gray-400 text-white'}`}>
                  {q.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
          </div>
          <Button variant="secondary" onClick={() => setActiveView('questions')} className="w-full mt-4">
            View All Questions →
          </Button>
        </Card>
      </div>
    );
  }

  // Questions Management View
  if (activeView === 'questions') {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              Question Bank Management 📝
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Create and manage questions for all game modes
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowQuestionForm(true)}>
              + Add Question
            </Button>
            <Button variant="secondary" onClick={() => setActiveView('dashboard')}>
              ← Back
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <select
              className="px-4 py-2 rounded-lg border"
              style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)' }}
              onChange={(e) => loadQuestions({ subject: e.target.value || undefined })}
            >
              <option value="">All Subjects</option>
              <option value="math">Mathematics</option>
              <option value="science">Science</option>
              <option value="english">English</option>
              <option value="social-studies">Social Studies</option>
              <option value="physics">Physics</option>
              <option value="chemistry">Chemistry</option>
              <option value="biology">Biology</option>
              <option value="general-knowledge">General Knowledge</option>
            </select>

            <select
              className="px-4 py-2 rounded-lg border"
              style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)' }}
              onChange={(e) => loadQuestions({ difficulty: e.target.value || undefined })}
            >
              <option value="">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <select
              className="px-4 py-2 rounded-lg border"
              style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)' }}
              onChange={(e) => loadQuestions({ gameType: e.target.value || undefined })}
            >
              <option value="">All Game Types</option>
              <option value="solo-quiz">Solo Quiz</option>
              <option value="multiplayer">Multiplayer</option>
              <option value="time-attack">Time Attack</option>
              <option value="survival">Survival</option>
              <option value="boss-battle">Boss Battle</option>
            </select>

            <Button onClick={() => loadQuestions()} variant="secondary" className="w-full">
              🔄 Refresh
            </Button>
          </div>
        </Card>

        {/* Question Form Modal */}
        {showQuestionForm && (
          <Card className="p-6 bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Create New Question
            </h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Subject</label>
                  <select
                    value={questionForm.subject}
                    onChange={(e) => setQuestionForm({ ...questionForm, subject: e.target.value as any })}
                    className="w-full px-4 py-2 rounded-lg border"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                  >
                    <option value="math">Mathematics</option>
                    <option value="science">Science</option>
                    <option value="english">English</option>
                    <option value="social-studies">Social Studies</option>
                    <option value="physics">Physics</option>
                    <option value="chemistry">Chemistry</option>
                    <option value="biology">Biology</option>
                    <option value="general-knowledge">General Knowledge</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Difficulty</label>
                  <select
                    value={questionForm.difficulty}
                    onChange={(e) => setQuestionForm({ ...questionForm, difficulty: e.target.value as any })}
                    className="w-full px-4 py-2 rounded-lg border"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Game Type</label>
                  <select
                    value={questionForm.gameType}
                    onChange={(e) => setQuestionForm({ ...questionForm, gameType: e.target.value as any })}
                    className="w-full px-4 py-2 rounded-lg border"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                  >
                    <option value="solo-quiz">Solo Quiz</option>
                    <option value="multiplayer">Multiplayer</option>
                    <option value="time-attack">Time Attack</option>
                    <option value="survival">Survival</option>
                    <option value="boss-battle">Boss Battle</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Question</label>
                <textarea
                  value={questionForm.question}
                  onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 rounded-lg border"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                  placeholder="Enter your question here..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Options</label>
                {questionForm.options?.map((option, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <span className="px-3 py-2 bg-gray-200 dark:bg-gray-700 rounded font-bold">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => {
                        const newOptions = [...(questionForm.options || [])];
                        newOptions[idx] = e.target.value;
                        setQuestionForm({ ...questionForm, options: newOptions });
                      }}
                      className="flex-1 px-4 py-2 rounded-lg border"
                      style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                      placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    />
                    <button
                      onClick={() => setQuestionForm({ ...questionForm, correctAnswer: idx })}
                      className={`px-4 py-2 rounded-lg font-bold ${
                        questionForm.correctAnswer === idx
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      {questionForm.correctAnswer === idx ? '✓ Correct' : 'Set Correct'}
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Explanation</label>
                <textarea
                  value={questionForm.explanation}
                  onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 rounded-lg border"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                  placeholder="Explain why this answer is correct..."
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-2">Points</label>
                  <input
                    type="number"
                    value={questionForm.points}
                    onChange={(e) => setQuestionForm({ ...questionForm, points: Number(e.target.value) })}
                    className="w-full px-4 py-2 rounded-lg border"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={questionForm.isActive}
                      onChange={(e) => setQuestionForm({ ...questionForm, isActive: e.target.checked })}
                      className="w-5 h-5"
                    />
                    <span>Active</span>
                  </label>
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleCreateQuestion} disabled={loading}>
                  {loading ? 'Creating...' : 'Create Question'}
                </Button>
                <Button variant="secondary" onClick={() => setShowQuestionForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Questions List */}
        <div className="space-y-3">
          {questions.map(q => (
            <Card key={q.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="font-bold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>
                    {q.question}
                  </p>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    {q.options.map((opt, idx) => (
                      <div
                        key={idx}
                        className={`p-2 rounded border ${
                          idx === q.correctAnswer
                            ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                            : 'border-gray-300 dark:border-gray-600'
                        }`}
                      >
                        <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
                        {opt}
                        {idx === q.correctAnswer && <span className="ml-2 text-green-600">✓</span>}
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="px-2 py-1 rounded bg-blue-100 dark:bg-blue-900/30 text-blue-700">{q.subject}</span>
                    <span className="px-2 py-1 rounded bg-green-100 dark:bg-green-900/30 text-green-700">{q.difficulty}</span>
                    <span className="px-2 py-1 rounded bg-purple-100 dark:bg-purple-900/30 text-purple-700">{q.gameType}</span>
                    <span className="px-2 py-1 rounded bg-orange-100 dark:bg-orange-900/30 text-orange-700">{q.points} pts</span>
                    <span className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-700">Answered: {q.timesAnswered}</span>
                    <span className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-700">Correct: {q.timesCorrect}</span>
                  </div>
                  {q.explanation && (
                    <p className="text-sm mt-2 p-2 rounded bg-gray-50 dark:bg-gray-800" style={{ color: 'var(--text-secondary)' }}>
                      💡 {q.explanation}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-2 ml-4">
                  <button
                    onClick={() => handleToggleQuestion(q.id, q.isActive)}
                    className={`px-4 py-2 rounded-lg font-bold text-white ${
                      q.isActive ? 'bg-green-500' : 'bg-gray-500'
                    }`}
                  >
                    {q.isActive ? 'Active' : 'Inactive'}
                  </button>
                  <button
                    onClick={() => handleDeleteQuestion(q.id)}
                    className="px-4 py-2 rounded-lg bg-red-500 text-white font-bold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {questions.length === 0 && (
          <Card className="p-12 text-center">
            <div className="text-6xl mb-4">📝</div>
            <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
              No questions found. Create your first question to get started!
            </p>
          </Card>
        )}
      </div>
    );
  }

  // Study Resources Management View
  if (activeView === 'study-resources') {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              Study Resources Management 📚
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Create and manage study materials with AI assistance
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowTopicForm(true)}>
              + Add Topic
            </Button>
            <Button variant="secondary" onClick={() => setActiveView('dashboard')}>
              ← Back
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <select
              className="px-4 py-2 rounded-lg border"
              style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)' }}
              onChange={(e) => loadStudyTopics({ subject: e.target.value || undefined })}
            >
              <option value="">All Subjects</option>
              <option value="math">Mathematics</option>
              <option value="science">Science</option>
              <option value="english">English</option>
              <option value="social-studies">Social Studies</option>
              <option value="physics">Physics</option>
              <option value="chemistry">Chemistry</option>
              <option value="biology">Biology</option>
              <option value="general-knowledge">General Knowledge</option>
            </select>

            <select
              className="px-4 py-2 rounded-lg border"
              style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)' }}
              onChange={(e) => loadStudyTopics({ difficulty: e.target.value || undefined })}
            >
              <option value="">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>

            <Button onClick={() => loadStudyTopics()} variant="secondary" className="w-full">
              🔄 Refresh
            </Button>

            <Button onClick={() => loadStudyTopics()} className="w-full">
              📊 View All ({studyTopics.length})
            </Button>
          </div>
        </Card>

        {/* Topic Form Modal */}
        {showTopicForm && (
          <Card className="p-6 bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Create New Study Topic
            </h3>

            <div className="space-y-4">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Subject *</label>
                  <select
                    value={topicForm.subject}
                    onChange={(e) => setTopicForm({ ...topicForm, subject: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                  >
                    <option value="math">Mathematics</option>
                    <option value="science">Science</option>
                    <option value="english">English</option>
                    <option value="social-studies">Social Studies</option>
                    <option value="physics">Physics</option>
                    <option value="chemistry">Chemistry</option>
                    <option value="biology">Biology</option>
                    <option value="general-knowledge">General Knowledge</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Difficulty *</label>
                  <select
                    value={topicForm.difficulty}
                    onChange={(e) => setTopicForm({ ...topicForm, difficulty: e.target.value as any })}
                    className="w-full px-4 py-2 rounded-lg border"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Est. Time (min)</label>
                  <input
                    type="number"
                    value={topicForm.estimatedTime}
                    onChange={(e) => setTopicForm({ ...topicForm, estimatedTime: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 rounded-lg border"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Title *</label>
                <input
                  type="text"
                  value={topicForm.title}
                  onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })}
                  placeholder="e.g., Quadratic Equations"
                  className="w-full px-4 py-2 rounded-lg border"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={topicForm.description}
                  onChange={(e) => setTopicForm({ ...topicForm, description: e.target.value })}
                  rows={2}
                  placeholder="Brief overview of the topic"
                  className="w-full px-4 py-2 rounded-lg border"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                />
              </div>

              {/* AI Generation Button */}
              <div className="flex gap-2 items-center p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg border-2 border-purple-500">
                <div className="flex-1">
                  <p className="font-bold text-lg mb-1">🤖 AI Content Generation</p>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Let AI generate comprehensive study content based on your topic
                  </p>
                </div>
                <Button
                  onClick={handleGenerateWithAI}
                  disabled={generatingWithAI || !topicForm.subject || !topicForm.title || !topicForm.difficulty}
                  className="bg-gradient-to-r from-purple-500 to-pink-500"
                >
                  {generatingWithAI ? '⏳ Generating...' : '✨ Generate with AI'}
                </Button>
              </div>

              {/* Main Content */}
              <div>
                <label className="block text-sm font-medium mb-2">Main Content * (Markdown supported)</label>
                <textarea
                  value={topicForm.content}
                  onChange={(e) => setTopicForm({ ...topicForm, content: e.target.value })}
                  rows={8}
                  placeholder="# Introduction\n\nWrite your study content here using markdown...\n\n## Key Concepts\n\n- Concept 1\n- Concept 2"
                  className="w-full px-4 py-2 rounded-lg border font-mono text-sm"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                />
              </div>

              {/* Key Points */}
              <div>
                <label className="block text-sm font-medium mb-2">Key Points</label>
                {topicForm.keyPoints?.map((point, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={point}
                      onChange={(e) => updateKeyPoint(idx, e.target.value)}
                      placeholder="Key point"
                      className="flex-1 px-4 py-2 rounded-lg border"
                      style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                    />
                    <Button variant="secondary" onClick={() => removeKeyPoint(idx)}>
                      ✕
                    </Button>
                  </div>
                ))}
                <Button onClick={addKeyPoint} variant="secondary" className="w-full">
                  + Add Key Point
                </Button>
              </div>

              {/* Examples */}
              <div>
                <label className="block text-sm font-medium mb-2">Examples</label>
                {topicForm.examples?.map((example, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <textarea
                      value={example}
                      onChange={(e) => updateExample(idx, e.target.value)}
                      placeholder="Example"
                      rows={2}
                      className="flex-1 px-4 py-2 rounded-lg border"
                      style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                    />
                    <Button variant="secondary" onClick={() => removeExample(idx)}>
                      ✕
                    </Button>
                  </div>
                ))}
                <Button onClick={addExample} variant="secondary" className="w-full">
                  + Add Example
                </Button>
              </div>

              {/* Practice Questions */}
              <div>
                <label className="block text-sm font-medium mb-2">Practice Questions</label>
                {topicForm.practiceQuestions?.map((question, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <textarea
                      value={question}
                      onChange={(e) => updatePracticeQuestion(idx, e.target.value)}
                      placeholder="Practice question"
                      rows={2}
                      className="flex-1 px-4 py-2 rounded-lg border"
                      style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                    />
                    <Button variant="secondary" onClick={() => removePracticeQuestion(idx)}>
                      ✕
                    </Button>
                  </div>
                ))}
                <Button onClick={addPracticeQuestion} variant="secondary" className="w-full">
                  + Add Practice Question
                </Button>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={topicForm.isActive}
                    onChange={(e) => setTopicForm({ ...topicForm, isActive: e.target.checked })}
                    className="w-5 h-5"
                  />
                  <span>Make Active (visible to students)</span>
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button onClick={handleCreateTopic} disabled={loading}>
                  {loading ? 'Creating...' : 'Create Study Topic'}
                </Button>
                <Button variant="secondary" onClick={() => setShowTopicForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Study Topics List */}
        <div className="space-y-3">
          {studyTopics.map(topic => (
            <Card key={topic.id} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                      {topic.title}
                    </h3>
                    {topic.isAIGenerated && (
                      <span className="px-2 py-1 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold">
                        🤖 AI Generated
                      </span>
                    )}
                  </div>

                  <p className="mb-3" style={{ color: 'var(--text-secondary)' }}>
                    {topic.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium">
                      {topic.subject}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-medium">
                      {topic.difficulty}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 font-medium">
                      ⏱ {topic.estimatedTime} min
                    </span>
                    <span className="px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 font-medium">
                      👁 {topic.viewCount || 0} views
                    </span>
                  </div>

                  {topic.keyPoints && topic.keyPoints.length > 0 && (
                    <div className="mb-3">
                      <p className="font-bold text-sm mb-2" style={{ color: 'var(--text-primary)' }}>Key Points:</p>
                      <ul className="list-disc list-inside space-y-1">
                        {topic.keyPoints.slice(0, 3).map((point, idx) => (
                          <li key={idx} className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                            {point}
                          </li>
                        ))}
                        {topic.keyPoints.length > 3 && (
                          <li className="text-sm italic" style={{ color: 'var(--text-secondary)' }}>
                            + {topic.keyPoints.length - 3} more
                          </li>
                        )}
                      </ul>
                    </div>
                  )}

                  <div className="flex gap-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <span>📝 {topic.examples?.length || 0} examples</span>
                    <span>❓ {topic.practiceQuestions?.length || 0} practice questions</span>
                    <span>📅 {new Date(topic.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 ml-4">
                  <button
                    onClick={() => handleToggleTopic(topic.id, topic.isActive)}
                    className={`px-4 py-2 rounded-lg font-bold text-white ${
                      topic.isActive ? 'bg-green-500' : 'bg-gray-500'
                    }`}
                  >
                    {topic.isActive ? 'Active' : 'Inactive'}
                  </button>
                  <button
                    onClick={() => handleDeleteTopic(topic.id)}
                    className="px-4 py-2 rounded-lg bg-red-500 text-white font-bold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {studyTopics.length === 0 && (
          <Card className="p-12 text-center">
            <div className="text-6xl mb-4">📚</div>
            <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
              No study topics found. Create your first topic to get started!
            </p>
          </Card>
        )}
      </div>
    );
  }

  // Other views will be similar structure
  return (
    <div className="space-y-6">
      <Button variant="secondary" onClick={() => setActiveView('dashboard')}>
        ← Back to Dashboard
      </Button>
      <Card className="p-12 text-center">
        <div className="text-6xl mb-4">🚧</div>
        <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          {activeView.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          This section is being developed
        </p>
      </Card>
    </div>
  );
};

export default SuperAdminLearnerHubControl;
