import React, { useState, useEffect } from 'react';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import { getRandomQuestions, createGameSession, completeGameSession } from '../../../services/learnerHubService';
import { User } from '../../../types';

interface SurvivalModeProps {
  onBack: () => void;
  onComplete: (score: number, xpEarned: number, streak: number) => void;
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
  streak: number;
  lives: number;
  isPlaying: boolean;
  isComplete: boolean;
  selectedAnswers: (number | null)[];
  currentAnswer: number | null;
  showResult: boolean;
  lastAnswerCorrect: boolean;
  sessionId: string | null;
  loading: boolean;
  error: string | null;
}

const SurvivalMode: React.FC<SurvivalModeProps> = ({ onBack, onComplete, currentUser }) => {
  const [gameState, setGameState] = useState<GameState>({
    subject: null,
    questions: [],
    currentQuestion: 0,
    score: 0,
    streak: 0,
    lives: 1,
    isPlaying: false,
    isComplete: false,
    selectedAnswers: [],
    currentAnswer: null,
    showResult: false,
    lastAnswerCorrect: false,
    sessionId: null,
    loading: false,
    error: null
  });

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

  const startGame = async (subject: Subject) => {
    setGameState(prev => ({ ...prev, loading: true, error: null }));

    try {
      // Fetch 50 questions for survival mode
      const questions = await getRandomQuestions({
        subject,
        difficulty: 'hard',
        gameType: 'survival',
        count: 50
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
        gameType: 'survival',
        subject,
        difficulty: 'hard',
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
        streak: 0,
        lives: 1,
        isPlaying: true,
        isComplete: false,
        selectedAnswers: [],
        currentAnswer: null,
        showResult: false,
        lastAnswerCorrect: false,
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

  const handleSelectAnswer = (answerIndex: number) => {
    if (gameState.showResult || !gameState.isPlaying) return;
    setGameState(prev => ({ ...prev, currentAnswer: answerIndex }));
  };

  const handleSubmitAnswer = () => {
    if (gameState.currentAnswer === null || gameState.showResult) return;

    const currentQ = gameState.questions[gameState.currentQuestion];
    const isCorrect = gameState.currentAnswer === currentQ.correctAnswer;
    
    // Track answer time
    const timeSpent = Date.now() - questionStartTime;
    setAnswerTimes([...answerTimes, timeSpent]);

    const newScore = isCorrect ? gameState.score + currentQ.points : gameState.score;
    const newStreak = isCorrect ? gameState.streak + 1 : 0;
    const newSelectedAnswers = [...gameState.selectedAnswers, gameState.currentAnswer];

    // In survival mode, one wrong answer ends the game!
    if (!isCorrect) {
      setGameState(prev => ({
        ...prev,
        score: newScore,
        streak: newStreak,
        selectedAnswers: newSelectedAnswers,
        showResult: true,
        lastAnswerCorrect: false,
        isPlaying: false,
        isComplete: true
      }));
      endGame(newScore, newSelectedAnswers, newStreak);
    } else {
      setGameState(prev => ({
        ...prev,
        score: newScore,
        streak: newStreak,
        selectedAnswers: newSelectedAnswers,
        showResult: true,
        lastAnswerCorrect: true
      }));
    }
  };

  const handleNextQuestion = () => {
    const nextQuestion = gameState.currentQuestion + 1;
    
    if (nextQuestion >= gameState.questions.length) {
      // Ran out of questions - perfect game!
      setGameState(prev => ({
        ...prev,
        isPlaying: false,
        isComplete: true
      }));
      endGame(gameState.score, gameState.selectedAnswers, gameState.streak);
    } else {
      setGameState(prev => ({
        ...prev,
        currentQuestion: nextQuestion,
        currentAnswer: null,
        showResult: false,
        lastAnswerCorrect: false
      }));
      setQuestionStartTime(Date.now());
    }
  };

  const endGame = async (finalScore: number, finalAnswers: (number | null)[], finalStreak: number) => {
    const questionsAnswered = finalAnswers.length;
    // Survival mode: Higher XP multiplier based on streak
    const streakBonus = Math.floor(finalStreak * 10);
    const xpEarned = Math.floor(finalScore * 2.5) + streakBonus;
    const totalTime = answerTimes.reduce((sum, time) => sum + time, 0);

    try {
      if (gameState.sessionId) {
        const answeredQuestions = gameState.questions.slice(0, questionsAnswered);
        await completeGameSession(gameState.sessionId, {
          answers: finalAnswers.map(a => a ?? -1),
          correctAnswers: answeredQuestions.map(q => q.correctAnswer),
          score: finalScore,
          xpEarned,
          timeTaken: totalTime,
          answerTimes
        });
      }
    } catch (error) {
      console.error('Error completing session:', error);
    }

    onComplete(finalScore, xpEarned, finalStreak);
  };

  // Subject Selection Screen
  if (!gameState.subject) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Survival Mode 💪
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              One wrong answer and you're out! How long can you survive?
            </p>
          </div>
          <Button variant="secondary" onClick={onBack}>
            ← Back to Hub
          </Button>
        </div>

        <Card className="p-6 bg-gradient-to-r from-green-500 to-emerald-500 text-white">
          <div className="flex items-center gap-4">
            <div className="text-5xl">💪</div>
            <div>
              <h3 className="text-2xl font-bold mb-2">Extreme Challenge</h3>
              <ul className="space-y-1 text-sm opacity-90">
                <li>• One wrong answer ends the game - no second chances!</li>
                <li>• Questions are at HARD difficulty level</li>
                <li>• Build your streak for bonus XP (10 XP per streak)</li>
                <li>• Earn 2.5x XP multiplier for survival attempts!</li>
                <li>• Perfect run = legendary rewards!</li>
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
            <div className="animate-spin w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Loading questions...</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {subjects.map(subject => (
              <Card
                key={subject.id}
                className="p-6 cursor-pointer hover:shadow-xl transition-all duration-300 group"
                onClick={() => startGame(subject.id as Subject)}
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
  if (gameState.isComplete && !gameState.showResult) {
    const questionsAnswered = gameState.selectedAnswers.length;
    const correctAnswers = gameState.selectedAnswers.filter((ans, idx) => 
      ans === gameState.questions[idx]?.correctAnswer
    ).length;
    const isPerfectRun = correctAnswers === questionsAnswered && questionsAnswered === gameState.questions.length;
    const streakBonus = Math.floor(gameState.streak * 10);
    const xpEarned = Math.floor(gameState.score * 2.5) + streakBonus;

    return (
      <div className="space-y-6">
        <Card className={`p-8 text-center text-white ${isPerfectRun ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 'bg-gradient-to-br from-green-500 to-emerald-500'}`}>
          <div className="text-6xl mb-4">{isPerfectRun ? '👑' : '💪'}</div>
          <h1 className="text-4xl font-bold mb-2">
            {isPerfectRun ? 'LEGENDARY PERFECT RUN!' : 'Game Over!'}
          </h1>
          <p className="text-lg opacity-90">
            {isPerfectRun ? 'You answered ALL questions correctly! Incredible!' : `You survived ${questionsAnswered} question${questionsAnswered !== 1 ? 's' : ''}!`}
          </p>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">🏆</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{gameState.score}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Total Points</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">🔥</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{gameState.streak}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Best Streak</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">✅</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{questionsAnswered}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Survived</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">⚡</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>+{xpEarned}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>XP (2.5x + Streak)</div>
          </Card>
        </div>

        {isPerfectRun && (
          <Card className="p-6 bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-400">
            <div className="flex items-center gap-4">
              <div className="text-5xl">🎖️</div>
              <div>
                <h3 className="text-xl font-bold text-yellow-900 mb-1">Perfect Run Achievement!</h3>
                <p className="text-sm text-yellow-800">You've earned the "Unstoppable" badge and bonus XP!</p>
              </div>
            </div>
          </Card>
        )}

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
              streak: 0,
              lives: 1,
              isPlaying: false,
              isComplete: false,
              selectedAnswers: [],
              currentAnswer: null,
              showResult: false,
              lastAnswerCorrect: false,
              sessionId: null,
              loading: false,
              error: null
            });
          }}>
            Try Again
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
      {/* Stats Bar */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div>
              <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Streak</div>
              <div className="text-3xl font-bold text-green-500 flex items-center gap-2">
                🔥 {gameState.streak}
              </div>
            </div>
            <div>
              <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Score</div>
              <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {gameState.score}
              </div>
            </div>
            <div>
              <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Question</div>
              <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {gameState.currentQuestion + 1}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm font-semibold text-red-500 mb-1">⚠️ ONE LIFE MODE</div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Wrong answer = Game Over</div>
          </div>
        </div>
      </Card>

      {/* Question Card */}
      <Card className="p-8">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold px-3 py-1 bg-green-100 text-green-700 rounded-full">
              Question {gameState.currentQuestion + 1}
            </span>
            <span className="text-sm font-semibold px-3 py-1 bg-red-100 text-red-700 rounded-full">
              🔴 HARD
            </span>
          </div>
          <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>
            {currentQ.question}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 mb-6">
          {currentQ.options.map((option, index) => {
            const isSelected = gameState.currentAnswer === index;
            const isCorrect = index === currentQ.correctAnswer;
            const showCorrectness = gameState.showResult;

            let borderColor = 'var(--border-color)';
            let bgColor = 'var(--surface-color)';
            
            if (showCorrectness) {
              if (isCorrect) {
                borderColor = '#10b981';
                bgColor = '#d1fae5';
              } else if (isSelected && !isCorrect) {
                borderColor = '#ef4444';
                bgColor = '#fee2e2';
              }
            } else if (isSelected) {
              borderColor = '#10b981';
              bgColor = '#d1fae5';
            }

            return (
              <button
                key={index}
                onClick={() => handleSelectAnswer(index)}
                disabled={gameState.showResult}
                className="p-4 text-left rounded-lg border-2 transition-all duration-200 hover:shadow-md disabled:cursor-not-allowed"
                style={{
                  borderColor,
                  backgroundColor: bgColor
                }}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0 ${
                    showCorrectness && isCorrect ? 'bg-green-500 text-white' :
                    showCorrectness && isSelected && !isCorrect ? 'bg-red-500 text-white' :
                    isSelected ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'
                  }`}>
                    {showCorrectness && isCorrect ? '✓' :
                     showCorrectness && isSelected && !isCorrect ? '✗' :
                     String.fromCharCode(65 + index)}
                  </div>
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                    {option}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {gameState.showResult && (
          <div className={`p-4 rounded-lg mb-4 ${gameState.lastAnswerCorrect ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'}`}>
            <div className="flex items-start gap-3">
              <span className="text-2xl">{gameState.lastAnswerCorrect ? '✅' : '❌'}</span>
              <div>
                <h4 className={`font-bold mb-1 ${gameState.lastAnswerCorrect ? 'text-green-800' : 'text-red-800'}`}>
                  {gameState.lastAnswerCorrect ? 'Correct! Keep going!' : 'Game Over!'}
                </h4>
                <p className={`text-sm ${gameState.lastAnswerCorrect ? 'text-green-700' : 'text-red-700'}`}>
                  {currentQ.explanation}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-3">
          {!gameState.showResult ? (
            <Button 
              size="lg" 
              onClick={handleSubmitAnswer}
              disabled={gameState.currentAnswer === null}
              className="flex-1"
            >
              Submit Answer
            </Button>
          ) : gameState.lastAnswerCorrect ? (
            <Button size="lg" onClick={handleNextQuestion} className="flex-1">
              Next Question →
            </Button>
          ) : null}
        </div>
      </Card>
    </div>
  );
};

export default SurvivalMode;
