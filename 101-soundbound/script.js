const COURSES = [
    {
        id: 1, emoji: "🧱", title: "Introduction to HTML", level: "Beginner", lessons: 12, hours: 3,
        desc: "Learn the basics of HTML and start building your own websites.",
        intro: "Welcome to Introduction to HTML. In this course you will learn how web pages are structured using tags, headings, paragraphs, links, images, and forms. By the end, you will build your first complete web page."
    },
    {
        id: 2, emoji: "🎨", title: "CSS Fundamentals", level: "Beginner", lessons: 15, hours: 4,
        desc: "Learn how to style your HTML documents with CSS.",
        intro: "Welcome to CSS Fundamentals. You will learn selectors, colors, the box model, Flexbox, and Grid. By the end, you will turn plain HTML pages into beautiful, responsive designs."
    },
    {
        id: 3, emoji: "⚡", title: "JavaScript Basics", level: "Beginner", lessons: 20, hours: 6,
        desc: "Learn the basics of JavaScript and start building interactive web pages.",
        intro: "Welcome to JavaScript Basics. You will learn variables, functions, loops, and DOM manipulation. By the end, you will make buttons, forms, and pages that respond to users."
    },
    {
        id: 4, emoji: "🐍", title: "Python for Beginners", level: "Beginner", lessons: 24, hours: 8,
        desc: "Start coding in Python, the friendliest programming language.",
        intro: "Welcome to Python for Beginners. You will learn print statements, variables, conditionals, loops, and functions, then build small tools and games."
    },
    {
        id: 5, emoji: "⚛️", title: "React Essentials", level: "Intermediate", lessons: 28, hours: 10,
        desc: "Build modern component-based user interfaces with React.",
        intro: "Welcome to React Essentials. You will learn components, props, state, and hooks, and build a complete single page application."
    },
    {
        id: 6, emoji: "🗄️", title: "Node.js and APIs", level: "Advanced", lessons: 26, hours: 12,
        desc: "Build backends and REST APIs with Node.js and 【entity-Express¦canonical_name=Express】.",
        intro: "Welcome to Node.js and APIs. You will learn servers, routing, middleware, and databases, and deploy your own REST API."
    }
];

// Saved state: { enrolled: [ids], completed: [ids] }
let state = JSON.parse(localStorage.getItem('edulearn-state') || '{"enrolled":[],"completed":[]}');
function saveState() { localStorage.setItem('edulearn-state', JSON.stringify(state)); }

const grid = document.querySelector('.course-grid');
let currentlyPlayingId = null;

function renderCourses() {
    const query = document.getElementById('search-input').value.trim().toLowerCase();
    const level = document.getElementById('level-filter').value;

    const list = COURSES.filter(c =>
        (level === 'all' || c.level === level) &&
        (!query || c.title.toLowerCase().includes(query) || c.desc.toLowerCase().includes(query))
    );

    document.querySelector('.no-results').style.display = list.length ? 'none' : 'block';

    grid.innerHTML = list.map(c => {
        const enrolled = state.enrolled.includes(c.id);
        const completed = state.completed.includes(c.id);
        const progress = completed ? 100 : enrolled ? 35 : 0;
        const playing = currentlyPlayingId === c.id;
        return `
        <div class="course-card">
            <div class="course-emoji">${c.emoji}</div>
            <h3>Course ${c.id}: ${c.title}</h3>
            <div class="badges">
                <span class="badge level">${c.level}</span>
                <span class="badge">📖 ${c.lessons} lessons</span>
                <span class="badge">⏱️ ${c.hours}h</span>
                ${completed ? '<span class="badge done">✓ Completed</span>' : ''}
            </div>
            <p>${c.desc}</p>
            <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
            <div class="card-buttons">
                <button class="play-button ${playing ? 'playing' : ''}" data-action="play" data-id="${c.id}">
                    ${playing ? '⏹️ Stop' : '▶️ Play'}
                </button>
                <button class="enroll-button ${enrolled ? 'enrolled' : ''}" data-action="enroll" data-id="${c.id}">
                    ${enrolled ? '✓ Enrolled' : 'Enroll'}
                </button>
                ${enrolled && !completed ? `<button class="complete-button" data-action="complete" data-id="${c.id}">Mark Done</button>` : ''}
                <button class="enroll-button" data-action="details" data-id="${c.id}">Details</button>
            </div>
        </div>`;
    }).join('');

    document.getElementById('stat-courses').textContent = COURSES.length;
    document.getElementById('stat-enrolled').textContent = state.enrolled.length;
    document.getElementById('stat-completed').textContent = state.completed.length;
}

// --- Text-to-Speech (replaces the fake Soundbound library) ---
function speak(course) {
    stopSpeaking();
    if (!('speechSynthesis' in window)) {
        alert('Text-to-speech is not supported in this browser.');
        return;
    }
    const utterance = new SpeechSynthesisUtterance(course.intro);
    utterance.rate = 0.95;
    utterance.onend = utterance.onerror = () => {
        currentlyPlayingId = null;
        renderCourses();
    };
    currentlyPlayingId = course.id;
    speechSynthesis.speak(utterance);
    renderCourses();
}
function stopSpeaking() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    currentlyPlayingId = null;
}

// Card buttons via delegation
grid.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const course = COURSES.find(c => c.id === id);

    if (btn.dataset.action === 'play') {
        currentlyPlayingId === id ? (stopSpeaking(), renderCourses()) : speak(course);
    }
    if (btn.dataset.action === 'enroll') {
        state.enrolled = state.enrolled.includes(id)
            ? state.enrolled.filter(x => x !== id)
            : [...state.enrolled, id];
        if (!state.enrolled.includes(id)) state.completed = state.completed.filter(x => x !== id);
        saveState(); renderCourses();
    }
    if (btn.dataset.action === 'complete') {
        state.completed.push(id);
        saveState(); renderCourses();
    }
    if (btn.dataset.action === 'details') openModal(course);
});

// Search + filter
document.getElementById('search-input').addEventListener('input', renderCourses);
document.getElementById('level-filter').addEventListener('change', renderCourses);

// --- Lesson modal ---
const modal = document.getElementById('lesson-modal');
let modalCourse = null;

function openModal(course) {
    modalCourse = course;
    document.getElementById('modal-emoji').textContent = course.emoji;
    document.getElementById('modal-title').textContent = course.title;
    document.getElementById('modal-meta').textContent =
        `${course.level} • ${course.lessons} lessons • ${course.hours} hours`;
    document.getElementById('modal-lesson').textContent = course.intro;
    modal.style.display = 'block';
}
function closeModal() { modal.style.display = 'none'; stopSpeaking(); renderCourses(); }

document.querySelector('.close').addEventListener('click', closeModal);
window.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
document.getElementById('modal-play').addEventListener('click', () => modalCourse && speak(modalCourse));
document.getElementById('modal-stop').addEventListener('click', () => { stopSpeaking(); renderCourses(); });

// Contact form
document.getElementById('contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    document.getElementById('contact-msg').textContent =
        `✅ Thanks, ${name}! Your message has been sent.`;
    e.target.reset();
});

// Stop speech if user leaves the page
window.addEventListener('beforeunload', stopSpeaking);

renderCourses();