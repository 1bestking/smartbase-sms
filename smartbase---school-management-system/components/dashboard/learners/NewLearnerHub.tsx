import React, { useState, useEffect } from 'react';
import { User } from '../../../types';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import toast from 'react-hot-toast';
import SoloChallengeQuiz from './SoloChallengeQuiz';
import MultiplayerInvitation from './MultiplayerInvitation';
import MultiplayerBattle from './MultiplayerBattle';
import BrainGames from './BrainGames';
import LeaderboardProfile from './LeaderboardProfile';
import TimeAttackMode from './TimeAttackMode';
import SurvivalMode from './SurvivalMode';
import BossBattleMode from './BossBattleMode';
import StudyResourcesViewer from './StudyResourcesViewer';
import AiTutor from './AiTutor';
import DailyChallenge from './DailyChallenge';
import learnerHubService from '../../../services/learnerHubService';

interface NewLearnerHubProps {
  currentUser: User;
  onNavigate?: (view: string) => void;
}

type ViewMode = 'home' | 'solo-quiz' | 'multiplayer' | 'multiplayer-battle' | 'time-attack' | 'survival' | 'boss-battle' | 'brain-games' | 'study-resources' | 'ai-buddy' | 'leaderboard' | 'profile' | 'daily-challenge';

interface PlayerStats {
  level: number;
  xp: number;
  nextLevelXp: number;
  totalPoints: number;
  quizzesTaken: number;
  accuracy: number;
  streak: number;
  rank: string;
  badges: string[];
}

const NewLearnerHub: React.FC<NewLearnerHubProps> = ({ currentUser, onNavigate }) => {
  const [activeView, setActiveView] = useState<ViewMode>('home');
  const [multiplayerOpponent, setMultiplayerOpponent] = useState<string>('');
  const [multiplayerMatchId, setMultiplayerMatchId] = useState<string>('');

  // Debug logging
  useEffect(() => {
    console.log('LearnerHub - Active View Changed:', activeView);
  }, [activeView]);

  // Real player stats from Firestore
  const [playerStats, setPlayerStats] = useState<PlayerStats>({
    level: 1,
    xp: 0,
    nextLevelXp: 1000,
    totalPoints: 0,
    quizzesTaken: 0,
    accuracy: 0,
    streak: 0,
    rank: 'Beginner',
    badges: []
  });
  const [loadingStats, setLoadingStats] = useState(true);

  // Load player stats from Firebase
  useEffect(() => {
    const loadPlayerStats = async () => {
      try {
        setLoadingStats(true);
        const stats = await learnerHubService.getPlayerStats(currentUser.id);
        if (stats) {
          setPlayerStats(stats);
        } else {
          // Create initial stats if none exist
          await learnerHubService.updatePlayerStats(currentUser.id, {
            userId: currentUser.id,
            userName: currentUser.firstName || currentUser.name,
            level: 1,
            xp: 0,
            totalPoints: 0,
            gamesPlayed: 0,
            questionsAnswered: 0,
            correctAnswers: 0,
            currentStreak: 0,
            longestStreak: 0,
            badges: [],
            lastActive: new Date()
          });
        }
      } catch (error) {
        console.error('Error loading player stats:', error);
      } finally {
        setLoadingStats(false);
      }
    };

    loadPlayerStats();
  }, [currentUser.id]);

  const gameModes = [
    {
      id: 'solo-quiz',
      title: 'Solo Challenge',
      description: 'Practice at your own pace with unlimited questions',
      icon: '🎯',
      gradient: 'from-blue-500 to-cyan-500',
      difficulty: 'Easy - Hard',
      reward: '+50-150 XP',
      players: '1 Player'
    },
    {
      id: 'multiplayer',
      title: 'Multiplayer Battle',
      description: 'Challenge friends to real-time 1v1 quiz battles',
      icon: '⚔️',
      gradient: 'from-purple-500 to-pink-500',
      difficulty: 'Competitive',
      reward: '+200-500 XP',
      players: '2 Players'
    },
    {
      id: 'time-attack',
      title: 'Time Attack',
      description: 'Answer as many questions as possible in 60 seconds',
      icon: '⏱️',
      gradient: 'from-orange-500 to-red-500',
      difficulty: 'Fast-Paced',
      reward: '+100-300 XP',
      players: '1 Player'
    },
    {
      id: 'survival',
      title: 'Survival Mode',
      description: 'Keep answering correctly or lose! How long can you last?',
      icon: '💪',
      gradient: 'from-green-500 to-emerald-500',
      difficulty: 'Extreme',
      reward: '+150-1000 XP',
      players: '1 Player'
    },
    {
      id: 'boss-battle',
      title: 'Boss Battle',
      description: 'Face challenging mega-quizzes with special rewards',
      icon: '👹',
      gradient: 'from-red-600 to-purple-600',
      difficulty: 'Legendary',
      reward: '+500-2000 XP',
      players: '1 Player'
    }
  ];

  const brainGames = [
    {
      id: 'memory-match',
      title: 'Memory Match',
      description: 'Match pairs of cards to boost your memory',
      icon: '🧠',
      color: 'bg-purple-500'
    },
    {
      id: 'pattern-puzzle',
      title: 'Pattern Recognition',
      description: 'Identify patterns and complete sequences',
      icon: '🔢',
      color: 'bg-indigo-500'
    },
    {
      id: 'word-scramble',
      title: 'Word Scramble',
      description: 'Unscramble words to improve vocabulary',
      icon: '🔤',
      color: 'bg-blue-500'
    },
    {
      id: 'logic-puzzles',
      title: 'Logic Puzzles',
      description: 'Solve challenging logic problems',
      icon: '🎲',
      color: 'bg-cyan-500'
    },
    {
      id: 'math-blitz',
      title: 'Math Blitz',
      description: 'Quick mental math challenges',
      icon: '➗',
      color: 'bg-green-500'
    }
  ];

  const studySubjects = [
    { id: 'math', name: 'Mathematics', icon: '📐', color: 'from-blue-500 to-indigo-600', topics: 250 },
    { id: 'science', name: 'Science', icon: '🔬', color: 'from-green-500 to-emerald-600', topics: 180 },
    { id: 'english', name: 'English', icon: '📚', color: 'from-purple-500 to-pink-600', topics: 200 },
    { id: 'social-studies', name: 'Social Studies', icon: '🌍', color: 'from-orange-500 to-red-600', topics: 150 },
    { id: 'physics', name: 'Physics', icon: '⚛️', color: 'from-cyan-500 to-blue-600', topics: 120 },
    { id: 'chemistry', name: 'Chemistry', icon: '🧪', color: 'from-teal-500 to-green-600', topics: 100 },
    { id: 'biology', name: 'Biology', icon: '🧬', color: 'from-pink-500 to-rose-600', topics: 140 },
    { id: 'general-knowledge', name: 'General Knowledge', icon: '💡', color: 'from-yellow-500 to-orange-600', topics: 300 }
  ];

  if (activeView === 'home') {
    // Show loading state while fetching stats
    if (loadingStats) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <Card className="p-12 text-center">
            <div className="text-6xl mb-4 animate-pulse">🎮</div>
            <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              Loading Your Adventure...
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              Preparing your personalized gaming experience
            </p>
          </Card>
        </div>
      );
    }

    return (
      <div className="space-y-8">
        {/* Hero Section with Player Stats */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 p-8 text-white">
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              {/* Welcome */}
              <div>
                <h1 className="text-4xl font-bold mb-2">
                  Welcome back, {currentUser.firstName || currentUser.name}! 🎮
                </h1>
                <p className="text-lg opacity-90">Ready to level up your knowledge?</p>
              </div>

              {/* Quick Stats */}
              <div className="flex gap-4">
                <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-3 text-center">
                  <div className="text-3xl font-bold">{playerStats.level}</div>
                  <div className="text-xs opacity-90">Level</div>
                </div>
                <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-3 text-center">
                  <div className="text-3xl font-bold">{playerStats.streak}</div>
                  <div className="text-xs opacity-90">Day Streak 🔥</div>
                </div>
                <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-3 text-center">
                  <div className="text-3xl font-bold">{playerStats.rank}</div>
                  <div className="text-xs opacity-90">Rank</div>
                </div>
              </div>
            </div>

            {/* XP Progress Bar */}
            <div className="mt-6">
              <div className="flex justify-between text-sm mb-2">
                <span>Level {playerStats.level}</span>
                <span>{playerStats.xp} / {playerStats.nextLevelXp} XP</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden">
                <div 
                  className="h-full bg-white rounded-full transition-all duration-500"
                  style={{ width: `${(playerStats.xp / playerStats.nextLevelXp) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        </div>

        {/* Daily Challenge Banner */}
        <Card className="p-6 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 border-2 border-yellow-400">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-5xl">🎁</div>
              <div>
                <h3 className="text-xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                  Daily Challenge Available!
                </h3>
                <p style={{ color: 'var(--text-secondary)' }}>
                  Complete today's challenge to earn <strong>+500 XP</strong> and unlock a special badge!
                </p>
              </div>
            </div>
            <Button 
              size="lg"
              onClick={() => {
                console.log('Daily Challenge Clicked');
                setActiveView('daily-challenge');
              }}
            >
              Start Challenge →
            </Button>
          </div>
        </Card>

        {/* Game Modes Grid */}
        <div>
          <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            🎮 Game Modes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gameModes.map(mode => (
              <Card
                key={mode.id}
                className="p-6 cursor-pointer hover:shadow-2xl transition-all duration-300 group relative overflow-hidden"
                onClick={() => {
                  console.log('Game Mode Clicked:', mode.id);
                  setActiveView(mode.id as ViewMode);
                }}
              >
                {/* Gradient Background */}
                <div className={`absolute inset-0 bg-gradient-to-br ${mode.gradient} opacity-0 group-hover:opacity-10 transition-opacity`} />

                <div className="relative z-10">
                  {/* Icon */}
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${mode.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <span className="text-3xl">{mode.icon}</span>
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                    {mode.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                    {mode.description}
                  </p>

                  {/* Meta Info */}
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--surface-color)', color: 'var(--text-secondary)' }}>
                      {mode.difficulty}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                      {mode.reward}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                      {mode.players}
                    </span>
                  </div>

                  {/* Play Button */}
                  <Button 
                    className="w-full mt-4 group-hover:scale-105 transition-transform"
                    onClick={(e) => {
                      e.stopPropagation(); // Prevent card click
                      console.log('Play Now Button Clicked:', mode.id);
                      setActiveView(mode.id as ViewMode);
                    }}
                  >
                    Play Now
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Brain Games Section */}
        <div>
          <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            🧩 Brain Games
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {brainGames.map(game => (
              <Card
                key={game.id}
                className="p-4 text-center cursor-pointer hover:shadow-lg transition-all duration-300 group"
                onClick={() => {
                  console.log('Brain Game Clicked:', game.id);
                  setActiveView('brain-games');
                }}
              >
                <div style={{ pointerEvents: 'none' }}>
                  <div className={`w-16 h-16 ${game.color} rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                    <span className="text-3xl">{game.icon}</span>
                  </div>
                  <h4 className="font-semibold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>
                    {game.title}
                  </h4>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {game.description}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Study Resources */}
        <div>
          <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            📚 Study by Subject
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {studySubjects.map(subject => (
              <Card
                key={subject.id}
                className="p-4 cursor-pointer hover:shadow-lg transition-all duration-300 group"
                onClick={() => {
                  console.log('Study Subject Clicked:', subject.id);
                  setActiveView('study-resources');
                }}
              >
                <div style={{ pointerEvents: 'none' }}>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${subject.color} flex items-center justify-center mb-3`}>
                    <span className="text-2xl">{subject.icon}</span>
                  </div>
                  <h4 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                    {subject.name}
                  </h4>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {subject.topics} Topics
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Quick Access Buttons */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <Card
            className="p-6 cursor-pointer hover:shadow-lg transition-all group"
            onClick={() => {
              console.log('AI Buddy Clicked');
              setActiveView('ai-buddy');
            }}
          >
            <div className="flex items-center gap-4" style={{ pointerEvents: 'none' }}>
              <div className="text-4xl">🤖</div>
              <div>
                <h4 className="font-bold" style={{ color: 'var(--text-primary)' }}>AI Study Buddy</h4>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Get help anytime</p>
              </div>
            </div>
          </Card>

          <Card
            className="p-6 cursor-pointer hover:shadow-lg transition-all group"
            onClick={() => {
              console.log('Leaderboard Clicked');
              setActiveView('leaderboard');
            }}
          >
            <div className="flex items-center gap-4" style={{ pointerEvents: 'none' }}>
              <div className="text-4xl">🏆</div>
              <div>
                <h4 className="font-bold" style={{ color: 'var(--text-primary)' }}>Leaderboard</h4>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>See your ranking</p>
              </div>
            </div>
          </Card>

          <Card
            className="p-6 cursor-pointer hover:shadow-lg transition-all group"
            onClick={() => {
              console.log('Profile Clicked');
              setActiveView('profile');
            }}
          >
            <div className="flex items-center gap-4" style={{ pointerEvents: 'none' }}>
              <div className="text-4xl">👤</div>
              <div>
                <h4 className="font-bold" style={{ color: 'var(--text-primary)' }}>My Profile</h4>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>View achievements</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Solo Quiz View
  if (activeView === 'solo-quiz') {
    return (
      <SoloChallengeQuiz
        currentUser={currentUser}
        onBack={() => setActiveView('home')}
        onCompleteQuiz={(score, xpEarned) => {
          // Results already saved to Firestore via completeGameSession
          console.log('Quiz completed! Score:', score, 'XP:', xpEarned);
          setActiveView('home');
        }}
      />
    );
  }

  // Multiplayer Invitation View
  if (activeView === 'multiplayer') {
    return (
      <MultiplayerInvitation
        currentUser={currentUser}
        onBack={() => setActiveView('home')}
        onMatchStart={(opponentId, matchId) => {
          setMultiplayerOpponent(opponentId);
          setMultiplayerMatchId(matchId);
          setActiveView('multiplayer-battle');
        }}
      />
    );
  }

  // Multiplayer Battle View
  if (activeView === 'multiplayer-battle') {
    return (
      <MultiplayerBattle
        currentUser={currentUser}
        opponentId={multiplayerOpponent}
        matchId={multiplayerMatchId}
        onBack={() => setActiveView('home')}
        onBattleComplete={(won, score, opponentScore) => {
          // TODO: Save battle results to Firestore
          console.log('Battle complete!', { won, score, opponentScore });
        }}
      />
    );
  }

  // Time Attack View
  if (activeView === 'time-attack') {
    return (
      <TimeAttackMode
        currentUser={currentUser}
        onBack={() => setActiveView('home')}
        onComplete={(score, xpEarned) => {
          // Results already saved to Firestore via completeGameSession
          console.log('Time Attack complete! Score:', score, 'XP:', xpEarned);
          setActiveView('home');
        }}
      />
    );
  }

  // Survival Mode View
  if (activeView === 'survival') {
    return (
      <SurvivalMode
        currentUser={currentUser}
        onBack={() => setActiveView('home')}
        onComplete={(score, xpEarned, streak) => {
          // Results already saved to Firestore via completeGameSession
          console.log('Survival complete! Score:', score, 'XP:', xpEarned, 'Streak:', streak);
          setActiveView('home');
        }}
      />
    );
  }

  // Boss Battle View
  if (activeView === 'boss-battle') {
    return (
      <BossBattleMode
        currentUser={currentUser}
        onBack={() => setActiveView('home')}
        onComplete={(score, xpEarned, phase) => {
          // Results already saved to Firestore via completeGameSession
          console.log('Boss Battle complete! Score:', score, 'XP:', xpEarned, 'Phase:', phase);
          setActiveView('home');
        }}
      />
    );
  }

  // Brain Games View
  if (activeView === 'brain-games') {
    return (
      <BrainGames
        onBack={() => setActiveView('home')}
        onGameComplete={(game, score) => {
          // TODO: Save game results to Firestore
          console.log('Game complete!', { game, score });
        }}
      />
    );
  }

  // Leaderboard View
  if (activeView === 'leaderboard') {
    return (
      <LeaderboardProfile
        currentUser={currentUser}
        viewMode="leaderboard"
        onBack={() => setActiveView('home')}
      />
    );
  }

  // Profile View
  if (activeView === 'profile') {
    return (
      <LeaderboardProfile
        currentUser={currentUser}
        viewMode="profile"
        onBack={() => setActiveView('home')}
      />
    );
  }

  // Study Resources View
  if (activeView === 'study-resources') {
    return (
      <StudyResourcesViewer
        currentUser={currentUser}
        onBack={() => setActiveView('home')}
      />
    );
  }

  // AI Study Buddy View
  if (activeView === 'ai-buddy') {
    return (
      <AiTutor
        currentUser={currentUser}
        onBack={() => setActiveView('home')}
      />
    );
  }

  // Daily Challenge View
  if (activeView === 'daily-challenge') {
    return (
      <DailyChallenge
        currentUser={currentUser}
        onBack={() => setActiveView('home')}
        onComplete={(xpEarned, streakBonus) => {
          console.log('Daily Challenge completed! XP:', xpEarned, 'Streak Bonus:', streakBonus);
          toast.success(`Challenge Complete! +${xpEarned} XP Earned!`);
          // Reload stats and go back to home
          setActiveView('home');
          window.location.reload(); // Refresh to update stats
        }}
      />
    );
  }

  // Other views will be rendered here
  return (
    <div>
      <Button variant="secondary" onClick={() => setActiveView('home')} className="mb-4">
        ← Back to Hub
      </Button>
      <Card className="p-8 text-center">
        <div className="text-6xl mb-4">🚧</div>
        <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          {activeView.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          This feature is coming soon! Stay tuned for amazing gameplay.
        </p>
      </Card>
    </div>
  );
};

export default NewLearnerHub;
