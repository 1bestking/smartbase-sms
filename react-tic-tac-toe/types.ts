/**
 * Represents the two possible players in the game, denoted by 'X' and 'O'.
 * This type is used to identify which player occupies a square and to determine the winner.
 */
export type Player = 'X' | 'O';

/**
 * Represents the state of a single square on the board.
 * A square can hold a player's mark ('X' or 'O') or be empty (`null`).
 */
export type SquareValue = Player | null;
