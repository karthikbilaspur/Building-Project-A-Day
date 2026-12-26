// Questions embedded (fetching easy.json etc. fails on file://).
// Format: [question, correctAnswer, wrong1, wrong2, wrong3]
// Answers are shuffled at runtime, so correct is NOT always first.
const QUESTION_BANK = {
    easy: [
        ["What is the purpose of the HTML doctype declaration?", "To declare the document type", "To specify the character encoding", "To link to an external stylesheet", "To define a JavaScript function"],
        ["What is the difference between the HTML 'b' and 'strong' elements?", "The 'b' element is used for bold text, while the 'strong' element is used for strong emphasis", "The 'b' element is used for strong emphasis, while the 'strong' element is used for bold text", "There is no difference between the two elements", "The 'b' element is deprecated, while the 'strong' element is not"],
        ["What is the purpose of the HTML 'img' element?", "To embed an image in the document", "To link to an external stylesheet", "To define a JavaScript function", "To declare the document type"],
        ["What is the difference between the HTML 'i' and 'em' elements?", "The 'i' element is used for italic text, while the 'em' element is used for emphasis", "The 'i' element is used for emphasis, while the 'em' element is used for italic text", "There is no difference between the two elements", "The 'i' element is deprecated, while the 'em' element is not"],
        ["What is the purpose of the HTML 'a' element?", "To create a hyperlink", "To embed an image in the document", "To define a JavaScript function", "To declare the document type"],
        ["What is the difference between the HTML 'p' and 'div' elements?", "The 'p' element is used for paragraphs, while the 'div' element is used for divisions", "The 'p' element is used for divisions, while the 'div' element is used for paragraphs", "There is no difference between the two elements", "The 'p' element is deprecated, while the 'div' element is not"],
        ["What is the purpose of the HTML 'h1'-'h6' elements?", "To define headings", "To create hyperlinks", "To embed images in the document", "To declare the document type"],
        ["What is the difference between the HTML 'span' and 'div' elements?", "The 'span' element is used for inline elements, while the 'div' element is used for block-level elements", "The 'span' element is used for block-level elements, while the 'div' element is used for inline elements", "There is no difference between the two elements", "The 'span' element is deprecated, while the 'div' element is not"],
        ["What is the purpose of the HTML 'table' element?", "To define a table", "To create a hyperlink", "To embed an image in the document", "To declare the document type"],
        ["What is the difference between the HTML 'th' and 'td' elements?", "The 'th' element is used for table headers, while the 'td' element is used for table data", "The 'th' element is used for table data, while the 'td' element is used for table headers", "There is no difference between the two elements", "The 'th' element is deprecated, while the 'td' element is not"]
    ],
    middle: [
        ["What is the purpose of the HTML 'meta' element?", "To provide metadata about the document", "To specify the character encoding", "To link to an external stylesheet", "To define a JavaScript function"],
        ["What is the difference between the HTML 'section' and 'article' elements?", "The 'section' element is used for a section of a document, while the 'article' element is used for an independent piece of content", "The 'section' element is used for an independent piece of content, while the 'article' element is used for a section of a document", "There is no difference between the two elements", "The 'section' element is deprecated, while the 'article' element is not"],
        ["What is the purpose of the HTML 'nav' element?", "To define a navigation section", "To specify the character encoding", "To link to an external stylesheet", "To define a JavaScript function"],
        ["What is the difference between the HTML 'aside' and 'footer' elements?", "The 'aside' element is used for a piece of content that is only indirectly related to the main content, while the 'footer' element is used for a footer section", "The 'aside' element is used for a footer section, while the 'footer' element is used for a piece of content that is only indirectly related to the main content", "There is no difference between the two elements", "The 'aside' element is deprecated, while the 'footer' element is not"],
        ["What is the purpose of the HTML 'header' element?", "To define a header section", "To specify the character encoding", "To link to an external stylesheet", "To define a JavaScript function"],
        ["What is the difference between the HTML 'figure' and 'figcaption' elements?", "The 'figure' element is used to group a piece of content with its caption, while the 'figcaption' element is used to define the caption", "The 'figure' element is used to define the caption, while the 'figcaption' element is used to group a piece of content with its caption", "There is no difference between the two elements", "The 'figure' element is deprecated, while the 'figcaption' element is not"],
        ["What is the purpose of the HTML 'canvas' element?", "To create a graphical representation of an image", "To specify the character encoding", "To link to an external stylesheet", "To define a JavaScript function"],
        ["What is the difference between the HTML 'audio' and 'video' elements?", "The 'audio' element is used to embed an audio file, while the 'video' element is used to embed a video file", "The 'audio' element is used to embed a video file, while the 'video' element is used to embed an audio file", "There is no difference between the two elements", "The 'audio' element is deprecated, while the 'video' element is not"],
        ["What is the purpose of the HTML 'source' element?", "To specify the source of a multimedia file", "To specify the character encoding", "To link to an external stylesheet", "To define a JavaScript function"],
        ["What is the difference between the HTML 'track' and 'video' elements?", "The 'track' element is used to provide a text track for a video, while the 'video' element is used to embed a video file", "The 'track' element is used to embed a video file, while the 'video' element is used to provide a text track for a video", "There is no difference between the two elements", "The 'track' element is deprecated, while the 'video' element is not"]
    ],
    hard: [
        ["What is the purpose of the HTML 'details' element?", "To provide a way to display additional information about a topic", "To specify the character encoding", "To link to an external stylesheet", "To define a JavaScript function"],
        ["What is the difference between the HTML 'summary' and 'details' elements?", "The 'summary' element is used to provide a summary of the details, while the 'details' element is used to provide the actual details", "The 'summary' element is used to provide the actual details, while the 'details' element is used to provide a summary of the details", "There is no difference between the two elements", "The 'summary' element is deprecated, while the 'details' element is not"],
        ["What is the purpose of the HTML 'dialog' element?", "To provide a way to display a dialog box", "To specify the character encoding", "To link to an external stylesheet", "To define a JavaScript function"],
        ["What is the difference between the HTML 'template' and 'slot' elements?", "The 'template' element is used to define a template for a web page, while the 'slot' element is used to define a placeholder for a template", "The 'template' element is used to define a placeholder for a template, while the 'slot' element is used to define a template for a web page", "There is no difference between the two elements", "The 'template' element is deprecated, while the 'slot' element is not"],
        ["What is the purpose of the HTML 'shadow' element?", "To provide a way to create a shadow DOM", "To specify the character encoding", "To link to an external stylesheet", "To define a JavaScript function"],
        ["What is the difference between the HTML 'slot' and 'shadow' elements?", "The 'slot' element is used to define a placeholder for a template, while the 'shadow' element is used to create a shadow DOM", "The 'slot' element is used to create a shadow DOM, while the 'shadow' element is used to define a placeholder for a template", "There is no difference between the two elements", "The 'slot' element is deprecated, while the 'shadow' element is not"],
        ["What is the purpose of the HTML 'picture' element?", "To provide a way to display multiple images for different devices", "To specify the character encoding", "To link to an external stylesheet", "To define a JavaScript function"],
        ["What is the difference between the HTML 'picture' and 'img' elements?", "The 'picture' element is used to display multiple images for different devices, while the 'img' element is used to display a single image", "The 'picture' element is used to display a single image, while the 'img' element is used to display multiple images for different devices", "There is no difference between the two elements", "The 'picture' element is deprecated, while the 'img' element is not"],
        ["What is the purpose of the HTML 'script' element?", "To define a script for the document", "To specify the character encoding", "To link to an external stylesheet", "To define a JavaScript function"],
        ["What is the difference between the HTML 'noscript' and 'script' elements?", "The 'noscript' element is used to provide alternative content for users who have disabled JavaScript, while the 'script' element is used to define a script for the document", "The 'noscript' element is used to define a script for the document, while the 'script' element is used to provide alternative content for users who have disabled JavaScript", "There is no difference between the two elements", "The 'noscript' element is deprecated, while the 'script' element is not"],
        ["What is the purpose of the HTML 'iframe' element?", "To embed an inline frame within a document", "To specify the character encoding", "To link to an external stylesheet", "To define a JavaScript function"]
    ]
};

const TIME_LIMIT = 60;
const $ = id => document.getElementById(id);
let questions = [], current = 0, score = 0, timerId = null, timeLeft = TIME_LIMIT, review = [], currentLevel = 'easy';

const shuffle = arr => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};
const escapeHtml = s => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };

function showBest() {
    const best = localStorage.getItem('quiz-best');
    $('best-score').textContent = best ? `🏅 Best score: ${best}` : '';
}
showBest();

document.querySelectorAll('.level-btn').forEach(btn =>
    btn.addEventListener('click', () => startQuiz(btn.dataset.level)));

function startQuiz(level) {
    currentLevel = level;
    const pool = level === 'all'
        ? [...QUESTION_BANK.easy, ...QUESTION_BANK.middle, ...QUESTION_BANK.hard]
        : QUESTION_BANK[level];
    questions = shuffle(pool).map(([question, correct, ...wrong]) => ({
        question, correct, answers: shuffle([correct, ...wrong])
    }));
    current = 0; score = 0; review = [];
    $('start-screen').style.display = 'none';
    $('result-container').style.display = 'none';
    $('quiz-screen').style.display = 'block';
    displayQuestion();
}

function displayQuestion() {
    if (current >= questions.length) return displayResult();
    const q = questions[current];
    $('progress-text').textContent = `Question ${current + 1} / ${questions.length}`;
    $('score-text').textContent = `Score: ${score}`;
    $('progress-fill').style.width = `${(current / questions.length) * 100}%`;
    $('question-container').textContent = q.question;
    $('feedback').textContent = '';
    $('next-btn').style.display = 'none';
    $('next-btn').textContent = current === questions.length - 1 ? 'See Result 🏁' : 'Next →';
    $('answer-container').innerHTML = q.answers.map((a, i) =>
        `<button class="answer-btn" data-index="${i}">${'ABCD'[i]}. ${escapeHtml(a)}</button>`).join('');
    startTimer();
}

function startTimer() {
    clearInterval(timerId);
    timeLeft = TIME_LIMIT;
    updateTimer();
    timerId = setInterval(() => {
        timeLeft--;
        updateTimer();
        if (timeLeft <= 0) answerQuestion(null); // timeout
    }, 1000);
}
function updateTimer() {
    $('timer').textContent = `⏱️ ${timeLeft}`;
    $('timer').classList.toggle('low', timeLeft <= 10);
}

$('answer-container').addEventListener('click', e => {
    const btn = e.target.closest('.answer-btn');
    if (btn && !btn.disabled) answerQuestion(Number(btn.dataset.index));
});

function answerQuestion(selectedIndex) {
    clearInterval(timerId);
    const q = questions[current];
    const selected = selectedIndex === null ? null : q.answers[selectedIndex];
    const isCorrect = selected === q.correct;
    if (isCorrect) score++;
    review.push({ question: q.question, selected, correct: q.correct, isCorrect });

    document.querySelectorAll('.answer-btn').forEach((btn, i) => {
        btn.disabled = true; // lock: no score farming by repeated clicks
        if (q.answers[i] === q.correct) btn.classList.add('correct');
        else if (i === selectedIndex) btn.classList.add('wrong');
    });

    $('feedback').textContent = selected === null
        ? `⏰ Time's up! Correct answer highlighted above.`
        : isCorrect ? '✅ Correct!' : '❌ Wrong — correct answer highlighted above.';
    $('feedback').style.color = isCorrect ? '#2e7d32' : '#c62828';
    $('score-text').textContent = `Score: ${score}`;
    $('next-btn').style.display = 'block';
}

$('next-btn').addEventListener('click', () => { current++; displayQuestion(); });

// Keyboard: 1-4 / A-D to answer, Enter for next
document.addEventListener('keydown', e => {
    if ($('quiz-screen').style.display === 'none') return;
    const idx = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());
    const btns = document.querySelectorAll('.answer-btn');
    if (idx >= 0 && btns[idx] && !btns[idx].disabled) answerQuestion(idx);
    if (e.key === 'Enter' && $('next-btn').style.display === 'block') $('next-btn').click();
});

function displayResult() {
    clearInterval(timerId);
    $('quiz-screen').style.display = 'none';
    const pct = Math.round((score / questions.length) * 100);
    const [emoji, msg] = pct === 100 ? ['🏆', 'Perfect score! HTML master!']
        : pct >= 80 ? ['🎉', 'Excellent work!']
            : pct >= 50 ? ['👍', 'Good effort — review below and retry!']
                : ['📚', 'Keep practicing — review below helps!'];

    const bestKey = `quiz-best-${currentLevel}`;
    const prevBest = Number(localStorage.getItem(bestKey) || 0);
    if (score > prevBest) localStorage.setItem(bestKey, score);
    localStorage.setItem('quiz-best', `${Math.max(score, prevBest)}/${questions.length} (${currentLevel})`);

    $('result-container').innerHTML = `
    <div class="big-emoji">${emoji}</div>
    <h2>${msg}</h2>
    <div class="final-score">${score} / ${questions.length}</div>
    <p>${pct}% correct · Level: ${currentLevel}${score > prevBest && prevBest ? ' · 🏅 New best!' : ''}</p>
    <button class="primary-btn" onclick="startQuiz('${currentLevel}')">🔁 Play Again</button>
    <button class="primary-btn secondary-btn" onclick="backToLevels()">Change Level</button>
    <div class="review">
      <h3>📝 Review</h3>
      ${review.map((r, i) => `
        <div class="review-item ${r.isCorrect ? 'ok' : 'bad'}">
          <strong>${r.isCorrect ? '✅' : '❌'} Q${i + 1}.</strong> ${escapeHtml(r.question)}<br>
          ${r.isCorrect ? '' : `Your answer: ${r.selected ? escapeHtml(r.selected) : '⏰ (timeout)'}<br>`}
          Correct: <strong>${escapeHtml(r.correct)}</strong>
        </div>`).join('')}
    </div>`;
    $('result-container').style.display = 'block';
}

function backToLevels() {
    $('result-container').style.display = 'none';
    $('start-screen').style.display = 'block';
    showBest();
}