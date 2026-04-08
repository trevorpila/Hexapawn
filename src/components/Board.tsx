import React from 'react';
import { Move, Position } from '../types';
import Pawn from './Pawn';

interface BoardProps {
  board: string[][];
  rotated: boolean;
  validMoves: Move[];
  onCellClick: (position: Position) => void;
}

const Board: React.FC<BoardProps> = ({ board, rotated, validMoves, onCellClick }) => {
  const isValidMove = (row: number, col: number) => {
    return validMoves.some((move: Move) => move.to.row === row && move.to.col === col);
  };

  return (
    <div className="board-wrapper">
      <div
        className="board"
        style={{ transform: rotated ? 'rotate(180deg)' : 'none' }}
      >
        {board.map((row, rowIndex) => (
          row.map((cell, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              data-cell={`${rowIndex}-${colIndex}`}
              className={`cell ${isValidMove(rowIndex, colIndex) ? 'valid-move' : ''}`}
              onClick={() => onCellClick({ row: rowIndex, col: colIndex })}
              style={{ transform: rotated ? 'rotate(180deg)' : 'none' }}
            >
              {cell !== '-' && (
                <div className={`pawn ${cell === 'B' ? 'black' : 'white'}`}>
                  <Pawn color={cell === 'B' ? 'B' : 'W'} size={64} />
                </div>
              )}
            </div>
          ))
        ))}
      </div>
    </div>
  );
};

export default Board;