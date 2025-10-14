import React from 'react';

/**
 * Defines the props for the GameStatus component.
 */
interface GameStatusProps {
  /** The status message to display (e.g., "Next player: X", "Winner: O"). */
  status: string;
}

/**
 * A component to display the current status of the game, such as whose
 * turn it is or if there is a winner.
 *
 * @param {GameStatusProps} props The props for the component.
 * @returns {React.ReactElement} A div element displaying the game status.
 */
const GameStatus: React.FC<GameStatusProps> = ({ status }) => {
  return (
    <div className="my-6 text-center">
      {/*
        The `aria-live="polite"` attribute makes screen readers announce changes
        to the status message, improving accessibility.
      */}
      <h2 className="text-3xl font-extrabold text-gray-700 tracking-tight" aria-live="polite">
        {status}
      </h2>
    </div>
  );
};

export default GameStatus;
