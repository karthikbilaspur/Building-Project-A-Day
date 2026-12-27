const $ = (selector) => document.querySelector(selector);

const say = (selector, text) => {
    const element = $(selector);
    if (element) element.textContent = text;
};

const root = $("#pegs");

const SIZE = 7;
const DIRECTIONS = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1], [0, 1],
    [1, -1], [1, 0], [1, 1],
];

let board;
let turn;
let selected;
let captures;
let history;
let undoStack;
let chaining = false;
let gameOver = false;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

// Cross-shaped board: corners outside rows/cols 2–4 are not holes
const isHole = (row, col) =>
    row >= 0 &&
    row < SIZE &&
    col >= 0 &&
    col < SIZE &&
    ((row >= 2 && row <= 4) || (col >= 2 && col <= 4));

// Board notation, e.g. row 6, col 3 -> "D1"
const squareName = (row, col) => `${"ABCDEFG"[col]}${SIZE - row}`;

const countPegs = (player) =>
    board.flat().filter((value) => value === player).length;

const snapshot = () =>
    JSON.parse(
        JSON.stringify({ board, turn, captures, history })
    );

const isComputerTurn = () =>
    $("#mode").value === "ai" && turn === 2;

/* ------------------------------------------------------------------ */
/* Setup                                                               */
/* ------------------------------------------------------------------ */

function reset() {
    board = Array.from({ length: SIZE }, (_, row) =>
        Array.from({ length: SIZE }, (_, col) => {
            if (!isHole(row, col)) return null;
            if (row < 2) return 2;
            if (row > 4) return 1;
            return (row + col) % 2 ? 1 : 2;
        })
    );

    board[3][3] = 0; // Centre hole starts empty

    turn = 1;
    selected = null;
    captures = [0, 0];
    history = [];
    undoStack = [];
    chaining = false;
    gameOver = false;

    say(
        "#status",
        "Step into an adjacent empty hole, or jump over a peg to capture it."
    );

    render();
}

/* ------------------------------------------------------------------ */
/* Move generation                                                     */
/* ------------------------------------------------------------------ */

function movesFor(row, col, capturesOnly = false) {
    const player = board[row][col];
    const moves = [];

    if (!player) return moves;

    for (const [dr, dc] of DIRECTIONS) {
        const midRow = row + dr;
        const midCol = col + dc;
        const landRow = row + dr * 2;
        const landCol = col + dc * 2;

        // Normal step into an adjacent empty hole
        if (
            !capturesOnly &&
            isHole(midRow, midCol) &&
            board[midRow][midCol] === 0
        ) {
            moves.push({ row: midRow, col: midCol, capture: false });
        }

        // Jump over an opposing peg into an empty hole
        if (
            isHole(landRow, landCol) &&
            board[landRow][landCol] === 0 &&
            isHole(midRow, midCol) &&
            board[midRow][midCol] !== 0 &&
            board[midRow][midCol] !== player
        ) {
            moves.push({
                row: landRow,
                col: landCol,
                capture: true,
                jumped: [midRow, midCol],
            });
        }
    }

    return moves;
}

function allMoves(player, capturesOnly = false) {
    const moves = [];

    for (let row = 0; row < SIZE; row++) {
        for (let col = 0; col < SIZE; col++) {
            if (board[row][col] !== player) continue;

            movesFor(row, col, capturesOnly).forEach((move) => {
                moves.push({ from: [row, col], ...move });
            });
        }
    }

    return moves;
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

function render() {
    const legalMoves = selected
        ? movesFor(selected[0], selected[1], chaining)
        : [];

    root.innerHTML = board
        .flatMap((rowValues, row) =>
            rowValues.map((value, col) => {
                if (value === null) {
                    return `<span class="blank"></span>`;
                }

                const move = legalMoves.find(
                    (m) => m.row === row && m.col === col
                );

                if (value === 0) {
                    const classes = [
                        "hole",
                        move ? "legal" : "",
                        move?.capture ? "capture" : "",
                    ]
                        .filter(Boolean)
                        .join(" ");

                    const symbol = move?.capture ? "◎" : move ? "●" : "·";

                    return `
            <button
              class="${classes}"
              data-r="${row}"
              data-c="${col}"
              aria-label="Empty hole ${squareName(row, col)}"
            >${symbol}</button>`;
                }

                const classes = [
                    "hole",
                    "peg",
                    `p${value}`,
                    value === turn && !gameOver ? "turn" : "",
                    selected && selected[0] === row && selected[1] === col
                        ? "selected"
                        : "",
                ]
                    .filter(Boolean)
                    .join(" ");

                return `
          <button
            class="${classes}"
            data-r="${row}"
            data-c="${col}"
            aria-label="Player ${value} peg at ${squareName(row, col)}"
          >●</button>`;
            })
        )
        .join("");

    say(
        "#turn",
        gameOver
            ? "Game over"
            : chaining
                ? `Player ${turn} may jump again, or click the peg to end turn`
                : `Player ${turn}'s turn · select a peg`
    );

    say("#p1", captures[0]);
    say("#p2", captures[1]);
    say("#left1", countPegs(1));
    say("#left2", countPegs(2));

    $("#history").innerHTML = history.length
        ? history.map((entry) => `<li>${entry}</li>`).join("")
        : "<li>No moves yet.</li>";

    $("#undo").disabled = undoStack.length === 0;
}

/* ------------------------------------------------------------------ */
/* Game flow                                                           */
/* ------------------------------------------------------------------ */

function checkGameEnd() {
    // A player has lost every peg
    if (countPegs(1) === 0 || countPegs(2) === 0) {
        gameOver = true;
        const winner = countPegs(1) ? 1 : 2;

        say(
            "#status",
            `Player ${winner} wins by capturing every opposing peg! 🎉`
        );
        return true;
    }

    // Player to move has no legal move
    if (allMoves(turn).length === 0) {
        gameOver = true;

        if (captures[0] === captures[1]) {
            say("#status", "No moves left. It is a draw on captures.");
        } else {
            const winner = captures[0] > captures[1] ? 1 : 2;
            say(
                "#status",
                `No moves left. Player ${winner} wins on captures ` +
                `${captures[winner - 1]}–${captures[2 - winner]}.`
            );
        }

        return true;
    }

    return false;
}

function endTurn() {
    selected = null;
    chaining = false;
    turn = turn === 1 ? 2 : 1;

    if (!checkGameEnd()) {
        say("#status", `Player ${turn} to move.`);

        if (isComputerTurn()) {
            setTimeout(computerMove, 550);
        }
    }

    render();
}

function doMove(from, move) {
    undoStack.push(snapshot());

    const [row, col] = from;
    const player = board[row][col];

    board[move.row][move.col] = player;
    board[row][col] = 0;

    if (move.capture) {
        const [jumpedRow, jumpedCol] = move.jumped;
        board[jumpedRow][jumpedCol] = 0;
        captures[player - 1]++;

        history.push(
            `P${player}: ${squareName(row, col)} × ` +
            `${squareName(move.row, move.col)} captured`
        );

        selected = [move.row, move.col];

        // Chained capture available with the same peg?
        const canChain =
            countPegs(1) > 0 &&
            countPegs(2) > 0 &&
            movesFor(move.row, move.col, true).length > 0;

        if (canChain) {
            chaining = true;

            say(
                "#status",
                `Capture! Player ${player} may chain another jump, ` +
                "or click the peg to end the turn."
            );

            render();

            if (isComputerTurn()) {
                setTimeout(computerMove, 550);
            }

            return;
        }
    } else {
        history.push(
            `P${player}: ${squareName(row, col)} → ` +
            `${squareName(move.row, move.col)}`
        );
    }

    endTurn();
}

/* ------------------------------------------------------------------ */
/* Computer opponent                                                   */
/* ------------------------------------------------------------------ */

function computerMove() {
    if (gameOver || turn !== 2) return;

    let options;

    if (chaining && selected) {
        options = movesFor(selected[0], selected[1], true).map((move) => ({
            from: selected,
            ...move,
        }));
    } else {
        const captureMoves = allMoves(2, true);
        options = captureMoves.length ? captureMoves : allMoves(2);
    }

    if (options.length === 0) {
        if (chaining) endTurn();
        return;
    }

    const move = options[Math.floor(Math.random() * options.length)];
    doMove(move.from, move);
}

/* ------------------------------------------------------------------ */
/* Controls                                                            */
/* ------------------------------------------------------------------ */

root.addEventListener("click", (event) => {
    if (gameOver || isComputerTurn()) return;

    const element = event.target.closest("[data-r]");
    if (!element) return;

    const row = Number(element.dataset.r);
    const col = Number(element.dataset.c);

    // Clicking the selected peg again
    if (selected && selected[0] === row && selected[1] === col) {
        if (chaining) {
            endTurn();
        } else {
            selected = null;
            render();
        }
        return;
    }

    // Clicking a highlighted destination
    if (selected) {
        const move = movesFor(selected[0], selected[1], chaining).find(
            (m) => m.row === row && m.col === col
        );

        if (move) {
            doMove(selected, move);
            return;
        }
    }

    // Selecting one of your own pegs
    if (board[row][col] === turn && !chaining) {
        selected = [row, col];
        render();
    } else if (!chaining) {
        say(
            "#status",
            `Select a Player ${turn} peg, then a highlighted hole.`
        );
    }
});

$("#undo").addEventListener("click", () => {
    if (undoStack.length === 0) return;

    let state = undoStack.pop();

    // In vs-computer mode, also take back the computer's reply
    if ($("#mode").value === "ai" && undoStack.length > 0) {
        state = undoStack.pop();
    }

    ({ board, turn, captures, history } = state);

    selected = null;
    chaining = false;
    gameOver = false;

    say("#status", "Move undone.");
    render();
});

$("#reset").addEventListener("click", reset);
$("#mode").addEventListener("change", reset);

reset();