import React from 'react';

interface PawnProps {
  color: 'W' | 'B';
  size?: number; // px
}

const Pawn: React.FC<PawnProps> = ({ color, size = 72 }) => {
  const fillId = color === 'W' ? 'grad-white' : 'grad-black';
  const shadowColor = color === 'W' ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.6)';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={color === 'W' ? 'White pawn' : 'Black pawn'}
    >
      <defs>
        {/* Main body gradient */}
        <radialGradient id="grad-white" cx="35%" cy="25%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#f8f8f8" />
          <stop offset="70%" stopColor="#e8e8e8" />
          <stop offset="100%" stopColor="#d0d0d0" />
        </radialGradient>
        <radialGradient id="grad-black" cx="35%" cy="25%">
          <stop offset="0%" stopColor="#666" />
          <stop offset="40%" stopColor="#444" />
          <stop offset="70%" stopColor="#222" />
          <stop offset="100%" stopColor="#111" />
        </radialGradient>
        
        {/* Base rim gradient */}
        <linearGradient id="rim-white" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e0e0e0" />
          <stop offset="100%" stopColor="#b0b0b0" />
        </linearGradient>
        <linearGradient id="rim-black" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#444" />
          <stop offset="100%" stopColor="#000" />
        </linearGradient>

        {/* Multiple shadow effects for depth */}
        <filter id="soft-shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor={shadowColor} floodOpacity="0.6" />
          <feDropShadow dx="0" dy="1" stdDeviation="1" floodColor={shadowColor} floodOpacity="0.3" />
        </filter>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="50" cy="86" rx="30" ry="6" fill="black" opacity="0.18" />

      {/* Base rim */}
      <path
        d="M32,72c-2,0-4,2-4,4h44c0-2-2-4-4-4z"
        fill={`url(#rim-${color === 'W' ? 'white' : 'black'})`}
        filter="url(#soft-shadow)"
      />

      {/* Main pawn body with enhanced detail */}
      <g filter="url(#soft-shadow)">
        <path
          d="M62,28c0,6.6-5.4,12-12,12s-12-5.4-12-12s5.4-12,12-12S62,21.4,62,28z
             M28,72v-2c0-8,8-12,16-14v-4c-6-2-10-8-10-14c0-9.4,7.6-17,17-17s17,7.6,17,17c0,6-4,12-10,14v4
             c8,2,16,6,16,14v2z"
          fill={`url(#${fillId})`}
          stroke={color === 'W' ? '#999' : '#000'}
          strokeWidth={color === 'W' ? 0.8 : 1}
        />
      </g>

      {/* Surface highlights */}
      <ellipse 
        cx="42" cy="22" rx="6" ry="3" 
        fill="rgba(255,255,255,0.6)" 
        opacity={color === 'W' ? 0.8 : 0.2} 
      />
      <ellipse 
        cx="50" cy="40" rx="10" ry="1.5" 
        fill="rgba(255,255,255,0.3)" 
        opacity={color === 'W' ? 0.6 : 0.15} 
      />
    </svg>
  );
};

export default Pawn;
