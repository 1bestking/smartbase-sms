import React, { useState } from 'react';
import { User } from '../../../types';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import AILessonPlanner from './AILessonPlanner';
import AIQuizGenerator from './AIQuizGenerator';

interface AIToolsHubProps {
  currentUser: User;
}

type ActiveTool = 'hub' | 'lesson-planner' | 'quiz-generator';

const AIToolsHub: React.FC<AIToolsHubProps> = ({ currentUser }) => {
  const [activeTool, setActiveTool] = useState<ActiveTool>('hub');

  const tools = [
    {
      id: 'lesson-planner',
      title: '📚 AI Lesson Planner',
      description: 'Upload documents and let AI generate comprehensive lesson plans with objectives, activities, and assessments.',
      icon: '🎯',
      color: 'from-blue-500 to-indigo-600',
      features: ['Upload PDF/DOCX/CSV', 'AI-Generated Plans', 'Customizable', 'Export & Share']
    },
    {
      id: 'quiz-generator',
      title: '📝 AI Quiz Generator',
      description: 'Transform any document into engaging quizzes with multiple question types and difficulty levels.',
      icon: '✨',
      color: 'from-purple-500 to-pink-600',
      features: ['Document Analysis', 'Multiple Question Types', 'Instant Generation', 'Easy/Medium/Hard']
    }
  ];

  if (activeTool === 'lesson-planner') {
    return (
      <div>
        <Button 
          variant="secondary" 
          onClick={() => setActiveTool('hub')}
          className="mb-4"
        >
          ← Back to AI Tools
        </Button>
        <AILessonPlanner currentUser={currentUser} />
      </div>
    );
  }

  if (activeTool === 'quiz-generator') {
    return (
      <div>
        <Button 
          variant="secondary" 
          onClick={() => setActiveTool('hub')}
          className="mb-4"
        >
          ← Back to AI Tools
        </Button>
        <AIQuizGenerator currentUser={currentUser} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center py-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 mb-4">
          <span className="text-4xl">🤖</span>
        </div>
        <h1 className="text-4xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
          AI-Powered Teaching Tools
        </h1>
        <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
          Transform your teaching with intelligent tools that save time and enhance learning
        </p>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl mx-auto">
        {tools.map((tool) => (
          <Card 
            key={tool.id} 
            className="p-8 hover:shadow-2xl transition-all duration-300 cursor-pointer group"
            onClick={() => setActiveTool(tool.id as ActiveTool)}
          >
            {/* Icon & Gradient Header */}
            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${tool.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <span className="text-3xl">{tool.icon}</span>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
              {tool.title}
            </h2>

            {/* Description */}
            <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
              {tool.description}
            </p>

            {/* Features */}
            <div className="space-y-2 mb-6">
              {tool.features.map((feature, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <svg className="w-3 h-3 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {feature}
                  </span>
                </div>
              ))}
            </div>

            {/* CTA Button */}
            <Button className="w-full group-hover:scale-105 transition-transform">
              Get Started →
            </Button>
          </Card>
        ))}
      </div>

      {/* Info Section */}
      <Card className="p-6 max-w-4xl mx-auto" style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}>
        <div className="flex items-start gap-4">
          <div className="text-4xl">💡</div>
          <div>
            <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              How It Works
            </h3>
            <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>
              Our AI tools use advanced language models to understand your content and generate professional, 
              curriculum-aligned materials. Simply upload your documents, and let AI do the heavy lifting!
            </p>
            <ul className="space-y-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <li>✅ Upload PDF, DOCX, CSV, or TXT files</li>
              <li>✅ AI analyzes and extracts key information</li>
              <li>✅ Generate plans and quizzes in seconds</li>
              <li>✅ Customize and export results</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
        {[
          { label: 'Time Saved', value: '70%', icon: '⏱️' },
          { label: 'Plans Generated', value: '1000+', icon: '📚' },
          { label: 'Quizzes Created', value: '5000+', icon: '📝' },
          { label: 'Teachers Using', value: '500+', icon: '👨‍🏫' }
        ].map((stat, idx) => (
          <Card key={idx} className="p-4 text-center">
            <div className="text-3xl mb-2">{stat.icon}</div>
            <div className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
              {stat.value}
            </div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {stat.label}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AIToolsHub;
