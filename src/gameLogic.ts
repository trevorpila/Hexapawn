import { Move, Position } from './types';

export const checkWinner = (board: string[][]): 'W' | 'B' | null => {
  // Check if any white pawn reached the top row
  if (board[0].includes('W')) {
    return 'W';
  }

  // Check if any black pawn reached the bottom row
  if (board[2].includes('B')) {
    return 'B';
  }

  // Check if any player has no pieces left
  const whitePieces = board.flat().filter(cell => cell === 'W').length;
  const blackPieces = board.flat().filter(cell => cell === 'B').length;

  if (whitePieces === 0) return 'B';
  if (blackPieces === 0) return 'W';

  // Check if current player has no valid moves
  let whiteHasMoves = false;
  let blackHasMoves = false;

  // Check each piece for valid moves
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      if (board[row][col] === 'W') {
        if (getValidMoves({ row, col }, board).length > 0) {
          whiteHasMoves = true;
        }
      } else if (board[row][col] === 'B') {
        if (getValidMoves({ row, col }, board).length > 0) {
          blackHasMoves = true;
        }
      }
    }
  }

  // If a player has no valid moves, they lose
  if (!whiteHasMoves) return 'B';
  if (!blackHasMoves) return 'W';

  return null;
};

export const getValidMoves = (position: Position, board: string[][]): Move[] => {
  const piece = board[position.row][position.col];
  const moves: Move[] = [];
  const direction = piece === 'W' ? -1 : 1;

  // Forward move
  if (
    position.row + direction >= 0 &&
    position.row + direction < 3 &&
    board[position.row + direction][position.col] === '-'
  ) {
    moves.push({
      from: position,
      to: { row: position.row + direction, col: position.col }
    });
  }

  // Diagonal captures
  [-1, 1].forEach(offset => {
    if (
      position.row + direction >= 0 &&
      position.row + direction < 3 &&
      position.col + offset >= 0 &&
      position.col + offset < 3
    ) {
      const targetPiece = board[position.row + direction][position.col + offset];
      if (
        (piece === 'W' && targetPiece === 'B') ||
        (piece === 'B' && targetPiece === 'W')
      ) {
        moves.push({
          from: position,
          to: { row: position.row + direction, col: position.col + offset }
        });
      }
    }
  });

  return moves;
};

// Random AI (existing behavior)
export const makeAIMoveRandom = (board: string[][]): Move | null => {
  const possibleMoves: Move[] = [];

  // Collect all possible moves for black pieces
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      if (board[row][col] === 'B') {
        const moves = getValidMoves({ row, col }, board);
        possibleMoves.push(...moves);
      }
    }
  }

  if (possibleMoves.length === 0) return null;

  // Choose a random move from possible moves
  return possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
};

// Smart AI: simple minimax with full search (small search space for 3x3 board)
const evaluateBoard = (board: string[][]): number => {
  const winner = checkWinner(board);
  if (winner === 'B') return 100;
  if (winner === 'W') return -100;

  // heuristic: difference in piece count + advancement
  let score = 0;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const p = board[r][c];
      if (p === 'B') {
        score += 5 + r; // encourage advancing (higher row index)
      } else if (p === 'W') {
        score -= 5 + (2 - r);
      }
    }
  }
  return score;
};

const cloneBoard = (board: string[][]) => board.map(row => [...row]);

const minimax = (board: string[][], maximizing: boolean): { score: number; move: Move | null } => {
  const winner = checkWinner(board);
  if (winner || board.flat().filter(x => x !== '-').length === 0) {
    return { score: evaluateBoard(board), move: null };
  }

  const moves: Move[] = [];
  const player = maximizing ? 'B' : 'W';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (board[r][c] === player) {
        moves.push(...getValidMoves({ row: r, col: c }, board));
      }
    }
  }

  if (moves.length === 0) {
    return { score: evaluateBoard(board), move: null };
  }

  let bestScore = maximizing ? -Infinity : Infinity;
  let bestMove: Move | null = null;

  for (const m of moves) {
    const nb = cloneBoard(board);
    nb[m.to.row][m.to.col] = nb[m.from.row][m.from.col];
    nb[m.from.row][m.from.col] = '-';
    const result = minimax(nb, !maximizing);
    const sc = result.score;
    if (maximizing) {
      if (sc > bestScore) {
        bestScore = sc;
        bestMove = m;
      }
    } else {
      if (sc < bestScore) {
        bestScore = sc;
        bestMove = m;
      }
    }
  }

  return { score: bestScore, move: bestMove };
};

export const makeAIMoveSmart = (board: string[][]): Move | null => {
  const res = minimax(board, true);
  return res.move;
};

// Learning AI: frequency-based preferences stored in localStorage
const ML_KEY = 'hexapawn-ml';

const serializeMove = (m: Move) => `${m.from.row},${m.from.col}->${m.to.row},${m.to.col}`;
const serializeBoard = (board: string[][]) => board.map(r => r.join('')).join('|');

export const makeAIMoveLearning = (board: string[][], explore = 0.2): Move | null => {
  const possibleMoves: Move[] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      if (board[row][col] === 'B') {
        const moves = getValidMoves({ row, col }, board);
        possibleMoves.push(...moves);
      }
    }
  }
  if (possibleMoves.length === 0) return null;

  const boardKey = serializeBoard(board);
  let table: Record<string, Record<string, number>> = {};
  try {
    const raw = localStorage.getItem(ML_KEY);
    table = raw ? JSON.parse(raw) : {};
  } catch (e) {
    table = {};
  }

  const counts = table[boardKey] || {};

  // exploration
  if (Math.random() < explore) {
    const pick = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
    return pick;
  }

  // pick highest-scoring move from counts, fallback to random
  let best: Move | null = null;
  let bestScore = -Infinity;
  for (const m of possibleMoves) {
    const key = serializeMove(m);
    const sc = counts[key] ?? 0;
    if (sc > bestScore) {
      bestScore = sc;
      best = m;
    }
  }

  return best ?? possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
};

// helper to record learning outcome: pass board before move and move string
export const recordLearning = (board: string[][], move: Move, reward = 1) => {
  const boardKey = serializeBoard(board);
  const key = serializeMove(move);
  let table: Record<string, Record<string, number>> = {};
  try {
    const raw = localStorage.getItem(ML_KEY);
    table = raw ? JSON.parse(raw) : {};
  } catch (e) {
    table = {};
  }
  if (!table[boardKey]) table[boardKey] = {};
  table[boardKey][key] = (table[boardKey][key] ?? 0) + reward;
  try {
    localStorage.setItem(ML_KEY, JSON.stringify(table));
  } catch {}
};

// Return simple stats about the learning table
export const getLearningStats = () => {
  let table: Record<string, Record<string, number>> = {};
  try {
    const raw = localStorage.getItem(ML_KEY);
    table = raw ? JSON.parse(raw) : {};
  } catch (e) {
    table = {};
  }
  let totalMoves = 0;
  let boards = 0;
  for (const k in table) {
    boards++;
    totalMoves += Object.keys(table[k]).length;
  }
  return { boards, totalMoves };
};

export const clearLearningData = () => {
  try {
    localStorage.removeItem(ML_KEY);
  } catch (e) {}
};

export default makeAIMoveRandom;