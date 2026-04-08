import React from 'react';
import './GameMode.css';

interface GameModeProps {
  onSelectMode: (mode: 'AI' | '2P' | 'AI-learning' | 'AI-smart' | 'sandbox') => void;
  mlStats: { boards: number; totalMoves: number };
  onRefreshML: () => void;
  onClearML: () => void;
}

const GameMode: React.FC<GameModeProps> = ({ onSelectMode, mlStats, onRefreshML, onClearML }) => {
  return (
    <div className="game-mode">
      <h1>Lesedi Hexapawn</h1>
      <h2>Engineering & Innovation Lab</h2>
      
      <div className="mode-section">
        <h3>Practice Modes</h3>
        <button onClick={() => onSelectMode('2P')} className="mode-button">
          Local 2-Player Mode
          <span className="mode-description">Classic two-player gameplay</span>
        </button>
        <button onClick={() => onSelectMode('AI')} className="mode-button">
          Basic AI Challenge
          <span className="mode-description">Play against simple rule-based AI</span>
        </button>
      </div>

      <div className="mode-section">
        <h3>Engineering Modes</h3>
        <button onClick={() => onSelectMode('AI-learning')} className="mode-button special">
          Machine Learning Mode
          <span className="mode-description">AI learns from your moves and adapts its strategy</span>
        </button>
        <button onClick={() => onSelectMode('AI-smart')} className="mode-button special">
          Advanced Algorithm Mode
          <span className="mode-description">Challenge our optimized minimax AI with alpha-beta pruning</span>
        </button>
        <button onClick={() => onSelectMode('sandbox')} className="mode-button experiment">
          Innovation Sandbox
          <span className="mode-description">Design custom scenarios and test strategies</span>
        </button>
      </div>

      <div className="engineering-stats">
        <div className="stat">
          <span className="stat-label">Boards Known</span>
          <span className="stat-value">{mlStats.boards}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Moves Recorded</span>
          <span className="stat-value">{mlStats.totalMoves}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <button onClick={onRefreshML} className="mode-button" style={{ padding: '0.5rem 0.8rem' }}>Refresh ML Stats</button>
          <button onClick={onClearML} className="mode-button experiment" style={{ padding: '0.5rem 0.8rem' }}>Reset ML Data</button>
        </div>
      </div>
    </div>
  );
};

export default GameMode;