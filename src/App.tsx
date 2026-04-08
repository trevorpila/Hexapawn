import React, { useState, useRef, useEffect } from 'react';
import Board from './components/Board';
import GameMode from './components/GameMode';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { GameState, Move, Position } from './types';
import { checkWinner, getValidMoves, makeAIMoveRandom, makeAIMoveSmart, makeAIMoveLearning, recordLearning, getLearningStats, clearLearningData } from './gameLogic';

const createGameState = (state: Partial<GameState>, currentState: GameState): GameState => {
  return {
    ...currentState,
    ...state
  };
};

// Load wins from localStorage if available
const loadSavedWins = (): { W: number; B: number } => {
  const saved = localStorage.getItem('hexapawn-wins');
  return saved ? JSON.parse(saved) : { W: 0, B: 0 };
};

// Save wins to localStorage
const saveWins = (wins: { W: number; B: number }) => {
  localStorage.setItem('hexapawn-wins', JSON.stringify(wins));
};

const App: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [animMove, setAnimMove] = useState<null | {
    pawn: 'W' | 'B';
    left: number;
    top: number;
    dx: number;
    dy: number;
    rotating?: boolean;
  }>(null);

  const [gameState, setGameState] = useState<GameState>({
    board: [
      ['B', 'B', 'B'],
      ['-', '-', '-'],
      ['W', 'W', 'W']
    ],
    currentPlayer: 'W',
    gameMode: 'menu',
    selectedPiece: null,
    validMoves: [],
    rotated: false,
    wins: loadSavedWins(),
    winner: null
  });

  // For AI-learning mode: track moves (board before move + move) so we can record outcome
  const [aiLearningHistory, setAiLearningHistory] = useState<Array<{ board: string[][]; move: Move }>>([]);
  const [mlStats, setMlStats] = useState<{ boards: number; totalMoves: number }>({ boards: 0, totalMoves: 0 });

  const refreshMlStats = () => {
    try {
      setMlStats(getLearningStats());
    } catch (e) {
      setMlStats({ boards: 0, totalMoves: 0 });
    }
  };

  const clearMl = () => {
    try {
      clearLearningData();
    } catch (e) {}
    setAiLearningHistory([]);
    refreshMlStats();
  };

  useEffect(() => {
    // refresh ML stats on mount
    refreshMlStats();
  }, []);

  const handleCellClick = (position: Position) => {
    if (gameState.gameMode === 'menu') return;
    // Sandbox: toggle pieces directly
    if (gameState.gameMode === 'sandbox') {
      const newBoard = [...gameState.board.map(r => [...r])];
      const cur = newBoard[position.row][position.col];
      // cycle: '-' -> 'W' -> 'B' -> '-'
      newBoard[position.row][position.col] = cur === '-' ? 'W' : cur === 'W' ? 'B' : '-';
      setGameState(createGameState({ board: newBoard }, gameState));
      return;
    }
    if (animMove) return; // block input while animating
    
    const { board, currentPlayer, selectedPiece, validMoves } = gameState;
    const currentPiece = board[position.row][position.col];

    // If no piece is selected and the clicked cell contains current player's piece
    if (!selectedPiece && currentPiece === currentPlayer) {
      const moves = getValidMoves(position, board);
      setGameState(createGameState({
        selectedPiece: position,
        validMoves: moves
      }, gameState));
      return;
    }

    // If a piece is selected and the clicked cell is a valid move
    if (selectedPiece && validMoves.some((move: Move) => 
      move.to.row === position.row && move.to.col === position.col
    )) {
      // start animated move from selectedPiece -> position
      const from = selectedPiece;
      const to = position;

      const fromEl = document.querySelector(`[data-cell="${from.row}-${from.col}"]`) as HTMLElement | null;
      const toEl = document.querySelector(`[data-cell="${to.row}-${to.col}"]`) as HTMLElement | null;
      const containerRect = containerRef.current?.getBoundingClientRect();

    if (fromEl && toEl && containerRect) {
        const pawnSize = 64;
        const fromRect = fromEl.getBoundingClientRect();
        const toRect = toEl.getBoundingClientRect();
        const startLeft = fromRect.left + fromRect.width / 2 - pawnSize / 2 - containerRect.left;
        const startTop = fromRect.top + fromRect.height / 2 - pawnSize / 2 - containerRect.top;
        const endLeft = toRect.left + toRect.width / 2 - pawnSize / 2 - containerRect.left;
        const endTop = toRect.top + toRect.height / 2 - pawnSize / 2 - containerRect.top;

        // start with zero translation so CSS transition can animate
        setAnimMove({ pawn: currentPlayer, left: startLeft, top: startTop, dx: 0, dy: 0 });
        // trigger the translation on next tick
        window.setTimeout(() => {
          setAnimMove({ pawn: currentPlayer, left: startLeft, top: startTop, dx: endLeft - startLeft, dy: endTop - startTop });
        }, 20);

        // after animation, apply the move to the board
        window.setTimeout(() => {
          const newBoard = [...board.map((row: string[]) => [...row])];
          newBoard[position.row][position.col] = currentPlayer;
          newBoard[selectedPiece.row][selectedPiece.col] = '-';
          const nextPlayer: 'W' | 'B' = currentPlayer === 'W' ? 'B' : 'W';
          const winner = checkWinner(newBoard);

          // prepare new state
          let newState = createGameState({
            board: newBoard,
            currentPlayer: nextPlayer,
            selectedPiece: null,
            validMoves: [],
            rotated: gameState.gameMode === '2P' ? !gameState.rotated : false,
            winner: null,
            wins: gameState.wins ?? { W: 0, B: 0 }
          }, gameState);

          // if this move produced a winner, increment wins and set winner
          if (winner) {
            const wins = { ...(gameState.wins ?? { W: 0, B: 0 }) };
            wins[winner] = (wins[winner] ?? 0) + 1;
            saveWins(wins);
            newState = createGameState({ ...newState, winner, wins }, newState);
            setGameState(newState);
            setAnimMove(null);
            return;
          }

          // If playing vs AI (various AI modes) and it's AI's turn, make AI move
          if ((gameState.gameMode === 'AI' || gameState.gameMode === 'AI-learning' || gameState.gameMode === 'AI-smart') && nextPlayer === 'B') {
            // pick AI according to selected mode
            let aiMove: Move | null = null;
            if (gameState.gameMode === 'AI-smart') {
              aiMove = makeAIMoveSmart(newBoard);
            } else if (gameState.gameMode === 'AI-learning') {
              aiMove = makeAIMoveLearning(newBoard);
            } else {
              aiMove = makeAIMoveRandom(newBoard);
            }

            if (aiMove) {
              // record history if learning
              if (gameState.gameMode === 'AI-learning') {
                setAiLearningHistory(history => [...history, { board: newBoard.map(r => [...r]), move: aiMove! }]);
              }

              // Try to animate AI move. If we can find DOM elements, animate; otherwise apply immediately
              const aiFromEl = document.querySelector(`[data-cell="${aiMove.from.row}-${aiMove.from.col}"]`) as HTMLElement | null;
              const aiToEl = document.querySelector(`[data-cell="${aiMove.to.row}-${aiMove.to.col}"]`) as HTMLElement | null;
              if (aiFromEl && aiToEl && containerRect) {
                const pawnSize = 64;
                const fromRect = aiFromEl.getBoundingClientRect();
                const toRect = aiToEl.getBoundingClientRect();
                const startLeft = fromRect.left + fromRect.width / 2 - pawnSize / 2 - containerRect.left;
                const startTop = fromRect.top + fromRect.height / 2 - pawnSize / 2 - containerRect.top;
                const endLeft = toRect.left + toRect.width / 2 - pawnSize / 2 - containerRect.left;
                const endTop = toRect.top + toRect.height / 2 - pawnSize / 2 - containerRect.top;

                // set overlay to AI pawn and animate
                setAnimMove({ pawn: 'B', left: startLeft, top: startTop, dx: 0, dy: 0 });
                window.setTimeout(() => {
                  setAnimMove({ pawn: 'B', left: startLeft, top: startTop, dx: endLeft - startLeft, dy: endTop - startTop });
                }, 20);

                // apply AI move after its animation
                window.setTimeout(() => {
                  newBoard[aiMove!.to.row][aiMove!.to.col] = 'B';
                  newBoard[aiMove!.from.row][aiMove!.from.col] = '-';
                  const winnerAfterAI = checkWinner(newBoard);
                  if (winnerAfterAI) {
                    const wins = { ...(gameState.wins ?? { W: 0, B: 0 }) };
                    wins[winnerAfterAI] = (wins[winnerAfterAI] ?? 0) + 1;
                    saveWins(wins);
                    newState = createGameState({ board: newBoard, currentPlayer: 'W', winner: winnerAfterAI, wins }, newState);
                    setGameState(newState);

                    // learning crediting: scale rewards so later moves get larger magnitude
                    if (gameState.gameMode === 'AI-learning') {
                      aiLearningHistory.forEach((h, idx) => recordLearning(h.board, h.move, winnerAfterAI === 'B' ? idx + 1 : -(idx + 1)));
                      setAiLearningHistory([]);
                      refreshMlStats();
                    }

                    setAnimMove(null);
                    return;
                  }

                  newState = createGameState({ board: newBoard, currentPlayer: 'W' }, newState);
                  setGameState(newState);
                  setAnimMove(null);
                }, 440);
              } else {
                // fallback: apply immediately
                newBoard[aiMove.to.row][aiMove.to.col] = 'B';
                newBoard[aiMove.from.row][aiMove.from.col] = '-';
                const winnerAfterAI = checkWinner(newBoard);
                if (winnerAfterAI) {
                  const wins = { ...(gameState.wins ?? { W: 0, B: 0 }) };
                  wins[winnerAfterAI] = (wins[winnerAfterAI] ?? 0) + 1;
                  saveWins(wins);
                  newState = createGameState({ board: newBoard, currentPlayer: 'W', winner: winnerAfterAI, wins }, newState);
                  setGameState(newState);

                  if (gameState.gameMode === 'AI-learning') {
                    aiLearningHistory.forEach((h, idx) => recordLearning(h.board, h.move, winnerAfterAI === 'B' ? idx + 1 : -(idx + 1)));
                    setAiLearningHistory([]);
                    refreshMlStats();
                  }

                  setAnimMove(null);
                  return;
                }
                newState = createGameState({ board: newBoard, currentPlayer: 'W' }, newState);
              }
            }
          }

          setGameState(newState);
          setAnimMove(null);
        }, 440);
      } else {
        // fallback: apply move immediately if we can't animate
        const newBoard = [...board.map((row: string[]) => [...row])];
        newBoard[position.row][position.col] = currentPlayer;
        newBoard[selectedPiece.row][selectedPiece.col] = '-';

        const nextPlayer: 'W' | 'B' = currentPlayer === 'W' ? 'B' : 'W';
        const winner = checkWinner(newBoard);

        let newState = createGameState({
          board: newBoard,
          currentPlayer: nextPlayer,
          selectedPiece: null,
          validMoves: [],
          rotated: gameState.gameMode === '2P' ? !gameState.rotated : false,
          winner: null,
          wins: gameState.wins ?? { W: 0, B: 0 }
        }, gameState);

        if (winner) {
          const wins = { ...(gameState.wins ?? { W: 0, B: 0 }) };
          wins[winner] = (wins[winner] ?? 0) + 1;
          saveWins(wins);
          newState = createGameState({ ...newState, winner, wins }, newState);
          setGameState(newState);
          return;
        }

        if ((gameState.gameMode === 'AI' || gameState.gameMode === 'AI-learning' || gameState.gameMode === 'AI-smart') && nextPlayer === 'B') {
          let aiMove: Move | null = null;
          if (gameState.gameMode === 'AI-smart') {
            aiMove = makeAIMoveSmart(newBoard);
          } else if (gameState.gameMode === 'AI-learning') {
            aiMove = makeAIMoveLearning(newBoard);
          } else {
            aiMove = makeAIMoveRandom(newBoard);
          }

          if (aiMove) {
            if (gameState.gameMode === 'AI-learning') {
              setAiLearningHistory(history => [...history, { board: newBoard.map(r => [...r]), move: aiMove! }]);
            }

            newBoard[aiMove.to.row][aiMove.to.col] = 'B';
            newBoard[aiMove.from.row][aiMove.from.col] = '-';
            const winnerAfterAI = checkWinner(newBoard);
            if (winnerAfterAI) {
              const wins = { ...(gameState.wins ?? { W: 0, B: 0 }) };
              wins[winnerAfterAI] = (wins[winnerAfterAI] ?? 0) + 1;
              saveWins(wins);
              newState = createGameState({ board: newBoard, currentPlayer: 'W', winner: winnerAfterAI, wins }, newState);
              setGameState(newState);

              if (gameState.gameMode === 'AI-learning') {
                const reward = winnerAfterAI === 'B' ? 1 : -1;
                aiLearningHistory.forEach(h => recordLearning(h.board, h.move, reward));
                setAiLearningHistory([]);
              }

              return;
            }
            newState = createGameState({ board: newBoard, currentPlayer: 'W' }, newState);
          }
        }

        setGameState(newState);
      }

      return;
    }

    // Deselect the piece if clicking on an invalid move
    setGameState(createGameState({
      selectedPiece: null,
      validMoves: []
    }, gameState));
  };

  const startGame = (mode: 'AI' | '2P' | 'AI-learning' | 'AI-smart' | 'sandbox') => {
    setGameState(createGameState({
      gameMode: mode,
      board: [
        ['B', 'B', 'B'],
        ['-', '-', '-'],
        ['W', 'W', 'W']
      ],
      currentPlayer: 'W',
      selectedPiece: null,
      validMoves: [],
      rotated: false
    }, gameState));
  };

  const playAgain = () => {
    setGameState(createGameState({
      board: [
        ['B', 'B', 'B'],
        ['-', '-', '-'],
        ['W', 'W', 'W']
      ],
      currentPlayer: 'W',
      selectedPiece: null,
      validMoves: [],
      rotated: false,
      winner: null
    }, gameState));
  };

  const resetWins = () => {
    const newWins = { W: 0, B: 0 };
    saveWins(newWins);
    setGameState(createGameState({ wins: newWins }, gameState));
  };

  return (
    <div className="game-container" ref={el => (containerRef.current = el)}>
      <header className="app-header">
        <h1 className="title">Hexapawn</h1>
        <div className="scoreboard">
          <div className="score white">
            <div className="dot white-dot" />
            <div className="label">White</div>
            <div className="value">{gameState.wins?.W ?? 0}</div>
          </div>
          <div className="score black">
            <div className="dot black-dot" />
            <div className="label">Black</div>
            <div className="value">{gameState.wins?.B ?? 0}</div>
          </div>
          <div className="score-controls">
            <button className="muted" onClick={resetWins}>Reset Wins</button>
          </div>
        </div>
      </header>
      {gameState.gameMode === 'menu' ? (
        <GameMode onSelectMode={startGame} mlStats={mlStats} onRefreshML={refreshMlStats} onClearML={clearMl} />
      ) : (
        <>
          <div className="status">
            Current Player: {gameState.currentPlayer === 'W' ? 'White' : 'Black'}
          </div>
          <Board
            board={gameState.board}
            rotated={gameState.rotated}
            validMoves={gameState.validMoves}
            onCellClick={handleCellClick}
          />
          {animMove && (
            <div
              className="move-overlay"
              style={{
                left: animMove.left,
                top: animMove.top,
                transform: `translate(${animMove.dx}px, ${animMove.dy}px)`
              }}
            >
              {/* render pawn being animated */}
              {/* use Pawn component directly to match visuals */}
              {/* lazy import would be fine but keep it simple */}
              <div style={{ width: 64, height: 64 }}>
                {/* inline Pawn via img component to avoid circular imports */}
                {/* import Pawn here would be fine; keep as simple colored circle if necessary */}
                {/* We'll render a small SVG inline */}
                {animMove.pawn === 'W' ? (
                  <svg width="64" height="64" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <radialGradient id="a" cx="35%" cy="25%"><stop offset="0%" stopColor="#fff"/><stop offset="60%" stopColor="#f0f0f0"/><stop offset="100%" stopColor="#cfcfcf"/></radialGradient>
                    </defs>
                    <path d="M62,28c0,6.6-5.4,12-12,12s-12-5.4-12-12s5.4-12,12-12S62,21.4,62,28z M28,72c0-10,8-14,16-16v-4c-6-2-10-8-10-14c0-9.4,7.6-17,17-17s17,7.6,17,17c0,6-4,12-10,14v4c8,2,16,6,16,16c0,2-2,4-4,4H32C30,76,28,74,28,72z" fill="url(#a)" stroke="#999" strokeWidth="0.8"/>
                  </svg>
                ) : (
                  <svg width="64" height="64" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <radialGradient id="b" cx="35%" cy="25%"><stop offset="0%" stopColor="#666"/><stop offset="60%" stopColor="#333"/><stop offset="100%" stopColor="#111"/></radialGradient>
                    </defs>
                    <path d="M62,28c0,6.6-5.4,12-12,12s-12-5.4-12-12s5.4-12,12-12S62,21.4,62,28z M28,72c0-10,8-14,16-16v-4c-6-2-10-8-10-14c0-9.4,7.6-17,17-17s17,7.6,17,17c0,6-4,12-10,14v4c8,2,16,6,16,16c0,2-2,4-4,4H32C30,76,28,74,28,72z" fill="url(#b)" stroke="#000" strokeWidth="1"/>
                  </svg>
                )}
              </div>
            </div>
          )}
          <button onClick={() => setGameState({ ...gameState, gameMode: 'menu' })}>
            Back to Menu
          </button>
        </>
      )}
      {/* bind ML control buttons (they exist in GameMode) */}
      <script>
      {`(function(){
        const refresh = () => {
          try{ const s = ${JSON.stringify(getLearningStats())}; }catch(e){}
        };
      })()`}
      </script>
      {gameState.winner && (
        <div className="winner-overlay">
          <div className="winner-card">
            <h2>{gameState.winner === 'W' ? 'White wins!' : 'Black wins!'}</h2>
            <div className="winner-actions">
              <button onClick={playAgain}>Play again</button>
              <button onClick={() => setGameState({ ...gameState, gameMode: 'menu', winner: null })}>Back to Menu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;