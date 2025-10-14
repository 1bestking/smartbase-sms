import React, { useState, useCallback } from 'react';
import Board from './components/Board';
import GameStatus from './components/GameStatus';
import type { SquareValue, Player } from './types';

/**
 * Calculates the winner of the Tic-Tac-Toe game based on the current board state.
 * @param {SquareValue[]} squares The current state of the 9 squares on the board.
 * @returns An object containing the winner ('X' or 'O') and the winning line (an array of 3 indices),
 *          or `null` if there is no winner yet.
 */
const calculateWinner = (squares: SquareValue[]): { winner: Player; line: number[] } | null => {
  // All possible winning line combinations on a 3x3 board.
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  // Iterate through each winning line combination.
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    // Check if the squares at these indices are all occupied by the same player.
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a] as Player, line: lines[i] };
    }
  }
  // If no winner is found, return null.
  return null;
};

/**
 * The main component for the Tic-Tac-Toe application.
 * It manages the entire game state, including the board layout and player turns,
 * and renders the overall UI.
 * @returns {React.ReactElement} The rendered application component.
 */
const App: React.FC = () => {
  // State for the board's squares, initialized to an array of 9 nulls.
  const [board, setBoard] = useState<SquareValue[]>(Array(9).fill(null));
  // State to track whose turn it is. 'X' always goes first.
  const [xIsNext, setXIsNext] = useState<boolean>(true);

  /**
   * Handles click events on the board squares. This function is memoized with
   * `useCallback` to prevent re-creation on every render.
   * @param {number} i The index of the clicked square (0-8).
   */
  const handleClick = useCallback((i: number) => {
    // If there's a winner or the square is already filled, ignore the click.
    if (calculateWinner(board) || board[i]) {
      return;
    }
    // Create a new copy of the board array to avoid direct mutation.
    const newBoard = board.slice();
    // Set the square to 'X' or 'O' based on the current player's turn.
    newBoard[i] = xIsNext ? 'X' : 'O';
    setBoard(newBoard);
    // Switch turns to the next player.
    setXIsNext(!xIsNext);
  }, [board, xIsNext]);

  /**
   * Resets the game to its initial state.
   * This function is memoized with `useCallback` for performance.
   */
  const handleReset = useCallback(() => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
  }, []);

  // --- Game Status Calculation ---
  const winnerInfo = calculateWinner(board);
  const winner = winnerInfo ? winnerInfo.winner : null;
  const winningLine = winnerInfo ? winnerInfo.line : null;
  // A draw occurs if there's no winner and every square is filled.
  const isDraw = !winner && board.every(square => square !== null);

  let status: string;
  if (winner) {
    status = `Winner: ${winner}!`;
  } else if (isDraw) {
    status = "It's a Draw!";
  } else {
    status = `Next player: ${xIsNext ? 'X' : 'O'}`;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-200 flex flex-col items-center justify-center p-4 font-sans">
      <div className="flex flex-col items-center">
        <header className="mb-8 text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-800">
                React Tic-Tac-Toe
            </h1>
        </header>
        <main className="flex flex-col items-center p-6 bg-white/70 backdrop-blur-md rounded-2xl shadow-2xl">
          <GameStatus status={status} />
          <Board squares={board} onClick={handleClick} winningLine={winningLine} />
          <button
            onClick={handleReset}
            className="mt-8 px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 transition-all duration-300 ease-in-out transform hover:-translate-y-1"
          >
            Play Again
          </button>
        </main>
        <footer className="mt-12 text-center text-gray-500">
            <p>Built with React, TypeScript, and Tailwind CSS.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
