# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is a digital scorekeeping application for mini golf games. The project is in its initial development phase with the following planned features:
- Track scores for multiple players
- Support for different mini golf course layouts
- Game history and statistics
- Simple and intuitive interface

## Project Structure

The project follows this intended structure:
- `src/` - Source code for the application
- `tests/` - Test files for unit and integration testing
- `docs/` - Project documentation
- `assets/` - Static assets (images, icons, etc.)

## Development Commands

This is a vanilla HTML/CSS/JavaScript web application that runs directly in the browser:

### Running the Application:
```bash
# Open the app directly in a web browser
start index.html                 # Windows
open index.html                  # macOS  
xdg-open index.html             # Linux

# Or serve via a simple HTTP server
python -m http.server 8000      # Python 3
python -m SimpleHTTPServer 8000 # Python 2
npx http-server .               # Node.js
php -S localhost:8000           # PHP
```

### Development Tasks:
```bash
# No build process required - edit files directly
# Files to modify:
# - src/index.html (UI structure)
# - src/app.js (game logic)
# - src/styles.css (styling)

# For testing, you can run a local server and open:
# http://localhost:8000
```

## Architecture

This scorekeeper application implements:

1. **MiniGolfScorekeeper Class**: Main application class that manages all game logic
2. **Game State Management**: Tracks current game, hole, and player scores in memory
3. **Local Storage Persistence**: Saves/loads games using browser localStorage
4. **Screen-based Navigation**: Setup, Game, and History screens with bottom navigation
5. **Real-time Score Calculation**: Updates totals as scores are entered
6. **Mobile-first Design**: Responsive CSS optimized for touch devices

## Key Components (Implemented)

- **Game State Manager**: `MiniGolfScorekeeper` class manages current game state
- **Score Tracking**: Real-time score input with automatic total calculation
- **Data Persistence**: localStorage for saving/loading games and history
- **Responsive UI**: Mobile-optimized scorecard, player setup, and navigation
- **Game History**: View completed games with winner highlighting

## Testing Strategy

- Unit tests for core scoring logic and game state management
- Integration tests for data persistence and retrieval
- UI tests for user interactions and score input workflows
- End-to-end tests for complete game scenarios

## Features

- **Multi-player Support**: Up to 6 players per game
- **Flexible Course Options**: 9, 18, or custom holes (1-50)
- **Game Persistence**: Save and resume games
- **Score History**: Track completed games with rankings
- **Mobile Optimized**: Touch-friendly interface for outdoor use
- **Offline Ready**: Works without internet connection
- **Progressive Scoring**: Navigate between holes and track running totals

## Usage

1. **Setup**: Enter player names and select 9, 18, or custom number of holes
2. **Play**: Navigate hole-by-hole entering scores (1-12 strokes)
3. **Save**: Games automatically saved and can be resumed later
4. **Finish**: View final rankings and save to history
5. **History**: Browse past games and see winners

## File Structure

- `index.html` - Root redirect to app
- `src/index.html` - Main application HTML
- `src/app.js` - Core JavaScript logic (MiniGolfScorekeeper class)
- `src/styles.css` - Mobile-first responsive CSS
- Local storage used for persistence (no backend required)
