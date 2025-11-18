
import React, { useState } from 'react';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import { mathQuiz, leaderboardData, analyticsData } from './quizData';
import QuizGame from './QuizGame';
import Leaderboard from './Leaderboard';
import QuizAnalytics from './QuizAnalytics';
import { BoltIcon } from '../../icons/BoltIcon';
import { AcademicCapIcon } from '../../icons/AcademicCapIcon';
import { BookOpenIcon } from '../../icons/BookOpenIcon';
// FIX: Replaced non-existent 'LibraryIcon' with 'BookOpenIcon'.
import { PencilIcon } from '../../icons/PencilIcon';
import { MicrophoneIcon } from '../../icons/MicrophoneIcon';
import AiTutor from './AiTutor';
import StoryWeaver from './StoryWeaver';
import PresentationCoach from './PresentationCoach';
import StudentVoting from '../StudentVoting';
import { UsersIcon } from '../../icons/UsersIcon';
import MultiplayerQuiz from './MultiplayerQuiz';
import { TrophyIcon } from '../../icons/TrophyIcon';
import { ChartBarIcon } from '../../icons/ChartBarIcon';

interface LearnersDashboardProps {
  onStartQuiz: () => void;
  onShowLeaderboard: () => void;
  onShowAnalytics: () => void;
  onShowAiTutor: () => void;
  onShowStoryWeaver: () => void;
  onShowPresentationCoach: () => void;
  onStartVoting: () => void;
  onStartMultiplayerQuiz: () => void;
}

const LearnersDashboard: React.FC<LearnersDashboardProps> = ({ 
    onStartQuiz, 
    onShowAiTutor, 
    onShowStoryWeaver, 
    onShowPresentationCoach,
    onStartVoting,
    onStartMultiplayerQuiz,
    onShowLeaderboard,
    onShowAnalytics
}) => {
    
  const tools = [
    { name: 'AI Study Buddy', icon: AcademicCapIcon, color: 'text-primary-500', bgColor: 'bg-primary-100 dark:bg-primary-900/50', action: onShowAiTutor },
    { name: 'AI Story Weaver', icon: PencilIcon, color: 'text-cyan-500', bgColor: 'bg-cyan-100 dark:bg-cyan-900/50', action: onShowStoryWeaver },
    { name: 'AI Presentation Coach', icon: MicrophoneIcon, color: 'text-rose-500', bgColor: 'bg-rose-100 dark:bg-rose-900/50', action: onShowPresentationCoach },
    { name: 'Algebra Challenge', icon: BoltIcon, color: 'text-amber-500', bgColor: 'bg-amber-100 dark:bg-amber-900/50', action: onStartQuiz },
    { name: 'View Leaderboard', icon: TrophyIcon, color: 'text-yellow-500', bgColor: 'bg-yellow-100 dark:bg-yellow-900/50', action: onShowLeaderboard },
    { name: 'Quiz Analytics', icon: ChartBarIcon, color: 'text-indigo-500', bgColor: 'bg-indigo-100 dark:bg-indigo-900/50', action: onShowAnalytics },
    { name: 'Student Elections', icon: UsersIcon, color: 'text-violet-500', bgColor: 'bg-violet-100 dark:bg-violet-900/50', action: onStartVoting },
    { name: 'Multiplayer Quiz', icon: UsersIcon, color: 'text-emerald-500', bgColor: 'bg-emerald-100 dark:bg-emerald-900/50', action: onStartMultiplayerQuiz },
  ]
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {tools.map(tool => (
        <Card key={tool.name} className="p-6 flex flex-col justify-between">
            <div>
                 <div className={`p-3 rounded-full w-fit mb-4 ${tool.bgColor}`}>
                    <tool.icon className={`w-8 h-8 ${tool.color}`} />
                </div>
                <h4 className="font-semibold text-lg text-neutral-800 dark:text-neutral-100">{tool.name}</h4>
            </div>
          <Button variant="secondary" className="w-full mt-4" onClick={tool.action}>Start</Button>
        </Card>
      ))}
    </div>
  );
};

export default LearnersDashboard;