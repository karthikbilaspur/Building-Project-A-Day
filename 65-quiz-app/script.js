// ============================================================
// CSS Quiz Challenge — script.js
// ============================================================

const TIME_PER_QUESTION = 20;
const HINT_COST = 1;

const quizData = [
    { question: 'What does CSS stand for?', options: ['Cascading Style Sheets', 'Creative Style Sheets', 'Computer Style Sheets', 'Colorful Style Sheets'], answer: 'Cascading Style Sheets', hint: "Think 'cascade' — styles flow down and override.", explain: 'CSS = Cascading Style Sheets; later/more specific rules win in the cascade.' },
    { question: 'Which property sets the background color of an element?', options: ['background-color', 'color', 'background-image', 'text-color'], answer: 'background-color', hint: "It's literally named after what it does.", explain: 'color sets text color; background-color sets the element background.' },
    { question: 'In the box model, what is the correct order from inside out?', options: ['Content → Padding → Border → Margin', 'Margin → Border → Padding → Content', 'Content → Border → Padding → Margin', 'Padding → Content → Margin → Border'], answer: 'Content → Padding → Border → Margin', hint: 'Padding is inside the border, margin is outside.', explain: 'Content, then padding, then border, then margin on the outside.' },
    { question: 'Which selector selects all elements of a class?', options: ['.class', '#id', 'tagname', '*'], answer: '.class', hint: 'It starts with a dot.', explain: '.class = class, #id = id, * = everything.' },
    { question: 'How do inline elements differ from block elements?', options: ['Inline do not take full width; block do', 'Inline take full width; block do not', 'Inline are for layout; block are for styling', 'There is no difference'], answer: 'Inline do not take full width; block do', hint: 'Think of <span> vs <div>.', explain: 'Block elements start on a new line and stretch full width; inline flow with text.' },
    { question: 'How do you write a comment in CSS?', options: ['/* comment */', '// comment', '# comment', '<!-- comment -->'], answer: '/* comment */', hint: 'Same as C / Java block comments.', explain: '// is JS/SCSS, <!-- --> is HTML. CSS only supports /* */.' },
    { question: 'What does z-index control?', options: ['Stacking order of overlapping elements', 'Background color', 'Font size', 'Element position type'], answer: 'Stacking order of overlapping elements', hint: 'Higher number = closer to you.', explain: 'z-index works on positioned elements; higher values stack on top.' },
    { question: 'Which property sets font size?', options: ['font-size', 'text-size', 'font-style', 'text-style'], answer: 'font-size', hint: "It has 'font' and 'size' in the name.", explain: 'font-style is italic/normal; font-size is the size.' },
    { question: 'What does display: flex do to children?', options: ['Lays them out in a flexible row/column', 'Hides them', 'Makes them float', 'Centers the page'], answer: 'Lays them out in a flexible row/column', hint: 'Flexbox = one-dimensional layout.', explain: 'Flexbox arranges children along one axis; Grid handles two.' },
    { question: 'Which property makes an element transparent?', options: ['opacity', 'transparency', 'visibility', 'alpha'], answer: 'opacity', hint: 'Values go from 0 to 1.', explain: 'opacity: 0 is invisible but still takes space; visibility: hidden too.' },
    { question: 'How do you center a block element horizontally?', options: ['margin: 0 auto', 'text-align: center on itself', 'float: center', 'align: center'], answer: 'margin: 0 auto', hint: 'Auto left/right margins split the space.', explain: 'Needs a set width; auto margins share leftover space equally.' },
    { question: 'Which unit is relative to the root font size?', options: ['rem', 'em', 'px', 'vh'], answer: 'rem', hint: "The 'r' stands for root.", explain: 'rem = root em (html); em = parent font size; vh = viewport height.' },
    { question: 'What does position: sticky do?', options: ['Sticks within its container once scrolled to', 'Fixes to the viewport forever', 'Removes element from flow', 'Same as absolute'], answer: 'Sticks within its container once scrolled to', hint: 'Like fixed, but only within its parent.', explain: 'Sticky acts relative until a scroll threshold, then sticks.' },
    { question: 'Which pseudo-class styles a link on mouse-over?', options: [':hover', ':focus', ':active', ':visited'], answer: ':hover', hint: 'Your cursor hovers.', explain: ':focus = keyboard, :active = being clicked, :visited = already opened.' },
    { question: 'How do you define a CSS variable?', options: ['--main-color: blue;', '$main-color: blue;', '@main-color: blue;', 'var main-color = blue;'], answer: '--main-color: blue;', hint: 'Two dashes, then use var(--main-color).', explain: 'Custom properties start with -- and are read with var().' },
];

// ---------- State ----------
const state = {
    questions: [],
    index: 0,
    score: 0,
    correctCount: 0,
    streak: 0,
    bestStreak: 0,
    timeLeft: TIME_PER_QUESTION,
    intervalId: null,
    answered: false,
    hintUsed: false,
    answers: [], // { question, picked, correct, explain }
};

const $ = (id) => document.getElementById(id);
const sections = ['start-section', 'quiz-section', 'results-section', 'leaderboard-section'];

function showSection(id) {
    sections.forEach((sectionId) =>
        $(sectionId).classList.toggle('active', sectionId === id)
    );
}

// Proper Fisher-Yates shuffle (sort + Math.random is biased)
function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

const store = {
    get(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
        try { localStorage.setItem(key, value); } catch { /* ignore */ }
    },
};

// ---------- Quiz flow ----------
function startQuiz() {
    state.questions = shuffle(quizData);
    state.index = 0;
    state.score = 0;
    state.correctCount = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.answers = [];

    showSection('quiz-section');
    renderQuestion();
}

function renderQuestion() {
    const item = state.questions[state.index];
    state.answered = false;
    state.hintUsed = false;

    $('current-question').textContent = item.question;
    $('question-count').textContent = `Question ${state.index + 1} of ${state.questions.length}`;
    $('progress-fill').style.width = `${(state.index / state.questions.length) * 100}%`;
    $('feedback-area').textContent = '';
    $('feedback-area').className = '';
    $('hint-text').hidden = true;
    $('hint-btn').disabled = false;
    $('next-question-btn').disabled = true;
    $('next-question-btn').textContent =
        state.index === state.questions.length - 1 ? 'See Results →' : 'Next →';
    updateScore();

    const optionsEl = $('options');
    optionsEl.innerHTML = '';
    shuffle(item.options).forEach((option, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'option-item';
        button.setAttribute('role', 'radio');
        button.setAttribute('aria-checked', 'false');
        button.innerHTML = `<span class="key">${i + 1}</span>`;
        button.append(document.createTextNode(option));
        button.dataset.answer = option;
        button.addEventListener('click', () => checkAnswer(option, button));
        optionsEl.appendChild(button);
    });

    startTimer();
}

function startTimer() {
    clearInterval(state.intervalId);
    state.timeLeft = TIME_PER_QUESTION;
    renderTimer();

    state.intervalId = setInterval(() => {
        state.timeLeft -= 1;
        renderTimer();
        if (state.timeLeft <= 0) {
            // Time out = wrong answer, reveal correct, move on (not game over)
            checkAnswer(null, null);
        }
    }, 1000);
}

function renderTimer() {
    $('time-left').textContent = state.timeLeft;
    $('time-left').classList.toggle('low', state.timeLeft <= 5);
    const fill = $('timer-fill');
    fill.style.width = `${(state.timeLeft / TIME_PER_QUESTION) * 100}%`;
    fill.classList.toggle('low', state.timeLeft <= 5);
}

function updateScore() {
    $('current-score').textContent = state.score;
    $('streak').textContent = state.streak >= 2 ? `🔥×${state.streak}` : '';
}

function checkAnswer(picked, button) {
    if (state.answered) return;
    state.answered = true;
    clearInterval(state.intervalId);

    const item = state.questions[state.index];
    const isCorrect = picked === item.answer;

    document.querySelectorAll('.option-item').forEach((optionEl) => {
        optionEl.disabled = true;
        if (optionEl.dataset.answer === item.answer) {
            optionEl.classList.add('correct');
            optionEl.setAttribute('aria-checked', 'true');
        } else if (optionEl === button) {
            optionEl.classList.add('incorrect');
        } else {
            optionEl.classList.add('dim');
        }
    });

    if (isCorrect) {
        state.streak += 1;
        state.bestStreak = Math.max(state.bestStreak, state.streak);
        state.correctCount += 1;
        const bonus = state.streak >= 3 ? 1 : 0; // streak bonus
        state.score += 1 + bonus;
        $('feedback-area').innerHTML =
            `✅ Correct!${bonus ? ' 🔥 Streak bonus +1' : ''}<small>${item.explain}</small>`;
        $('feedback-area').className = 'correct-feedback';
    } else {
        state.streak = 0;
        $('feedback-area').innerHTML =
            `${picked === null ? "⏰ Time's up!" : '❌ Incorrect.'} Answer: "${item.answer}"<small>${item.explain}</small>`;
        $('feedback-area').className = 'incorrect-feedback';
    }

    state.answers.push({
        question: item.question,
        picked: picked ?? '(no answer — timed out)',
        correct: item.answer,
        explain: item.explain,
        isCorrect,
    });

    updateScore();
    $('hint-btn').disabled = true;
    $('next-question-btn').disabled = false;
    $('next-question-btn').focus();
}

function nextQuestion() {
    state.index += 1;
    if (state.index < state.questions.length) renderQuestion();
    else endQuiz();
}

function endQuiz() {
    clearInterval(state.intervalId);
    showSection('results-section');

    $('score-value').textContent = state.correctCount;
    $('score-total').textContent = `/ ${state.questions.length}`;
    $('result-stats').textContent =
        `⭐ ${state.score} points · 🔥 Best streak ${state.bestStreak}`;

    const percent = (state.correctCount / state.questions.length) * 100;
    $('final-message').textContent =
        percent === 100 ? '🏆 Perfect! CSS master!' :
            percent >= 80 ? '🎉 Excellent work!' :
                percent >= 50 ? '👍 Good job — keep practicing!' :
                    '💪 Keep learning, you will get there!';

    if (percent >= 80) confetti();

    const best = Number(store.get('cssQuizBest')) || 0;
    if (state.score > best) store.set('cssQuizBest', String(state.score));
    renderBest();

    $('review-list').hidden = true;
    $('save-score-form').style.display = 'flex';
}

function renderBest() {
    const best = store.get('cssQuizBest');
    $('best-score').textContent = best ? `⭐ Your best: ${best} points` : '';
}

// ---------- Hint (costs a point) ----------
$('hint-btn').addEventListener('click', () => {
    if (state.hintUsed || state.answered) return;
    state.hintUsed = true;
    state.score = Math.max(0, state.score - HINT_COST);
    updateScore();
    $('hint-text').textContent = `💡 ${state.questions[state.index].hint}`;
    $('hint-text').hidden = false;
    $('hint-btn').disabled = true;
});

// ---------- Review ----------
$('review-btn').addEventListener('click', () => {
    const list = $('review-list');
    list.hidden = !list.hidden;
    if (list.hidden) return;

    list.innerHTML = state.answers.map((a, i) => `
    <div class="review-item ${a.isCorrect ? 'right' : ''}">
      <p><strong>${i + 1}. ${a.question}</strong></p>
      <p>${a.isCorrect ? '✅' : '❌'} You: ${a.picked}</p>
      ${a.isCorrect ? '' : `<p>✔️ Correct: ${a.correct}</p>`}
      <p class="muted">${a.explain}</p>
    </div>`).join('');
});

// ---------- Leaderboard (localStorage) ----------
function getLeaderboard() {
    try { return JSON.parse(store.get('cssQuizLeaderboard')) || []; }
    catch { return []; }
}

function renderLeaderboard() {
    const entries = getLeaderboard();
    $('leaderboard-list').innerHTML = entries.length
        ? entries.map((e) =>
            `<li><span>${e.name}</span><span>⭐ ${e.score} · ${e.date}</span></li>`
        ).join('')
        : '<li>No scores yet — be the first!</li>';
}

$('save-score-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = $('player-name').value.trim() || 'Anonymous';
    const entries = getLeaderboard();
    entries.push({
        name,
        score: state.score,
        date: new Date().toLocaleDateString(),
    });
    entries.sort((a, b) => b.score - a.score);
    store.set('cssQuizLeaderboard', JSON.stringify(entries.slice(0, 10)));
    event.target.style.display = 'none';
    renderLeaderboard();
    showSection('leaderboard-section');
});

let leaderboardReturn = 'start-section';
function openLeaderboard(from) {
    leaderboardReturn = from;
    renderLeaderboard();
    showSection('leaderboard-section');
}

$('view-leaderboard-btn').addEventListener('click', () => openLeaderboard('start-section'));
$('results-leaderboard-btn').addEventListener('click', () => openLeaderboard('results-section'));
$('leaderboard-back-btn').addEventListener('click', () => showSection(leaderboardReturn));
$('clear-leaderboard-btn').addEventListener('click', () => {
    store.set('cssQuizLeaderboard', '[]');
    renderLeaderboard();
});

// ---------- Keyboard: 1-4 answer, Enter next ----------
document.addEventListener('keydown', (event) => {
    if (!$('quiz-section').classList.contains('active')) return;
    if (/INPUT|TEXTAREA/.test(event.target.tagName)) return;

    if (!state.answered && ['1', '2', '3', '4'].includes(event.key)) {
        const option = document.querySelectorAll('.option-item')[Number(event.key) - 1];
        if (option) checkAnswer(option.dataset.answer, option);
    } else if (state.answered && event.key === 'Enter') {
        nextQuestion();
    }
});

// ---------- Confetti ----------
function confetti() {
    const canvas = $('confetti');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const pieces = Array.from({ length: 150 }, () => ({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * (canvas.height / 2),
        speed: 2 + Math.random() * 4,
        size: 5 + Math.random() * 7,
        hue: Math.random() * 360,
    }));
    let frame = 0;
    (function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const piece of pieces) {
            piece.y += piece.speed;
            ctx.fillStyle = `hsl(${piece.hue}, 90%, 60%)`;
            ctx.fillRect(piece.x, piece.y, piece.size, piece.size * 0.6);
        }
        frame += 1;
        if (frame < 180) requestAnimationFrame(animate);
        else ctx.clearRect(0, 0, canvas.width, canvas.height);
    })();
}

// ---------- Theme ----------
function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    $('theme-toggle').textContent = dark ? '🌙' : '💡';
}
const savedTheme = store.get('darkMode');
setTheme(
    savedTheme === 'true' ||
    (savedTheme === null && window.matchMedia('(prefers-color-scheme: dark)').matches)
);
$('theme-toggle').addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark-mode');
    store.set('darkMode', String(dark));
    setTheme(dark);
});

// ---------- Init ----------
$('start-quiz-btn').addEventListener('click', startQuiz);
$('play-again-btn').addEventListener('click', startQuiz);
$('next-question-btn').addEventListener('click', nextQuestion);
$('current-year').textContent = new Date().getFullYear();
renderBest();
showSection('start-section');