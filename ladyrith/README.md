# JavaScript Labyrinth game, broken down by its HTML, CSS, and JavaScript components

index.html (Structure)
This file sets up the basic layout and content of the game.

Game Canvas: Defines two 
canvas elements: one for the main game view (mazeCanvas) and another smaller one for the mini-map (miniMapCanvas).
UI Elements: Includes a heading, a div for displaying game information (like the timer and messages), and a "Restart Game" button.
Start Screen Overlay: Contains a modal (start-screen-overlay) with game instructions and a "Start Game" button, visible before gameplay begins.
External Files: Links to style.css for styling and script.js for game logic.
style.css (Presentation)
This file controls the visual appearance and layout of the game.

Overall Styling: Sets a dark background, uses a pixelated font (Press Start 2P), and centers all content.
Canvas Styling: Styles the game canvases with darker backgrounds, prominent borders, and subtle box shadows.
UI Element Styling: Defines the appearance of the game information display, and the "Restart" and "Start" buttons, including hover and active states for interactivity.
Mini-Map Styling: Positions the mini-map canvas in the bottom-right corner, gives it a semi-transparent background, and a border.
Start Screen Styling: Styles the modal overlay to cover the entire screen with a dark, semi-transparent background, and centers the instruction content with its own background, border, and shadow.
Timer Highlight: Includes a timer-red class to change the timer's color when it's low.
script.js (Logic)
This file contains all the game's interactive and functional components.

Game Setup: Initializes constants for cell size, maze dimensions, view radius, and game time.
Classes (Cell, Maze, Player):
Cell: Represents a single cell in the maze with its walls and visited status.
Maze: Manages maze generation (using a recursive backtracking algorithm), and drawing the main view and the mini-map.
Player: Handles player position, smooth movement animation, and drawing.
Game State Management: Variables track if the game is running, won, time left, and animation frame IDs.
Initialization (initGame, startGame): initGame prepares the maze and shows the start screen. startGame begins the actual gameplay, hiding the start screen, starting the timer, and initiating the game loop.
Timer: A countdown timer (startTimer) updates the game-info display every second, leading to a "Game Over" if time expires.
Game Loop (gameLoop): Uses requestAnimationFrame for smooth animations. It updates player position, redraws the maze and player, and checks for win/lose conditions continuously.
Drawing Logic (drawGame): Orchestrates drawing the visible maze area, the goal, the player on the main canvas, and the entire maze with player/goal on the mini-map.
Event Listeners: Responds to arrow key presses for player movement (checking for walls) and button clicks for starting/restarting the game.
Game Over (gameOver): Displays appropriate messages for winning or losing (time out), stops the timer and animation, and re-enables the restart button.
