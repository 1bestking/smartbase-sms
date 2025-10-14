import React from 'react';
import type { SquareValue } from '../types';
import Square from './Square';

/**
 * Defines the props for the Board component.
 */
interface BoardProps {
  /** An array of 9 `SquareValue` items representing the state of the board. */
  squares: SquareValue[];
  /** The function to handle a click on any square, passed the square's index. */
  onClick: (i: number) => void;
  /** An array of indices for the winning line, or null if there is no winner. */
  winningLine: number[] | null;
}

/**
 * Renders the 3x3 Tic-Tac-Toe board grid.
 * It maps over the `squares` array to render each `Square` component.
 *
 * @param {BoardProps} props The props for the component.
 * @returns {React.ReactElement} A div element containing the game board.
 */
const Board: React.FC<BoardProps> = ({ squares, onClick, winningLine }) => {
  /**
   * Renders a single Square component with the correct props.
   * @param {number} i The index of the square (0-8).
   * @returns {React.ReactElement} A configured Square component.
   */
  const renderSquare = (i: number) => {
    // Check if the current square is part of the winning line.
    const isWinning = winningLine ? winningLine.includes(i) : false;
    return <Square value={squares[i]} onClick={() => onClick(i)} isWinning={isWinning} />;
  };

  return (
    <div className="bg-gray-100 p-4 rounded-xl shadow-lg">
      <div className="grid grid-cols-3 gap-1">
        {/* Create a 9-element array to map over for rendering squares */}
        {Array(9).fill(null).map((_, i) => (
            <div key={i}>{renderSquare(i)}</div>
        ))}
      </div>
    </div>
  );
};

export default Board;
