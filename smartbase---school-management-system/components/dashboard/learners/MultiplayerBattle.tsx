import React, { useState, useEffect } from 'react';
import { User } from '../../../types';
import Card from '../../ui/Card';
import Button from '../../ui/Button';

interface MultiplayerBattleProps {
  currentUser: User;
  opponentId: string;
  matchId: string;
  onBack: () => void;
  onBattleComplete: (won: boolean, score: number, opponentScore: number) => void;
}

interface BattleQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  subject: string;
  points: number;
}

interface PlayerScore {
  userId: string;
  score: number;
  answeredCount: number;
  correctCount: number;
}

const MultiplayerBattle: React.FC<MultiplayerBattleProps> = ({
  currentUser,
  opponentId,
  matchId,
  onBack,
  onBattleComplete
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<BattleQuestion[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answerLocked, setAnswerLocked] = useState(false);
  const [myScore, setMyScore] = useState<PlayerScore>({
    userId: currentUser.id,
    score: 0,
    answeredCount: 0,
    correctCount: 0
  });
  const [opponentScore, setOpponentScore] = useState<PlayerScore>({
    userId: opponentId,
    score: 0,
    answeredCount: 0,
    correctCount: 0
  });
  const [battleComplete, setBattleComplete] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [showCountdown, setShowCountdown] = useState(true);
  const [opponentName] = useState('Jane Smith'); // Mock - replace with real data

  // Generate battle questions
  useEffect(() => {
    const battleQuestions: BattleQuestion[] = [
      {
        id: 'b1',
        question: 'What is the capital of Liberia?',
        options: ['Monrovia', 'Accra', 'Lagos', 'Freetown'],
        correctAnswer: 0,
        subject: 'Geography',
        points: 10
      },
      {
        id: 'b2',
        question: 'Solve: 15 × 12 = ?',
        options: ['150', '180', '175', '160'],
        correctAnswer: 1,
        subject: 'Mathematics',
        points: 10
      },
      {
        id: 'b3',
        question: 'What is H₂O?',
        options: ['Oxygen', 'Water', 'Hydrogen', 'Carbon Dioxide'],
        correctAnswer: 1,
        subject: 'Chemistry',
        points: 10
      },
      {
        id: 'b4',
        question: 'Who wrote "Things Fall Apart"?',
        options: ['Chinua Achebe', 'Wole Soyinka', 'Ngugi wa Thiong\'o', 'Ben Okri'],
        correctAnswer: 0,
        subject: 'Literature',
        points: 10
      },
      {
        id: 'b5',
        question: 'What is the largest planet in our solar system?',
        options: ['Saturn', 'Jupiter', 'Neptune', 'Uranus'],
        correctAnswer: 1,
        subject: 'Science',
        points: 10
      },
      {
        id: 'b6',
        question: 'What is the past tense of "run"?',
        options: ['Runned', 'Run', 'Ran', 'Running'],
        correctAnswer: 2,
        subject: 'English',
        points: 10
      },
      {
        id: 'b7',
        question: 'What is 25% of 80?',
        options: ['15', '20', '25', '30'],
        correctAnswer: 1,
        subject: 'Mathematics',
        points: 10
      },
      {
        id: 'b8',
        question: 'How many continents are there?',
        options: ['5', '6', '7', '8'],
        correctAnswer: 2,
        subject: 'Geography',
        points: 10
      },
      {
        id: 'b9',
        question: 'What is the powerhouse of the cell?',
        options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi Body'],
        correctAnswer: 1,
        subject: 'Biology',
        points: 10
      },
      {
        id: 'b10',
        question: 'What year did Liberia gain independence?',
        options: ['1847', '1857', '1867', '1877'],
        correctAnswer: 0,
        subject: 'History',
        points: 10
      }
    ];

    setQuestions(battleQuestions);
  }, []);

  // Countdown timer before battle starts
  useEffect(() => {
    if (showCountdown && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (showCountdown && countdown === 0) {
      setTimeout(() => {
        setShowCountdown(false);
      }, 500);
    }
  }, [countdown, showCountdown]);

  // Simulate opponent answering (mock AI opponent)
  useEffect(() => {
    if (!showCountdown && !battleComplete && !answerLocked) {
      const opponentAnswerDelay = Math.random() * 5000 + 2000; // 2-7 seconds
      const timer = setTimeout(() => {
        // Opponent answers with 70% accuracy
        const isCorrect = Math.random() < 0.7;
        const currentQ = questions[currentQuestionIndex];
        
        if (currentQ) {
          setOpponentScore(prev => ({
            ...prev,
            answeredCount: prev.answeredCount + 1,
            correctCount: isCorrect ? prev.correctCount + 1 : prev.correctCount,
            score: isCorrect ? prev.score + currentQ.points : prev.score
          }));
        }
      }, opponentAnswerDelay);

      return () => clearTimeout(timer);
    }
  }, [currentQuestionIndex, showCountdown, battleComplete, answerLocked, questions]);

  const handleAnswerSelect = (answerIndex: number) => {
    if (!answerLocked) {
      setSelectedAnswer(answerIndex);
    }
  };

  const handleAnswerSubmit = () => {
    if (selectedAnswer === null) return;

    const currentQ = questions[currentQuestionIndex];
    const isCorrect = selectedAnswer === currentQ.correctAnswer;

    setMyScore(prev => ({
      ...prev,
      answeredCount: prev.answeredCount + 1,
      correctCount: isCorrect ? prev.correctCount + 1 : prev.correctCount,
      score: isCorrect ? prev.score + currentQ.points : prev.score
    }));

    setAnswerLocked(true);

    // Auto-advance after 2 seconds
    setTimeout(() => {
      handleNextQuestion();
    }, 2000);
  };

  const handleNextQuestion = () => {
    const nextIndex = currentQuestionIndex + 1;

    if (nextIndex >= questions.length) {
      // Battle complete
      setBattleComplete(true);
      const won = myScore.score > opponentScore.score;
      onBattleComplete(won, myScore.score, opponentScore.score);
    } else {
      setCurrentQuestionIndex(nextIndex);
      setSelectedAnswer(null);
      setAnswerLocked(false);
    }
  };

  // Countdown Screen
  if (showCountdown) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500">
        <div className="text-center text-white">
          <h1 className="text-6xl font-bold mb-8 animate-pulse">
            Battle Starting...
          </h1>
          {countdown > 0 ? (
            <div className="text-9xl font-bold animate-bounce">
              {countdown}
            </div>
          ) : (
            <div className="text-7xl font-bold">
              GO! ⚔️
            </div>
          )}
        </div>
      </div>
    );
  }

  // Battle Complete Screen
  if (battleComplete) {
    const won = myScore.score > opponentScore.score;
    const tie = myScore.score === opponentScore.score;

    return (
      <div className="space-y-6">
        {/* Result Banner */}
        <Card className={`p-8 text-center ${
          won ? 'bg-gradient-to-br from-yellow-400 to-orange-500' :
          tie ? 'bg-gradient-to-br from-gray-400 to-gray-600' :
          'bg-gradient-to-br from-blue-500 to-purple-600'
        } text-white`}>
          <div className="text-8xl mb-4">
            {won ? '🏆' : tie ? '🤝' : '💪'}
          </div>
          <h1 className="text-5xl font-bold mb-2">
            {won ? 'Victory!' : tie ? 'Tie Game!' : 'Defeat'}
          </h1>
          <p className="text-2xl opacity-90">
            {won ? 'You crushed it! Amazing work!' :
             tie ? 'Evenly matched! Great battle!' :
             'Don\'t give up! Try again!'}
          </p>
        </Card>

        {/* Score Comparison */}
        <div className="grid grid-cols-2 gap-6">
          {/* Your Score */}
          <Card className="p-6 text-center border-4 border-blue-500">
            <div className="text-4xl mb-3">👤</div>
            <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              You
            </h3>
            <div className="text-5xl font-bold mb-4 text-blue-600">
              {myScore.score}
            </div>
            <div className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <div>Answered: {myScore.answeredCount}/{questions.length}</div>
              <div>Correct: {myScore.correctCount}</div>
              <div>Accuracy: {Math.round((myScore.correctCount / myScore.answeredCount) * 100)}%</div>
            </div>
          </Card>

          {/* Opponent Score */}
          <Card className="p-6 text-center border-4 border-purple-500">
            <div className="text-4xl mb-3">🎭</div>
            <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              {opponentName}
            </h3>
            <div className="text-5xl font-bold mb-4 text-purple-600">
              {opponentScore.score}
            </div>
            <div className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <div>Answered: {opponentScore.answeredCount}/{questions.length}</div>
              <div>Correct: {opponentScore.correctCount}</div>
              <div>Accuracy: {Math.round((opponentScore.correctCount / opponentScore.answeredCount) * 100)}%</div>
            </div>
          </Card>
        </div>

        {/* XP & Rewards */}
        <Card className="p-6">
          <h3 className="text-xl font-bold mb-4 text-center" style={{ color: 'var(--text-primary)' }}>
            Rewards Earned
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl mb-2">⚡</div>
              <div className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                +{won ? 300 : tie ? 200 : 100}
              </div>
              <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>XP</div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">🏆</div>
              <div className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {myScore.score}
              </div>
              <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Points</div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">{won ? '🎖️' : '⭐'}</div>
              <div className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                +1
              </div>
              <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {won ? 'Win' : 'Battle'}
              </div>
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <Button size="lg" onClick={onBack}>
            Back to Hub
          </Button>
          <Button size="lg" variant="secondary" onClick={() => window.location.reload()}>
            Battle Again
          </Button>
        </div>
      </div>
    );
  }

  // Battle Screen
  const currentQ = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  if (!currentQ) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Score Header */}
      <div className="grid grid-cols-2 gap-4">
        {/* Your Score */}
        <Card className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-center gap-3">
            <div className="text-3xl">👤</div>
            <div className="flex-1">
              <div className="text-sm opacity-90">You</div>
              <div className="text-3xl font-bold">{myScore.score}</div>
            </div>
            <div className="text-right text-sm">
              <div>{myScore.correctCount}/{myScore.answeredCount}</div>
              <div className="opacity-75">Correct</div>
            </div>
          </div>
        </Card>

        {/* Opponent Score */}
        <Card className="p-4 bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div className="flex items-center gap-3">
            <div className="text-3xl">🎭</div>
            <div className="flex-1">
              <div className="text-sm opacity-90">{opponentName}</div>
              <div className="text-3xl font-bold">{opponentScore.score}</div>
            </div>
            <div className="text-right text-sm">
              <div>{opponentScore.correctCount}/{opponentScore.answeredCount}</div>
              <div className="opacity-75">Correct</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Progress Bar */}
      <div>
        <div className="flex justify-between text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
          <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <Card className="p-8">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="px-3 py-1 rounded-full text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
              {currentQ.subject}
            </span>
            <span className="px-3 py-1 rounded-full text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
              {currentQ.points} points
            </span>
          </div>
          <h3 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {currentQ.question}
          </h3>
        </div>

        {/* Options */}
        <div className="space-y-3">
          {currentQ.options.map((option, idx) => {
            const isSelected = selectedAnswer === idx;
            const isCorrect = idx === currentQ.correctAnswer;
            
            let bgColor = 'var(--surface-color)';
            let borderColor = 'var(--border-color)';
            
            if (answerLocked) {
              if (isCorrect) {
                bgColor = 'rgb(220 252 231)';
                borderColor = 'rgb(34 197 94)';
              } else if (isSelected && !isCorrect) {
                bgColor = 'rgb(254 226 226)';
                borderColor = 'rgb(239 68 68)';
              }
            } else if (isSelected) {
              borderColor = 'var(--primary-color)';
            }

            return (
              <button
                key={idx}
                onClick={() => handleAnswerSelect(idx)}
                disabled={answerLocked}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                  answerLocked ? 'cursor-not-allowed' : 'cursor-pointer hover:shadow-md'
                }`}
                style={{ backgroundColor: bgColor, borderColor }}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                    answerLocked && isCorrect ? 'bg-green-500 text-white' :
                    answerLocked && isSelected && !isCorrect ? 'bg-red-500 text-white' :
                    isSelected ? 'bg-primary-500 text-white' : 'bg-gray-200 dark:bg-gray-700'
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span className="flex-1 font-medium" style={{ color: 'var(--text-primary)' }}>
                    {option}
                  </span>
                  {answerLocked && isCorrect && <span className="text-2xl">✓</span>}
                  {answerLocked && isSelected && !isCorrect && <span className="text-2xl">✗</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Submit Button */}
        {!answerLocked && (
          <div className="mt-6 flex justify-end">
            <Button
              onClick={handleAnswerSubmit}
              disabled={selectedAnswer === null}
              size="lg"
            >
              Submit Answer
            </Button>
          </div>
        )}

        {/* Status Message */}
        {answerLocked && (
          <div className="mt-6 text-center">
            <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
              {selectedAnswer === currentQ.correctAnswer ? (
                <span className="text-green-600 font-bold">✓ Correct! Next question coming up...</span>
              ) : (
                <span className="text-red-600 font-bold">✗ Incorrect. The correct answer was: {currentQ.options[currentQ.correctAnswer]}</span>
              )}
            </p>
          </div>
        )}
      </Card>

      {/* Exit Button */}
      <div className="text-center">
        <Button variant="secondary" size="sm" onClick={onBack}>
          Forfeit Battle
        </Button>
      </div>
    </div>
  );
};

export default MultiplayerBattle;
