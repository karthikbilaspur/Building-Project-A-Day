document.addEventListener('DOMContentLoaded', () => {
    // --- Global DOM Elements ---
    const body = document.body;
    const preloader = document.querySelector('.preloader');
    const gameContainer = document.getElementById('game-container');
    const gameArea = document.getElementById('game-area-main'); // Renamed for clarity
    const explorer = document.getElementById('explorer');
    const gem = document.getElementById('gem');
    const rock = document.getElementById('rock');
    const powerupCollectible = document.getElementById('powerup-collectible');
    const enemy = document.getElementById('slime'); // New enemy element

    const scoreValueDisplay = document.getElementById('score-value');
    const healthBarFill = document.getElementById('health-bar-fill');
    const healthValueDisplay = document.getElementById('health-value');
    const powerupCountDisplay = document.getElementById('powerup-count');
    const powerupTimerDisplay = document.getElementById('powerup-timer');
    const powerupAnimation = document.getElementById('powerup-animation');
    const messageArea = document.getElementById('message-area');

    // Control elements
    const durationInput = document.getElementById('duration');
    const durationValueSpan = document.getElementById('duration-value');
    const delayInput = document.getElementById('delay');
    const delayValueSpan = document.getElementById('delay-value');
    const changeEnvironmentBtn = document.getElementById('change-environment-btn');
    const activatePowerupBtn = document.getElementById('activate-powerup-btn');
    const showLoaderBtn = document.getElementById('show-loader-btn');
    const dynamicLoaderOverlay = document.getElementById('dynamic-loader-overlay');
    const pauseGameBtn = document.getElementById('pause-game-btn');
    const toggleDarkModeBtn = document.getElementById('toggle-dark-mode');

    // Modals
    const startGameModalElement = document.getElementById('startGameModal');
    const gameOverModalElement = document.getElementById('gameOverModal');
    const pauseGameModalElement = document.getElementById('pauseGameModal');
    const startGameModal = new bootstrap.Modal(startGameModalElement);
    const gameOverModal = new bootstrap.Modal(gameOverModalElement);
    const pauseGameModal = new bootstrap.Modal(pauseGameModalElement);

    // Modal specific elements
    const startButton = document.getElementById('startButton');
    const restartGameBtn = document.getElementById('restartGameBtn');
    const resumeGameBtn = document.getElementById('resumeGameBtn');
    const finalScoreDisplay = document.getElementById('final-score');
    const highScoreStartScreen = document.getElementById('high-score-start-screen');
    const highScoreGameOver = document.getElementById('high-score-game-over');

    // Audio elements
    const collectSound = document.getElementById('collectSound');
    const hitSound = document.getElementById('hitSound');
    const powerupSound = document.getElementById('powerupSound');
    const gameOverSound = document.getElementById('gameOverSound');
    const backgroundMusic = document.getElementById('backgroundMusic');

    // --- Game State Variables ---
    let score = 0;
    let health = 100;
    let explorerX = 50; // % position
    let explorerY = 50; // % position
    let powerupActive = false;
    let powerupTimerId = null;
    let powerupCount = 0;
    let currentDirection = 'down'; // For sprite animation
    let gameLoopId = null;
    let highScore = localStorage.getItem('explorerQuestHighScore') || 0;

    const explorerSpeed = 0.5; // % movement per frame
    const enemySpeed = 0.2; // % movement per frame for enemy
    const powerupDurationSec = 10; // seconds

    const gameStates = {
        START: 'START',
        PLAYING: 'PLAYING',
        PAUSED: 'PAUSED',
        GAME_OVER: 'GAME_OVER',
        LOADING: 'LOADING'
    };
    let currentGameState = gameStates.START;

    let keysPressed = {};
    let lastExplorerRect = {}; // To prevent continuous damage from enemy

    const spriteSheetConfig = {
        frameWidth: 32, // px
        frameHeight: 32, // px
        totalFrames: 8, // frames per row
        rows: {
            down: 0,
            left: 1,
            right: 2,
            up: 3
        }
    };

    // --- 1. Preloader Logic ---
    setTimeout(() => {
        preloader.classList.add('hide');
        preloader.addEventListener('transitionend', () => {
            preloader.remove();
            body.classList.add('preloader-hidden');
            showStartScreen();
        }, { once: true });
    }, 2000); // Preloader visible for 2 seconds

    // --- Game Initialization & State Management ---
    function showStartScreen() {
        currentGameState = gameStates.START;
        highScoreStartScreen.textContent = highScore;
        startGameModal.show();
    }

    function startGame() {
        currentGameState = gameStates.PLAYING;
        startGameModal.hide();

        score = 0;
        health = 100;
        powerupCount = 0;
        explorerX = 50;
        explorerY = 50;
        currentDirection = 'down';
        powerupActive = false;
        clearInterval(powerupTimerId);
        powerupTimerDisplay.classList.remove('active');
        powerupTimerDisplay.style.transform = 'scaleY(0)';
        
        // Reset element positions
        updateElementPosition(explorer, explorerX, explorerY);
        explorer.classList.remove('hit'); // Remove hit animation
        explorer.className = 'character idle down'; // Reset sprite animation
        placeAllGameElements(); // Place all collectibles and enemies

        updateUI();
        resumeGameLoop();
        backgroundMusic.play().catch(e => console.error("Background music failed to play:", e));
    }

    function pauseGame() {
        if (currentGameState!== gameStates.PLAYING) return;
        currentGameState = gameStates.PAUSED;
        clearInterval(gameLoopId);
        pauseGameModal.show();
        pauseGameBtn.querySelector('i').className = 'fas fa-play me-1';
        pauseGameBtn.querySelector('span') && (pauseGameBtn.querySelector('span').textContent = 'Resume');
        backgroundMusic.pause();
    }

    function resumeGame() {
        if (currentGameState!== gameStates.PAUSED) return;
        currentGameState = gameStates.PLAYING;
        pauseGameModal.hide();
        resumeGameLoop();
        pauseGameBtn.querySelector('i').className = 'fas fa-pause me-1';
        pauseGameBtn.querySelector('span') && (pauseGameBtn.querySelector('span').textContent = 'Pause');
        backgroundMusic.play().catch(e => console.error("Background music failed to play:", e));
    }

    function endGame() {
        if (currentGameState === gameStates.GAME_OVER) return; // Prevent multiple calls
        currentGameState = gameStates.GAME_OVER;
        clearInterval(gameLoopId);
        clearInterval(powerupTimerId);
        backgroundMusic.pause();
        gameOverSound.play();

        if (score > highScore) {
            highScore = score;
            localStorage.setItem('explorerQuestHighScore', highScore);
        }

        finalScoreDisplay.textContent = score;
        highScoreGameOver.textContent = highScore;
        gameOverModal.show();
    }

    function restartGame() {
        gameOverModal.hide();
        startGame();
    }

    function resumeGameLoop() {
        clearInterval(gameLoopId); // Clear any existing loop
        gameLoopId = setInterval(gameLoop, gameLoopInterval);
    }

    // --- Helper Functions for Game Elements ---
    function updateElementPosition(element, x, y) {
        // Clamp position to stay within game-area (considering element size)
        const gameAreaRect = gameArea.getBoundingClientRect();
        const elementRect = element.getBoundingClientRect();

        // Calculate half width/height in percentage
        const halfWidthP = (elementRect.width / 2) / gameAreaRect.width * 100;
        const halfHeightP = (elementRect.height / 2) / gameAreaRect.height * 100;

        const xMin = halfWidthP;
        const xMax = 100 - halfWidthP;
        const yMin = halfHeightP;
        const yMax = 100 - halfHeightP;

        x = Math.max(xMin, Math.min(xMax, x));
        y = Math.max(yMin, Math.min(yMax, y));
        
        element.style.left = `${x}%`;
        element.style.top = `${y}%`;
        return {x, y}; // Return clamped values
    }

    // Place an element randomly without overlapping explorer or other key elements
    function placeRandomly(element, excludeElements = [], maxAttempts = 100) {
        const gameAreaRect = gameArea.getBoundingClientRect();
        const elementRect = element.getBoundingClientRect();

        let placed = false;
        let attempts = 0;

        while (!placed && attempts < maxAttempts) {
            const randomX = Math.random() * (gameAreaRect.width - elementRect.width);
            const randomY = Math.random() * (gameAreaRect.height - elementRect.height);

            const potentialRect = {
                x: randomX,
                y: randomY,
                width: elementRect.width,
                height: elementRect.height
            };

            let overlap = false;
            for (const excludeElem of excludeElements) {
                const excludeRect = excludeElem.getBoundingClientRect();
                if (isColliding(potentialRect, excludeRect)) {
                    overlap = true;
                    break;
                }
            }

            if (!overlap) {
                element.style.left = `${(randomX / gameAreaRect.width) * 100}%`;
                element.style.top = `${(randomY / gameAreaRect.height) * 100}%`;
                placed = true;
            }
            attempts++;
        }

        if (!placed) {
            console.warn(`Could not place ${element.id} without overlap after ${maxAttempts} attempts.`);
        }
    }

    function placeAllGameElements() {
        // Place explorer first
        updateElementPosition(explorer, explorerX, explorerY);
        
        // Then place others, avoiding explorer
        placeRandomly(gem, [explorer]);
        placeRandomly(rock, [explorer, gem]);
        placeRandomly(powerupCollectible, [explorer, gem, rock]);
        placeRandomly(enemy, [explorer, gem, rock, powerupCollectible]);
    }

    function updateUI() {
        scoreValueDisplay.textContent = score;
        healthValueDisplay.textContent = health;
        healthBarFill.style.width = `${Math.max(0, health)}%`; // Ensure width doesn't go negative
        powerupCountDisplay.textContent = powerupCount;

        if (health > 50) {
            healthBarFill.className = 'health-bar-fill'; // Green
        } else if (health > 20) {
            healthBarFill.className = 'health-bar-fill warning'; // Orange
        } else {
            healthBarFill.className = 'health-bar-fill danger'; // Red
        }

        activatePowerupBtn.disabled = powerupCount === 0 || powerupActive;
        pauseGameBtn.disabled = currentGameState!== gameStates.PLAYING && currentGameState!== gameStates.PAUSED;
        if (currentGameState === gameStates.PAUSED) {
            pauseGameBtn.innerHTML = '<i class="fas fa-play me-1"></i> Resume';
        } else {
            pauseGameBtn.innerHTML = '<i class="fas fa-pause me-1"></i> Pause';
        }
    }

    function showMessage(text, type, elementX, elementY) {
        const message = document.createElement('div');
        message.textContent = text;
        message.classList.add('score-message', type);
        
        // Position message relative to element's center, slightly above
        message.style.left = `${elementX}%`;
        message.style.top = `${elementY - 5}%`; // Adjust Y to be above element

        messageArea.appendChild(message);

        message.addEventListener('animationend', () => {
            message.remove();
        });
    }

    // --- Game Loop ---
    const keys = {
        ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false,
        w: false, s: false, a: false, d: false,
        p: false, P: false,
        Escape: false
    };

    function handleKeyDown(e) {
        if (keys[e.key]!== undefined) { // Check if it's a tracked key
            keys[e.key] = true;
            // Prevent default arrow key scrolling
            if (e.key.startsWith('Arrow')) e.preventDefault();
        }

        if (e.key === 'p' || e.key === 'P') {
            if (currentGameState === gameStates.PLAYING && powerupCount > 0 &&!powerupActive) {
                activatePowerup();
            }
        } else if (e.key === 'Escape') {
            if (currentGameState === gameStates.PLAYING) {
                pauseGame();
            } else if (currentGameState === gameStates.PAUSED) {
                resumeGame();
            }
        }
    }

    function handleKeyUp(e) {
        if (keys[e.key]!== undefined) {
            keys[e.key] = false;
        }
    }

    function gameLoop() {
        if (currentGameState!== gameStates.PLAYING) return;

        let deltaX = 0;
        let deltaY = 0;

        if (keys.ArrowUp || keys.w) { deltaY -= explorerSpeed; }
        if (keys.ArrowDown || keys.s) { deltaY += explorerSpeed; }
        if (keys.ArrowLeft || keys.a) { deltaX -= explorerSpeed; }
        if (keys.ArrowRight || keys.d) { deltaX += explorerSpeed; }

        let explorerMoved = (deltaX!== 0 || deltaY!== 0);
        
        if (explorerMoved) {
            // Determine new direction for sprite
            let newDirection = currentDirection;
            if (deltaY < 0) newDirection = 'up';
            else if (deltaY > 0) newDirection = 'down';
            else if (deltaX < 0) newDirection = 'left';
            else if (deltaX > 0) newDirection = 'right';

            explorerX += deltaX;
            explorerY += deltaY;
            const clampedPos = updateElementPosition(explorer, explorerX, explorerY);
            explorerX = clampedPos.x;
            explorerY = clampedPos.y;

            // Update sprite class
            explorer.classList.remove('idle', 'moving-up', 'moving-down', 'moving-left', 'moving-right');
            explorer.classList.add('walk', `moving-${newDirection}`);
            currentDirection = newDirection; // Update current direction
        } else {
            explorer.classList.remove('walk', 'moving-up', 'moving-down', 'moving-left', 'moving-right');
            explorer.classList.add('idle', currentDirection);
        }
        
        moveEnemy();
        checkCollisions();
        updateUI();

        if (health <= 0) {
            endGame();
        }
    }

    // --- Enemy AI ---
    function moveEnemy() {
        // Simple chase logic
        const explorerRect = getRect(explorer);
        const enemyRect = getRect(enemy);

        let enemyDeltaX = 0;
        let enemyDeltaY = 0;

        // Calculate direction to explorer
        if (explorerRect.x < enemyRect.x) enemyDeltaX = -enemySpeed;
        else if (explorerRect.x > enemyRect.x) enemyDeltaX = enemySpeed;

        if (explorerRect.y < enemyRect.y) enemyDeltaY = -enemySpeed;
        else if (explorerRect.y > enemyRect.y) enemyDeltaY = enemySpeed;

        // Update enemy position
        const enemyCurrentLeft = parseFloat(enemy.style.left);
        const enemyCurrentTop = parseFloat(enemy.style.top);

        updateElementPosition(enemy, enemyCurrentLeft + enemyDeltaX, enemyCurrentTop + enemyDeltaY);
    }

    // --- Collision Logic ---
    function getRect(element) {
        // Returns rect relative to game-area
        const gameAreaRect = gameArea.getBoundingClientRect();
        const elementRect = element.getBoundingClientRect();

        return {
            x: elementRect.left - gameAreaRect.left,
            y: elementRect.top - gameAreaRect.top,
            width: elementRect.width,
            height: elementRect.height
        };
    }

    function isColliding(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    function checkCollisions() {
        const explorerRect = getRect(explorer);
        const gemRect = getRect(gem);
        const rockRect = getRect(rock);
        const powerupCollectibleRect = getRect(powerupCollectible);
        const enemyRect = getRect(enemy);

        // Gem collision
        if (isColliding(explorerRect, gemRect)) {
            score += 10;
            showMessage('+10', 'plus', explorerX, explorerY);
            placeRandomly(gem, [explorer, rock, powerupCollectible, enemy]);
            collectSound.play();
        }

        // Power-up collectible collision
        if (isColliding(explorerRect, powerupCollectibleRect)) {
            powerupCount++;
            showMessage('+1 Power-up', 'powerup', explorerX, explorerY);
            placeRandomly(powerupCollectible, [explorer, gem, rock, enemy]);
            powerupSound.play();
        }

        // Obstacle (Rock) collision
        if (isColliding(explorerRect, rockRect)) {
            if (!powerupActive) {
                health -= 5;
                showMessage('-5 Health', 'minus', explorerX, explorerY);
                explorer.classList.add('hit');
                setTimeout(() => explorer.classList.remove('hit'), 200); // Remove hit class after animation
                hitSound.play();
            } else {
                showMessage('Blocked!', 'powerup', explorerX, explorerY);
            }
            placeRandomly(rock, [explorer, gem, powerupCollectible, enemy]);
        }

        // Enemy (Slime) collision - only damage once per collision until moved apart
        if (isColliding(explorerRect, enemyRect)) {
            if (!powerupActive &&!isColliding(lastExplorerRect, enemyRect)) { // Check if previously colliding
                health -= 10;
                showMessage('-10 Health', 'minus', explorerX, explorerY);
                explorer.classList.add('hit');
                setTimeout(() => explorer.classList.remove('hit'), 200);
                hitSound.play();
            } else if (powerupActive &&!isColliding(lastExplorerRect, enemyRect)) {
                 showMessage('Repelled!', 'powerup', explorerX, explorerY);
            }
        }
        lastExplorerRect = explorerRect; // Update last collision rect for next check
    }
    
    // --- 3. Animated & Transitions (Power-up Effect) ---
    durationInput.addEventListener('input', () => {
        const duration = durationInput.value + 's';
        powerupAnimation.style.transitionDuration = duration;
        powerupTimerDisplay.style.setProperty('--powerup-transition-duration', duration);
        durationValueSpan.textContent = duration;
    });

    delayInput.addEventListener('input', () => {
        const delay = delayInput.value + 's';
        powerupAnimation.style.transitionDelay = delay;
        delayValueSpan.textContent = delay;
    });

    function activatePowerup() {
        if (powerupCount > 0 &&!powerupActive) {
            powerupCount--;
            powerupActive = true;
            powerupAnimation.classList.add('active');
            explorer.style.filter = 'brightness(1.5) hue-rotate(90deg)'; // Visual effect on explorer
            powerupSound.play(); // Play power-up activation sound
            updateUI();
            
            // Start power-up timer animation
            powerupTimerDisplay.classList.add('active');
            powerupTimerDisplay.style.setProperty('--powerup-duration', powerupDurationSec + 's');
            // Reset and restart animation
            powerupTimerDisplay.querySelector('::before').style.transition = 'none';
            powerupTimerDisplay.querySelector('::before').style.transform = 'scaleY(1)';
            requestAnimationFrame(() => { // Force reflow to restart animation
                powerupTimerDisplay.querySelector('::before').style.transition = `transform ${powerupDurationSec}s linear`;
                powerupTimerDisplay.querySelector('::before').style.transform = 'scaleY(0)';
            });

            powerupTimerId = setTimeout(() => {
                deactivatePowerup();
            }, powerupDurationSec * 1000);
        }
    }

    function deactivatePowerup() {
        powerupActive = false;
        powerupAnimation.classList.remove('active');
        explorer.style.filter = 'none';
        powerupTimerDisplay.classList.remove('active');
        powerupTimerDisplay.querySelector('::before').style.transition = 'none'; // Clear transition
        powerupTimerDisplay.querySelector('::before').style.transform = 'scaleY(1)'; // Reset for next activation
        updateUI();
    }

    // --- 4. Bootstrap & Dynamic Background Color ---
    const environmentGradients = [
        ['#e0e0e0', '#c0c0c0'], // Default light
        ['#87CEEB', '#00BFFF'], // Sky blue
        ['#A2B29F', '#798C7F'], // Forest green
        ['#F4A460', '#CD853F'], // Desert orange
        ['#A9A9A9', '#778899'], // Rocky gray
        ['#8A2BE2', '#4B0082'] // Mystical purple
    ];
    const darkEnvironmentGradients = [
        ['#34495e', '#2c3e50'], // Default dark
        ['#1a5276', '#2e4053'], // Dark blue
        ['#283747', '#1c2833'], // Dark forest
        ['#6e2c00', '#3b0b0b'], // Dark desert
        ['#424949', '#212f3d'], // Dark rock
        ['#360033', '#0b0a0a'] // Dark mystical
    ];

    function changeEnvironment() {
        const currentGradients = body.classList.contains('dark-mode')? darkEnvironmentGradients : environmentGradients;
        const randomGradient = currentGradients[Math.floor(Math.random() * currentGradients.length)];
        gameContainer.style.backgroundImage = `linear-gradient(135deg, ${randomGradient[0]}, ${randomGradient[1]})`;
        showMessage('New Environment!', 'info', 50, 50); // Message at center
    }

    // Set an initial random background gradient when the game loads
    changeEnvironment(); // Initial call

    // --- 5. CSS Loader (Simulate Loading) ---
    function showLoadingOverlay() {
        if (currentGameState === gameStates.PLAYING) pauseGame(); // Pause game if playing
        dynamicLoaderOverlay.classList.add('active');
        currentGameState = gameStates.LOADING;
        clearInterval(gameLoopId); // Stop game loop during loading
        backgroundMusic.pause();

        setTimeout(() => {
            dynamicLoaderOverlay.classList.remove('active');
            if (currentGameState === gameStates.LOADING) { // Only resume if not explicitly paused or game over
                resumeGame();
            }
        }, 2000); // Loader visible for 2 seconds
    }

    // --- Event Listeners ---
    startButton.addEventListener('click', startGame);
    restartGameBtn.addEventListener('click', restartGame);
    resumeGameBtn.addEventListener('click', resumeGame); // For pause modal
    activatePowerupBtn.addEventListener('click', activatePowerup);
    changeEnvironmentBtn.addEventListener('click', changeEnvironment);
    showLoaderBtn.addEventListener('click', showLoadingOverlay);
    pauseGameBtn.addEventListener('click', () => {
        if (currentGameState === gameStates.PLAYING) pauseGame();
        else if (currentGameState === gameStates.PAUSED) resumeGame();
    });
    toggleDarkModeBtn.addEventListener('click', toggleDarkMode);

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);

    // --- Dark Mode Toggle ---
    function toggleDarkMode() {
        body.classList.toggle('dark-mode');
        localStorage.setItem('darkModeEnabled', body.classList.contains('dark-mode'));
        // Re-apply environment to match theme
        changeEnvironment();
        const icon = toggleDarkModeBtn.querySelector('i');
        if (body.classList.contains('dark-mode')) {
            icon.className = 'fas fa-moon me-1';
            icon.nextSibling.textContent = 'Toggle Light Mode';
        } else {
            icon.className = 'fas fa-sun me-1';
            icon.nextSibling.textContent = 'Toggle Dark Mode';
        }
    }

    // Check for saved dark mode preference
    if (localStorage.getItem('darkModeEnabled') === 'true') {
        body.classList.add('dark-mode');
        toggleDarkModeBtn.querySelector('i').className = 'fas fa-moon me-1';
    } else {
        toggleDarkModeBtn.querySelector('i').className = 'fas fa-sun me-1';
    }
    toggleDarkModeBtn.querySelector('span') && (toggleDarkModeBtn.querySelector('span').textContent = body.classList.contains('dark-mode')? 'Toggle Light Mode' : 'Toggle Dark Mode');

    // --- Footer Year Update ---
    document.getElementById('current-year').textContent = new Date().getFullYear();
});