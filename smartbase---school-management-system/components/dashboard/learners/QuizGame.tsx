
import React, { useState } from 'react';
// FIX: Corrected import path for Quiz type.
import { Quiz } from '../../../types';
import Card from '../../ui/Card';
import Button from '../../ui/Button';

interface QuizGameProps {
  quiz: Quiz;
  onClose: () => void;
}

const QuizGame: React.FC<QuizGameProps> = ({ quiz, onClose }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const currentQuestion = quiz.questions[currentQuestionIndex];

  const handleAnswerSelect = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
    setIsAnswered(true);
    if (option === currentQuestion.correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setIsAnswered(false);
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setShowResult(true);
    }
  };
  
  const handleRestart = () => {
      setCurrentQuestionIndex(0);
      setSelectedAnswer(null);
      setScore(0);
      setIsAnswered(false);
      setShowResult(false);
  }

  if (showResult) {
    const percentage = (score / quiz.questions.length) * 100;
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-20">
        <Card className="w-full max-w-md text-center p-8">
          <h2 className="text-2xl font-bold text-primary-500 mb-2">Quiz Completed!</h2>
          <p className="text-neutral-600 dark:text-neutral-300 mb-4">You scored</p>
          <div className={`text-6xl font-bold mb-4 ${percentage >= 80 ? 'text-success' : percentage >= 50 ? 'text-warning' : 'text-error'}`}>
            {score}/{quiz.questions.length}
          </div>
          <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-4 mb-6">
            <div className="bg-primary-500 h-4 rounded-full" style={{ width: `${percentage}%` }}></div>
          </div>
          <div className="flex justify-center space-x-4">
            <Button onClick={handleRestart} variant="secondary">Play Again</Button>
            <Button onClick={onClose} variant="primary">Close</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-20">
      <Card className="w-full max-w-2xl p-6 relative">
         <button onClick={onClose} className="absolute top-4 right-4 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200">&times;</button>
        <h2 className="text-2xl font-bold mb-2 text-primary-600 dark:text-primary-400">{quiz.title}</h2>
        <div className="flex justify-between items-center mb-4 text-sm text-neutral-500 dark:text-neutral-400">
            <span>Question {currentQuestionIndex + 1} of {quiz.questions.length}</span>
            <span>Score: {score}</span>
        </div>
        
        <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2.5 mb-6">
            <div className="bg-primary-600 h-2.5 rounded-full" style={{ width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%` }}></div>
        </div>

        <p className="text-lg font-semibold mb-6 text-neutral-800 dark:text-neutral-100">{currentQuestion.question}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentQuestion.options.map((option, index) => {
            const isCorrect = option === currentQuestion.correctAnswer;
            const isSelected = option === selectedAnswer;
            
            let buttonClass = 'bg-white dark:bg-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-600 border-neutral-300 dark:border-neutral-600';
            if (isAnswered && isCorrect) {
                 buttonClass = 'bg-emerald-100 dark:bg-emerald-900 border-emerald-500 text-emerald-800 dark:text-emerald-200';
            } else if (isAnswered && isSelected && !isCorrect) {
                 buttonClass = 'bg-red-100 dark:bg-red-900 border-red-500 text-red-800 dark:text-red-200';
            } else if (isSelected) {
                buttonClass = 'bg-primary-100 dark:bg-primary-900 border-primary-500';
            }

            return (
              <button
                key={index}
                onClick={() => handleAnswerSelect(option)}
                disabled={isAnswered}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all duration-200 ${buttonClass}`}
              >
                {option}
              </button>
            );
          })}
        </div>

        {isAnswered && (
             <div className="mt-6 text-right">
                <Button onClick={handleNextQuestion}>
                    {currentQuestionIndex < quiz.questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                </Button>
             </div>
        )}
      </Card>
    </div>
  );
};

export default QuizGame;