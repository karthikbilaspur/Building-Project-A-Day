const mazeCanvas = document.getElementById('mazeCanvas');
const mazeCtx = mazeCanvas.getContext('2d');
const miniMapCanvas = document.getElementById('miniMapCanvas');
const miniMapCtx = miniMapCanvas.getContext('2d');
const gameInfo = document.getElementById('game-info');
const restartButton = document.getElementById('restartButton');
const startScreenOverlay = document.getElementById('start-screen-overlay');
const startButton = document.getElementById('startButton');

const CELL_SIZE = 30;
const MAZE_WIDTH = 25;
const MAZE_HEIGHT = 25;
const VIEW_RADIUS = 3;
const INITIAL_TIME_SECONDS = 90; // 1.5 minutes

mazeCanvas.width = (VIEW_RADIUS * 2 + 1) * CELL_SIZE;
mazeCanvas.height = (VIEW_RADIUS * 2 + 1) * CELL_SIZE;

const MINIMAP_CELL_SIZE = 4; // Smaller cells for mini-map
miniMapCanvas.width = MAZE_WIDTH * MINIMAP_CELL_SIZE;
miniMapCanvas.height = MAZE_HEIGHT * MINIMAP_CELL_SIZE;

// --- Cell Class ---
class Cell {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.walls = { top: true, right: true, bottom: true, left: true };
        this.visited = false;
    }
}

// --- Maze Class ---
class Maze {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.grid = [];
        this.generate();
    }

    // Fisher-Yates shuffle
    static shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    generate() {
        this.grid = []; // Reset grid for new maze
        for (let y = 0; y < this.height; y++) {
            this.grid[y] = [];
            for (let x = 0; x < this.width; x++) {
                this.grid[y][x] = new Cell(x, y);
            }
        }

        // Recursive Backtracking algorithm
        const carvePassagesFrom = (cx, cy) => {
            this.grid[cy][cx].visited = true;

            const directions = Maze.shuffle([
                { dx: 0, dy: -1, wall: 'top', opposite: 'bottom' }, // Up
                { dx: 1, dy: 0, wall: 'right', opposite: 'left' }, // Right
                { dx: 0, dy: 1, wall: 'bottom', opposite: 'top' }, // Down
                { dx: -1, dy: 0, wall: 'left', opposite: 'right' } // Left
            ]);

            for (const dir of directions) {
                const nx = cx + dir.dx;
                const ny = cy + dir.dy;

                if (nx >= 0 && nx < this.width && ny >= 0 && ny < this.height &&!this.grid[ny][nx].visited) {
                    this.grid[cy][cx].walls[dir.wall] = false;
                    this.grid[ny][nx].walls[dir.opposite] = false;
                    carvePassagesFrom(nx, ny);
                }
            }
        };
        carvePassagesFrom(0, 0);
    }

    // Draw visible portion of the maze on the main canvas
    draw(ctx, playerX, playerY, cellSize) {
        ctx.clearRect(0, 0, mazeCanvas.width, mazeCanvas.height);

        const startCellX = Math.max(0, Math.floor(playerX) - VIEW_RADIUS);
        const endCellX = Math.min(this.width - 1, Math.floor(playerX) + VIEW_RADIUS);
        const startCellY = Math.max(0, Math.floor(playerY) - VIEW_RADIUS);
        const endCellY = Math.min(this.height - 1, Math.floor(playerY) + VIEW_RADIUS);

        for (let y = startCellY; y <= endCellY; y++) {
            for (let x = startCellX; x <= endCellX; x++) {
                const cell = this.grid[y][x];
                const drawX = (x - startCellX) * cellSize;
                const drawY = (y - startCellY) * cellSize;

                ctx.strokeStyle = '#9258ff'; // Wall color
                ctx.lineWidth = 2;

                if (cell.walls.top) {
                    ctx.beginPath();
                    ctx.moveTo(drawX, drawY);
                    ctx.lineTo(drawX + cellSize, drawY);
                    ctx.stroke();
                }
                if (cell.walls.right) {
                    ctx.beginPath();
                    ctx.moveTo(drawX + cellSize, drawY);
                    ctx.lineTo(drawX + cellSize, drawY + cellSize);
                    ctx.stroke();
                }
                if (cell.walls.bottom) {
                    ctx.beginPath();
                    ctx.moveTo(drawX + cellSize, drawY + cellSize);
                    ctx.lineTo(drawX, drawY + cellSize);
                    ctx.stroke();
                }
                if (cell.walls.left) {
                    ctx.beginPath();
                    ctx.moveTo(drawX, drawY + cellSize);
                    ctx.lineTo(drawX, drawY);
                    ctx.stroke();
                }
            }
        }
    }

    // Draw full maze on mini-map canvas
    drawMiniMap(ctx, playerX, playerY, endX, endY, miniMapCellSize) {
        ctx.clearRect(0, 0, miniMapCanvas.width, miniMapCanvas.height);
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const cell = this.grid[y][x];
                const drawX = x * miniMapCellSize;
                const drawY = y * miniMapCellSize;

                ctx.strokeStyle = '#3a3a5a'; // Mini-map wall color
                ctx.lineWidth = 1;

                if (cell.walls.top) {
                    ctx.beginPath();
                    ctx.moveTo(drawX, drawY);
                    ctx.lineTo(drawX + miniMapCellSize, drawY);
                    ctx.stroke();
                }
                if (cell.walls.right) {
                    ctx.beginPath();
                    ctx.moveTo(drawX + miniMapCellSize, drawY);
                    ctx.lineTo(drawX + miniMapCellSize, drawY + miniMapCellSize);
                    ctx.stroke();
                }
                if (cell.walls.bottom) {
                    ctx.beginPath();
                    ctx.moveTo(drawX + miniMapCellSize, drawY + miniMapCellSize);
                    ctx.lineTo(drawX, drawY + miniMapCellSize);
                    ctx.stroke();
                }
                if (cell.walls.left) {
                    ctx.beginPath();
                    ctx.moveTo(drawX, drawY + miniMapCellSize);
                    ctx.lineTo(drawX, drawY);
                    ctx.stroke();
                }

                // Draw visited cells (optional, for debugging or visual flair)
                // if (cell.visited) {
                // ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
                // ctx.fillRect(drawX, drawY, miniMapCellSize, miniMapCellSize);
                // }
            }
        }
        // Draw end point on mini-map
        ctx.fillStyle = '#ffb86c';
        ctx.fillRect(endX * miniMapCellSize + miniMapCellSize / 4,
                     endY * miniMapCellSize + miniMapCellSize / 4,
                     miniMapCellSize / 2, miniMapCellSize / 2);

        // Draw player on mini-map
        ctx.fillStyle = '#61dafb';
        ctx.beginPath();
        ctx.arc(playerX * miniMapCellSize + miniMapCellSize / 2,
                playerY * miniMapCellSize + miniMapCellSize / 2,
                miniMapCellSize / 2 - 1, 0, Math.PI * 2);
        ctx.fill();
    }
}

// --- Player Class ---
class Player {
    constructor(startX, startY, cellSize, maze) {
        this.x = startX;
        this.y = startY;
        this.targetX = startX;
        this.targetY = startY;
        this.cellSize = cellSize;
        this.maze = maze;
        this.speed = 0.15;
        this.moving = false;
    }

    update() {
        if (this.moving) {
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;

            if (Math.abs(dx) < this.speed * 2 && Math.abs(dy) < this.speed * 2) { // Allow a bit of leeway for float comparison
                this.x = this.targetX;
                this.y = this.targetY;
                this.moving = false;
            } else {
                this.x += dx * this.speed;
                this.y += dy * this.speed;
            }
        }
    }

    move(dx, dy) {
        if (this.moving) return false;

        const currentCell = this.maze.grid[Math.round(this.y)][Math.round(this.x)];
        let newTargetX = Math.round(this.targetX);
        let newTargetY = Math.round(this.targetY);

        if (dx === 0 && dy === -1 &&!currentCell.walls.top) newTargetY--;
        else if (dx === 0 && dy === 1 &&!currentCell.walls.bottom) newTargetY++;
        else if (dx === -1 && dy === 0 &&!currentCell.walls.left) newTargetX--;
        else if (dx === 1 && dy === 0 &&!currentCell.walls.right) newTargetX++;
        else return false;

        if (newTargetX!== Math.round(this.targetX) || newTargetY!== Math.round(this.targetY)) {
            this.targetX = newTargetX;
            this.targetY = newTargetY;
            this.moving = true;
            return true;
        }
        return false;
    }

    draw(ctx, offsetX, offsetY) {
        const drawX = (this.x - offsetX) * this.cellSize + this.cellSize / 2;
        const drawY = (this.y - offsetY) * this.cellSize + this.cellSize / 2;

        ctx.fillStyle = '#61dafb';
        ctx.beginPath();
        ctx.arc(drawX, drawY, this.cellSize / 3, 0, Math.PI * 2);
        ctx.fill();
    }
}

// --- Game Variables ---
let gameMaze;
let gamePlayer;
let gameEnd;
let gameRunning = false;
let gameWon = false;
let animationFrameId;
let timeLeft = INITIAL_TIME_SECONDS;
let timerIntervalId;

// --- Game Initialization ---
function resetGameVariables() {
    gameRunning = false;
    gameWon = false;
    timeLeft = INITIAL_TIME_SECONDS;
    if (timerIntervalId) clearInterval(timerIntervalId);
    gameInfo.innerHTML = '';
    restartButton.disabled = true;
    // Clear canvases fully before starting a new game
    mazeCtx.clearRect(0, 0, mazeCanvas.width, mazeCanvas.height);
    miniMapCtx.clearRect(0, 0, miniMapCanvas.width, miniMapCanvas.height);
}

function initGame() {
    resetGameVariables(); // Reset all states

    gameMaze = new Maze(MAZE_WIDTH, MAZE_HEIGHT);
    gamePlayer = new Player(0, 0, CELL_SIZE, gameMaze);
    gameEnd = { x: MAZE_WIDTH - 1, y: MAZE_HEIGHT - 1 };

    // Ensure start and end cell walls are open (entrance/exit)
    gameMaze.grid[0][0].walls.top = false; // Entrance
    gameMaze.grid[gameEnd.y][gameEnd.x].walls.bottom = false; // Exit

    restartButton.disabled = false; // Enable restart button once game is loaded

    // Only show the start screen, don't start the loop yet
    startScreenOverlay.style.display = 'flex';
}

function startGame() {
    startScreenOverlay.style.display = 'none';
    gameRunning = true;
    gameWon = false; // Ensure gameWon is false when starting
    timeLeft = INITIAL_TIME_SECONDS; // Reset timer for new game start
    startTimer();
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }
    gameLoop();
}

function startTimer() {
    if (timerIntervalId) clearInterval(timerIntervalId);
    timerIntervalId = setInterval(() => {
        if (!gameRunning || gameWon) {
            clearInterval(timerIntervalId);
            return;
        }
        timeLeft--;
        updateGameInfo();
        if (timeLeft <= 0) {
            clearInterval(timerIntervalId);
            gameOver(false); // Time's up!
        }
    }, 1000);
}

function updateGameInfo() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    gameInfo.innerHTML = `Time: <span class="${timeLeft <= 10? 'timer-red' : ''}">${formattedTime}</span>`;
}

function gameOver(win) {
    gameRunning = false;
    gameWon = win; // Set gameWon status
    clearInterval(timerIntervalId);
    if (animationFrameId) cancelAnimationFrame(animationFrameId);

    if (win) {
        gameInfo.innerHTML = '<span style="color:#4CAF50;">You ESCAPED! 🎉</span><br>Congratulations!';
    } else {
        gameInfo.innerHTML = '<span style="color:#e94560;">TIME\'S UP! 💀</span><br>You were lost in the Labyrinth.';
    }
    restartButton.disabled = false;
}

// --- Drawing Logic ---
function drawGame() {
    const playerRoundedX = Math.round(gamePlayer.x);
    const playerRoundedY = Math.round(gamePlayer.y);

    // Draw main maze view
    gameMaze.draw(mazeCtx, gamePlayer.x, gamePlayer.y, CELL_SIZE);

    // Draw end point on main canvas if in view
    const visibleStartX = Math.max(0, playerRoundedX - VIEW_RADIUS);
    const visibleStartY = Math.max(0, playerRoundedY - VIEW_RADIUS);
    if (gameEnd.x >= visibleStartX && gameEnd.x < visibleStartX + (VIEW_RADIUS * 2 + 1) &&
        gameEnd.y >= visibleStartY && gameEnd.y < visibleStartY + (VIEW_RADIUS * 2 + 1)) {
        const drawEndX = (gameEnd.x - visibleStartX) * CELL_SIZE + CELL_SIZE / 4;
        const drawEndY = (gameEnd.y - visibleStartY) * CELL_SIZE + CELL_SIZE / 4;
        mazeCtx.fillStyle = '#ffb86c'; // End color
        mazeCtx.fillRect(drawEndX, drawEndY, CELL_SIZE / 2, CELL_SIZE / 2);
    }

    gamePlayer.draw(mazeCtx, visibleStartX, visibleStartY);

    // Draw mini-map
    gameMaze.drawMiniMap(miniMapCtx, gamePlayer.x, gamePlayer.y, gameEnd.x, gameEnd.y, MINIMAP_CELL_SIZE);
}

// --- Game Loop ---
function gameLoop() {
    if (gameRunning &&!gameWon) {
        gamePlayer.update();
        drawGame();
        updateGameInfo(); // Update timer display every frame for immediate feedback

        // Check for win condition after player has settled
        if (!gamePlayer.moving && Math.round(gamePlayer.x) === gameEnd.x && Math.round(gamePlayer.y) === gameEnd.y) {
            gameOver(true); // Player won!
            return; // Stop the loop
        }
    }
    animationFrameId = requestAnimationFrame(gameLoop);
}

// --- Event Listeners ---
document.addEventListener('keydown', (e) => {
    if (!gameRunning || gameWon) return; // Only allow input if game is running and not won

    let moved = false;
    switch (e.key) {
        case 'ArrowUp':
            moved = gamePlayer.move(0, -1);
            break;
        case 'ArrowDown':
            moved = gamePlayer.move(0, 1);
            break;
        case 'ArrowLeft':
            moved = gamePlayer.move(-1, 0);
            break;
        case 'ArrowRight':
            moved = gamePlayer.move(1, 0);
            break;
    }
    if (moved) {
        e.preventDefault(); // Prevent scrolling
    }
});

restartButton.addEventListener('click', initGame);
startButton.addEventListener('click', startGame);

// Start the initial setup (showing the start screen)
initGame();