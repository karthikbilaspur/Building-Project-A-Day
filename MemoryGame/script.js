// --- Game Configuration & UI Elements ---
const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 1280, // A fixed base width, Phaser will scale it
    height: 720, // A fixed base height
    scale: {
        mode: Phaser.Scale.FIT, // Fit game to available space
        autoCenter: Phaser.Scale.CENTER_BOTH,
        parent: 'game-container'
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    },
    backgroundColor: '#1a1a2e' // Background behind cards
};

const game = new Phaser.Game(config);

// UI element references
const uiOverlay = document.getElementById('ui-overlay');
const preGameSetupPanel = document.getElementById('pre-game-setup');
const gameStatsPanel = document.getElementById('game-stats');
const postGameSummaryPanel = document.getElementById('post-game-summary');
const finalGameMessage = document.getElementById('finalGameMessage');
const finalScoreDisplay = document.getElementById('finalScore');
const timeTakenDisplay = document.getElementById('timeTaken');

const difficultyButtons = document.querySelectorAll('.difficulty-btn');
const startButton = document.getElementById('startButton');
const playAgainButton = document.getElementById('playAgainButton');
const gameMessage = document.getElementById('game-message');
const scoreDisplay = document.getElementById('scoreText');
const timerDisplay = document.getElementById('timerText');
const pauseButton = document.getElementById('pauseButton');
const muteButton = document.getElementById('muteButton');

// Confetti instance
const jsConfetti = new JSConfetti();

// --- Game Variables ---
let currentNumPairs = 6; // Default difficulty
const CARD_BACK_KEY = 'card_back';
const CARD_ASSET_KEYS = [
    'card_0', 'card_1', 'card_2', 'card_3', 'card_4', 'card_5',
    'card_6', 'card_7', 'card_8', 'card_9', 'card_10', 'card_11' // Up to 12 pairs
];
const INITIAL_TIMER_SECONDS = 90; // Starting time for game

let cards = []; // Array to hold card values
let cardObjects = []; // Array to hold Phaser card sprite objects
let flippedCards = [];
let matchedCardsCount = 0;
let score = 0;
let timeLeft = INITIAL_TIMER_SECONDS;
let gameTimerEvent; // Phaser timer event
let canFlip = true;
let isPaused = false;
let isMuted = false;
let startTime; // To calculate time taken

// Audio Keys
const SFX_FLIP = 'sfx_flip';
const SFX_MATCH = 'sfx_match';
const SFX_NOMATCH = 'sfx_nomatch';
const SFX_WIN = 'sfx_win';
const SFX_LOSE = 'sfx_lose';

// --- Preload Assets ---
function preload() {
    // Load card images
    this.load.image(CARD_BACK_KEY, 'assets/card_back.png');
    CARD_ASSET_KEYS.forEach((key, index) => {
        // Ensure you have card_0.png through card_11.png in your assets folder
        this.load.image(key, `assets/card_${index}.png`);
    });

    // Load sound effects
    this.load.audio(SFX_FLIP, 'assets/flip.mp3');
    this.load.audio(SFX_MATCH, 'assets/match.mp3');
    this.load.audio(SFX_NOMATCH, 'assets/nomatch.mp3');
    this.load.audio(SFX_WIN, 'assets/win.mp3');
    this.load.audio(SFX_LOSE, 'assets/lose.mp3');
}

// --- Create Game Objects ---
function create() {
    this.cameras.main.setBackgroundColor('#1a1a2e'); // Ensure Phaser background matches CSS

    // Initialize UI visibility
    showPreGameSetup();

    // Attach event listeners to UI buttons
    difficultyButtons.forEach(button => {
        button.addEventListener('click', () => {
            currentNumPairs = parseInt(button.dataset.pairs);
            difficultyButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
        });
    });
    // Set initial active state for default difficulty button
    document.querySelector(`.difficulty-btn[data-pairs="${currentNumPairs}"]`).classList.add('active');

    startButton.addEventListener('click', () => {
        startGame.call(this);
    });

    playAgainButton.addEventListener('click', () => {
        // Restart the scene, which will trigger create() again
        this.scene.restart();
    });

    pauseButton.addEventListener('click', togglePause.bind(this));
    muteButton.addEventListener('click', toggleMute.bind(this));

    // Game can begin once all assets are loaded and UI is set
}

// --- Update Game State (Per Frame) ---
function update(time, delta) {
    // No continuous logic needed here for this simple memory game
}

// --- UI Management Functions ---
function showPreGameSetup() {
    preGameSetupPanel.style.display = 'flex';
    gameStatsPanel.style.display = 'none';
    postGameSummaryPanel.style.display = 'none';
    pauseButton.style.display = 'none';
    gameMessage.textContent = "Choose difficulty and start!";
    updateScoreDisplay(); // Reset score display
    timerDisplay.textContent = "--"; // Reset timer display
}

function showGameInProgressUI() {
    preGameSetupPanel.style.display = 'none';
    gameStatsPanel.style.display = 'flex';
    postGameSummaryPanel.style.display = 'none';
    pauseButton.style.display = 'block';
    gameMessage.textContent = "Match the pairs!";
}

function showPostGameSummaryUI(didWin, finalScore, timeElapsed) {
    preGameSetupPanel.style.display = 'none';
    gameStatsPanel.style.display = 'none';
    postGameSummaryPanel.style.display = 'flex';
    pauseButton.style.display = 'none'; // Hide pause button after game over

    finalGameMessage.textContent = didWin? "CONGRATULATIONS!" : "GAME OVER!";
    finalGameMessage.style.color = didWin? "#4CAF50" : "#e74c3c";
    finalScoreDisplay.textContent = finalScore;
    timeTakenDisplay.textContent = `${timeElapsed} seconds`;
}

// --- Game Logic Functions ---

function startGame() {
    // Hide pre-game UI, show in-game UI
    showGameInProgressUI();

    // Reset all game state variables
    resetGameState(this);

    // Calculate initial timer based on difficulty (more cards = more time)
    const timeMultiplier = currentNumPairs / 6; // e.g., 9 pairs is 1.5x time of 6 pairs
    timeLeft = Math.floor(INITIAL_TIMER_SECONDS * timeMultiplier);

    // Layout cards dynamically based on game dimensions and chosen difficulty
    layoutCards.call(this);

    // Start timer and game loop
    gameTimerEvent = this.time.addEvent({
        delay: 1000,
        callback: onTimerTick,
        callbackScope: this,
        loop: true
    });
    startTime = this.time.now; // Record game start time
}

function resetGameState(scene) {
    // Destroy existing cards if any
    cardObjects.forEach(card => card.destroy());
    scene.tweens.killAll(); // Stop any lingering tweens

    // Stop existing timer
    if (gameTimerEvent) {
        gameTimerEvent.destroy();
    }

    // Clear arrays and reset counters
    cards = [];
    cardObjects = [];
    flippedCards = [];
    matchedCardsCount = 0;
    score = 0;
    canFlip = true;
    isPaused = false;
    pauseButton.textContent = "Pause"; // Reset pause button text

    // Generate and shuffle new cards for the current difficulty
    for (let i = 0; i < currentNumPairs; i++) {
        cards.push(i, i); // Add two of each value
    }
    shuffleArray(cards);

    // Update UI elements
    updateScoreDisplay();
    updateTimerDisplay(); // Will show initial timeLeft once set by startGame
    gameMessage.textContent = "Match the pairs!";
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function layoutCards() {
    const scene = this; // 'this' context is the Phaser scene

    const numCards = currentNumPairs * 2;
    let cardsPerRow;

    if (currentNumPairs <= 6) { // 12 cards (3x4 or 4x3)
        cardsPerRow = 4;
    } else if (currentNumPairs <= 9) { // 18 cards (6x3 or 3x6)
        cardsPerRow = 6;
    } else { // 24 cards (6x4 or 4x6)
        cardsPerRow = 6;
    }

    // Determine card dimensions from loaded asset
    const sampleCardTexture = scene.textures.get(CARD_BACK_KEY);
    if (!sampleCardTexture || sampleCardTexture.source.length === 0) {
        console.error("Card back texture not loaded properly.");
        return;
    }
    let cardOriginalWidth = sampleCardTexture.source[0].width;
    let cardOriginalHeight = sampleCardTexture.source[0].height;

    // Scale cards down if they're too big for the game area
    const maxGameWidth = config.width * 0.9;
    const maxGameHeight = config.height * 0.8; // Leave space for UI

    let cardScale = 1;
    if ((cardsPerRow * cardOriginalWidth) > maxGameWidth || ((numCards / cardsPerRow) * cardOriginalHeight) > maxGameHeight) {
        cardScale = Math.min(
            maxGameWidth / (cardsPerRow * cardOriginalWidth),
            maxGameHeight / ((numCards / cardsPerRow) * cardOriginalHeight)
        );
        cardScale = Math.min(cardScale, 1); // Don't scale up beyond 1
    }

    const cardDisplayWidth = cardOriginalWidth * cardScale;
    const cardDisplayHeight = cardOriginalHeight * cardScale;

    const padding = Math.max(10, cardDisplayWidth * 0.1); // Dynamic padding

    const totalGridWidth = cardsPerRow * cardDisplayWidth + (cardsPerRow - 1) * padding;
    const totalGridHeight = (numCards / cardsPerRow) * cardDisplayHeight + ((numCards / cardsPerRow) - 1) * padding;

    // Center the grid
    const startX = (config.width - totalGridWidth) / 2 + cardDisplayWidth / 2;
    const startY = (config.height - totalGridHeight) / 2 + cardDisplayHeight / 2;

    cards.forEach((cardValue, index) => {
        const row = Math.floor(index / cardsPerRow);
        const col = index % cardsPerRow;

        const x = startX + col * (cardDisplayWidth + padding);
        const y = startY + row * (cardDisplayHeight + padding);

        const card = scene.add.sprite(x, y, CARD_BACK_KEY)
          .setInteractive()
          .setData({
                value: cardValue, // The actual pair value (0-currentNumPairs-1)
                isFlipped: false,
                isMatched: false
            })
          .setScale(cardScale);

        card.on('pointerdown', () => {
            if (canFlip &&!isPaused &&!card.getData('isFlipped') &&!card.getData('isMatched')) {
                playSound(scene, SFX_FLIP);
                flipCard.call(scene, card);
            }
        });

        cardObjects.push(card);
    });
}

function flipCard(card) {
    card.setData('isFlipped', true);
    flippedCards.push(card);

    this.tweens.add({
        targets: card,
        scaleX: 0, // Shrink horizontally
        ease: 'Linear',
        duration: 150,
        onComplete: () => {
            card.setTexture(CARD_ASSET_KEYS[card.getData('value')]); // Change to front image
            this.tweens.add({
                targets: card,
                scaleX: card.scale, // Grow back horizontally
                ease: 'Linear',
                duration: 150
            });
        }
    });

    if (flippedCards.length === 2) {
        canFlip = false; // Disable further flips
        this.time.delayedCall(1000, checkMatch, [], this); // Check after 1 second
    }
}

function checkMatch() {
    const [card1, card2] = flippedCards;

    if (card1.getData('value') === card2.getData('value')) {
        // Matched!
        matchedCardsCount++;
        score += 100;
        gameMessage.textContent = "MATCH!";
        playSound(this, SFX_MATCH);

        // Mark as matched and disable interaction
        card1.setData('isMatched', true).disableInteractive();
        card2.setData('isMatched', true).disableInteractive();

        // Particle effect
        createMatchParticles.call(this, card1.x, card1.y);
        createMatchParticles.call(this, card2.x, card2.y);

        this.tweens.add({
            targets: [card1, card2],
            alpha: { from: 1, to: 0.5 },
            tint: { from: 0xffffff, to: 0x00ff00 },
            duration: 300,
            onComplete: () => {
                // Optionally remove or shrink matched cards
            }
        });

        if (matchedCardsCount === currentNumPairs) {
            // All cards matched - Game Won!
            this.time.delayedCall(500, () => gameOver.call(this, true), [], this);
        } else {
            canFlip = true; // Re-enable flips for next turn
        }

    } else {
        // No Match!
        score = Math.max(0, score - 25);
        gameMessage.textContent = "NO MATCH!";
        playSound(this, SFX_NOMATCH);

        // Add a 'shake' effect
        this.tweens.add({
            targets: [card1, card2],
            x: { from: card1.x, to: card1.x + 5 }, // Shake horizontal
            yoyo: true,
            repeat: 1,
            duration: 100,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                // Flip them back over after shake
                this.tweens.add({
                    targets: [card1, card2],
                    scaleX: 0,
                    ease: 'Linear',
                    duration: 150,
                    onComplete: () => {
                        card1.setTexture(CARD_BACK_KEY).setData('isFlipped', false);
                        card2.setTexture(CARD_BACK_KEY).setData('isFlipped', false);
                        this.tweens.add({
                            targets: [card1, card2],
                            scaleX: card1.scale, // Grow back horizontally
                            ease: 'Linear',
                            duration: 150,
                            onComplete: () => {
                                canFlip = true; // Re-enable flips
                            }
                        });
                    }
                });
            }
        });
    }

    flippedCards = [];
    updateScoreDisplay();
}

function createMatchParticles(x, y) {
    const particles = this.add.particles('card_back'); // Use any loaded image for particle texture
    const emitter = particles.createEmitter({
        x: x,
        y: y,
        speed: { min: 100, max: 200 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.4, end: 0 },
        blendMode: 'ADD',
        lifespan: 600,
        gravityY: 200,
        quantity: 10,
        tint: 0x00ff00 // Green particles
    });
    this.time.delayedCall(500, () => particles.destroy()); // Destroy particles after a short time
}

function onTimerTick() {
    if (isPaused) return;

    timeLeft--;
    updateTimerDisplay();

    if (timeLeft <= 0) {
        gameTimerEvent.destroy();
        gameOver.call(this, false); // Game Over (lost)
    }
}

function updateScoreDisplay() {
    scoreDisplay.textContent = `Score: ${score}`;
}

function updateTimerDisplay() {
    timerDisplay.textContent = `Time: ${timeLeft}`;
    if (timeLeft <= 10 && timeLeft > 0) {
        timerDisplay.classList.add('timer-low');
    } else {
        timerDisplay.classList.remove('timer-low');
    }
}

function gameOver(didWin) {
    canFlip = false;
    isPaused = true; // Ensure game logic stops
    if (gameTimerEvent) gameTimerEvent.destroy(); // Stop timer

    const timeElapsed = Math.floor((this.time.now - startTime) / 1000);

    // Play win/lose sound
    playSound(this, didWin? SFX_WIN : SFX_LOSE);

    if (didWin) {
        jsConfetti.addConfetti({
            emojis: ['🎉', '🥳', '✨', '🧠'],
            emojiSize: 30,
            confettiNumber: 100
        });
    }

    // Display post-game summary
    showPostGameSummaryUI(didWin, score, timeElapsed);
}

function togglePause() {
    isPaused =!isPaused;
    if (isPaused) {
        pauseButton.textContent = "Resume";
        this.physics.pause(); // Pause Phaser physics (if any)
        if (gameTimerEvent) gameTimerEvent.paused = true; // Pause actual timer
        gameMessage.textContent = "GAME PAUSED";
        gameMessage.style.color = "#FFD700"; // Gold color for pause
    } else {
        pauseButton.textContent = "Pause";
        this.physics.resume(); // Resume Phaser physics
        if (gameTimerEvent) gameTimerEvent.paused = false; // Resume actual timer
        gameMessage.textContent = "Match the pairs!";
        gameMessage.style.color = "#ecf0f1"; // Back to normal
    }
    // Toggle interactive state of cards visually (optional)
    cardObjects.forEach(card => card.setInteractive(!isPaused));
}

function toggleMute() {
    isMuted =!isMuted;
    muteButton.textContent = isMuted? "Unmute Sounds" : "Mute Sounds";
    // Phaser handles global mute via game.sound.mute property
    this.game.sound.mute = isMuted;
}

function playSound(scene, key) {
    if (!isMuted) {
        scene.sound.play(key);
    }
}