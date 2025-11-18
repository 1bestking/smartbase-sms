import React, { useState, useEffect } from 'react';
import { User } from '../../../types';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import learnerHubService, { StudyTopic } from '../../../services/learnerHubService';

interface StudyResourcesViewerProps {
  currentUser: User;
  onBack: () => void;
  selectedSubject?: string;
}

const StudyResourcesViewer: React.FC<StudyResourcesViewerProps> = ({ currentUser, onBack, selectedSubject }) => {
  const [topics, setTopics] = useState<StudyTopic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<StudyTopic | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterSubject, setFilterSubject] = useState<string>(selectedSubject || 'all');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');

  const subjects = [
    { id: 'all', name: 'All Subjects', icon: '📚' },
    { id: 'math', name: 'Mathematics', icon: '📐' },
    { id: 'science', name: 'Science', icon: '🔬' },
    { id: 'english', name: 'English', icon: '📚' },
    { id: 'social-studies', name: 'Social Studies', icon: '🌍' },
    { id: 'physics', name: 'Physics', icon: '⚛️' },
    { id: 'chemistry', name: 'Chemistry', icon: '🧪' },
    { id: 'biology', name: 'Biology', icon: '🧬' },
    { id: 'general-knowledge', name: 'General Knowledge', icon: '💡' }
  ];

  useEffect(() => {
    loadTopics();
  }, [filterSubject, filterDifficulty]);

  const loadTopics = async () => {
    setLoading(true);
    try {
      const filters: any = { isActive: true };
      if (filterSubject !== 'all') filters.subject = filterSubject;
      if (filterDifficulty !== 'all') filters.difficulty = filterDifficulty;

      const data = await learnerHubService.getStudyTopics(filters);
      setTopics(data);
    } catch (error) {
      console.error('Error loading topics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTopicClick = async (topic: StudyTopic) => {
    setSelectedTopic(topic);
    // Increment view count
    try {
      await learnerHubService.updateStudyTopic(topic.id, {
        viewCount: (topic.viewCount || 0) + 1
      });
    } catch (error) {
      console.error('Error updating view count:', error);
    }
  };

  // Render markdown-style content
  const renderMarkdownContent = (content: string) => {
    // Simple markdown parsing
    return content.split('\n').map((line, idx) => {
      if (line.startsWith('# ')) {
        return <h1 key={idx} className="text-3xl font-bold mb-4 mt-6" style={{ color: 'var(--text-primary)' }}>{line.slice(2)}</h1>;
      } else if (line.startsWith('## ')) {
        return <h2 key={idx} className="text-2xl font-bold mb-3 mt-5" style={{ color: 'var(--text-primary)' }}>{line.slice(3)}</h2>;
      } else if (line.startsWith('### ')) {
        return <h3 key={idx} className="text-xl font-bold mb-2 mt-4" style={{ color: 'var(--text-primary)' }}>{line.slice(4)}</h3>;
      } else if (line.startsWith('- ')) {
        return <li key={idx} className="ml-6 mb-1" style={{ color: 'var(--text-secondary)' }}>{line.slice(2)}</li>;
      } else if (line.trim() === '') {
        return <br key={idx} />;
      } else {
        return <p key={idx} className="mb-2" style={{ color: 'var(--text-secondary)' }}>{line}</p>;
      }
    });
  };

  // Topic Detail View
  if (selectedTopic) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Button variant="secondary" onClick={() => setSelectedTopic(null)}>
            ← Back to Topics
          </Button>
          <div className="flex items-center gap-2">
            {selectedTopic.isAIGenerated && (
              <span className="px-3 py-1 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold">
                🤖 AI Generated
              </span>
            )}
          </div>
        </div>

        <Card className="p-8">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-4xl">
                {subjects.find(s => s.id === selectedTopic.subject)?.icon || '📚'}
              </span>
              <div>
                <h1 className="text-4xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  {selectedTopic.title}
                </h1>
                <p className="text-lg mt-1" style={{ color: 'var(--text-secondary)' }}>
                  {selectedTopic.description}
                </p>
              </div>
            </div>

            {/* Meta Info */}
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium text-sm">
                {subjects.find(s => s.id === selectedTopic.subject)?.name || selectedTopic.subject}
              </span>
              <span className="px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-medium text-sm capitalize">
                {selectedTopic.difficulty}
              </span>
              <span className="px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 font-medium text-sm">
                ⏱ {selectedTopic.estimatedTime} min
              </span>
              <span className="px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 font-medium text-sm">
                👁 {selectedTopic.viewCount || 0} views
              </span>
            </div>
          </div>

          {/* Key Points */}
          {selectedTopic.keyPoints && selectedTopic.keyPoints.length > 0 && (
            <Card className="p-6 mb-6 bg-blue-50 dark:bg-blue-900/20">
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <span>🎯</span> Key Points
              </h3>
              <ul className="space-y-2">
                {selectedTopic.keyPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold">•</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{point}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Main Content */}
          <div className="prose prose-lg max-w-none mb-6">
            {renderMarkdownContent(selectedTopic.content)}
          </div>

          {/* Examples */}
          {selectedTopic.examples && selectedTopic.examples.length > 0 && (
            <Card className="p-6 mb-6 bg-green-50 dark:bg-green-900/20">
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <span>💡</span> Examples
              </h3>
              <div className="space-y-4">
                {selectedTopic.examples.map((example, idx) => (
                  <div key={idx} className="p-4 rounded-lg bg-white dark:bg-gray-800">
                    <p className="font-medium mb-1 text-green-700 dark:text-green-400">Example {idx + 1}:</p>
                    <p style={{ color: 'var(--text-secondary)' }}>{example}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Practice Questions */}
          {selectedTopic.practiceQuestions && selectedTopic.practiceQuestions.length > 0 && (
            <Card className="p-6 bg-purple-50 dark:bg-purple-900/20">
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <span>❓</span> Practice Questions
              </h3>
              <div className="space-y-3">
                {selectedTopic.practiceQuestions.map((question, idx) => (
                  <div key={idx} className="p-4 rounded-lg bg-white dark:bg-gray-800">
                    <p className="font-medium" style={{ color: 'var(--text-primary)' }}>{question}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </Card>
      </div>
    );
  }

  // Topics List View
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            📚 Study Resources
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Explore study materials across all subjects
          </p>
        </div>
        <Button variant="secondary" onClick={onBack}>
          ← Back to Hub
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
              Subject
            </label>
            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border"
              style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)' }}
            >
              {subjects.map(subject => (
                <option key={subject.id} value={subject.id}>
                  {subject.icon} {subject.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
              Difficulty Level
            </label>
            <select
              value={filterDifficulty}
              onChange={(e) => setFilterDifficulty(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border"
              style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)' }}
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div className="flex items-end">
            <Button onClick={loadTopics} className="w-full">
              🔄 Refresh
            </Button>
          </div>
        </div>
      </Card>

      {/* Topics Grid */}
      {loading ? (
        <Card className="p-12 text-center">
          <div className="text-4xl mb-4">⏳</div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading study topics...</p>
        </Card>
      ) : topics.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="text-6xl mb-4">📚</div>
          <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            No Topics Found
          </h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            No study topics available for the selected filters. Try different filters or check back later!
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topics.map(topic => (
            <Card
              key={topic.id}
              className="p-6 cursor-pointer hover:shadow-xl transition-all duration-300 group"
              onClick={() => handleTopicClick(topic)}
            >
              {/* Icon & AI Badge */}
              <div className="flex items-start justify-between mb-3">
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${
                  topic.subject === 'math' ? 'from-blue-500 to-indigo-600' :
                  topic.subject === 'science' ? 'from-green-500 to-emerald-600' :
                  topic.subject === 'english' ? 'from-purple-500 to-pink-600' :
                  topic.subject === 'physics' ? 'from-cyan-500 to-blue-600' :
                  'from-orange-500 to-red-600'
                } flex items-center justify-center text-2xl group-hover:scale-110 transition-transform`}>
                  {subjects.find(s => s.id === topic.subject)?.icon || '📚'}
                </div>
                {topic.isAIGenerated && (
                  <span className="px-2 py-1 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold">
                    🤖 AI
                  </span>
                )}
              </div>

              {/* Title & Description */}
              <h3 className="text-xl font-bold mb-2 group-hover:text-blue-600 transition-colors" style={{ color: 'var(--text-primary)' }}>
                {topic.title}
              </h3>
              <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                {topic.description}
              </p>

              {/* Meta Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-2 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium capitalize">
                  {topic.difficulty}
                </span>
                <span className="px-2 py-1 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 text-xs font-medium">
                  ⏱ {topic.estimatedTime} min
                </span>
                <span className="px-2 py-1 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-xs font-medium">
                  👁 {topic.viewCount || 0}
                </span>
              </div>

              {/* View Button */}
              <Button className="w-full group-hover:scale-105 transition-transform">
                View Topic →
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudyResourcesViewer;
