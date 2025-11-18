import React, { useState, useEffect, useRef } from 'react';
import { MultiplayerQuizState, MultiplayerQuizPlayer, Question } from '../../../types';
import { mathQuiz } from './quizData';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import { UsersIcon } from '../../icons/UsersIcon';
import { TrophyIcon } from '../../icons/TrophyIcon';

const otherPlayers: MultiplayerQuizPlayer[] = [
  { id: 'player2', name: 'Liam R.', avatar: 'https://picsum.photos/id/1012/100/100', score: 0 },
  { id: 'player3', name: 'Ava N.', avatar: 'https://picsum.photos/id/1013/100/100', score: 0 },
  { id: 'player4', name: 'Noah W.', avatar: 'https://picsum.photos/id/1014/100/100', score: 0 },
];

interface MultiplayerQuizProps {
  onClose: () => void;
}

const MultiplayerQuiz: React.FC<MultiplayerQuizProps> = ({ onClose }) => {
  const [gameState, setGameState] = useState<MultiplayerQuizState>({
    status: 'lobby',
    players: [{ id: 'user', name: 'You', avatar: 'https://picsum.photos/id/1011/100/100', score: 0, isCurrentUser: true }],
    currentQuestionIndex: 0,
    timer: 15,
    questions: mathQuiz.questions,
  });

  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const playerJoinRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    if (gameState.status === 'lobby') {
        let playerIndex = 0;
        playerJoinRef.current = setInterval(() => {
            if (playerIndex < otherPlayers.length) {
                setGameState(prev => ({...prev, players: [...prev.players, otherPlayers[playerIndex]]}));
                playerIndex++;
            } else {
                clearInterval(playerJoinRef.current);
                setTimeout(() => setGameState(prev => ({...prev, status: 'playing'})), 2000);
            }
        }, 1500);
    }
    
    if (gameState.status === 'playing') {
        timerRef.current = setInterval(() => {
            setGameState(prev => {
                if(prev.timer > 1) return {...prev, timer: prev.timer - 1};
                
                // Simulate other players answering
                 const updatedPlayers = prev.players.map(p => {
                    if (p.isCurrentUser) return p;
                    const correct = Math.random() > 0.4; // 60% chance of being correct
                    return { ...p, score: p.score + (correct ? 10 : 0) };
                });

                if (prev.currentQuestionIndex < prev.questions.length - 1) {
                    return {...prev, players: updatedPlayers, currentQuestionIndex: prev.currentQuestionIndex + 1, timer: 15};
                } else {
                    return {...prev, players: updatedPlayers, status: 'results'};
                }
            })
        }, 1000);
    }

    return () => {
        clearInterval(timerRef.current);
        clearInterval(playerJoinRef.current);
    }
  }, [gameState.status]);

  const handleAnswer = (isCorrect: boolean) => {
      setGameState(prev => {
           const updatedPlayers = prev.players.map(p => 
                p.isCurrentUser ? { ...p, score: p.score + (isCorrect ? 10 : 0) } : p
           );
           
           if (prev.currentQuestionIndex < prev.questions.length - 1) {
               return {...prev, players: updatedPlayers, currentQuestionIndex: prev.currentQuestionIndex + 1, timer: 15};
           } else {
               return {...prev, players: updatedPlayers, status: 'results'};
           }
      });
      clearInterval(timerRef.current);
  }

  const renderLobby = () => (
    <>
      <UsersIcon className="w-16 h-16 text-primary-500 mx-auto mb-4"/>
      <h2 className="text-2xl font-bold text-center mb-2">Waiting for Players...</h2>
      <p className="text-center text-neutral-500 dark:text-neutral-400 mb-6">The quiz will begin shortly.</p>
      <div className="grid grid-cols-2 gap-4">
        {gameState.players.map(p => (
            <div key={p.id} className="flex items-center p-2 bg-neutral-100 dark:bg-neutral-700/50 rounded-lg animate-fade-in">
                <img src={p.avatar} alt={p.name} className="w-10 h-10 rounded-full mr-3" />
                <span className="font-semibold">{p.name}</span>
            </div>
        ))}
      </div>
    </>
  );
  
  const renderQuiz = () => {
      const question = gameState.questions[gameState.currentQuestionIndex];
      const sortedPlayers = [...gameState.players].sort((a,b) => b.score - a.score);

      return (
         <div className="grid grid-cols-3 gap-6 h-full">
            <div className="col-span-2">
                 <div className="flex justify-between items-center mb-4">
                    <span className="text-sm text-neutral-500">Question {gameState.currentQuestionIndex + 1}/{gameState.questions.length}</span>
                    <span className="font-bold text-lg text-primary-500">{gameState.timer}s</span>
                </div>
                <p className="text-xl font-semibold mb-6">{question.question}</p>
                <div className="grid grid-cols-2 gap-4">
                    {question.options.map(opt => (
                        <Button key={opt} variant="secondary" className="h-20 text-base" onClick={() => handleAnswer(opt === question.correctAnswer)}>
                            {opt}
                        </Button>
                    ))}
                </div>
            </div>
            <div>
                <h3 className="font-bold mb-2">Leaderboard</h3>
                <ul className="space-y-2">
                    {sortedPlayers.map((p, i) => (
                        <li key={p.id} className={`flex items-center p-2 rounded-lg ${p.isCurrentUser ? 'bg-primary-100 dark:bg-primary-900/50' : ''}`}>
                            <span className="font-bold w-6">{i+1}</span>
                            <img src={p.avatar} className="w-8 h-8 rounded-full mx-2" />
                            <span className="font-medium flex-1 truncate">{p.name}</span>
                            <span className="font-semibold">{p.score}</span>
                        </li>
                    ))}
                </ul>
            </div>
         </div>
      );
  };
  
  const renderResults = () => {
    const sortedPlayers = [...gameState.players].sort((a,b) => b.score - a.score);
    const userRank = sortedPlayers.findIndex(p => p.isCurrentUser) + 1;
    return (
        <div className="text-center">
            <TrophyIcon className="w-16 h-16 text-amber-400 mx-auto mb-4"/>
            <h2 className="text-3xl font-bold mb-2">Quiz Finished!</h2>
            <p className="text-lg text-neutral-600 dark:text-neutral-300 mb-6">You placed #{userRank}!</p>
            <ul className="space-y-3 max-w-sm mx-auto">
                {sortedPlayers.map((p, i) => (
                    <li key={p.id} className={`flex items-center p-3 rounded-lg ${p.isCurrentUser ? 'bg-primary-100 dark:bg-primary-900/50' : 'bg-neutral-100 dark:bg-neutral-700/50'}`}>
                        <span className="font-bold text-lg w-8">{i+1}</span>
                        <img src={p.avatar} className="w-10 h-10 rounded-full mx-4"/>
                        <span className="font-medium flex-1 text-left">{p.name}</span>
                        <span className="font-bold text-primary-500">{p.score} pts</span>
                    </li>
                ))}
            </ul>
             <Button onClick={onClose} className="mt-8">Back to Dashboard</Button>
        </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
        <Card className="w-full max-w-4xl p-8 relative">
             <button onClick={onClose} className="absolute top-4 right-4 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200">&times;</button>
            {gameState.status === 'lobby' && renderLobby()}
            {gameState.status === 'playing' && renderQuiz()}
            {gameState.status === 'results' && renderResults()}
        </Card>
        <style>{`.animate-fade-in { animation: fadeIn 0.3s ease-out; } @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`}</style>
    </div>
  );
};

export default MultiplayerQuiz;