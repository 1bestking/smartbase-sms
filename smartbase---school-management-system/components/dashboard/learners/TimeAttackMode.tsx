import React, { useState, useEffect } from 'react';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import { getRandomQuestions, createGameSession, completeGameSession } from '../../../services/learnerHubService';
import { User } from '../../../types';

interface TimeAttackModeProps {
  onBack: () => void;
  onComplete: (score: number, xpEarned: number) => void;
  currentUser: User;
}

type Subject = 'math' | 'science' | 'english' | 'social-studies' | 'physics' | 'chemistry' | 'biology' | 'general-knowledge';

interface Question {
  id: string;
  subject: Subject;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  points: number;
}

interface GameState {
  subject: Subject | null;
  questions: Question[];
  currentQuestion: number;
  score: number;
  timeLeft: number;
  isPlaying: boolean;
  isComplete: boolean;
  selectedAnswers: (number | null)[];
  sessionId: string | null;
  loading: boolean;
  error: string | null;
}

const TimeAttackMode: React.FC<TimeAttackModeProps> = ({ onBack, onComplete, currentUser }) => {
  const [gameState, setGameState] = useState<GameState>({
    subject: null,
    questions: [],
    currentQuestion: 0,
    score: 0,
    timeLeft: 60,
    isPlaying: false,
    isComplete: false,
    selectedAnswers: [],
    sessionId: null,
    loading: false,
    error: null
  });

  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answerTimes, setAnswerTimes] = useState<number[]>([]);
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());

  const subjects = [
    { id: 'math', name: 'Mathematics', icon: '📐', color: 'from-blue-500 to-indigo-600' },
    { id: 'science', name: 'Science', icon: '🔬', color: 'from-green-500 to-emerald-600' },
    { id: 'english', name: 'English', icon: '📚', color: 'from-purple-500 to-pink-600' },
    { id: 'social-studies', name: 'Social Studies', icon: '🌍', color: 'from-orange-500 to-red-600' },
    { id: 'physics', name: 'Physics', icon: '⚛️', color: 'from-cyan-500 to-blue-600' },
    { id: 'chemistry', name: 'Chemistry', icon: '🧪', color: 'from-teal-500 to-green-600' },
    { id: 'biology', name: 'Biology', icon: '🧬', color: 'from-pink-500 to-rose-600' },
    { id: 'general-knowledge', name: 'General Knowledge', icon: '💡', color: 'from-yellow-500 to-orange-600' }
  ];

  // Timer countdown
  useEffect(() => {
    if (gameState.isPlaying && gameState.timeLeft > 0 && !gameState.isComplete) {
      const timer = setInterval(() => {
        setGameState(prev => {
          const newTimeLeft = prev.timeLeft - 1;
          if (newTimeLeft <= 0) {
            // Time's up!
            endGame();
            return { ...prev, timeLeft: 0, isPlaying: false, isComplete: true };
          }
          return { ...prev, timeLeft: newTimeLeft };
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [gameState.isPlaying, gameState.timeLeft, gameState.isComplete]);

  const startGame = async (subject: Subject) => {
    setGameState(prev => ({ ...prev, loading: true, error: null }));

    try {
      // Fetch 30 questions (more than can be answered in 60 seconds)
      const questions = await getRandomQuestions({
        subject,
        difficulty: 'medium',
        gameType: 'time-attack',
        count: 30
      });

      if (questions.length === 0) {
        setGameState(prev => ({
          ...prev,
          loading: false,
          error: 'No questions available. Please contact your administrator.'
        }));
        return;
      }

      // Create game session
      const sessionId = await createGameSession({
        userId: currentUser.id,
        userName: currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`,
        gameType: 'time-attack',
        subject,
        difficulty: 'medium',
        questions: questions.map(q => q.id),
        startTime: new Date()
      });

      setGameState({
        subject,
        questions: questions.map(q => ({
          id: q.id,
          subject: q.subject,
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          points: q.points
        })),
        currentQuestion: 0,
        score: 0,
        timeLeft: 60,
        isPlaying: true,
        isComplete: false,
        selectedAnswers: [],
        sessionId,
        loading: false,
        error: null
      });
      setAnswerTimes([]);
      setQuestionStartTime(Date.now());
    } catch (error) {
      console.error('Error starting game:', error);
      setGameState(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to load game. Please try again.'
      }));
    }
  };

  const handleAnswer = (answerIndex: number) => {
    if (!gameState.isPlaying || gameState.isComplete) return;

    const currentQ = gameState.questions[gameState.currentQuestion];
    const isCorrect = answerIndex === currentQ.correctAnswer;
    
    // Track answer time
    const timeSpent = Date.now() - questionStartTime;
    setAnswerTimes([...answerTimes, timeSpent]);

    // Update score
    const newScore = isCorrect ? gameState.score + currentQ.points : gameState.score;
    const newSelectedAnswers = [...gameState.selectedAnswers, answerIndex];

    // Move to next question or end if no more questions
    const nextQuestion = gameState.currentQuestion + 1;
    if (nextQuestion >= gameState.questions.length) {
      // Ran out of questions
      setGameState(prev => ({
        ...prev,
        score: newScore,
        selectedAnswers: newSelectedAnswers,
        isPlaying: false,
        isComplete: true
      }));
      endGame(newScore, newSelectedAnswers);
    } else {
      setGameState(prev => ({
        ...prev,
        currentQuestion: nextQuestion,
        score: newScore,
        selectedAnswers: newSelectedAnswers
      }));
      setQuestionStartTime(Date.now());
    }
    
    setSelectedAnswer(null);
  };

  const endGame = async (finalScore?: number, finalAnswers?: (number | null)[]) => {
    const score = finalScore ?? gameState.score;
    const answers = finalAnswers ?? gameState.selectedAnswers;
    const questionsAnswered = answers.length;
    const xpEarned = Math.floor(score * 2); // Double XP for time attack!
    const totalTime = answerTimes.reduce((sum, time) => sum + time, 0);

    try {
      if (gameState.sessionId) {
        const answeredQuestions = gameState.questions.slice(0, questionsAnswered);
        await completeGameSession(gameState.sessionId, {
          answers: answers.map(a => a ?? -1),
          correctAnswers: answeredQuestions.map(q => q.correctAnswer),
          score,
          xpEarned,
          timeTaken: totalTime,
          answerTimes
        });
      }
    } catch (error) {
      console.error('Error completing session:', error);
    }

    onComplete(score, xpEarned);
  };

  // Subject Selection Screen
  if (!gameState.subject) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Time Attack ⏱️
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Answer as many questions correctly as possible in 60 seconds!
            </p>
          </div>
          <Button variant="secondary" onClick={onBack}>
            ← Back to Hub
          </Button>
        </div>

        <Card className="p-6 bg-gradient-to-r from-orange-500 to-red-500 text-white">
          <div className="flex items-center gap-4">
            <div className="text-5xl">⏱️</div>
            <div>
              <h3 className="text-2xl font-bold mb-2">How to Play</h3>
              <ul className="space-y-1 text-sm opacity-90">
                <li>• You have 60 seconds to answer as many questions as possible</li>
                <li>• Each correct answer earns points</li>
                <li>• Speed matters - answer quickly for maximum efficiency!</li>
                <li>• Earn 2x XP bonus for completing Time Attack!</li>
              </ul>
            </div>
          </div>
        </Card>

        {gameState.error && (
          <Card className="p-4 bg-red-50 border-red-200">
            <div className="flex items-center gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <h4 className="font-semibold text-red-800">Error</h4>
                <p className="text-sm text-red-600">{gameState.error}</p>
              </div>
            </div>
          </Card>
        )}

        {gameState.loading ? (
          <Card className="p-12 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Loading questions...</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {subjects.map(subject => (
              <Card
                key={subject.id}
                className="p-6 cursor-pointer hover:shadow-xl transition-all duration-300 group"
                onClick={() => {
                  console.log('Time Attack - Subject Selected:', subject.id);
                  startGame(subject.id as Subject);
                }}
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${subject.color} flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform`}>
                  <span className="text-3xl">{subject.icon}</span>
                </div>
                <h3 className="text-lg font-bold text-center" style={{ color: 'var(--text-primary)' }}>
                  {subject.name}
                </h3>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Results Screen
  if (gameState.isComplete) {
    const questionsAnswered = gameState.selectedAnswers.length;
    const correctAnswers = gameState.selectedAnswers.filter((ans, idx) => 
      ans === gameState.questions[idx]?.correctAnswer
    ).length;
    const accuracy = questionsAnswered > 0 ? Math.round((correctAnswers / questionsAnswered) * 100) : 0;
    const xpEarned = Math.floor(gameState.score * 2);

    return (
      <div className="space-y-6">
        <Card className="p-8 text-center bg-gradient-to-br from-orange-500 to-red-500 text-white">
          <div className="text-6xl mb-4">⏱️</div>
          <h1 className="text-4xl font-bold mb-2">Time's Up!</h1>
          <p className="text-lg opacity-90">Here's how you performed:</p>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">🏆</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{gameState.score}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Total Points</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">✅</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{questionsAnswered}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Questions Answered</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">📊</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{accuracy}%</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Accuracy</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">⚡</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>+{xpEarned}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>XP Earned (2x)</div>
          </Card>
        </div>

        <div className="flex gap-4 justify-center">
          <Button size="lg" onClick={onBack}>
            Back to Hub
          </Button>
          <Button size="lg" variant="secondary" onClick={() => {
            setGameState({
              subject: null,
              questions: [],
              currentQuestion: 0,
              score: 0,
              timeLeft: 60,
              isPlaying: false,
              isComplete: false,
              selectedAnswers: [],
              sessionId: null,
              loading: false,
              error: null
            });
          }}>
            Play Again
          </Button>
        </div>
      </div>
    );
  }

  // Game Screen
  const currentQ = gameState.questions[gameState.currentQuestion];
  const progress = ((gameState.currentQuestion + 1) / gameState.questions.length) * 100;

  return (
    <div className="space-y-6">
      {/* Timer and Stats Bar */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div>
              <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Time Left</div>
              <div className={`text-3xl font-bold ${gameState.timeLeft <= 10 ? 'text-red-500 animate-pulse' : ''}`}>
                {gameState.timeLeft}s
              </div>
            </div>
            <div>
              <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Score</div>
              <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {gameState.score}
              </div>
            </div>
            <div>
              <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Questions</div>
              <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {gameState.currentQuestion + 1}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Question Card */}
      <Card className="p-8">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold px-3 py-1 bg-orange-100 text-orange-700 rounded-full">
              Question {gameState.currentQuestion + 1}
            </span>
            <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
              +{currentQ.points} pts
            </span>
          </div>
          <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>
            {currentQ.question}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {currentQ.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswer(index)}
              className="p-4 text-left rounded-lg border-2 transition-all duration-200 hover:border-orange-500 hover:bg-orange-50"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--surface-color)'
              }}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold flex-shrink-0">
                  {String.fromCharCode(65 + index)}
                </div>
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  {option}
                </span>
              </div>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default TimeAttackMode;
