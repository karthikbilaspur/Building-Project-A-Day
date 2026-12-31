const PROJECT_ID = "116";
const $ = (s, root = document) => root.querySelector(s);
const say = (selector, text) => { const el = $(selector); if (el) el.textContent = text; };

const GLYPH = { w: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" }, b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" } };
const VALUE = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
const PST = {
    p: [0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
    n: [-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
    b: [-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
    r: [0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
    q: [-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
    k: [-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]
};

const rowOf = i => Math.floor(i / 8), colOf = i => i % 8;
const inside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const sqName = i => "abcdefgh"[colOf(i)] + (8 - rowOf(i));
const other = s => s === "w" ? "b" : "w";

function startState() {
    const board = Array(64).fill(null), back = "rnbqkbnr";
    for (let c = 0; c < 8; c++) {
        board[c] = { t: back[c], s: "b" }; board[8 + c] = { t: "p", s: "b" };
        board[48 + c] = { t: "p", s: "w" }; board[56 + c] = { t: back[c], s: "w" };
    }
    return { board, turn: "w", castle: { wK: 1, wQ: 1, bK: 1, bQ: 1 }, ep: -1, half: 0 };
}
const clone = st => ({ board: st.board.map(p => p && { ...p }), turn: st.turn, castle: { ...st.castle }, ep: st.ep, half: st.half });

/* Position key for threefold repetition */
const posKey = st =>
    st.board.map(p => p ? (p.s === "w" ? p.t.toUpperCase() : p.t) : ".").join("") +
    st.turn + Object.values(st.castle).join("") + st.ep;

function attacked(st, sq, by) {
    const r = rowOf(sq), c = colOf(sq), b = st.board;
    const pr = by === "w" ? r + 1 : r - 1;
    for (const dc of [-1, 1]) if (inside(pr, c + dc)) { const p = b[pr * 8 + c + dc]; if (p && p.s === by && p.t === "p") return true; }
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]])
        if (inside(r + dr, c + dc)) { const p = b[(r + dr) * 8 + c + dc]; if (p && p.s === by && p.t === "n") return true; }
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        if (inside(r + dr, c + dc)) { const p = b[(r + dr) * 8 + c + dc]; if (p && p.s === by && p.t === "k") return true; }
    }
    const rays = [[-1,0,"rq"],[1,0,"rq"],[0,-1,"rq"],[0,1,"rq"],[-1,-1,"bq"],[-1,1,"bq"],[1,-1,"bq"],[1,1,"bq"]];
    for (const [dr, dc, types] of rays) {
        let R = r + dr, C = c + dc;
        while (inside(R, C)) {
            const p = b[R * 8 + C];
            if (p) { if (p.s === by && types.includes(p.t)) return true; break; }
            R += dr; C += dc;
        }
    }
    return false;
}
const kingSq = (st, s) => st.board.findIndex(p => p && p.t === "k" && p.s === s);
const inCheck = (st, s) => attacked(st, kingSq(st, s), other(s));

function pseudoMoves(st, i) {
    const p = st.board[i]; if (!p) return [];
    const r = rowOf(i), c = colOf(i), moves = [];
    const add = (to, extra = {}) => moves.push({ from: i, to, piece: p.t, capture: !!st.board[to], ...extra });
    if (p.t === "p") {
        const d = p.s === "w" ? -1 : 1, startRow = p.s === "w" ? 6 : 1, promoRow = p.s === "w" ? 0 : 7;
        const pushPawn = to => rowOf(to) === promoRow
            ? ["q", "r", "b", "n"].forEach(t => add(to, { promotion: t }))
            : add(to);
        if (inside(r + d, c) && !st.board[(r + d) * 8 + c]) {
            pushPawn((r + d) * 8 + c);
            if (r === startRow && !st.board[(r + 2 * d) * 8 + c]) add((r + 2 * d) * 8 + c, { double: true });
        }
        for (const dc of [-1, 1]) {
            if (!inside(r + d, c + dc)) continue;
            const to = (r + d) * 8 + c + dc, q = st.board[to];
            if (q && q.s !== p.s) pushPawn(to);
            else if (to === st.ep) add(to, { enPassant: true, capture: true });
        }
        return moves;
    }
    if (p.t === "n" || p.t === "k") {
        const dirs = p.t === "n"
            ? [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]
            : [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
        for (const [dr, dc] of dirs) {
            if (!inside(r + dr, c + dc)) continue;
            const to = (r + dr) * 8 + c + dc, q = st.board[to];
            if (!q || q.s !== p.s) add(to);
        }
        if (p.t === "k") {
            const home = p.s === "w" ? 60 : 4, enemy = other(p.s);
            const tryCastle = (right, empty, safe, to, rookFrom, rookTo) => {
                if (i === home && st.castle[right] && empty.every(x => !st.board[x]) && safe.every(x => !attacked(st, x, enemy)))
                    add(to, { castle: right, rookFrom, rookTo });
            };
            if (p.s === "w") { tryCastle("wK", [61,62], [60,61,62], 62, 63, 61); tryCastle("wQ", [59,58,57], [60,59,58], 58, 56, 59); }
            else { tryCastle("bK", [5,6], [4,5,6], 6, 7, 5); tryCastle("bQ", [3,2,1], [4,3,2], 2, 0, 3); }
        }
        return moves;
    }
    const dirs = p.t === "r" ? [[-1,0],[1,0],[0,-1],[0,1]]
        : p.t === "b" ? [[-1,-1],[-1,1],[1,-1],[1,1]]
        : [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
    for (const [dr, dc] of dirs) {
        let R = r + dr, C = c + dc;
        while (inside(R, C)) {
            const to = R * 8 + C, q = st.board[to];
            if (!q) add(to);
            else { if (q.s !== p.s) add(to); break; }
            R += dr; C += dc;
        }
    }
    return moves;
}

function applyMove(st, m) {
    const next = clone(st), p = next.board[m.from];
    next.half = (p.t === "p" || m.capture) ? 0 : next.half + 1;
    if (m.enPassant) next.board[m.to + (p.s === "w" ? 8 : -8)] = null;
    next.board[m.to] = m.promotion ? { t: m.promotion, s: p.s } : p;
    next.board[m.from] = null;
    if (m.castle) { next.board[m.rookTo] = next.board[m.rookFrom]; next.board[m.rookFrom] = null; }
    if (p.t === "k") { if (p.s === "w") next.castle.wK = next.castle.wQ = 0; else next.castle.bK = next.castle.bQ = 0; }
    const rookRights = { 63: "wK", 56: "wQ", 7: "bK", 0: "bQ" };
    if (rookRights[m.from]) next.castle[rookRights[m.from]] = 0;
    if (rookRights[m.to]) next.castle[rookRights[m.to]] = 0;
    next.ep = m.double ? (m.from + m.to) / 2 : -1;
    next.turn = other(st.turn);
    return next;
}

function legalMoves(st, side = st.turn) {
    const out = [];
    st.board.forEach((p, i) => {
        if (!p || p.s !== side) return;
        for (const m of pseudoMoves(st, i)) if (!inCheck(applyMove(st, m), side)) out.push(m);
    });
    return out;
}

/* Insufficient material: K vs K, K+minor vs K, K+B vs K+B same-colour bishops */
function insufficientMaterial(st) {
    const pieces = st.board.map((p, i) => p && { ...p, i }).filter(Boolean);
    const rest = pieces.filter(p => p.t !== "k");
    if (!rest.length) return true;
    if (rest.length === 1 && "bn".includes(rest[0].t)) return true;
    if (rest.length === 2 && rest.every(p => p.t === "b") && rest[0].s !== rest[1].s)
        return (rowOf(rest[0].i) + colOf(rest[0].i)) % 2 === (rowOf(rest[1].i) + colOf(rest[1].i)) % 2;
    return false;
}

function evaluate(st) {
    let score = 0;
    st.board.forEach((p, i) => {
        if (!p) return;
        const pst = p.s === "w" ? PST[p.t][i] : PST[p.t][(7 - rowOf(i)) * 8 + colOf(i)];
        score += (p.s === "w" ? 1 : -1) * (VALUE[p.t] + pst);
    });
    return score;
}
function search(st, depth, alpha, beta) {
    const moves = legalMoves(st);
    if (!moves.length) return inCheck(st, st.turn) ? (st.turn === "w" ? -99999 - depth : 99999 + depth) : 0;
    if (depth === 0 || st.half >= 100) return evaluate(st);
    moves.sort((a, b) => (b.capture ? VALUE[st.board[b.to]?.t || "p"] : 0) - (a.capture ? VALUE[st.board[a.to]?.t || "p"] : 0));
    if (st.turn === "w") {
        let best = -Infinity;
        for (const m of moves) { best = Math.max(best, search(applyMove(st, m), depth - 1, alpha, beta)); alpha = Math.max(alpha, best); if (beta <= alpha) break; }
        return best;
    }
    let best = Infinity;
    for (const m of moves) { best = Math.min(best, search(applyMove(st, m), depth - 1, alpha, beta)); beta = Math.min(beta, best); if (beta <= alpha) break; }
    return best;
}
function bestAiMove(st, depth) {
    const moves = legalMoves(st).sort(() => Math.random() - 0.5);
    let best = null, bestScore = st.turn === "w" ? -Infinity : Infinity;
    for (const m of moves) {
        const s = search(applyMove(st, m), depth - 1, -Infinity, Infinity);
        if (st.turn === "w" ? s > bestScore : s < bestScore) { bestScore = s; best = m; }
    }
    return best;
}

/* ---------- UI ---------- */
let state, selected = null, history = [], snapshots = [], caps = { w: [], b: [] };
let flipped = false, hints = true, gameOver = false, lastMove = null, pendingPromo = null;
let resultText = "", positionCounts = {};

const humanTurn = () => $("#mode").value === "2p" || state.turn === $("#side").value;

function notation(st, m, next) {
    if (m.castle) return (m.castle.endsWith("K") ? "O-O" : "O-O-O") + suffix(next);
    let text = "";
    if (m.piece === "p") text = (m.capture ? "abcdefgh"[colOf(m.from)] + "x" : "") + sqName(m.to) + (m.promotion ? "=" + m.promotion.toUpperCase() : "");
    else {
        const rivals = legalMoves(st).filter(x => x.piece === m.piece && x.to === m.to && x.from !== m.from);
        let dis = "";
        if (rivals.length) dis = rivals.some(x => colOf(x.from) === colOf(m.from)) ? String(8 - rowOf(m.from)) : "abcdefgh"[colOf(m.from)];
        text = m.piece.toUpperCase() + dis + (m.capture ? "x" : "") + sqName(m.to);
    }
    return text + suffix(next);
}
function suffix(next) {
    if (!legalMoves(next).length) return inCheck(next, next.turn) ? "#" : "";
    return inCheck(next, next.turn) ? "+" : "";
}

function paintEval() {
    const cp = evaluate(state);
    /* Sigmoid squashes centipawns into a 5 to 95 percent bar */
    const pct = 5 + 90 / (1 + Math.exp(-cp / 400));
    $("#eval-fill").style.height = (flipped ? 100 - pct : pct) + "%";
    say("#eval-label", (cp >= 0 ? "+" : "") + (cp / 100).toFixed(1));
}

function render() {
    const el = $("#chess");
    const targets = selected !== null && hints ? legalMoves(state).filter(m => m.from === selected) : [];
    const checkSq = inCheck(state, state.turn) ? kingSq(state, state.turn) : -1;
    const order = [...Array(64).keys()];
    if (flipped) order.reverse();
    el.innerHTML = order.map(i => {
        const p = state.board[i], r = rowOf(i), c = colOf(i);
        const target = targets.find(m => m.to === i);
        const classes = ["cell", (r + c) % 2 ? "dark" : "light",
            p ? (p.s === "w" ? "white-piece" : "black-piece") : "",
            selected === i ? "selected" : "",
            lastMove && (lastMove.from === i || lastMove.to === i) ? "last-move" : "",
            i === checkSq ? "in-check" : ""].join(" ");
        const showFile = flipped ? r === 0 : r === 7, showRank = flipped ? c === 7 : c === 0;
        return `<button class="${classes}" data-i="${i}" role="gridcell" aria-label="${sqName(i)}${p ? " " + (p.s === "w" ? "white" : "black") + " " + p.t : ""}">
      ${showRank ? `<span class="coord rank">${8 - r}</span>` : ""}
      ${showFile ? `<span class="coord file">${"abcdefgh"[c]}</span>` : ""}
      ${p ? GLYPH[p.s][p.t] : ""}
      ${target ? (target.capture ? '<span class="ring"></span>' : '<span class="dot"></span>') : ""}
    </button>`;
    }).join("");

    const moves = legalMoves(state);
    const repeated = (positionCounts[posKey(state)] || 0) >= 3;
    if (!resultText) {
        if (!moves.length) resultText = inCheck(state, state.turn)
            ? `Checkmate. ${state.turn === "w" ? "Black" : "White"} wins.`
            : "Stalemate. The game is a draw.";
        else if (state.half >= 100) resultText = "Draw by the fifty-move rule.";
        else if (repeated) resultText = "Draw by threefold repetition.";
        else if (insufficientMaterial(state)) resultText = "Draw by insufficient material.";
    }
    gameOver = !!resultText;
    say("#turn", gameOver ? "Game over" : `${state.turn === "w" ? "White" : "Black"} to move${inCheck(state, state.turn) ? ", in check" : ""}`);
    if (gameOver) say("#chess-status", resultText);

    const sortCaps = list => [...list].sort((a, b) => VALUE[b] - VALUE[a]);
    say("#capw", sortCaps(caps.w).map(t => GLYPH.b[t]).join(" ") || "—");
    say("#capb", sortCaps(caps.b).map(t => GLYPH.w[t]).join(" ") || "—");
    const diff = caps.w.reduce((a, t) => a + VALUE[t], 0) - caps.b.reduce((a, t) => a + VALUE[t], 0);
    say("#diffw", diff > 0 ? "+" + Math.round(diff / 100) : "");
    say("#diffb", diff < 0 ? "+" + Math.round(-diff / 100) : "");
    $("#moves").innerHTML = history.map((m, i) => i % 2 === 0 ? `<li>${m}${history[i + 1] ? " &nbsp; " + history[i + 1] : ""}</li>` : "").join("");
    $("#moves").scrollTop = $("#moves").scrollHeight;
    paintEval();
}

function playMove(m) {
    snapshots.push(JSON.stringify({ state, caps, history, lastMove, positionCounts }));
    const captured = m.enPassant ? "p" : state.board[m.to]?.t;
    const next = applyMove(state, m);
    history.push(notation(state, m, next));
    if (captured) caps[state.turn].push(captured);
    state = next; lastMove = m; selected = null;
    positionCounts[posKey(state)] = (positionCounts[posKey(state)] || 0) + 1;
    say("#chess-status", `Played ${history[history.length - 1]}.`);
    render();
    maybeAi();
}
function maybeAi() {
    if (gameOver || humanTurn()) return;
    say("#chess-status", "AI is thinking…");
    setTimeout(() => {
        if (gameOver) return;
        const m = bestAiMove(state, +$("#level").value);
        if (m) playMove(m);
    }, 60);
}

function newGame() {
    state = startState(); selected = null; history = []; snapshots = [];
    caps = { w: [], b: [] }; lastMove = null; gameOver = false; resultText = "";
    positionCounts = { [posKey(state)]: 1 };
    flipped = $("#mode").value === "ai" && $("#side").value === "b";
    say("#chess-status", "Select a piece, then a destination square.");
    render(); maybeAi();
}

$("#chess").onclick = e => {
    const btn = e.target.closest("[data-i]");
    if (!btn || gameOver || !humanTurn()) return;
    const i = +btn.dataset.i;
    if (selected !== null) {
        const options = legalMoves(state).filter(m => m.from === selected && m.to === i);
        if (options.length > 1) { pendingPromo = options; showPromotion(); return; }
        if (options.length === 1) { playMove(options[0]); return; }
    }
    selected = state.board[i]?.s === state.turn ? i : null;
    render();
};
function showPromotion() {
    $("#promo-choices").innerHTML = pendingPromo.map((m, idx) =>
        `<button class="btn secondary" data-promo="${idx}">${GLYPH[state.turn][m.promotion]}</button>`).join("");
    $("#promotion").hidden = false;
}
$("#promo-choices").onclick = e => {
    const b = e.target.closest("[data-promo]");
    if (!b) return;
    $("#promotion").hidden = true;
    playMove(pendingPromo[+b.dataset.promo]);
    pendingPromo = null;
};
$("#new").onclick = newGame;
$("#mode").onchange = newGame;
$("#side").onchange = newGame;
$("#level").onchange = newGame;
$("#flip").onclick = () => { flipped = !flipped; render(); };
$("#hints").onclick = () => {
    hints = !hints;
    say("#hints", `Hints: ${hints ? "on" : "off"}`);
    $("#hints").setAttribute("aria-pressed", String(hints));
    render();
};
$("#resign").onclick = () => {
    if (gameOver) return;
    const loser = $("#mode").value === "ai" ? $("#side").value : state.turn;
    resultText = `${loser === "w" ? "White" : "Black"} resigned. ${loser === "w" ? "Black" : "White"} wins.`;
    render();
};
$("#copy-pgn").onclick = async () => {
    const moves = history.map((m, i) => i % 2 === 0 ? `${i / 2 + 1}. ${m}` : m).join(" ");
    const result = resultText.includes("White wins") ? "1-0"
        : resultText.includes("Black wins") ? "0-1"
        : resultText ? "1/2-1/2" : "*";
    const pgn = `[Event "Casual Game"]\n[Site "Building-Projects-A-Day"]\n[White "${$("#mode").value === "ai" && $("#side").value === "b" ? "AI" : "Player"}"]\n[Black "${$("#mode").value === "ai" && $("#side").value === "w" ? "AI" : "Player"}"]\n[Result "${result}"]\n\n${moves} ${result}`;
    try {
        await navigator.clipboard.writeText(pgn);
        say("#chess-status", "PGN copied. Paste it into Lichess or Chess.com analysis.");
    } catch {
        say("#chess-status", "Clipboard blocked. PGN: " + moves);
    }
};
$("#undo").onclick = () => {
    if (!snapshots.length) return;
    const steps = $("#mode").value === "ai" && snapshots.length >= 2 ? 2 : 1;
    let snap;
    for (let k = 0; k < steps; k++) snap = JSON.parse(snapshots.pop());
    state = snap.state; caps = snap.caps; history = snap.history;
    lastMove = snap.lastMove; positionCounts = snap.positionCounts;
    selected = null; gameOver = false; resultText = "";
    say("#chess-status", "Move taken back.");
    render();
};

newGame();