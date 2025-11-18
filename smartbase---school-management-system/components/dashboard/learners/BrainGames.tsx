import React, { useState, useEffect } from 'react';
import Card from '../../ui/Card';
import Button from '../../ui/Button';

interface BrainGamesProps {
  onBack: () => void;
  onGameComplete: (game: string, score: number) => void;
}

type GameMode = 'menu' | 'memory-match' | 'pattern-puzzle' | 'word-scramble' | 'logic-puzzles' | 'math-blitz';

// Memory Match Game
const MemoryMatchGame: React.FC<{ onBack: () => void; onComplete: (score: number) => void }> = ({ onBack, onComplete }) => {
  const [cards, setCards] = useState<{ id: number; value: string; flipped: boolean; matched: boolean }[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);

  useEffect(() => {
    const symbols = ['🎯', '🎨', '🎭', '🎪', '🎸', '🎮', '🎲', '🎰'];
    const shuffled = [...symbols, ...symbols]
      .sort(() => Math.random() - 0.5)
      .map((value, id) => ({ id, value, flipped: false, matched: false }));
    setCards(shuffled);
  }, []);

  const handleCardClick = (index: number) => {
    if (flippedIndices.length === 2 || cards[index].flipped || cards[index].matched) return;

    const newCards = [...cards];
    newCards[index].flipped = true;
    setCards(newCards);

    const newFlippedIndices = [...flippedIndices, index];
    setFlippedIndices(newFlippedIndices);

    if (newFlippedIndices.length === 2) {
      setMoves(moves + 1);
      const [first, second] = newFlippedIndices;
      
      if (cards[first].value === cards[second].value) {
        newCards[first].matched = true;
        newCards[second].matched = true;
        setCards(newCards);
        setMatches(matches + 1);
        setFlippedIndices([]);

        if (matches + 1 === 8) {
          setGameComplete(true);
          const score = Math.max(1000 - (moves * 10), 100);
          onComplete(score);
        }
      } else {
        setTimeout(() => {
          newCards[first].flipped = false;
          newCards[second].flipped = false;
          setCards([...newCards]);
          setFlippedIndices([]);
        }, 1000);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Memory Match 🧠</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Find all matching pairs!</p>
        </div>
        <Button variant="secondary" onClick={onBack}>← Back</Button>
      </div>

      <div className="flex gap-8 justify-center">
        <Card className="p-4">
          <div className="text-center">
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{moves}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Moves</div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{matches}/8</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Matches</div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-4 gap-4 max-w-2xl mx-auto">
        {cards.map((card, index) => (
          <button
            key={card.id}
            onClick={() => handleCardClick(index)}
            disabled={card.matched || card.flipped}
            className="aspect-square rounded-xl text-5xl font-bold transition-all transform hover:scale-105"
            style={{
              backgroundColor: card.flipped || card.matched ? 'var(--primary-color)' : 'var(--surface-color)',
              border: '2px solid var(--border-color)',
              color: card.flipped || card.matched ? 'white' : 'transparent'
            }}
          >
            {card.flipped || card.matched ? card.value : '?'}
          </button>
        ))}
      </div>

      {gameComplete && (
        <Card className="p-6 text-center bg-gradient-to-br from-green-500 to-emerald-600 text-white">
          <div className="text-6xl mb-4">🎉</div>
          <h3 className="text-3xl font-bold mb-2">Perfect!</h3>
          <p className="text-lg">Completed in {moves} moves</p>
        </Card>
      )}
    </div>
  );
};

// Word Scramble Game
const WordScrambleGame: React.FC<{ onBack: () => void; onComplete: (score: number) => void }> = ({ onBack, onComplete }) => {
  const words = [
    { word: 'EDUCATION', hint: 'Learning process' },
    { word: 'KNOWLEDGE', hint: 'Information and understanding' },
    { word: 'SCIENCE', hint: 'Study of the natural world' },
    { word: 'MATHEMATICS', hint: 'Study of numbers' },
    { word: 'LIBRARY', hint: 'Place with many books' },
    { word: 'STUDENT', hint: 'Person who learns' },
    { word: 'TEACHER', hint: 'Person who teaches' },
    { word: 'CHEMISTRY', hint: 'Study of matter' }
  ];

  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [scrambledWord, setScrambledWord] = useState('');
  const [userAnswer, setUserAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    scrambleCurrentWord();
  }, [currentWordIndex]);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer(timer - 1), 1000);
      return () => clearInterval(interval);
    } else {
      handleSkip();
    }
  }, [timer]);

  const scrambleCurrentWord = () => {
    const word = words[currentWordIndex].word;
    const scrambled = word.split('').sort(() => Math.random() - 0.5).join('');
    setScrambledWord(scrambled);
    setUserAnswer('');
    setFeedback('');
    setTimer(30);
  };

  const handleSubmit = () => {
    const correct = userAnswer.toUpperCase() === words[currentWordIndex].word;
    if (correct) {
      setScore(score + (timer * 10));
      setFeedback('✓ Correct!');
      setTimeout(() => handleNext(), 1500);
    } else {
      setFeedback('✗ Try again!');
    }
  };

  const handleSkip = () => {
    setFeedback(`The word was: ${words[currentWordIndex].word}`);
    setTimeout(() => handleNext(), 2000);
  };

  const handleNext = () => {
    if (currentWordIndex + 1 >= words.length) {
      onComplete(score);
    } else {
      setCurrentWordIndex(currentWordIndex + 1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Word Scramble 🔤</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Unscramble the letters!</p>
        </div>
        <Button variant="secondary" onClick={onBack}>← Back</Button>
      </div>

      <div className="flex gap-8 justify-center">
        <Card className="p-4">
          <div className="text-center">
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{score}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Score</div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600">{timer}s</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Time Left</div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{currentWordIndex + 1}/{words.length}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Word</div>
          </div>
        </Card>
      </div>

      <Card className="p-8 max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Hint: {words[currentWordIndex].hint}</p>
          <div className="text-5xl font-bold tracking-widest mb-6 text-blue-600">
            {scrambledWord}
          </div>
        </div>

        <input
          type="text"
          value={userAnswer}
          onChange={(e) => setUserAnswer(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="Type your answer..."
          className="w-full px-6 py-4 text-2xl text-center rounded-lg border-2 mb-4"
          style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)' }}
          autoFocus
        />

        {feedback && (
          <div className={`text-center text-xl font-bold mb-4 ${feedback.startsWith('✓') ? 'text-green-600' : 'text-red-600'}`}>
            {feedback}
          </div>
        )}

        <div className="flex gap-3 justify-center">
          <Button onClick={handleSubmit} disabled={!userAnswer} size="lg">
            Submit
          </Button>
          <Button variant="secondary" onClick={handleSkip} size="lg">
            Skip
          </Button>
        </div>
      </Card>
    </div>
  );
};

// Math Blitz Game
const MathBlitzGame: React.FC<{ onBack: () => void; onComplete: (score: number) => void }> = ({ onBack, onComplete }) => {
  const [problem, setProblem] = useState({ question: '', answer: 0 });
  const [userAnswer, setUserAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timer, setTimer] = useState(60);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);

  useEffect(() => {
    generateProblem();
  }, []);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer(timer - 1), 1000);
      return () => clearInterval(interval);
    } else {
      onComplete(score);
    }
  }, [timer]);

  const generateProblem = () => {
    const operations = ['+', '-', '×'];
    const operation = operations[Math.floor(Math.random() * operations.length)];
    let num1 = Math.floor(Math.random() * 20) + 1;
    let num2 = Math.floor(Math.random() * 20) + 1;
    let answer = 0;
    let question = '';

    if (operation === '+') {
      answer = num1 + num2;
      question = `${num1} + ${num2}`;
    } else if (operation === '-') {
      if (num1 < num2) [num1, num2] = [num2, num1];
      answer = num1 - num2;
      question = `${num1} - ${num2}`;
    } else {
      num1 = Math.floor(Math.random() * 12) + 1;
      num2 = Math.floor(Math.random() * 12) + 1;
      answer = num1 * num2;
      question = `${num1} × ${num2}`;
    }

    setProblem({ question, answer });
    setUserAnswer('');
  };

  const handleSubmit = () => {
    const correct = parseInt(userAnswer) === problem.answer;
    if (correct) {
      const points = 10 + (streak * 2);
      setScore(score + points);
      setStreak(streak + 1);
      setQuestionsAnswered(questionsAnswered + 1);
      generateProblem();
    } else {
      setStreak(0);
      generateProblem();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Math Blitz ➗</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Solve as many as you can in 60 seconds!</p>
        </div>
        <Button variant="secondary" onClick={onBack}>← Back</Button>
      </div>

      <div className="flex gap-8 justify-center">
        <Card className="p-4">
          <div className="text-center">
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{score}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Score</div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600">{timer}s</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Time Left</div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">{streak} 🔥</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Streak</div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{questionsAnswered}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Solved</div>
          </div>
        </Card>
      </div>

      {timer > 0 ? (
        <Card className="p-12 max-w-2xl mx-auto text-center">
          <div className="text-7xl font-bold mb-8 text-blue-600">
            {problem.question} = ?
          </div>
          <input
            type="number"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="..."
            className="w-64 px-6 py-4 text-4xl text-center rounded-lg border-2"
            style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)' }}
            autoFocus
          />
        </Card>
      ) : (
        <Card className="p-8 text-center bg-gradient-to-br from-purple-500 to-blue-600 text-white">
          <div className="text-6xl mb-4">⏰</div>
          <h3 className="text-3xl font-bold mb-2">Time's Up!</h3>
          <p className="text-2xl">You solved {questionsAnswered} problems!</p>
          <p className="text-xl">Final Score: {score}</p>
        </Card>
      )}
    </div>
  );
};

// Main Brain Games Component
const BrainGames: React.FC<BrainGamesProps> = ({ onBack, onGameComplete }) => {
  const [activeGame, setActiveGame] = useState<GameMode>('menu');

  const games = [
    {
      id: 'memory-match',
      title: 'Memory Match',
      description: 'Match pairs of cards to boost your memory',
      icon: '🧠',
      color: 'from-purple-500 to-purple-600'
    },
    {
      id: 'word-scramble',
      title: 'Word Scramble',
      description: 'Unscramble words to improve vocabulary',
      icon: '🔤',
      color: 'from-blue-500 to-blue-600'
    },
    {
      id: 'math-blitz',
      title: 'Math Blitz',
      description: 'Quick mental math challenges',
      icon: '➗',
      color: 'from-green-500 to-green-600'
    },
    {
      id: 'pattern-puzzle',
      title: 'Pattern Recognition',
      description: 'Identify patterns and complete sequences',
      icon: '🔢',
      color: 'from-indigo-500 to-indigo-600'
    },
    {
      id: 'logic-puzzles',
      title: 'Logic Puzzles',
      description: 'Solve challenging logic problems',
      icon: '🎲',
      color: 'from-cyan-500 to-cyan-600'
    }
  ];

  const handleGameComplete = (gameId: string, score: number) => {
    onGameComplete(gameId, score);
    setTimeout(() => setActiveGame('menu'), 2000);
  };

  if (activeGame === 'memory-match') {
    return <MemoryMatchGame onBack={() => setActiveGame('menu')} onComplete={(score) => handleGameComplete('memory-match', score)} />;
  }

  if (activeGame === 'word-scramble') {
    return <WordScrambleGame onBack={() => setActiveGame('menu')} onComplete={(score) => handleGameComplete('word-scramble', score)} />;
  }

  if (activeGame === 'math-blitz') {
    return <MathBlitzGame onBack={() => setActiveGame('menu')} onComplete={(score) => handleGameComplete('math-blitz', score)} />;
  }

  if (activeGame === 'pattern-puzzle' || activeGame === 'logic-puzzles') {
    return (
      <div className="space-y-6">
        <Button variant="secondary" onClick={() => setActiveGame('menu')}>← Back</Button>
        <Card className="p-12 text-center">
          <div className="text-6xl mb-4">🚧</div>
          <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Coming Soon!</h2>
          <p style={{ color: 'var(--text-secondary)' }}>This game is under development</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Brain Games 🧩</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Train your brain with fun mini-games!</p>
        </div>
        <Button variant="secondary" onClick={onBack}>← Back to Hub</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.map(game => (
          <Card
            key={game.id}
            className="p-6 cursor-pointer hover:shadow-xl transition-all duration-300 group"
            onClick={() => setActiveGame(game.id as GameMode)}
          >
            <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${game.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <span className="text-4xl">{game.icon}</span>
            </div>
            <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{game.title}</h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>{game.description}</p>
            <Button className="w-full">Play Now</Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default BrainGames;
