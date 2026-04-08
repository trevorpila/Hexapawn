export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
}

export interface GameState {
  board: string[][];
  currentPlayer: 'W' | 'B';
  gameMode: 'menu' | 'AI' | '2P' | 'AI-learning' | 'AI-smart' | 'sandbox';
  selectedPiece: Position | null;
  validMoves: Move[];
  rotated: boolean;
  // wins counter: number of game wins per side
  wins?: { W: number; B: number };
  // winner of the current/last round
  winner?: 'W' | 'B' | null;
}