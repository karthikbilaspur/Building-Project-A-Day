const PROJECT_ID = "112";

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const store = {
    get(k, fallback) {
        try {
            return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback;
        } catch {
            return fallback;
        }
    },
    set(k, v) {
        try {
            localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v));
        } catch {
            // private mode / quota full — game still works, scores just don't persist
        }
    }
};

const say = (selector, text) => {
    const el = $(selector);
    if (el) el.textContent = text;
};

function ticTacToe() {
    let n = 3;
    let b = [];
    let turn = 'X';
    let over = false;
    let aiTimer = null;
    let score = store.get('score', { x: 0, o: 0, d: 0 });

    const board = $('#board');

    function init() {
        clearTimeout(aiTimer);
        n = +$('#size').value;
        b = Array(n * n).fill('');
        turn = 'X';
        over = false;

        board.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
        board.innerHTML = b.map((_, i) =>
            `<button class="cell" data-i="${i}" aria-label="Square ${i + 1}, empty"></button>`
        ).join('');

        say('#status', 'X to move');
        say('#result', 'Choose a square to begin.');
        paintScore();
    }

    function lines() {
        const all = [];

        for (let r = 0; r < n; r++) {
            all.push(Array.from({ length: n }, (_, c) => r * n + c));
        }
        for (let c = 0; c < n; c++) {
            all.push(Array.from({ length: n }, (_, r) => r * n + c));
        }
        all.push(
            Array.from({ length: n }, (_, i) => i * n + i),
            Array.from({ length: n }, (_, i) => i * n + n - 1 - i)
        );

        return all;
    }

    function winner() {
        return lines().find(line =>
            line.every(i => b[i] && b[i] === b[line[0]])
        );
    }

    function finish(w, line = []) {
        over = true;
        clearTimeout(aiTimer);

        if (w) {
            score[w.toLowerCase()]++;
            say('#result', `${w} wins!`);
            say('#status', 'Game over');
        } else {
            score.d++;
            say('#result', 'It is a draw.');
            say('#status', 'Game over');
        }

        store.set('score', score);
        paintScore();
        paint(line);
    }

    function paintScore() {
        say('#sx', score.x);
        say('#so', score.o);
        say('#sd', score.d);
        say('#streak-badge', `🏆 X: ${score.x} · Draws: ${score.d} · O: ${score.o}`);
    }

    function move(i) {
        if (over || b[i]) return;

        b[i] = turn;
        paint();

        const line = winner();
        if (line) return finish(turn, line);
        if (!b.includes('')) return finish(null);

        turn = turn === 'X' ? 'O' : 'X';
        say('#status', `${turn} to move`);

        if (turn === 'O' && $('#mode').value === 'ai') {
            aiTimer = setTimeout(ai, 260);
        }
    }

    function paint(winLine = []) {
        $$('.cell', board).forEach((el, i) => {
            el.textContent = b[i];
            el.disabled = !!b[i] || over;
            el.classList.toggle('win', winLine.includes(i));
            el.setAttribute('aria-label', `Square ${i + 1}, ${b[i] || 'empty'}`);
        });
    }

    // ---------- AI ----------

    function emptyCells() {
        return b.map((v, i) => v ? null : i).filter(v => v !== null);
    }

    // Would placing `mark` at i win immediately?
    function winsAt(i, mark) {
        b[i] = mark;
        const w = !!winner();
        b[i] = '';
        return w;
    }

    // Count immediate winning threats `mark` would have after playing i
    function threatsAfter(i, mark) {
        b[i] = mark;
        const count = emptyCells().filter(j => winsAt(j, mark)).length;
        b[i] = '';
        return count;
    }

    // Perfect play for 3x3. Depth makes it win fast / lose slow.
    function minimax(isMax, depth) {
        const line = winner();
        if (line) return b[line[0]] === 'O' ? 10 - depth : depth - 10;
        if (!b.includes('')) return 0;

        let best = isMax ? -Infinity : Infinity;
        for (const i of emptyCells()) {
            b[i] = isMax ? 'O' : 'X';
            const s = minimax(!isMax, depth + 1);
            b[i] = '';
            best = isMax ? Math.max(best, s) : Math.min(best, s);
        }
        return best;
    }

    function bestMove3x3() {
        let bestScore = -Infinity;
        let choices = [];

        for (const i of emptyCells()) {
            b[i] = 'O';
            const s = minimax(false, 0);
            b[i] = '';

            if (s > bestScore) {
                bestScore = s;
                choices = [i];
            } else if (s === bestScore) {
                choices.push(i);
            }
        }
        // random among equally perfect moves, so it doesn't feel robotic
        return choices[Math.floor(Math.random() * choices.length)];
    }

    // Heuristic for 4x4+ where minimax would explode:
    // win > block > make fork > block fork > center > corner > random
    function bestMoveBig() {
        const empty = emptyCells();

        for (const mark of ['O', 'X']) {
            const i = empty.find(j => winsAt(j, mark));
            if (i !== undefined) return i;
        }

        const fork = empty.find(j => threatsAfter(j, 'O') >= 2);
        if (fork !== undefined) return fork;

        const blockFork = empty.find(j => threatsAfter(j, 'X') >= 2);
        if (blockFork !== undefined) return blockFork;

        const centers = n % 2
            ? [Math.floor((n * n) / 2)]
            : [(n / 2 - 1) * n + n / 2 - 1, (n / 2 - 1) * n + n / 2,
            (n / 2) * n + n / 2 - 1, (n / 2) * n + n / 2];
        const center = centers.find(i => empty.includes(i));
        if (center !== undefined) return center;

        const corners = [0, n - 1, n * (n - 1), n * n - 1]
            .filter(i => empty.includes(i));
        if (corners.length) return corners[Math.floor(Math.random() * corners.length)];

        return empty[Math.floor(Math.random() * empty.length)];
    }

    function ai() {
        if (over) return;
        const choice = n === 3 ? bestMove3x3() : bestMoveBig();
        if (choice !== undefined) move(choice);
    }

    board.addEventListener('click', e => {
        const cell = e.target.closest('[data-i]');
        if (!cell) return;
        if ($('#mode').value === 'ai' && turn !== 'X') return;
        move(+cell.dataset.i);
    });

    $('#reset').onclick = init;
    $('#size').onchange = init;
    $('#mode').onchange = init;

    // Optional: only wires up if you add <button id="reset-score"> to the HTML
    const resetScore = $('#reset-score');
    if (resetScore) {
        resetScore.onclick = () => {
            score = { x: 0, o: 0, d: 0 };
            store.set('score', score);
            paintScore();
        };
    }

    paintScore();
    init();
}

ticTacToe();