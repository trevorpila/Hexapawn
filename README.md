# Hexapawn

A modern React/TypeScript implementation of the classic Hexapawn game, featuring multiple AI difficulty levels and machine learning capabilities.

## 🎯 About Hexapawn

Hexapawn is a simplified chess variant played on a 3×3 board with three pawns per player. The objective is to either advance a pawn to the opponent's back rank or capture all opponent pawns. Despite its simplicity, Hexapawn demonstrates interesting strategic depth and serves as an excellent platform for AI experimentation.

## ✨ Features

### Game Modes
- **Local 2-Player Mode**: Classic two-player gameplay
- **Basic AI Challenge**: Play against simple rule-based AI
- **Machine Learning Mode**: AI learns from your moves and adapts its strategy
- **Advanced Algorithm Mode**: Challenge our optimized minimax AI with alpha-beta pruning
- **Innovation Sandbox**: Design custom scenarios and test strategies

### Technical Features
- Real-time move validation
- Win/loss tracking with persistent storage
- Machine learning statistics display
- Responsive design with smooth animations
- TypeScript for type safety

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-username/hexapawn.git
cd hexapawn
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The game will open in your browser at `http://localhost:3000`.

### Building for Production

```bash
npm run build
```

## 🎮 How to Play

### Basic Rules
1. **Setup**: Each player starts with 3 pawns on their back rank
2. **Movement**: Pawns move forward one square (diagonally to capture)
3. **Objective**: Advance a pawn to the opponent's back rank or capture all opponent pawns
4. **Special Rule**: If a player cannot make a legal move, they lose

### Controls
- Click on a pawn to select it
- Click on a highlighted square to move
- The board rotates to keep your perspective correct

## 🧠 AI Implementation

### Basic AI
Uses simple heuristics to make random valid moves.

### Machine Learning AI
Implements reinforcement learning where the AI learns from game outcomes and adapts its strategy over time.

### Advanced AI
Uses minimax algorithm with alpha-beta pruning for optimal play.

## 🛠️ Technologies Used

- **React 18** - UI framework
- **TypeScript** - Type safety
- **CSS3** - Styling and animations
- **Local Storage** - Persistent win tracking

## 📊 Project Structure

```
src/
├── components/
│   ├── Board.tsx       # Game board component
│   ├── GameMode.tsx    # Mode selection interface
│   ├── Pawn.tsx        # Pawn piece component
│   └── ...
├── gameLogic.ts        # Core game logic and AI
├── types.ts           # TypeScript type definitions
├── App.tsx           # Main application component
└── index.tsx         # Application entry point
```

## 🤝 Contributing

This project is developed by the Lesedi (Engineering & Innovation Lab) team. Contributions are welcome!

### Development Guidelines
1. Use TypeScript for all new code
2. Follow React best practices
3. Add tests for new features
4. Update documentation as needed

## 📄 License

This project is private and proprietary to Lesedi.

## 🙏 Acknowledgments

- Inspired by the classic Hexapawn game
- Developed as part of engineering education initiatives
- Thanks to the React and TypeScript communities