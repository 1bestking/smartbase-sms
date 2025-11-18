import React, { useState, useEffect } from 'react';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import { getRandomQuestions, createGameSession, completeGameSession } from '../../../services/learnerHubService';
import { User } from '../../../types';

interface SoloChallengeQuizProps {
  onBack: () => void;
  onCompleteQuiz: (score: number, xpEarned: number) => void;
  currentUser: User;
}

type Subject = 'math' | 'science' | 'english' | 'social-studies' | 'physics' | 'chemistry' | 'biology' | 'general-knowledge';
type Difficulty = 'easy' | 'medium' | 'hard';

interface Question {
  id: string;
  subject: Subject;
  difficulty: Difficulty;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  points: number;
}

interface QuizState {
  subject: Subject | null;
  difficulty: Difficulty | null;
  currentQuestion: number;
  questions: Question[];
  selectedAnswers: (number | null)[];
  score: number;
  isComplete: boolean;
  showResults: boolean;
  timer: number;
  streak: number;
  sessionId: string | null;
  loading: boolean;
  error: string | null;
  questionStartTime: number;
}

const SoloChallengeQuiz: React.FC<SoloChallengeQuizProps> = ({ onBack, onCompleteQuiz, currentUser }) => {
  const [quizState, setQuizState] = useState<QuizState>({
    subject: null,
    difficulty: null,
    currentQuestion: 0,
    questions: [],
    selectedAnswers: [],
    score: 0,
    isComplete: false,
    showResults: false,
    timer: 0,
    streak: 0,
    sessionId: null,
    loading: false,
    error: null,
    questionStartTime: Date.now()
  });

  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [answerLocked, setAnswerLocked] = useState(false);
  const [answerTimes, setAnswerTimes] = useState<number[]>([]);

  const subjects = [
    { id: 'math', name: 'Mathematics', icon: '📐', color: 'from-blue-500 to-indigo-600', description: 'Algebra, Geometry, Calculus' },
    { id: 'science', name: 'Science', icon: '🔬', color: 'from-green-500 to-emerald-600', description: 'General Science' },
    { id: 'english', name: 'English', icon: '📚', color: 'from-purple-500 to-pink-600', description: 'Grammar, Literature' },
    { id: 'social-studies', name: 'Social Studies', icon: '🌍', color: 'from-orange-500 to-red-600', description: 'History, Geography' },
    { id: 'physics', name: 'Physics', icon: '⚛️', color: 'from-cyan-500 to-blue-600', description: 'Mechanics, Electricity' },
    { id: 'chemistry', name: 'Chemistry', icon: '🧪', color: 'from-teal-500 to-green-600', description: 'Elements, Reactions' },
    { id: 'biology', name: 'Biology', icon: '🧬', color: 'from-pink-500 to-rose-600', description: 'Life Sciences' },
    { id: 'general-knowledge', name: 'General Knowledge', icon: '💡', color: 'from-yellow-500 to-orange-600', description: 'World Facts' }
  ];

  const difficulties: { id: Difficulty; name: string; icon: string; color: string; description: string }[] = [
    { id: 'easy', name: 'Easy', icon: '🟢', color: 'bg-green-500', description: '5 questions • 10 points each' },
    { id: 'medium', name: 'Medium', icon: '🟡', color: 'bg-yellow-500', description: '10 questions • 15 points each' },
    { id: 'hard', name: 'Hard', icon: '🔴', color: 'bg-red-500', description: '15 questions • 20 points each' }
  ];

  // Fetch questions from Firebase
  const fetchQuestions = async (subject: Subject, difficulty: Difficulty): Promise<Question[]> => {
    const numQuestions = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 10 : 15;
    
    try {
      const questions = await getRandomQuestions({
        subject,
        difficulty,
        gameType: 'solo-quiz',
        count: numQuestions
      });
      
      return questions.map(q => ({
        id: q.id,
        subject: q.subject,
        difficulty: q.difficulty,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        points: q.points
      }));
    } catch (error) {
      console.error('Error fetching questions:', error);
      throw error;
    }
  };

  const startQuiz = async (subject: Subject, difficulty: Difficulty) => {
    setQuizState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const questions = await fetchQuestions(subject, difficulty);
      
      if (questions.length === 0) {
        setQuizState(prev => ({ 
          ...prev, 
          loading: false, 
          error: 'No questions available for this subject and difficulty. Please contact your administrator.' 
        }));
        return;
      }
      
      // Create game session
      const sessionId = await createGameSession({
        userId: currentUser.id,
        userName: currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`,
        gameType: 'solo-quiz',
        subject,
        difficulty,
        questions: questions.map(q => q.id),
        startTime: new Date()
      });
      
      setQuizState({
        ...quizState,
        subject,
        difficulty,
        questions,
        selectedAnswers: new Array(questions.length).fill(null),
        currentQuestion: 0,
        score: 0,
        isComplete: false,
        showResults: false,
        timer: 0,
        streak: 0,
        sessionId,
        loading: false,
        error: null,
        questionStartTime: Date.now()
      });
      setAnswerTimes([]);
    } catch (error) {
      console.error('Error starting quiz:', error);
      setQuizState(prev => ({ 
        ...prev, 
        loading: false, 
        error: 'Failed to load quiz questions. Please try again.' 
      }));
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    if (!answerLocked) {
      setSelectedAnswer(answerIndex);
    }
  };

  const handleAnswerSubmit = () => {
    if (selectedAnswer === null) return;

    const currentQ = quizState.questions[quizState.currentQuestion];
    const isCorrect = selectedAnswer === currentQ.correctAnswer;
    
    // Track answer time
    const timeSpent = Date.now() - quizState.questionStartTime;
    setAnswerTimes([...answerTimes, timeSpent]);

    // Update selected answers
    const newSelectedAnswers = [...quizState.selectedAnswers];
    newSelectedAnswers[quizState.currentQuestion] = selectedAnswer;

    // Update score and streak
    const newScore = isCorrect ? quizState.score + currentQ.points : quizState.score;
    const newStreak = isCorrect ? quizState.streak + 1 : 0;

    setQuizState({
      ...quizState,
      selectedAnswers: newSelectedAnswers,
      score: newScore,
      streak: newStreak
    });

    setAnswerLocked(true);
    setShowExplanation(true);
  };

  const handleNextQuestion = async () => {
    const nextQuestion = quizState.currentQuestion + 1;
    
    if (nextQuestion >= quizState.questions.length) {
      // Quiz complete - save to Firebase
      const xpEarned = Math.floor(quizState.score * 1.5);
      const totalTime = answerTimes.reduce((sum, time) => sum + time, 0);
      
      try {
        if (quizState.sessionId) {
          await completeGameSession(quizState.sessionId, {
            answers: quizState.selectedAnswers.map(a => a ?? -1),
            correctAnswers: quizState.questions.map(q => q.correctAnswer),
            score: quizState.score,
            xpEarned,
            timeTaken: totalTime,
            answerTimes
          });
        }
      } catch (error) {
        console.error('Error completing session:', error);
      }
      
      setQuizState({
        ...quizState,
        isComplete: true,
        showResults: true
      });
      onCompleteQuiz(quizState.score, xpEarned);
    } else {
      setQuizState({
        ...quizState,
        currentQuestion: nextQuestion,
        questionStartTime: Date.now()
      });
      setSelectedAnswer(null);
      setShowExplanation(false);
      setAnswerLocked(false);
    }
  };

  // Subject Selection Screen
  if (!quizState.subject) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Solo Challenge 🎯
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Choose your subject to begin
            </p>
          </div>
          <Button variant="secondary" onClick={onBack}>
            ← Back to Hub
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {subjects.map(subject => (
            <Card
              key={subject.id}
              className="p-6 cursor-pointer hover:shadow-xl transition-all duration-300 group"
              onClick={() => {
                console.log('Subject Selected:', subject.id);
                setQuizState({ ...quizState, subject: subject.id as Subject });
              }}
            >
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${subject.color} flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform`}>
                <span className="text-3xl">{subject.icon}</span>
              </div>
              <h3 className="text-lg font-bold text-center mb-2" style={{ color: 'var(--text-primary)' }}>
                {subject.name}
              </h3>
              <p className="text-xs text-center" style={{ color: 'var(--text-secondary)' }}>
                {subject.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Difficulty Selection Screen
  if (!quizState.difficulty) {
    return (
      <div className="space-y-6">
        <Button variant="secondary" onClick={() => setQuizState({ ...quizState, subject: null, error: null })}>
          ← Change Subject
        </Button>

        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            Select Difficulty
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Choose how challenging you want this quiz to be
          </p>
        </div>

        {quizState.error && (
          <Card className="p-4 bg-red-50 border-red-200">
            <div className="flex items-center gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <h4 className="font-semibold text-red-800">Error Loading Quiz</h4>
                <p className="text-sm text-red-600">{quizState.error}</p>
              </div>
            </div>
          </Card>
        )}

        {quizState.loading ? (
          <Card className="p-12 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Loading questions...</p>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Please wait while we prepare your quiz</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {difficulties.map(diff => (
              <Card
                key={diff.id}
                className="p-8 cursor-pointer hover:shadow-xl transition-all duration-300 group text-center"
                onClick={() => {
                  console.log('Difficulty Selected:', diff.id);
                  startQuiz(quizState.subject!, diff.id);
                }}
              >
                <div className={`w-20 h-20 ${diff.color} rounded-full flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform`}>
                  <span className="text-4xl">{diff.icon}</span>
                </div>
                <h3 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                  {diff.name}
                </h3>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {diff.description}
                </p>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Results Screen
  if (quizState.showResults) {
    const totalPoints = quizState.questions.reduce((sum, q) => sum + q.points, 0);
    const percentage = Math.round((quizState.score / totalPoints) * 100);
    const xpEarned = Math.floor(quizState.score * 1.5);

    return (
      <div className="space-y-6">
        <Card className="p-8 text-center bg-gradient-to-br from-purple-500 to-blue-500 text-white">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-4xl font-bold mb-2">Quiz Complete!</h1>
          <p className="text-lg opacity-90">Great job! Here's how you did:</p>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">🏆</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{quizState.score}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Total Points</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">📊</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{percentage}%</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Accuracy</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">⚡</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>+{xpEarned}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>XP Earned</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-4xl mb-2">✅</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {quizState.selectedAnswers.filter((ans, idx) => ans === quizState.questions[idx].correctAnswer).length}/{quizState.questions.length}
            </div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Correct</div>
          </Card>
        </div>

        <div className="flex gap-4 justify-center">
          <Button size="lg" onClick={onBack}>
            Back to Hub
          </Button>
          <Button size="lg" variant="secondary" onClick={() => startQuiz(quizState.subject!, quizState.difficulty!)}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  // Quiz Screen
  const currentQ = quizState.questions[quizState.currentQuestion];
  const progress = ((quizState.currentQuestion + 1) / quizState.questions.length) * 100;
  const isCorrect = selectedAnswer === currentQ.correctAnswer;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Question {quizState.currentQuestion + 1} of {quizState.questions.length}
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Score: {quizState.score} | Streak: {quizState.streak} 🔥
          </p>
        </div>
        <Button variant="secondary" onClick={onBack}>
          Exit Quiz
        </Button>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
        <div 
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Question Card */}
      <Card className="p-8">
        <div className="flex items-start gap-4 mb-6">
          <div className="text-4xl">{subjects.find(s => s.id === currentQ.subject)?.icon}</div>
          <div className="flex-1">
            <div className="flex gap-2 mb-4">
              <span className="px-3 py-1 rounded-full text-xs" style={{ backgroundColor: 'var(--surface-color)', color: 'var(--text-secondary)' }}>
                {currentQ.subject.replace('-', ' ').toUpperCase()}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs ${
                currentQ.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                currentQ.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {currentQ.difficulty.toUpperCase()}
              </span>
              <span className="px-3 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                {currentQ.points} points
              </span>
            </div>
            <h3 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {currentQ.question}
            </h3>
          </div>
        </div>

        {/* Options */}
        <div className="space-y-3">
          {currentQ.options.map((option, idx) => {
            const isSelected = selectedAnswer === idx;
            const isCorrectOption = idx === currentQ.correctAnswer;
            
            let bgColor = 'var(--surface-color)';
            let borderColor = 'var(--border-color)';
            
            if (answerLocked) {
              if (isCorrectOption) {
                bgColor = 'rgb(220 252 231)'; // green-100
                borderColor = 'rgb(34 197 94)'; // green-500
              } else if (isSelected && !isCorrect) {
                bgColor = 'rgb(254 226 226)'; // red-100
                borderColor = 'rgb(239 68 68)'; // red-500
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
                    answerLocked && isCorrectOption ? 'bg-green-500 text-white' :
                    answerLocked && isSelected && !isCorrect ? 'bg-red-500 text-white' :
                    isSelected ? 'bg-primary-500 text-white' : 'bg-gray-200 dark:bg-gray-700'
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span className="flex-1 font-medium" style={{ color: 'var(--text-primary)' }}>
                    {option}
                  </span>
                  {answerLocked && isCorrectOption && <span className="text-2xl">✓</span>}
                  {answerLocked && isSelected && !isCorrect && <span className="text-2xl">✗</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {showExplanation && (
          <div className={`mt-6 p-4 rounded-lg ${
            isCorrect ? 'bg-green-50 dark:bg-green-900/20 border border-green-500' : 'bg-red-50 dark:bg-red-900/20 border border-red-500'
          }`}>
            <p className={`font-bold mb-2 ${isCorrect ? 'text-green-800 dark:text-green-400' : 'text-red-800 dark:text-red-400'}`}>
              {isCorrect ? '✓ Correct! +' + currentQ.points + ' points' : '✗ Incorrect'}
            </p>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              💡 <strong>Explanation:</strong> {currentQ.explanation}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex justify-end gap-3">
          {!answerLocked ? (
            <Button
              onClick={handleAnswerSubmit}
              disabled={selectedAnswer === null}
              size="lg"
            >
              Submit Answer
            </Button>
          ) : (
            <Button onClick={handleNextQuestion} size="lg">
              {quizState.currentQuestion + 1 >= quizState.questions.length ? 'View Results' : 'Next Question'} →
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};

export default SoloChallengeQuiz;
