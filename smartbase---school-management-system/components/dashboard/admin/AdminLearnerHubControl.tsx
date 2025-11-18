import React, { useState, useEffect } from 'react';
import { User } from '../../../types';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import learnerHubService, { StudyTopic } from '../../../services/learnerHubService';
import SuperAdminLearnerHubControl from '../SuperAdminLearnerHubControl';

interface AdminLearnerHubControlProps {
  currentUser: User;
}

type AdminView = 'overview' | 'study-resources';

const AdminLearnerHubControl: React.FC<AdminLearnerHubControlProps> = ({ currentUser }) => {
  const [activeView, setActiveView] = useState<AdminView>('overview');
  const [studyTopics, setStudyTopics] = useState<StudyTopic[]>([]);
  const [loading, setLoading] = useState(false);
  const [showTopicForm, setShowTopicForm] = useState(false);
  const [editingTopic, setEditingTopic] = useState<StudyTopic | null>(null);
  const [generatingWithAI, setGeneratingWithAI] = useState(false);
  
  // Topic Form State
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

  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');

  const subjects = [
    { value: 'math', label: 'Mathematics', icon: '📐' },
    { value: 'science', label: 'Science', icon: '🔬' },
    { value: 'english', label: 'English', icon: '📚' },
    { value: 'social-studies', label: 'Social Studies', icon: '🌍' },
    { value: 'physics', label: 'Physics', icon: '⚛️' },
    { value: 'chemistry', label: 'Chemistry', icon: '🧪' },
    { value: 'biology', label: 'Biology', icon: '🧬' },
    { value: 'general-knowledge', label: 'General Knowledge', icon: '💡' }
  ];

  useEffect(() => {
    loadStudyTopics();
  }, [selectedSubject, selectedDifficulty]);

  const loadStudyTopics = async () => {
    setLoading(true);
    try {
      const filters: any = { schoolId: currentUser.schoolId };
      if (selectedSubject !== 'all') filters.subject = selectedSubject;
      if (selectedDifficulty !== 'all') filters.difficulty = selectedDifficulty;
      
      const data = await learnerHubService.getStudyTopics(filters);
      setStudyTopics(data);
    } catch (error) {
      console.error('Error loading study topics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateWithAI = async () => {
    if (!topicForm.title || !topicForm.subject) {
      alert('Please provide a title and subject for AI generation');
      return;
    }

    setGeneratingWithAI(true);
    try {
      // Simulate AI generation (replace with actual AI API call)
      const aiGeneratedContent = await generateStudyContent(
        topicForm.title!,
        topicForm.subject!,
        topicForm.difficulty!
      );

      setTopicForm({
        ...topicForm,
        ...aiGeneratedContent,
        isAIGenerated: true
      });

      alert('Content generated successfully! Review and edit before saving.');
    } catch (error) {
      console.error('Error generating content:', error);
      alert('Failed to generate content. Please try again.');
    } finally {
      setGeneratingWithAI(false);
    }
  };

  // AI Content Generation (Mock - replace with actual AI API)
  const generateStudyContent = async (title: string, subject: string, difficulty: string) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    return {
      description: `Comprehensive guide to ${title} covering key concepts and practical applications in ${subject}.`,
      content: `# ${title}\n\n## Introduction\nThis topic explores the fundamental concepts of ${title} in ${subject}. Understanding these principles is essential for mastering ${subject}.\n\n## Key Concepts\n- Definition and importance\n- Real-world applications\n- Common misconceptions\n- Best practices\n\n## Detailed Explanation\n[AI-generated detailed explanation will appear here based on the topic]\n\n## Summary\nMastering ${title} provides a strong foundation for advanced ${subject} concepts.`,
      keyPoints: [
        `Understand the basic definition of ${title}`,
        'Learn key principles and concepts',
        'Apply knowledge to solve real problems',
        'Identify common mistakes and how to avoid them'
      ],
      examples: [
        `Example 1: Basic application of ${title}`,
        `Example 2: Intermediate problem solving`,
        `Example 3: Advanced real-world scenario`
      ],
      practiceQuestions: [
        `Q1: Define ${title} and explain its significance`,
        'Q2: Solve the following problem step-by-step',
        'Q3: Apply concepts to a real-world scenario',
        'Q4: Identify and correct common errors'
      ]
    };
  };

  const handleSaveTopic = async () => {
    if (!topicForm.title || !topicForm.content) {
      alert('Please fill in the title and content');
      return;
    }

    setLoading(true);
    try {
      if (editingTopic) {
        await learnerHubService.updateStudyTopic(editingTopic.id, topicForm);
        alert('Topic updated successfully!');
      } else {
        await learnerHubService.createStudyTopic({
          ...topicForm as any,
          createdBy: currentUser.id,
          schoolId: currentUser.schoolId
        });
        alert('Topic created successfully!');
      }

      setShowTopicForm(false);
      setEditingTopic(null);
      resetTopicForm();
      loadStudyTopics();
    } catch (error) {
      console.error('Error saving topic:', error);
      alert('Failed to save topic');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTopic = async (topicId: string) => {
    if (!confirm('Are you sure you want to delete this study topic?')) return;

    setLoading(true);
    try {
      await learnerHubService.deleteStudyTopic(topicId);
      alert('Topic deleted successfully!');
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

  const handleEditTopic = (topic: StudyTopic) => {
    setEditingTopic(topic);
    setTopicForm(topic);
    setShowTopicForm(true);
  };

  const resetTopicForm = () => {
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
  };

  const addArrayField = (field: 'keyPoints' | 'examples' | 'practiceQuestions') => {
    setTopicForm({
      ...topicForm,
      [field]: [...(topicForm[field] || ['']), '']
    });
  };

  const updateArrayField = (field: 'keyPoints' | 'examples' | 'practiceQuestions', index: number, value: string) => {
    const updatedArray = [...(topicForm[field] || [''])];
    updatedArray[index] = value;
    setTopicForm({
      ...topicForm,
      [field]: updatedArray
    });
  };

  const removeArrayField = (field: 'keyPoints' | 'examples' | 'practiceQuestions', index: number) => {
    const updatedArray = (topicForm[field] || ['']).filter((_, i) => i !== index);
    setTopicForm({
      ...topicForm,
      [field]: updatedArray.length > 0 ? updatedArray : ['']
    });
  };

  // Overview with Navigation
  if (activeView === 'overview') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            LearnerHub Control 🎮
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Manage student gaming and study resources
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-8 cursor-pointer hover:shadow-xl transition-all" onClick={() => setActiveView('study-resources')}>
            <div className="text-center">
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                Study Resources
              </h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Manage study topics, guides, and AI-generated content for students
              </p>
              <div className="mt-4">
                <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                  {studyTopics.length} Topics
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-8">
            <div className="text-center">
              <div className="text-6xl mb-4">🎮</div>
              <h3 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                Game Management
              </h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Access full game control dashboard (questions, challenges, analytics)
              </p>
              <p className="text-sm mt-4" style={{ color: 'var(--text-secondary)' }}>
                Managed through main control panel below
              </p>
            </div>
          </Card>
        </div>

        {/* Full SuperAdmin Control (includes games, questions, challenges) */}
        <Card className="p-6">
          <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Full LearnerHub Dashboard
          </h3>
          <SuperAdminLearnerHubControl currentUser={currentUser} onBack={() => {}} />
        </Card>
      </div>
    );
  }

  // Study Resources Management
  if (activeView === 'study-resources') {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              Study Resources Management 📚
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Create and manage study guides with AI assistance
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => {
              setActiveView('overview');
              setShowTopicForm(false);
            }}>
              ← Back
            </Button>
            <Button onClick={() => {
              resetTopicForm();
              setEditingTopic(null);
              setShowTopicForm(true);
            }}>
              + Create New Topic
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg"
              >
                <option value="all">All Subjects</option>
                {subjects.map(s => (
                  <option key={s.value} value={s.value}>{s.icon} {s.label}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                Difficulty
              </label>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg"
              >
                <option value="all">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Topic Form */}
        {showTopicForm && (
          <Card className="p-6">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              {editingTopic ? 'Edit Topic' : 'Create New Topic'}
            </h3>

            <div className="space-y-4">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Subject *</label>
                  <select
                    value={topicForm.subject}
                    onChange={(e) => setTopicForm({ ...topicForm, subject: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  >
                    {subjects.map(s => (
                      <option key={s.value} value={s.value}>{s.icon} {s.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Difficulty *</label>
                  <select
                    value={topicForm.difficulty}
                    onChange={(e) => setTopicForm({ ...topicForm, difficulty: e.target.value as any })}
                    className="w-full px-4 py-2 border rounded-lg"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Title *</label>
                <input
                  type="text"
                  value={topicForm.title}
                  onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  placeholder="e.g., Quadratic Equations"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description *</label>
                <textarea
                  value={topicForm.description}
                  onChange={(e) => setTopicForm({ ...topicForm, description: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  rows={2}
                  placeholder="Brief description of the topic"
                />
              </div>

              {/* AI Generation */}
              <Card className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-purple-900 mb-1">✨ AI Content Generator</h4>
                    <p className="text-sm text-purple-700">Generate comprehensive study guide with AI</p>
                  </div>
                  <Button
                    onClick={handleGenerateWithAI}
                    disabled={generatingWithAI || !topicForm.title}
                    className="bg-gradient-to-r from-purple-500 to-blue-500"
                  >
                    {generatingWithAI ? '⏳ Generating...' : '✨ Generate with AI'}
                  </Button>
                </div>
              </Card>

              <div>
                <label className="block text-sm font-medium mb-2">Content * (Markdown supported)</label>
                <textarea
                  value={topicForm.content}
                  onChange={(e) => setTopicForm({ ...topicForm, content: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg font-mono text-sm"
                  rows={12}
                  placeholder="# Main Title&#10;&#10;## Section 1&#10;Content goes here..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Estimated Time (minutes)</label>
                <input
                  type="number"
                  value={topicForm.estimatedTime}
                  onChange={(e) => setTopicForm({ ...topicForm, estimatedTime: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border rounded-lg"
                  min="5"
                  max="180"
                />
              </div>

              {/* Key Points */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">Key Points</label>
                  <Button variant="secondary" size="sm" onClick={() => addArrayField('keyPoints')}>
                    + Add Point
                  </Button>
                </div>
                {(topicForm.keyPoints || ['']).map((point, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={point}
                      onChange={(e) => updateArrayField('keyPoints', idx, e.target.value)}
                      className="flex-1 px-4 py-2 border rounded-lg"
                      placeholder="Enter a key point"
                    />
                    {(topicForm.keyPoints?.length || 0) > 1 && (
                      <Button variant="secondary" onClick={() => removeArrayField('keyPoints', idx)}>
                        ✕
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {/* Examples */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">Examples</label>
                  <Button variant="secondary" size="sm" onClick={() => addArrayField('examples')}>
                    + Add Example
                  </Button>
                </div>
                {(topicForm.examples || ['']).map((example, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <textarea
                      value={example}
                      onChange={(e) => updateArrayField('examples', idx, e.target.value)}
                      className="flex-1 px-4 py-2 border rounded-lg"
                      rows={2}
                      placeholder="Enter an example"
                    />
                    {(topicForm.examples?.length || 0) > 1 && (
                      <Button variant="secondary" onClick={() => removeArrayField('examples', idx)}>
                        ✕
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {/* Practice Questions */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">Practice Questions</label>
                  <Button variant="secondary" size="sm" onClick={() => addArrayField('practiceQuestions')}>
                    + Add Question
                  </Button>
                </div>
                {(topicForm.practiceQuestions || ['']).map((question, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <textarea
                      value={question}
                      onChange={(e) => updateArrayField('practiceQuestions', idx, e.target.value)}
                      className="flex-1 px-4 py-2 border rounded-lg"
                      rows={2}
                      placeholder="Enter a practice question"
                    />
                    {(topicForm.practiceQuestions?.length || 0) > 1 && (
                      <Button variant="secondary" onClick={() => removeArrayField('practiceQuestions', idx)}>
                        ✕
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="flex gap-4 justify-end pt-4 border-t">
                <Button variant="secondary" onClick={() => {
                  setShowTopicForm(false);
                  setEditingTopic(null);
                  resetTopicForm();
                }}>
                  Cancel
                </Button>
                <Button onClick={handleSaveTopic} disabled={loading}>
                  {loading ? 'Saving...' : editingTopic ? 'Update Topic' : 'Create Topic'}
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Topics List */}
        {!showTopicForm && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Study Topics ({studyTopics.length})
            </h3>

            {loading ? (
              <Card className="p-12 text-center">
                <div className="animate-spin w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p>Loading topics...</p>
              </Card>
            ) : studyTopics.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="text-6xl mb-4">📚</div>
                <h4 className="text-xl font-bold mb-2">No Study Topics Yet</h4>
                <p className="text-gray-600 mb-4">Create your first study topic to get started</p>
                <Button onClick={() => setShowTopicForm(true)}>
                  + Create First Topic
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {studyTopics.map(topic => (
                  <Card key={topic.id} className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                            {topic.title}
                          </h4>
                          {topic.isAIGenerated && (
                            <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700">
                              ✨ AI Generated
                            </span>
                          )}
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            topic.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'
                          }`}>
                            {topic.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        
                        <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>
                          {topic.description}
                        </p>

                        <div className="flex gap-2 text-xs flex-wrap">
                          <span className="px-2 py-1 rounded bg-blue-100 text-blue-700">
                            {subjects.find(s => s.value === topic.subject)?.icon} {topic.subject}
                          </span>
                          <span className="px-2 py-1 rounded bg-orange-100 text-orange-700">
                            {topic.difficulty}
                          </span>
                          <span className="px-2 py-1 rounded bg-purple-100 text-purple-700">
                            ⏱️ {topic.estimatedTime} min
                          </span>
                          <span className="px-2 py-1 rounded bg-green-100 text-green-700">
                            👁️ {topic.viewCount} views
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button variant="secondary" size="sm" onClick={() => handleEditTopic(topic)}>
                          ✏️ Edit
                        </Button>
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          onClick={() => handleToggleTopic(topic.id, topic.isActive)}
                        >
                          {topic.isActive ? '🔒 Deactivate' : '✅ Activate'}
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => handleDeleteTopic(topic.id)}>
                          🗑️ Delete
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return null;
};

export default AdminLearnerHubControl;
