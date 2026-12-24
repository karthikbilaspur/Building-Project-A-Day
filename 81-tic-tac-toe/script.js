// ============================================================
// Tic Tac Toe — script.js (vanilla, no Phaser)
// ============================================================

const $ = (id) => document.getElementById(id);

const store = {
    get(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : JSON.parse(value);
        } catch { return fallback; }
    },
    set(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
    },
};

// ---------- Settings / state ----------
let settings = {
    mode: 'pva',
    difficulty: 'hard',
    nameX: 'Player X',
    nameO: 'AI',
    size: 3,
    winSteps: 3,
    firstPlayer: 'alternate',
};

let board = [];
let currentPlayer = 'X';
let roundStarter = 'X';
let lastLoser = null;
let gameActive = false;
let moveHistory = [];
let scores = { X: 0, O: 0, draws: 0 };
let aiTimer = null;

const nameOf = (player) => (player === 'X' ? settings.nameX : settings.nameO);
const other = (player) => (player === 'X' ? 'O' : 'X');

// ---------- Sound ----------
let audioCtx = null;
function beep(freq, duration = 0.09, type = 'square') {
    try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch { /* no audio */ }
}

// ============================================================
// Setup screen
// ============================================================

function syncSetup() {
    const isAI = $('mode').value === 'pva';
    $('difficulty-group').style.display = isAI ? '' : 'none';
    $('player2-name').disabled = isAI;
    if (isAI) $('player2-name').value = 'AI';
    else if ($('player2-name').value === 'AI') $('player2-name').value = 'Player O';

    const size = clamp(Number($('board-size').value) || 3, 3, 10);
    const win = $('win-steps');
    win.max = size;
    if (Number(win.value) > size) win.value = size;
    if (Number(win.value) < 3) win.value = 3;

    $('setup-tip').textContent = size === 3
        ? 'Classic 3×3. Hard AI uses minimax and cannot lose.'
        : `${size}×${size} board, ${win.value} in a row wins. AI switches to a win/block heuristic (minimax is impossible at this size).`;
}
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

['mode', 'board-size', 'win-steps'].forEach((id) =>
    $(id).addEventListener('input', syncSetup));
syncSetup();

$('start-game-button').addEventListener('click', () => {
    settings = {
        mode: $('mode').value,
        difficulty: $('difficulty').value,
        nameX: $('player1-name').value.trim() || 'Player X',
        nameO: $('player2-name').value.trim() || 'Player O',
        size: clamp(Number($('board-size').value) || 3, 3, 10),
        winSteps: clamp(Number($('win-steps').value) || 3, 3, 10),
        firstPlayer: $('first-player').value,
    };
    settings.winSteps = Math.min(settings.winSteps, settings.size);

    scores = { X: 0, O: 0, draws: 0 };
    roundStarter = 'X';
    lastLoser = null;

    $('display-player1').textContent = settings.nameX;
    $('display-player2').textContent = settings.nameO;
    $('setup-view').hidden = true;
    $('game-view').hidden = false;
    startRound();
});

// ============================================================
// Board
// ============================================================

function buildBoard() {
    const boardEl = $('board');
    boardEl.style.gridTemplateColumns = `repeat(${settings.size}, 1fr)`;
    // Mark size shrinks as board grows
    const fontSize = settings.size <= 3 ? '2.6rem'
        : settings.size <= 5 ? '1.8rem'
            : settings.size <= 7 ? '1.3rem' : '0.95rem';

    boardEl.innerHTML = board.map((row, r) => row.map((cell, c) => `
    <button class="cell${cell ? ` filled mark-${cell.toLowerCase()}` : ''}"
            data-row="${r}" data-col="${c}" role="gridcell"
            style="font-size:${fontSize}"
            aria-label="Row ${r + 1}, column ${c + 1}${cell ? `, ${cell}` : ', empty'}">
      ${cell ? `<span class="mark">${cell}</span>` : '<span class="ghost"></span>'}
    </button>`).join('')).join('');

    boardEl.querySelectorAll('.cell').forEach((cellEl) => {
        cellEl.addEventListener('click', () =>
            handleCellClick(Number(cellEl.dataset.row), Number(cellEl.dataset.col)));
        cellEl.addEventListener('mouseenter', () => {
            const ghost = cellEl.querySelector('.ghost');
            if (ghost) ghost.textContent = currentPlayer;
        });
    });
    updateTurnUI();
}

function startRound() {
    clearTimeout(aiTimer);
    board = Array.from({ length: settings.size }, () => Array(settings.size).fill(''));
    moveHistory = [];
    gameActive = true;

    if (settings.firstPlayer === 'X') roundStarter = 'X';
    else if (settings.firstPlayer === 'loser' && lastLoser) roundStarter = lastLoser;
    // 'alternate' flips roundStarter in endRound()
    currentPlayer = roundStarter;

    $('status-message').textContent = '';
    $('modal').hidden = true;
    buildBoard();
    updateScores();
    maybeAIMove();
}

function updateScores() {
    $('score-x').textContent = `X: ${scores.X}`;
    $('score-o').textContent = `O: ${scores.O}`;
    $('score-draws').textContent = `Draws: ${scores.draws}`;
}

function updateTurnUI() {
    const boardEl = $('board');
    boardEl.classList.toggle('turn-x', gameActive && currentPlayer === 'X');
    boardEl.classList.toggle('turn-o', gameActive && currentPlayer === 'O');
    $('display-player1').classList.toggle('is-current-turn', gameActive && currentPlayer === 'X');
    $('display-player2').classList.toggle('is-current-turn', gameActive && currentPlayer === 'O');
    $('current-turn').textContent = gameActive
        ? `${nameOf(currentPlayer)}'s turn (${currentPlayer})`
        : '';
    $('undo-button').disabled = moveHistory.length === 0;
}

// ============================================================
// Moves / win detection
// ============================================================

function handleCellClick(row, col) {
    if (!gameActive || board[row][col]) return;
    if (settings.mode === 'pva' && currentPlayer === 'O') return;
    makeMove(row, col);
}

function makeMove(row, col) {
    board[row][col] = currentPlayer;
    moveHistory.push({ row, col, player: currentPlayer });
    beep(currentPlayer === 'X' ? 520 : 390);
    buildBoard();

    const winLine = findWinLine(row, col);
    if (winLine) return endRound(currentPlayer, winLine);
    if (moveHistory.length === settings.size * settings.size) return endRound(null);

    currentPlayer = other(currentPlayer);
    updateTurnUI();
    maybeAIMove();
}

/** Returns the winning cells through (row,col), or null. */
function findWinLine(row, col, grid = board) {
    const player = grid[row][col];
    if (!player) return null;
    const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];

    for (const [dr, dc] of directions) {
        const line = [{ row, col }];
        for (const sign of [1, -1]) {
            for (let i = 1; i < settings.winSteps; i++) {
                const r = row + sign * i * dr;
                const c = col + sign * i * dc;
                if (r < 0 || r >= settings.size || c < 0 || c >= settings.size) break;
                if (grid[r][c] !== player) break;
                line.push({ row: r, col: c });
            }
        }
        if (line.length >= settings.winSteps) return line.slice(0, settings.winSteps);
    }
    return null;
}

function endRound(winner, winLine) {
    gameActive = false;
    clearTimeout(aiTimer);

    if (winner) {
        scores[winner]++;
        lastLoser = other(winner);
        winLine.forEach(({ row, col }) => {
            document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`)
                .classList.add('winning');
        });
        $('status-message').textContent = `🎉 ${nameOf(winner)} wins!`;
        [523, 659, 784].forEach((freq, i) =>
            setTimeout(() => beep(freq, 0.14, 'triangle'), i * 110));
        if (settings.mode === 'pvp' || winner === 'X') launchConfetti();
    } else {
        scores.draws++;
        lastLoser = null;
        $('status-message').textContent = "🤝 It's a draw!";
        beep(300, 0.2, 'triangle');
    }

    if (settings.firstPlayer === 'alternate') roundStarter = other(roundStarter);
    updateScores();
    updateTurnUI();

    setTimeout(() => {
        $('modal-emoji').textContent = winner
            ? (settings.mode === 'pva' && winner === 'O' ? '🤖' : '🏆')
            : '🤝';
        $('modal-message').textContent = winner
            ? `${nameOf(winner)} wins!`
            : "It's a draw!";
        $('modal-score').textContent =
            `${settings.nameX} ${scores.X} — ${scores.draws} draws — ${scores.O} ${settings.nameO}`;
        $('modal').hidden = false;
        $('modal-play-again').focus();
    }, 900);
}

// Undo: in PvA take back both moves so it's your turn again
$('undo-button').addEventListener('click', () => {
    if (!moveHistory.length) return;
    clearTimeout(aiTimer);
    const steps = settings.mode === 'pva' && moveHistory.length >= 2 ? 2 : 1;
    for (let i = 0; i < steps && moveHistory.length; i++) {
        const { row, col } = moveHistory.pop();
        board[row][col] = '';
    }
    gameActive = true;
    currentPlayer = moveHistory.length
        ? other(moveHistory[moveHistory.length - 1].player)
        : roundStarter;
    $('status-message').textContent = '';
    document.querySelectorAll('.cell.winning')
        .forEach((cell) => cell.classList.remove('winning'));
    buildBoard();
});

// ============================================================
// AI
// ============================================================

function maybeAIMove() {
    if (settings.mode !== 'pva' || !gameActive || currentPlayer !== 'O') return;
    $('board').classList.add('ai-thinking');
    aiTimer = setTimeout(() => {
        $('board').classList.remove('ai-thinking');
        const move = chooseAIMove();
        if (move) makeMove(move.row, move.col);
    }, 550);
}

function emptyCells() {
    const cells = [];
    for (let r = 0; r < settings.size; r++) {
        for (let c = 0; c < settings.size; c++) {
            if (!board[r][c]) cells.push({ row: r, col: c });
        }
    }
    return cells;
}
const randomMove = (cells) => cells[Math.floor(Math.random() * cells.length)];

/** A move that completes a line for `player`, or null. */
function findWinningMove(player) {
    for (const { row, col } of emptyCells()) {
        board[row][col] = player;
        const wins = findWinLine(row, col) !== null;
        board[row][col] = '';
        if (wins) return { row, col };
    }
    return null;
}

function chooseAIMove() {
    const cells = emptyCells();
    if (!cells.length) return null;
    const { difficulty, size } = settings;

    if (difficulty === 'easy') {
        // Mostly random, occasionally takes the win
        const win = findWinningMove('O');
        if (win && Math.random() < 0.4) return win;
        return randomMove(cells);
    }

    if (difficulty === 'hard' && size === 3) {
        return minimaxMove();
    }

    // Medium, or hard on big boards: win > block > center > near own marks > random
    const win = findWinningMove('O');
    if (win) return win;
    const block = findWinningMove('X');
    if (block && (difficulty === 'hard' || Math.random() < 0.85)) return block;

    const center = Math.floor(size / 2);
    if (!board[center][center]) return { row: center, col: center };

    // Prefer cells adjacent to existing O marks (builds lines)
    const adjacent = cells.filter(({ row, col }) => {
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                const r = row + dr;
                const c = col + dc;
                if (r >= 0 && r < size && c >= 0 && c < size && board[r][c] === 'O') return true;
            }
        }
        return false;
    });
    return randomMove(adjacent.length ? adjacent : cells);
}

// --- Minimax with alpha-beta (3x3 only) ---
function minimaxMove() {
    let bestScore = -Infinity;
    let bestMoves = [];
    for (const { row, col } of emptyCells()) {
        board[row][col] = 'O';
        const score = minimax(0, false, -Infinity, Infinity);
        board[row][col] = '';
        if (score > bestScore) {
            bestScore = score;
            bestMoves = [{ row, col }];
        } else if (score === bestScore) {
            bestMoves.push({ row, col }); // variety among equal moves
        }
    }
    return randomMove(bestMoves);
}

function terminalWinner() {
    for (let r = 0; r < settings.size; r++) {
        for (let c = 0; c < settings.size; c++) {
            if (board[r][c] && findWinLine(r, c)) return board[r][c];
        }
    }
    return emptyCells().length === 0 ? 'tie' : null;
}

function minimax(depth, isMaximizing, alpha, beta) {
    const winner = terminalWinner();
    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (winner === 'tie') return 0;

    const player = isMaximizing ? 'O' : 'X';
    let best = isMaximizing ? -Infinity : Infinity;
    for (const { row, col } of emptyCells()) {
        board[row][col] = player;
        const score = minimax(depth + 1, !isMaximizing, alpha, beta);
        board[row][col] = '';
        if (isMaximizing) {
            best = Math.max(best, score);
            alpha = Math.max(alpha, score);
        } else {
            best = Math.min(best, score);
            beta = Math.min(beta, score);
        }
        if (beta <= alpha) break; // prune
    }
    return best;
}

// ============================================================
// Controls / modal / confetti / theme
// ============================================================

$('play-again-button').addEventListener('click', startRound);
$('modal-play-again').addEventListener('click', startRound);
$('restart-button').addEventListener('click', () => {
    scores = { X: 0, O: 0, draws: 0 };
    roundStarter = 'X';
    startRound();
});
function backToSetup() {
    clearTimeout(aiTimer);
    $('modal').hidden = true;
    $('game-view').hidden = true;
    $('setup-view').hidden = false;
}
$('back-to-setup-button').addEventListener('click', backToSetup);
$('modal-new-game').addEventListener('click', backToSetup);
$('modal').addEventListener('click', (event) => {
    if (event.target === $('modal')) $('modal').hidden = true;
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') $('modal').hidden = true;
});

function launchConfetti() {
    const canvas = $('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#66ff66', '#f56565', '#63b3ed', '#ecc94b', '#ed8936'];
    const pieces = Array.from({ length: 130 }, () => ({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.4,
        size: 6 + Math.random() * 7,
        speed: 2.4 + Math.random() * 3.2,
        drift: (Math.random() - 0.5) * 2.4,
        angle: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.25,
        color: colors[Math.floor(Math.random() * colors.length)],
    }));
    const start = performance.now();
    (function frame(now) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pieces.forEach((p) => {
            p.y += p.speed;
            p.x += p.drift;
            p.angle += p.spin;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            ctx.restore();
        });
        if (now - start < 2600) requestAnimationFrame(frame);
        else ctx.clearRect(0, 0, canvas.width, canvas.height);
    })(start);
}

function setTheme(light) {
    document.body.classList.toggle('light-mode', light);
    $('theme-toggle').textContent = light ? '🌙' : '☀️';
}
setTheme(store.get('tttLightMode', false) === true);
$('theme-toggle').addEventListener('click', () => {
    const light = !document.body.classList.contains('light-mode');
    store.set('tttLightMode', light);
    setTheme(light);
});

$('current-year').textContent = new Date().getFullYear();