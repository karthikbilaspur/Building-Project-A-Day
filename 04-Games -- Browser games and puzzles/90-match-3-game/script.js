const PROJECT_ID = "121";
const $ = (selector) => document.querySelector(selector);

const store = {
    get(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + key)) ?? fallback;
        } catch {
            return fallback;
        }
    },
    set(key, value) {
        localStorage.setItem(PROJECT_ID + ":" + key, JSON.stringify(value));
    },
};

const say = (selector, text) => {
    const element = $(selector);
    if (element) element.textContent = text;
};

const GEMS = ["🍓", "🍋", "🍇", "🍏", "🫐", "🥥"];
const SIZE = 8;
const TARGET = 500;
const STARTING_MOVES = 25;

const root = $("#match-board");

let board = [];
let selected = null;
let score = 0;
let moves = STARTING_MOVES;
let locked = false;
let gameOver = false;
let hintPair = [];
let best = store.get("best", 0);

const randomGem = () => Math.floor(Math.random() * GEMS.length);
const indexOf = (row, col) => row * SIZE + col;
const rowColOf = (index) => [Math.floor(index / SIZE), index % SIZE];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ------------------------------------------------------------------ */
/* Match detection                                                     */
/* ------------------------------------------------------------------ */

function findMatches(currentBoard = board) {
    const marked = new Set();
    const groups = [];

    // Horizontal matches
    for (let row = 0; row < SIZE; row++) {
        let col = 0;

        while (col < SIZE) {
            let end = col;

            while (
                end + 1 < SIZE &&
                currentBoard[indexOf(row, end + 1)] === currentBoard[indexOf(row, col)]
            ) {
                end++;
            }

            if (end - col + 1 >= 3) {
                const group = [];

                for (let k = col; k <= end; k++) {
                    marked.add(indexOf(row, k));
                    group.push(indexOf(row, k));
                }

                groups.push(group);
            }

            col = end + 1;
        }
    }

    // Vertical matches
    for (let col = 0; col < SIZE; col++) {
        let row = 0;

        while (row < SIZE) {
            let end = row;

            while (
                end + 1 < SIZE &&
                currentBoard[indexOf(end + 1, col)] === currentBoard[indexOf(row, col)]
            ) {
                end++;
            }

            if (end - row + 1 >= 3) {
                const group = [];

                for (let k = row; k <= end; k++) {
                    marked.add(indexOf(k, col));
                    group.push(indexOf(k, col));
                }

                groups.push(group);
            }

            row = end + 1;
        }
    }

    return { marked, groups };
}

function possibleMove(currentBoard = board) {
    for (let i = 0; i < SIZE * SIZE; i++) {
        const [row, col] = rowColOf(i);

        for (const [dr, dc] of [
            [0, 1],
            [1, 0],
        ]) {
            const nextRow = row + dr;
            const nextCol = col + dc;

            if (nextRow >= SIZE || nextCol >= SIZE) continue;

            const j = indexOf(nextRow, nextCol);

            [currentBoard[i], currentBoard[j]] = [currentBoard[j], currentBoard[i]];
            const works = findMatches(currentBoard).marked.size > 0;
            [currentBoard[i], currentBoard[j]] = [currentBoard[j], currentBoard[i]];

            if (works) return [i, j];
        }
    }

    return null;
}

/* ------------------------------------------------------------------ */
/* Board setup and rendering                                           */
/* ------------------------------------------------------------------ */

function makeBoard() {
    do {
        board = Array.from({ length: SIZE * SIZE }, randomGem);
    } while (findMatches().marked.size > 0 || !possibleMove());
}

function shuffleBoard() {
    do {
        board.sort(() => Math.random() - 0.5);
    } while (findMatches().marked.size > 0 || !possibleMove());
}

function render(matched = new Set()) {
    root.innerHTML = board
        .map((gem, i) => {
            const [row, col] = rowColOf(i);
            const classes = [
                "cell",
                selected === i ? "selected" : "",
                hintPair.includes(i) ? "hint" : "",
                matched.has(i) ? "matched" : "",
            ]
                .filter(Boolean)
                .join(" ");

            return `
        <button
          class="${classes}"
          data-i="${i}"
          aria-label="Row ${row + 1} column ${col + 1} ${GEMS[gem]}"
          ${locked || gameOver ? "disabled" : ""}
        >${GEMS[gem]}</button>`;
        })
        .join("");

    say("#score", score);
    say("#moves", moves);
    say("#target", TARGET);
    say("#best", Math.max(best, score));

    $("#progress-bar").style.width =
        Math.min(100, (score / TARGET) * 100) + "%";
}

function newGame() {
    score = 0;
    moves = STARTING_MOVES;
    selected = null;
    hintPair = [];
    locked = false;
    gameOver = false;

    makeBoard();
    render();

    say(
        "#status",
        "Select a gem, then an adjacent gem to swap. You can also swipe."
    );
    say("#last-move", "No moves yet.");
}

/* ------------------------------------------------------------------ */
/* Resolving matches and cascades                                      */
/* ------------------------------------------------------------------ */

async function resolveBoard() {
    let combo = 0;
    let total = 0;

    while (true) {
        const { marked, groups } = findMatches();
        if (marked.size === 0) break;

        combo++;

        let points = 0;
        groups.forEach((group) => {
            if (group.length === 3) points += 30;
            else if (group.length === 4) points += 60;
            else points += 100;
        });
        points *= combo;

        score += points;
        total += points;

        render(marked);
        await wait(300);

        marked.forEach((i) => {
            board[i] = null;
        });

        // Gravity: surviving gems fall, new gems fill from the top
        for (let col = 0; col < SIZE; col++) {
            const survivors = [];

            for (let row = SIZE - 1; row >= 0; row--) {
                const gem = board[indexOf(row, col)];
                if (gem !== null) survivors.push(gem);
            }

            for (let row = SIZE - 1; row >= 0; row--) {
                board[indexOf(row, col)] = survivors[SIZE - 1 - row] ?? randomGem();
            }
        }

        render();
        await wait(180);
    }

    return { combo, total };
}

async function trySwap(i, j) {
    if (locked || gameOver || i === j) return;

    const [row, col] = rowColOf(i);
    const [nextRow, nextCol] = rowColOf(j);

    // Not adjacent: treat the second click as a new selection
    if (Math.abs(row - nextRow) + Math.abs(col - nextCol) !== 1) {
        selected = j;
        hintPair = [];
        render();
        return;
    }

    locked = true;
    selected = null;
    hintPair = [];

    [board[i], board[j]] = [board[j], board[i]];
    render();
    await wait(160);

    // Invalid swap: reverse it, no move used
    if (findMatches().marked.size === 0) {
        [board[i], board[j]] = [board[j], board[i]];
        locked = false;
        render();
        say("#status", "That swap did not make a match. No move used.");
        return;
    }

    moves--;

    const { combo, total } = await resolveBoard();

    say(
        "#last-move",
        `Swap scored ${total} points` +
        (combo > 1 ? ` with a ×${combo} cascade combo.` : ".")
    );

    if (score >= TARGET) {
        const bonus = moves * 20;
        score += bonus;
        gameOver = true;
        say(
            "#status",
            `Target reached — you win! 🎉 Unused-move bonus +${bonus}. Final score ${score}.`
        );
    } else if (moves <= 0) {
        gameOver = true;
        say(
            "#status",
            `Game over. Final score ${score} / ${TARGET}. Press New game.`
        );
    } else if (!possibleMove()) {
        shuffleBoard();
        say("#status", "No possible moves left, so the board was shuffled for free.");
    } else {
        say(
            "#status",
            combo > 1 ? `Cascade combo ×${combo}! Keep going.` : "Nice match!"
        );
    }

    if (score > best) {
        best = score;
        store.set("best", best);
    }

    locked = false;
    render();
}

/* ------------------------------------------------------------------ */
/* Controls                                                            */
/* ------------------------------------------------------------------ */

// Click / tap to select, then click an adjacent gem
root.addEventListener("click", (event) => {
    const element = event.target.closest("[data-i]");
    if (!element || locked || gameOver) return;

    const i = Number(element.dataset.i);

    if (selected === null) {
        selected = i;
        hintPair = [];
        render();
    } else if (selected === i) {
        selected = null;
        render();
    } else {
        trySwap(selected, i);
    }
});

// Swipe / drag to swap
let swipeStart = null;

root.addEventListener("pointerdown", (event) => {
    const element = event.target.closest("[data-i]");
    if (!element) return;

    swipeStart = {
        index: Number(element.dataset.i),
        x: event.clientX,
        y: event.clientY,
    };
});

root.addEventListener("pointerup", (event) => {
    if (!swipeStart) return;

    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;

    if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) {
        const [row, col] = rowColOf(swipeStart.index);
        let nextRow = row;
        let nextCol = col;

        if (Math.abs(dx) > Math.abs(dy)) nextCol += Math.sign(dx);
        else nextRow += Math.sign(dy);

        if (
            nextRow >= 0 &&
            nextRow < SIZE &&
            nextCol >= 0 &&
            nextCol < SIZE
        ) {
            trySwap(swipeStart.index, indexOf(nextRow, nextCol));
        }
    }

    swipeStart = null;
});

$("#hint").addEventListener("click", () => {
    if (locked || gameOver) return;

    const move = possibleMove();
    hintPair = move || [];
    render();

    say(
        "#status",
        move ? "Hint: swap the two highlighted gems." : "No move available."
    );

    setTimeout(() => {
        hintPair = [];
        render();
    }, 2500);
});

$("#shuffle").addEventListener("click", () => {
    if (locked || gameOver) return;

    shuffleBoard();
    selected = null;
    hintPair = [];
    render();
    say("#status", "Board shuffled. No move used.");
});

$("#new").addEventListener("click", newGame);

newGame();