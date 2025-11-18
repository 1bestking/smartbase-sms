import React, { useState, useEffect } from 'react';
import { User } from '../../../types';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import { getPlayerStats, getLeaderboard, listenToLeaderboard, listenToPlayerStats } from '../../../services/learnerHubService';

interface LeaderboardProfileProps {
  currentUser: User;
  viewMode: 'leaderboard' | 'profile';
  onBack: () => void;
}

interface PlayerStats {
  userId: string;
  name: string;
  level: number;
  xp: number;
  totalPoints: number;
  quizzesTaken: number;
  accuracy: number;
  streak: number;
  rank: string;
  badges: Badge[];
  achievements: Achievement[];
  grade: number;
}

interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  earnedAt: number;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  progress: number;
  target: number;
  reward: string;
  completed: boolean;
}

interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  level: number;
  xp: number;
  points: number;
  grade: number;
  isCurrentUser: boolean;
}

const LeaderboardProfile: React.FC<LeaderboardProfileProps> = ({ currentUser, viewMode, onBack }) => {
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'profile'>(viewMode);
  const [leaderboardScope, setLeaderboardScope] = useState<'class' | 'school' | 'global'>('school');
  const [playerStatsData, setPlayerStatsData] = useState<any>(null);
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Load player stats from Firebase
  useEffect(() => {
    const unsubscribe = listenToPlayerStats(currentUser.id, (stats) => {
      if (stats) {
        setPlayerStatsData(stats);
      } else {
        // Initialize stats if doesn't exist
        setPlayerStatsData({
          level: 1,
          xp: 0,
          totalPoints: 0,
          quizzesTaken: 0,
          accuracy: 0,
          streak: 0,
          rank: 'Novice',
          badges: [],
          achievements: []
        });
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser.id]);

  // Load leaderboard from Firebase with real-time updates
  useEffect(() => {
    const scopeId = leaderboardScope === 'global' ? 'global' : 
                    leaderboardScope === 'school' ? currentUser.schoolId || 'school-1' :
                    currentUser.classId || 'class-1';

    const unsubscribe = listenToLeaderboard(leaderboardScope, scopeId, (entries) => {
      const mappedEntries: LeaderboardEntry[] = entries.map((entry, index) => ({
        rank: index + 1,
        userId: entry.userId,
        name: entry.userName,
        level: entry.level,
        xp: entry.xp,
        points: entry.totalPoints,
        grade: entry.grade || 10,
        isCurrentUser: entry.userId === currentUser.id
      }));
      setLeaderboardData(mappedEntries);
    });

    return () => unsubscribe();
  }, [leaderboardScope, currentUser.id, currentUser.schoolId, currentUser.classId]);

  // Create player stats object for display
  const playerStats: PlayerStats = playerStatsData ? {
    userId: currentUser.id,
    name: currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`,
    level: playerStatsData.level || 1,
    xp: playerStatsData.xp || 0,
    totalPoints: playerStatsData.totalPoints || 0,
    quizzesTaken: playerStatsData.quizzesTaken || 0,
    accuracy: playerStatsData.accuracy || 0,
    streak: playerStatsData.streak || 0,
    rank: playerStatsData.rank || 'Novice',
    grade: currentUser.grade || 10,
    badges: (playerStatsData.badges || []).map((badgeName: string) => ({
      id: badgeName.toLowerCase().replace(/\s+/g, '-'),
      name: badgeName,
      icon: getBadgeIcon(badgeName),
      description: `Earned ${badgeName}`,
      earnedAt: Date.now()
    })),
    achievements: (playerStatsData.achievements || []).map((achName: string) => ({
      id: achName.toLowerCase().replace(/\s+/g, '-'),
      name: achName,
      description: `Achieved ${achName}`,
      progress: 100,
      target: 100,
      reward: '🏆',
      completed: true
    }))
  } : {
    userId: currentUser.id,
    name: currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`,
    level: 1,
    xp: 0,
    totalPoints: 0,
    quizzesTaken: 0,
    accuracy: 0,
    streak: 0,
    rank: 'Novice',
    grade: currentUser.grade || 10,
    badges: [],
    achievements: []
  };

  const getBadgeIcon = (badgeName: string): string => {
    if (badgeName.includes('Master')) return '🏆';
    if (badgeName.includes('Perfect')) return '🎯';
    if (badgeName.includes('Streak')) return '🔥';
    if (badgeName.includes('Speed')) return '⚡';
    if (badgeName.includes('Champion')) return '🧠';
    return '🌟';
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {activeTab === 'leaderboard' ? 'Leaderboard 🏆' : 'My Profile 👤'}
          </h1>
          <Button variant="secondary" onClick={onBack}>
            ← Back to Hub
          </Button>
        </div>
        <Card className="p-12 text-center">
          <div className="animate-spin w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Loading data...</p>
        </Card>
      </div>
    );
  }

  const getRankColor = (rank: number): string => {
    if (rank === 1) return 'from-yellow-400 to-yellow-600';
    if (rank === 2) return 'from-gray-300 to-gray-500';
    if (rank === 3) return 'from-orange-400 to-orange-600';
    return 'from-blue-400 to-blue-600';
  };

  const getRankIcon = (rank: number): string => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  // Leaderboard View
  if (activeTab === 'leaderboard') {
    const currentLeaderboard = leaderboardData;

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              Leaderboard 🏆
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              See how you rank against others!
            </p>
          </div>
          <Button variant="secondary" onClick={onBack}>
            ← Back to Hub
          </Button>
        </div>

        {/* Scope Tabs */}
        <div className="flex gap-2">
          {(['class', 'school', 'global'] as const).map(scope => (
            <button
              key={scope}
              onClick={() => setLeaderboardScope(scope)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                leaderboardScope === scope
                  ? 'shadow-lg'
                  : ''
              }`}
              style={{
                backgroundColor: leaderboardScope === scope ? 'var(--primary-color)' : 'var(--surface-color)',
                color: leaderboardScope === scope ? 'white' : 'var(--text-primary)'
              }}
            >
              {scope.charAt(0).toUpperCase() + scope.slice(1)}
            </button>
          ))}
        </div>

        {/* Top 3 Podium */}
        {leaderboardScope !== 'global' && currentLeaderboard.slice(0, 3).length === 3 && (
          <div className="grid grid-cols-3 gap-4 max-w-4xl mx-auto">
            {/* 2nd Place */}
            <div className="mt-8">
              <Card className={`p-6 text-center bg-gradient-to-br ${getRankColor(2)}`}>
                <div className="text-5xl mb-3">🥈</div>
                <div className="w-16 h-16 rounded-full bg-white mx-auto mb-3 flex items-center justify-center text-2xl font-bold text-gray-700">
                  {currentLeaderboard[1].name.charAt(0)}
                </div>
                <h3 className="font-bold text-white mb-1">{currentLeaderboard[1].name}</h3>
                <p className="text-sm text-white/90">Level {currentLeaderboard[1].level}</p>
                <p className="text-xs text-white/80">{currentLeaderboard[1].xp} XP</p>
              </Card>
            </div>

            {/* 1st Place */}
            <div>
              <Card className={`p-6 text-center bg-gradient-to-br ${getRankColor(1)}`}>
                <div className="text-6xl mb-3">👑</div>
                <div className="text-5xl mb-3">🥇</div>
                <div className="w-20 h-20 rounded-full bg-white mx-auto mb-3 flex items-center justify-center text-3xl font-bold text-yellow-600">
                  {currentLeaderboard[0].name.charAt(0)}
                </div>
                <h3 className="font-bold text-lg text-white mb-1">{currentLeaderboard[0].name}</h3>
                <p className="text-sm text-white/90">Level {currentLeaderboard[0].level}</p>
                <p className="text-xs text-white/80">{currentLeaderboard[0].xp} XP</p>
              </Card>
            </div>

            {/* 3rd Place */}
            <div className="mt-8">
              <Card className={`p-6 text-center bg-gradient-to-br ${getRankColor(3)}`}>
                <div className="text-5xl mb-3">🥉</div>
                <div className="w-16 h-16 rounded-full bg-white mx-auto mb-3 flex items-center justify-center text-2xl font-bold text-orange-700">
                  {currentLeaderboard[2].name.charAt(0)}
                </div>
                <h3 className="font-bold text-white mb-1">{currentLeaderboard[2].name}</h3>
                <p className="text-sm text-white/90">Level {currentLeaderboard[2].level}</p>
                <p className="text-xs text-white/80">{currentLeaderboard[2].xp} XP</p>
              </Card>
            </div>
          </div>
        )}

        {/* Full Leaderboard List */}
        <Card className="p-6">
          <div className="space-y-3">
            {currentLeaderboard.map(entry => (
              <div
                key={entry.userId}
                className={`flex items-center gap-4 p-4 rounded-lg transition-all ${
                  entry.isCurrentUser ? 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500' : 'bg-gray-50 dark:bg-gray-800'
                }`}
              >
                {/* Rank */}
                <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${getRankColor(entry.rank)} flex items-center justify-center text-2xl font-bold text-white`}>
                  {getRankIcon(entry.rank)}
                </div>

                {/* Avatar */}
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xl font-bold">
                  {entry.name.charAt(0)}
                </div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold" style={{ color: 'var(--text-primary)' }}>
                      {entry.name}
                      {entry.isCurrentUser && <span className="ml-2 text-blue-600">(You)</span>}
                    </h4>
                  </div>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Grade {entry.grade} • Level {entry.level}
                  </p>
                </div>

                {/* Stats */}
                <div className="text-right">
                  <div className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                    {entry.xp.toLocaleString()} XP
                  </div>
                  <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {entry.points.toLocaleString()} pts
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="text-center">
          <Button onClick={() => setActiveTab('profile')}>
            View My Profile →
          </Button>
        </div>
      </div>
    );
  }

  // Profile View
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            My Profile 👤
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Track your progress and achievements
          </p>
        </div>
        <Button variant="secondary" onClick={onBack}>
          ← Back to Hub
        </Button>
      </div>

      {/* Player Overview */}
      <Card className="p-8 bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 text-white">
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl font-bold">
            {playerStats.name.charAt(0)}
          </div>
          <div className="flex-1">
            <h2 className="text-3xl font-bold mb-2">{playerStats.name}</h2>
            <div className="flex gap-6 text-sm opacity-90">
              <span>Grade {playerStats.grade}</span>
              <span>•</span>
              <span>Level {playerStats.level}</span>
              <span>•</span>
              <span>{playerStats.rank}</span>
            </div>
            <div className="mt-4 bg-white/20 rounded-full h-3 overflow-hidden">
              <div 
                className="h-full bg-white rounded-full"
                style={{ width: '86%' }}
              />
            </div>
            <p className="text-sm mt-2 opacity-90">{playerStats.xp} / 4000 XP to Level {playerStats.level + 1}</p>
          </div>
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Points', value: playerStats.totalPoints.toLocaleString(), icon: '🏆' },
          { label: 'Quizzes Taken', value: playerStats.quizzesTaken, icon: '📝' },
          { label: 'Accuracy', value: `${playerStats.accuracy}%`, icon: '🎯' },
          { label: 'Current Streak', value: `${playerStats.streak} days`, icon: '🔥' }
        ].map((stat, idx) => (
          <Card key={idx} className="p-6 text-center">
            <div className="text-4xl mb-2">{stat.icon}</div>
            <div className="text-3xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
              {stat.value}
            </div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {stat.label}
            </div>
          </Card>
        ))}
      </div>

      {/* Badges */}
      <Card className="p-6">
        <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
          🏅 Badges ({playerStats.badges.length})
        </h3>
        <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
          {playerStats.badges.map(badge => (
            <div key={badge.id} className="text-center group cursor-pointer">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-4xl mx-auto mb-2 group-hover:scale-110 transition-transform">
                {badge.icon}
              </div>
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{badge.name}</p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{badge.description}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Achievements */}
      <Card className="p-6">
        <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
          🎯 Achievements
        </h3>
        <div className="space-y-4">
          {playerStats.achievements.map(achievement => (
            <div key={achievement.id} className={`p-4 rounded-lg ${
              achievement.completed ? 'bg-green-50 dark:bg-green-900/20 border border-green-500' : 'bg-gray-50 dark:bg-gray-800'
            }`}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-bold" style={{ color: 'var(--text-primary)' }}>
                    {achievement.name}
                    {achievement.completed && <span className="ml-2 text-green-600">✓</span>}
                  </h4>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {achievement.description}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                  {achievement.reward}
                </span>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
                  <span>{achievement.progress} / {achievement.target}</span>
                  <span>{Math.round((achievement.progress / achievement.target) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className={`h-full rounded-full ${achievement.completed ? 'bg-green-500' : 'bg-blue-500'}`}
                    style={{ width: `${Math.min((achievement.progress / achievement.target) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="text-center">
        <Button onClick={() => setActiveTab('leaderboard')}>
          View Leaderboard →
        </Button>
      </div>
    </div>
  );
};

export default LeaderboardProfile;
