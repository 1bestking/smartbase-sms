import React, { useState, useEffect } from 'react';
import { User } from '../../../types';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import { db } from '../../../src/config/firebase';
import { doc, getDoc, setDoc, updateDoc, collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';

interface DailyChallengeProps {
  currentUser: User;
  onBack: () => void;
  onComplete: (xpEarned: number, streakBonus: number) => void;
}

interface ChallengeQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  points: number;
  timeLimit: number;
  hint?: string;
  explanation?: string;
  imageUrl?: string;
}

interface DailyChallengeData {
  date: string;
  questions: ChallengeQuestion[];
  theme: string;
  totalPoints: number;
  bonusObjective?: {
    type: 'time' | 'accuracy' | 'streak' | 'perfect';
    target: number;
    reward: number;
    description: string;
  };
  leaderboard?: Array<{
    userId: string;
    userName: string;
    score: number;
    time: number;
    perfect: boolean;
  }>;
}

interface PlayerProgress {
  userId: string;
  lastChallengeDate: string;
  currentStreak: number;
  longestStreak: number;
  totalChallenges: number;
  perfectChallenges: number;
  totalXP: number;
  badges: string[];
}

const DailyChallenge: React.FC<DailyChallengeProps> = ({ currentUser, onBack, onComplete }) => {
  const [challenge, setChallenge] = useState<DailyChallengeData | null>(null);
  const [playerProgress, setPlayerProgress] = useState<PlayerProgress | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(true);
  const [timerActive, setTimerActive] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [bonusAchieved, setBonusAchieved] = useState(false);

  // Generate daily challenge based on date
  const generateDailyChallenge = async (): Promise<DailyChallengeData> => {
    const today = new Date().toISOString().split('T')[0];
    const themes = [
      'Science Spectacular', 'Math Marathon', 'History Hunt', 'Geography Giants',
      'Literature Legends', 'Technology Titans', 'Art Adventures', 'Music Maestros',
      'Sports Supreme', 'Nature\'s Wonders', 'Space Exploration', 'Ocean Odyssey'
    ];
    
    const themeIndex = new Date().getDay() + new Date().getDate();
    const selectedTheme = themes[themeIndex % themes.length];

    // Generate diverse questions
    const questions: ChallengeQuestion[] = [
      // Easy warm-up
      {
        id: '1',
        question: "What is the capital of France?",
        options: ["London", "Paris", "Berlin", "Madrid"],
        correctAnswer: 1,
        category: "Geography",
        difficulty: 'easy',
        points: 100,
        timeLimit: 15,
        hint: "It's known as the City of Light",
        explanation: "Paris has been the capital of France since 987 AD and is famous for the Eiffel Tower."
      },
      // Medium challenge
      {
        id: '2',
        question: "Which planet is known as the Red Planet?",
        options: ["Venus", "Mars", "Jupiter", "Saturn"],
        correctAnswer: 1,
        category: "Science",
        difficulty: 'medium',
        points: 200,
        timeLimit: 20,
        hint: "Named after the Roman god of war",
        explanation: "Mars appears red due to iron oxide (rust) on its surface."
      },
      // Hard question
      {
        id: '3',
        question: "What is the derivative of x²?",
        options: ["x", "2x", "x²", "2x²"],
        correctAnswer: 1,
        category: "Mathematics",
        difficulty: 'hard',
        points: 300,
        timeLimit: 25,
        hint: "Use the power rule: d/dx(xⁿ) = n·xⁿ⁻¹",
        explanation: "Using the power rule, the derivative of x² is 2x¹ = 2x."
      },
      // Medium with image
      {
        id: '4',
        question: "Who painted the Mona Lisa?",
        options: ["Michelangelo", "Leonardo da Vinci", "Pablo Picasso", "Vincent van Gogh"],
        correctAnswer: 1,
        category: "Art",
        difficulty: 'medium',
        points: 200,
        timeLimit: 20,
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg/220px-Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg",
        explanation: "Leonardo da Vinci painted the Mona Lisa between 1503 and 1519."
      },
      // Extreme challenge
      {
        id: '5',
        question: "What is the speed of light in a vacuum?",
        options: ["299,792 km/s", "299,792 m/s", "299,792,458 m/s", "300,000 km/h"],
        correctAnswer: 2,
        category: "Physics",
        difficulty: 'extreme',
        points: 500,
        timeLimit: 30,
        hint: "It's approximately 300,000 kilometers per second",
        explanation: "The speed of light in vacuum is exactly 299,792,458 meters per second."
      }
    ];

    // Random bonus objective
    const bonusTypes = [
      { type: 'time' as const, target: 60, reward: 500, description: 'Complete in under 60 seconds' },
      { type: 'accuracy' as const, target: 100, reward: 1000, description: 'Get 100% accuracy' },
      { type: 'streak' as const, target: 3, reward: 300, description: 'Answer 3 in a row correctly' },
      { type: 'perfect' as const, target: 5, reward: 1500, description: 'Perfect score without hints' }
    ];

    return {
      date: today,
      questions,
      theme: selectedTheme,
      totalPoints: questions.reduce((sum, q) => sum + q.points, 0),
      bonusObjective: bonusTypes[Math.floor(Math.random() * bonusTypes.length)]
    };
  };

  // Load challenge and progress
  useEffect(() => {
    const loadChallengeAndProgress = async () => {
      try {
        setLoading(true);
        
        // Load player progress
        const progressRef = doc(db, 'dailyChallengeProgress', currentUser.id);
        const progressDoc = await getDoc(progressRef);
        
        let progress: PlayerProgress;
        if (progressDoc.exists()) {
          progress = progressDoc.data() as PlayerProgress;
        } else {
          // Initialize progress
          progress = {
            userId: currentUser.id,
            lastChallengeDate: '',
            currentStreak: 0,
            longestStreak: 0,
            totalChallenges: 0,
            perfectChallenges: 0,
            totalXP: 0,
            badges: []
          };
          await setDoc(progressRef, progress);
        }
        setPlayerProgress(progress);

        // Check if already completed today
        const today = new Date().toISOString().split('T')[0];
        if (progress.lastChallengeDate === today) {
          setIsCompleted(true);
          setShowResults(true);
        }

        // Generate or load today's challenge
        const challenge = await generateDailyChallenge();
        setChallenge(challenge);
        
        // Set initial time for first question
        if (!isCompleted && challenge.questions.length > 0) {
          setTimeRemaining(challenge.questions[0].timeLimit);
        }
      } catch (error) {
        console.error('Error loading challenge:', error);
        toast.error('Failed to load daily challenge');
      } finally {
        setLoading(false);
      }
    };

    loadChallengeAndProgress();
  }, [currentUser.id]);

  // Timer effect
  useEffect(() => {
    if (!timerActive || timeRemaining <= 0) return;

    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          // Auto-submit wrong answer when time runs out
          handleAnswer(-1);
          return 0;
        }
        return prev - 1;
      });
      setTotalTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timerActive, timeRemaining]);

  const handleAnswer = (answerIndex: number) => {
    if (!challenge) return;

    setTimerActive(false);
    const newAnswers = [...selectedAnswers, answerIndex];
    setSelectedAnswers(newAnswers);

    // Show feedback
    const isCorrect = answerIndex === challenge.questions[currentQuestionIndex].correctAnswer;
    if (isCorrect) {
      toast.success('Correct! +' + challenge.questions[currentQuestionIndex].points + ' points');
      
      // Mini celebration
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.8 }
      });
    } else {
      toast.error('Incorrect! The right answer was: ' + 
        challenge.questions[currentQuestionIndex].options[challenge.questions[currentQuestionIndex].correctAnswer]);
    }

    // Move to next question or complete
    setTimeout(() => {
      if (currentQuestionIndex < challenge.questions.length - 1) {
        const nextIndex = currentQuestionIndex + 1;
        setCurrentQuestionIndex(nextIndex);
        setTimeRemaining(challenge.questions[nextIndex].timeLimit);
        setTimerActive(true);
        setShowHint(false);
      } else {
        completeChallenge(newAnswers);
      }
    }, 2000);
  };

  const completeChallenge = async (answers: number[]) => {
    if (!challenge || !playerProgress) return;

    setIsCompleted(true);
    setShowResults(true);
    setTimerActive(false);

    // Calculate score
    let score = 0;
    let correctCount = 0;
    challenge.questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) {
        score += q.points;
        correctCount++;
      }
    });

    const accuracy = Math.round((correctCount / challenge.questions.length) * 100);
    const perfect = correctCount === challenge.questions.length;

    // Check bonus objective
    let bonusXP = 0;
    if (challenge.bonusObjective) {
      let bonusEarned = false;
      switch (challenge.bonusObjective.type) {
        case 'time':
          bonusEarned = totalTime < challenge.bonusObjective.target;
          break;
        case 'accuracy':
          bonusEarned = accuracy >= challenge.bonusObjective.target;
          break;
        case 'perfect':
          bonusEarned = perfect && !showHint;
          break;
      }
      
      if (bonusEarned) {
        bonusXP = challenge.bonusObjective.reward;
        setBonusAchieved(true);
        
        // Big celebration for bonus
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    }

    // Calculate streak bonus
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    let newStreak = 1;
    if (playerProgress.lastChallengeDate === yesterday) {
      newStreak = playerProgress.currentStreak + 1;
    }
    
    const streakBonus = newStreak * 50;
    const totalXP = score + bonusXP + streakBonus;

    // Award badges
    const newBadges = [...playerProgress.badges];
    if (perfect && !newBadges.includes('perfect_daily')) {
      newBadges.push('perfect_daily');
      toast.success('🏆 Badge Earned: Perfect Daily!');
    }
    if (newStreak >= 7 && !newBadges.includes('week_streak')) {
      newBadges.push('week_streak');
      toast.success('🔥 Badge Earned: Week Streak!');
    }
    if (newStreak >= 30 && !newBadges.includes('month_streak')) {
      newBadges.push('month_streak');
      toast.success('💎 Badge Earned: Month Streak!');
    }

    // Update progress in Firestore
    try {
      const progressRef = doc(db, 'dailyChallengeProgress', currentUser.id);
      await updateDoc(progressRef, {
        lastChallengeDate: today,
        currentStreak: newStreak,
        longestStreak: Math.max(newStreak, playerProgress.longestStreak),
        totalChallenges: playerProgress.totalChallenges + 1,
        perfectChallenges: playerProgress.perfectChallenges + (perfect ? 1 : 0),
        totalXP: playerProgress.totalXP + totalXP,
        badges: newBadges
      });

      // Add to leaderboard
      const leaderboardRef = collection(db, 'dailyChallengeLeaderboard');
      await setDoc(doc(leaderboardRef), {
        userId: currentUser.id,
        userName: currentUser.firstName || currentUser.name,
        date: today,
        score,
        accuracy,
        time: totalTime,
        perfect,
        xpEarned: totalXP
      });

      onComplete(totalXP, streakBonus);
    } catch (error) {
      console.error('Error saving progress:', error);
      toast.error('Failed to save progress');
    }
  };

  const startChallenge = () => {
    setTimerActive(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-12 text-center">
          <div className="animate-spin text-6xl mb-4">⚡</div>
          <h2 className="text-2xl font-bold">Loading Daily Challenge...</h2>
        </Card>
      </div>
    );
  }

  if (!challenge) {
    return (
      <Card className="p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">No Challenge Available</h2>
        <Button onClick={onBack}>Back to Hub</Button>
      </Card>
    );
  }

  // Show results screen
  if (showResults) {
    const score = challenge.questions.reduce((sum, q, i) => 
      selectedAnswers[i] === q.correctAnswer ? sum + q.points : sum, 0);
    const correctCount = selectedAnswers.filter((a, i) => 
      a === challenge.questions[i].correctAnswer).length;
    const accuracy = Math.round((correctCount / challenge.questions.length) * 100);

    return (
      <div className="space-y-6">
        <Button variant="secondary" onClick={onBack} className="mb-4">
          ← Back to Hub
        </Button>

        <Card className="p-8">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">
              {accuracy === 100 ? '🏆' : accuracy >= 80 ? '⭐' : accuracy >= 60 ? '✨' : '💪'}
            </div>
            <h1 className="text-3xl font-bold mb-2">
              {isCompleted && playerProgress?.lastChallengeDate === new Date().toISOString().split('T')[0] 
                ? 'Challenge Already Completed!' 
                : 'Challenge Complete!'}
            </h1>
            <p className="text-xl text-gray-600">Theme: {challenge.theme}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="p-6 bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/30 dark:to-blue-800/30">
              <div className="text-center">
                <div className="text-3xl font-bold">{score}</div>
                <div className="text-sm text-gray-600">Points Earned</div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900/30 dark:to-green-800/30">
              <div className="text-center">
                <div className="text-3xl font-bold">{accuracy}%</div>
                <div className="text-sm text-gray-600">Accuracy</div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900/30 dark:to-purple-800/30">
              <div className="text-center">
                <div className="text-3xl font-bold">{playerProgress?.currentStreak || 0}🔥</div>
                <div className="text-sm text-gray-600">Day Streak</div>
              </div>
            </Card>
          </div>

          {bonusAchieved && challenge.bonusObjective && (
            <Card className="p-6 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 mb-6">
              <div className="text-center">
                <div className="text-4xl mb-2">🌟</div>
                <h3 className="text-xl font-bold mb-1">Bonus Objective Complete!</h3>
                <p className="text-gray-600">{challenge.bonusObjective.description}</p>
                <p className="text-2xl font-bold mt-2">+{challenge.bonusObjective.reward} XP</p>
              </div>
            </Card>
          )}

          {/* Question Review */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold">Question Review</h3>
            {challenge.questions.map((q, i) => (
              <Card key={q.id} className={`p-4 ${
                selectedAnswers[i] === q.correctAnswer 
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-500' 
                  : 'bg-red-50 dark:bg-red-900/20 border-red-500'
              }`}>
                <div className="flex items-start gap-4">
                  <div className="text-2xl">
                    {selectedAnswers[i] === q.correctAnswer ? '✅' : '❌'}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold mb-1">{q.question}</p>
                    <p className="text-sm text-gray-600">
                      Your answer: {selectedAnswers[i] === -1 ? 'Time ran out' : q.options[selectedAnswers[i]]}
                    </p>
                    <p className="text-sm text-green-600 dark:text-green-400">
                      Correct answer: {q.options[q.correctAnswer]}
                    </p>
                    {q.explanation && (
                      <p className="text-sm text-gray-500 mt-2">💡 {q.explanation}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="font-bold">
                      {selectedAnswers[i] === q.correctAnswer ? `+${q.points}` : '0'}
                    </div>
                    <div className="text-xs text-gray-500">points</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  // Challenge interface
  const currentQuestion = challenge.questions[currentQuestionIndex];
  const progressPercentage = ((currentQuestionIndex + 1) / challenge.questions.length) * 100;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Button variant="secondary" onClick={onBack}>
          ← Exit Challenge
        </Button>
        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-500">
              {playerProgress?.currentStreak || 0}🔥
            </div>
            <div className="text-xs text-gray-500">Streak</div>
          </div>
          {challenge.bonusObjective && (
            <Card className="px-4 py-2 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30">
              <p className="text-sm font-semibold">
                🎯 {challenge.bonusObjective.description} (+{challenge.bonusObjective.reward} XP)
              </p>
            </Card>
          )}
        </div>
      </div>

      {/* Main Challenge Card */}
      <Card className="p-8">
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span>Question {currentQuestionIndex + 1} of {challenge.questions.length}</span>
            <span className="font-bold">{challenge.theme}</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Timer */}
        <div className="text-center mb-6">
          <div className={`text-4xl font-bold ${
            timeRemaining <= 5 ? 'text-red-500 animate-pulse' : 
            timeRemaining <= 10 ? 'text-orange-500' : 
            'text-green-500'
          }`}>
            {timerActive ? `⏱️ ${timeRemaining}s` : 'Ready?'}
          </div>
        </div>

        {/* Question */}
        <div className="mb-8">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  currentQuestion.difficulty === 'easy' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                  currentQuestion.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                  currentQuestion.difficulty === 'hard' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                }`}>
                  {currentQuestion.difficulty.toUpperCase()}
                </span>
                <span className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-sm font-semibold">
                  {currentQuestion.category}
                </span>
                <span className="px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 text-sm font-semibold">
                  {currentQuestion.points} pts
                </span>
              </div>
              <h2 className="text-2xl font-bold">{currentQuestion.question}</h2>
            </div>
            {currentQuestion.hint && !showHint && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowHint(true)}
                disabled={!timerActive}
              >
                💡 Hint (-50 pts)
              </Button>
            )}
          </div>

          {currentQuestion.imageUrl && (
            <img 
              src={currentQuestion.imageUrl} 
              alt="Question illustration"
              className="w-full max-w-md mx-auto rounded-lg mb-4"
            />
          )}

          {showHint && currentQuestion.hint && (
            <Card className="p-4 mb-4 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-400">
              <p className="text-sm">💡 Hint: {currentQuestion.hint}</p>
            </Card>
          )}
        </div>

        {/* Answer Options */}
        {!timerActive && currentQuestionIndex === 0 ? (
          <div className="text-center">
            <Button size="lg" onClick={startChallenge}>
              Start Challenge! 🚀
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options.map((option, index) => (
              <Button
                key={index}
                variant="secondary"
                size="lg"
                className="p-6 text-left hover:scale-105 transition-transform"
                onClick={() => handleAnswer(index)}
                disabled={!timerActive}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-bold">
                    {String.fromCharCode(65 + index)}
                  </div>
                  <span className="text-lg">{option}</span>
                </div>
              </Button>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default DailyChallenge;