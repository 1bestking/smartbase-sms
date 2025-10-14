import React from 'react';
import type { SquareValue } from '../types';

/**
 * Defines the props for the Square component.
 */
interface SquareProps {
  /** The value to display in the square ('X', 'O', or null for empty). */
  value: SquareValue;
  /** The function to be called when the square is clicked. */
  onClick: () => void;
  /** A boolean indicating if this square is part of the winning line. */
  isWinning: boolean;
}

/**
 * Renders a single, clickable square on the Tic-Tac-Toe board.
 * It displays the player's mark ('X' or 'O') and applies special styling
 * if it's part of a winning combination.
 *
 * @param {SquareProps} props The props for the component.
 * @returns {React.ReactElement} A button element representing a square.
 */
const Square: React.FC<SquareProps> = ({ value, onClick, isWinning }) => {
  // Determine text color based on the player's mark.
  const textColor = value === 'X' ? 'text-blue-500' : 'text-red-500';
  // Determine background color if it's a winning square.
  const winningBg = isWinning ? 'bg-yellow-200' : 'bg-white';
  
  return (
    <button
      className={`w-24 h-24 md:w-32 md:h-32 m-1 border-2 border-gray-300 flex items-center justify-center rounded-lg shadow-md transition-all duration-200 ease-in-out transform hover:scale-105 ${winningBg}`}
      onClick={onClick}
      aria-label={`Square ${value ? `with value ${value}`: 'empty'}`}
    >
      <span className={`text-6xl md:text-7xl font-bold ${textColor}`}>
        {value}
      </span>
    </button>
  );
};

export default Square;
