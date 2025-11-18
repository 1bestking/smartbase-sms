import React, { useState, useEffect } from 'react';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import { getRandomQuestions, createGameSession, completeGameSession } from '../../../services/learnerHubService';
import { User } from '../../../types';

interface BossBattleModeProps {
  onBack: () => void;
  onComplete: (score: number, xpEarned: number, phase: number) => void;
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
  phase: 1 | 2 | 3;
  bossHealth: number;
  maxBossHealth: number;
  playerHealth: number;
  maxPlayerHealth: number;
  questions: Question[];
  currentQuestion: number;
  score: number;
  isPlaying: boolean;
  isComplete: boolean;
  victory: boolean;
  selectedAnswers: (number | null)[];
  currentAnswer: number | null;
  showResult: boolean;
  lastAnswerCorrect: boolean;
  sessionId: string | null;
  loading: boolean;
  error: string | null;
  comboStreak: number;
}

const BossBattleMode: React.FC<BossBattleModeProps> = ({ onBack, onComplete, currentUser }) => {
  const [gameState, setGameState] = useState<GameState>({
    subject: null,
    phase: 1,
    bossHealth: 100,
    maxBossHealth: 100,
    playerHealth: 100,
    maxPlayerHealth: 100,
    questions: [],
    currentQuestion: 0,
    score: 0,
    isPlaying: false,
    isComplete: false,
    victory: false,
    selectedAnswers: [],
    currentAnswer: null,
    showResult: false,
    lastAnswerCorrect: false,
    sessionId: null,
    loading: false,
    error: null,
    comboStreak: 0
  });

  const [answerTimes, setAnswerTimes] = useState<number[]>([]);
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());

  const subjects = [
    { id: 'math', name: 'Mathematics Boss', icon: '📐', color: 'from-blue-500 to-indigo-600', boss: '🧙‍♂️' },
    { id: 'science', name: 'Science Boss', icon: '🔬', color: 'from-green-500 to-emerald-600', boss: '🦹‍♀️' },
    { id: 'english', name: 'English Boss', icon: '📚', color: 'from-purple-500 to-pink-600', boss: '👹' },
    { id: 'social-studies', name: 'Social Studies Boss', icon: '🌍', color: 'from-orange-500 to-red-600', boss: '⚔️' },
    { id: 'physics', name: 'Physics Boss', icon: '⚛️', color: 'from-cyan-500 to-blue-600', boss: '🤖' },
    { id: 'chemistry', name: 'Chemistry Boss', icon: '🧪', color: 'from-teal-500 to-green-600', boss: '💀' },
    { id: 'biology', name: 'Biology Boss', icon: '🧬', color: 'from-pink-500 to-rose-600', boss: '🐉' },
    { id: 'general-knowledge', name: 'Knowledge Master', icon: '💡', color: 'from-yellow-500 to-orange-600', boss: '👑' }
  ];

  const getBossIcon = () => {
    const subject = subjects.find(s => s.id === gameState.subject);
    return subject?.boss || '👹';
  };

  const startBattle = async (subject: Subject) => {
    setGameState(prev => ({ ...prev, loading: true, error: null }));

    try {
      // Fetch 20 hard questions for boss battle
      const questions = await getRandomQuestions({
        subject,
        difficulty: 'hard',
        gameType: 'boss-battle',
        count: 20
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
        gameType: 'boss-battle',
        subject,
        difficulty: 'hard',
        questions: questions.map(q => q.id),
        startTime: new Date()
      });

      setGameState({
        subject,
        phase: 1,
        bossHealth: 100,
        maxBossHealth: 100,
        playerHealth: 100,
        maxPlayerHealth: 100,
        questions: questions.map(q => ({
          id: q.id,
          subject: q.subject,
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          points: q.points * 2 // Double points for boss battle!
        })),
        currentQuestion: 0,
        score: 0,
        isPlaying: true,
        isComplete: false,
        victory: false,
        selectedAnswers: [],
        currentAnswer: null,
        showResult: false,
        lastAnswerCorrect: false,
        sessionId,
        loading: false,
        error: null,
        comboStreak: 0
      });
      setAnswerTimes([]);
      setQuestionStartTime(Date.now());
    } catch (error) {
      console.error('Error starting battle:', error);
      setGameState(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to load battle. Please try again.'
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
    const newSelectedAnswers = [...gameState.selectedAnswers, gameState.currentAnswer];
    const newComboStreak = isCorrect ? gameState.comboStreak + 1 : 0;

    // Calculate damage
    let bossHealth = gameState.bossHealth;
    let playerHealth = gameState.playerHealth;
    let newPhase = gameState.phase;

    if (isCorrect) {
      // Player deals damage to boss (15 damage per correct answer, +5 for combo)
      const damage = 15 + (newComboStreak >= 3 ? 5 : 0);
      bossHealth = Math.max(0, bossHealth - damage);
      
      // Check phase transitions (every 33% health)
      if (bossHealth <= 33 && gameState.phase === 1) {
        newPhase = 2;
      } else if (bossHealth <= 66 && gameState.phase === 2) {
        newPhase = 3;
      }
    } else {
      // Boss deals damage to player (20 damage per wrong answer)
      playerHealth = Math.max(0, playerHealth - 20);
    }

    // Check win/lose conditions
    const isVictory = bossHealth <= 0;
    const isDefeat = playerHealth <= 0;

    if (isVictory || isDefeat) {
      setGameState(prev => ({
        ...prev,
        score: newScore,
        selectedAnswers: newSelectedAnswers,
        bossHealth,
        playerHealth,
        phase: newPhase,
        showResult: true,
        lastAnswerCorrect: isCorrect,
        isPlaying: false,
        isComplete: true,
        victory: isVictory,
        comboStreak: newComboStreak
      }));
      endBattle(newScore, newSelectedAnswers, isVictory ? newPhase : newPhase);
    } else {
      setGameState(prev => ({
        ...prev,
        score: newScore,
        selectedAnswers: newSelectedAnswers,
        bossHealth,
        playerHealth,
        phase: newPhase,
        showResult: true,
        lastAnswerCorrect: isCorrect,
        comboStreak: newComboStreak
      }));
    }
  };

  const handleNextQuestion = () => {
    const nextQuestion = gameState.currentQuestion + 1;
    
    if (nextQuestion >= gameState.questions.length) {
      // Ran out of questions - battle ends
      const isVictory = gameState.bossHealth <= 0;
      setGameState(prev => ({
        ...prev,
        isPlaying: false,
        isComplete: true,
        victory: isVictory
      }));
      endBattle(gameState.score, gameState.selectedAnswers, gameState.phase);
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

  const endBattle = async (finalScore: number, finalAnswers: (number | null)[], finalPhase: number) => {
    const isVictory = gameState.victory || gameState.bossHealth <= 0;
    const questionsAnswered = finalAnswers.length;
    
    // Legendary XP rewards
    let xpMultiplier = 3.0; // Base 3x for boss battle
    if (isVictory) {
      xpMultiplier += 1.0; // +1x for victory
      if (finalPhase === 3) {
        xpMultiplier += 0.5; // +0.5x for reaching phase 3
      }
    }
    
    const xpEarned = Math.floor(finalScore * xpMultiplier);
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

    onComplete(finalScore, xpEarned, finalPhase);
  };

  // Subject Selection Screen
  if (!gameState.subject) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Boss Battle 👹
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Face legendary knowledge bosses in epic battles!
            </p>
          </div>
          <Button variant="secondary" onClick={onBack}>
            ← Back to Hub
          </Button>
        </div>

        <Card className="p-6 bg-gradient-to-r from-red-600 to-purple-600 text-white">
          <div className="flex items-center gap-4">
            <div className="text-5xl">👹</div>
            <div>
              <h3 className="text-2xl font-bold mb-2">Legendary Challenge</h3>
              <ul className="space-y-1 text-sm opacity-90">
                <li>• Battle against a powerful boss with 100 HP</li>
                <li>• Deal 15 damage per correct answer (20 with combo!)</li>
                <li>• Take 20 damage per wrong answer</li>
                <li>• Boss evolves through 3 phases as health decreases</li>
                <li>• Earn up to 4.5x XP multiplier for victory!</li>
                <li>• Legendary rewards await the victorious!</li>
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
            <div className="animate-spin w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Summoning boss...</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {subjects.map(subject => (
              <Card
                key={subject.id}
                className="p-6 cursor-pointer hover:shadow-xl transition-all duration-300 group"
                onClick={() => startBattle(subject.id as Subject)}
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${subject.color} flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform`}>
                  <span className="text-3xl">{subject.boss}</span>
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
    
    const isVictory = gameState.victory;
    let xpMultiplier = 3.0;
    if (isVictory) {
      xpMultiplier += 1.0;
      if (gameState.phase === 3) {
        xpMultiplier += 0.5;
      }
    }
    const xpEarned = Math.floor(gameState.score * xpMultiplier);

    return (
      <div className="space-y-6">
        <Card className={`p-8 text-center text-white ${isVictory ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 'bg-gradient-to-br from-gray-700 to-gray-900'}`}>
          <div className="text-6xl mb-4">{isVictory ? '🏆' : '💀'}</div>
          <h1 className="text-4xl font-bold mb-2">
            {isVictory ? 'VICTORY!' : 'DEFEATED!'}
          </h1>
          <p className="text-lg opacity-90">
            {isVictory 
              ? `You've defeated the ${subjects.find(s => s.id === gameState.subject)?.name}!` 
              : 'The boss has overwhelmed you. Train and return stronger!'}
          </p>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">🏆</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{gameState.score}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Total Points</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">⚡</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Phase {gameState.phase}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Boss Phase</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">✅</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{correctAnswers}/{questionsAnswered}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Accuracy</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">💫</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>+{xpEarned}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>XP ({xpMultiplier}x)</div>
          </Card>
        </div>

        {isVictory && (
          <Card className="p-6 bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-400">
            <div className="flex items-center gap-4">
              <div className="text-5xl">🎖️</div>
              <div>
                <h3 className="text-xl font-bold text-yellow-900 mb-1">Boss Slayer Achievement!</h3>
                <p className="text-sm text-yellow-800">You've earned legendary status and exclusive rewards!</p>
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
              phase: 1,
              bossHealth: 100,
              maxBossHealth: 100,
              playerHealth: 100,
              maxPlayerHealth: 100,
              questions: [],
              currentQuestion: 0,
              score: 0,
              isPlaying: false,
              isComplete: false,
              victory: false,
              selectedAnswers: [],
              currentAnswer: null,
              showResult: false,
              lastAnswerCorrect: false,
              sessionId: null,
              loading: false,
              error: null,
              comboStreak: 0
            });
          }}>
            Challenge Another Boss
          </Button>
        </div>
      </div>
    );
  }

  // Battle Screen
  const currentQ = gameState.questions[gameState.currentQuestion];
  const bossHealthPercent = (gameState.bossHealth / gameState.maxBossHealth) * 100;
  const playerHealthPercent = (gameState.playerHealth / gameState.maxPlayerHealth) * 100;

  return (
    <div className="space-y-6">
      {/* Battle Stats */}
      <div className="grid grid-cols-2 gap-4">
        {/* Boss Health */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-3xl">{getBossIcon()}</span>
              <span className="font-bold text-sm">BOSS - Phase {gameState.phase}</span>
            </div>
            <span className="text-sm font-bold text-red-500">{gameState.bossHealth} HP</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-red-500 to-orange-500 transition-all duration-500"
              style={{ width: `${bossHealthPercent}%` }}
            />
          </div>
        </Card>

        {/* Player Health */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-3xl">🛡️</span>
              <span className="font-bold text-sm">YOU</span>
            </div>
            <span className="text-sm font-bold text-green-500">{gameState.playerHealth} HP</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${playerHealthPercent}%` }}
            />
          </div>
        </Card>
      </div>

      {/* Score and Combo */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Score</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {gameState.score}
            </div>
          </div>
          {gameState.comboStreak >= 3 && (
            <div className="text-right">
              <div className="text-sm font-bold text-orange-500">🔥 COMBO x{gameState.comboStreak}</div>
              <div className="text-xs text-orange-600">+5 Bonus Damage!</div>
            </div>
          )}
          <div className="text-right">
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Question</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {gameState.currentQuestion + 1}/{gameState.questions.length}
            </div>
          </div>
        </div>
      </Card>

      {/* Question Card */}
      <Card className="p-8">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold px-3 py-1 bg-red-100 text-red-700 rounded-full">
              Boss Question {gameState.currentQuestion + 1}
            </span>
            <span className="text-sm font-semibold px-3 py-1 bg-purple-100 text-purple-700 rounded-full">
              🔴 LEGENDARY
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
              borderColor = '#dc2626';
              bgColor = '#fee2e2';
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
                    isSelected ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-700'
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
              <span className="text-2xl">{gameState.lastAnswerCorrect ? '⚔️' : '💔'}</span>
              <div>
                <h4 className={`font-bold mb-1 ${gameState.lastAnswerCorrect ? 'text-green-800' : 'text-red-800'}`}>
                  {gameState.lastAnswerCorrect ? `Critical Hit! -${15 + (gameState.comboStreak >= 3 ? 5 : 0)} Boss HP` : 'Boss Attack! -20 Your HP'}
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
              Attack! ⚔️
            </Button>
          ) : !gameState.isComplete ? (
            <Button size="lg" onClick={handleNextQuestion} className="flex-1">
              Next Round →
            </Button>
          ) : null}
        </div>
      </Card>
    </div>
  );
};

export default BossBattleMode;
