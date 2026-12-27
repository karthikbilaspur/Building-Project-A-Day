// ============================================================
// Progress Steps — Build Your Profile Quest
// ============================================================

const $ = (id) => document.getElementById(id);

// ---------- Data ----------
const STEPS = [
    { icon: '👤', label: 'About' },
    { icon: '🛠️', label: 'Skills' },
    { icon: '🎯', label: 'Goal' },
    { icon: '🏆', label: 'Review' },
];

const SKILLS = [
    'Python', 'JavaScript', 'HTML/CSS', 'Java', 'React',
    'OpenCV', 'Git', 'SQL', 'Node.js', 'UI Design',
];

const GOALS = [
    { emoji: '💯', label: '100 Days Challenge' },
    { emoji: '💼', label: 'Get a Job' },
    { emoji: '🚀', label: 'Launch a Product' },
    { emoji: '🎓', label: 'Learn a New Skill' },
];

// ---------- State ----------
let currentStep = 0;
const profile = {
    name: '',
    role: '',
    skills: [],
    goal: '',
    days: 100,
};

// ---------- Safe storage ----------
const store = {
    get(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
        try { localStorage.setItem(key, value); } catch { /* ignore */ }
    },
    remove(key) {
        try { localStorage.removeItem(key); } catch { /* ignore */ }
    },
};

function save() {
    store.set('questProfile', JSON.stringify({ currentStep, profile }));
}

function load() {
    try {
        const saved = JSON.parse(store.get('questProfile'));
        if (!saved) return;
        currentStep = Math.min(saved.currentStep ?? 0, STEPS.length - 1);
        Object.assign(profile, saved.profile);
    } catch {
        // Corrupt save — start fresh
    }
}

// ---------- Build step circles ----------
const container = $('progress-container');
const circles = STEPS.map((step, index) => {
    const circle = document.createElement('div');
    circle.className = 'step-circle';
    circle.innerHTML = `<span>${step.icon}</span><small>${step.label}</small>`;

    // Click a completed step to jump back and edit it
    circle.addEventListener('click', () => {
        if (index < currentStep) goToStep(index);
    });

    container.appendChild(circle);
    return circle;
});

// ---------- Build skill chips ----------
SKILLS.forEach((skill) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.textContent = skill;
    chip.classList.toggle('selected', profile.skills.includes(skill));

    chip.addEventListener('click', () => {
        if (profile.skills.includes(skill)) {
            profile.skills = profile.skills.filter((s) => s !== skill);
        } else {
            profile.skills.push(skill);
        }
        chip.classList.toggle('selected');
        clearError();
        save();
    });

    $('skill-chips').appendChild(chip);
});

// ---------- Build goal cards ----------
GOALS.forEach((goal) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'goal';
    card.innerHTML = `<span class="emoji">${goal.emoji}</span>${goal.label}`;
    card.classList.toggle('selected', profile.goal === goal.label);

    card.addEventListener('click', () => {
        profile.goal = goal.label;
        document.querySelectorAll('.goal').forEach((g) =>
            g.classList.toggle('selected', g === card)
        );
        clearError();
        save();
    });

    $('goal-grid').appendChild(card);
});

// ---------- Validation (one rule per step) ----------
function validateStep(step) {
    profile.name = $('name').value.trim();
    profile.role = $('role').value;
    profile.days = Number($('days').value);

    if (step === 0) {
        if (profile.name.length < 2) return 'Please enter your name.';
        if (!profile.role) return 'Please select a role.';
    }
    if (step === 1 && profile.skills.length < 2) {
        return 'Pick at least 2 skills to continue.';
    }
    if (step === 2 && !profile.goal) {
        return 'Choose a goal to continue.';
    }
    return ''; // valid
}

function showError(text) {
    $('error-message').textContent = text ? `⚠️ ${text}` : '';
}
function clearError() {
    showError('');
}

// ---------- Rendering ----------
function render() {
    const last = STEPS.length - 1;

    circles.forEach((circle, index) => {
        circle.classList.toggle('done', index < currentStep);
        circle.classList.toggle('active', index === currentStep);
        circle.querySelector('span').textContent =
            index < currentStep ? '✓' : STEPS[index].icon;
    });

    $('progress-bar').style.width = `${(currentStep / last) * 100}%`;
    $('step-label').textContent = `Step ${currentStep + 1} of ${STEPS.length}`;
    $('percent-label').textContent = `${Math.round((currentStep / last) * 100)}%`;

    document.querySelectorAll('.step-panel').forEach((panel) => {
        panel.classList.toggle('active', Number(panel.dataset.step) === currentStep);
    });

    $('prev-btn').disabled = currentStep === 0;
    $('next-btn').textContent = currentStep === last ? '🎉 Finish' : 'Next →';

    if (currentStep === last) renderProfileCard();
}

function renderProfileCard() {
    $('profile-card').innerHTML = `
    <h3>${profile.name}</h3>
    <p>${profile.role} · 🎯 ${profile.goal}</p>
    <p>⏱️ Target: ${profile.days} days</p>
    <div class="card-skills">
      ${profile.skills.map((s) => `<span>${s}</span>`).join('')}
    </div>`;
}

// ---------- Navigation ----------
function goToStep(step) {
    currentStep = Math.max(0, Math.min(step, STEPS.length - 1));
    clearError();
    render();
    save();
}

function next() {
    const error = validateStep(currentStep);
    if (error) {
        showError(error);
        return;
    }

    if (currentStep === STEPS.length - 1) {
        confetti();
        showError('');
        $('error-message').textContent = '🎉 Quest complete! Your profile is ready.';
        $('error-message').style.color = 'var(--success)';
        return;
    }

    $('error-message').style.color = '';
    goToStep(currentStep + 1);
}

function prev() {
    $('error-message').style.color = '';
    goToStep(currentStep - 1);
}

$('next-btn').addEventListener('click', next);
$('prev-btn').addEventListener('click', prev);

$('reset-btn').addEventListener('click', () => {
    store.remove('questProfile');
    location.reload();
});

// Arrow-key navigation (not while typing)
document.addEventListener('keydown', (event) => {
    if (/INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    if (event.key === 'ArrowRight') next();
    if (event.key === 'ArrowLeft') prev();
});

// ---------- Inputs ----------
$('name').addEventListener('input', () => { clearError(); save(); });
$('role').addEventListener('change', () => { clearError(); save(); });
$('days').addEventListener('input', (event) => {
    $('days-value').textContent = event.target.value;
    profile.days = Number(event.target.value);
    save();
});

$('copy-summary').addEventListener('click', async () => {
    const summary =
        `${profile.name} (${profile.role})\n` +
        `Skills: ${profile.skills.join(', ')}\n` +
        `Goal: ${profile.goal} in ${profile.days} days`;
    try {
        await navigator.clipboard.writeText(summary);
        $('copy-summary').textContent = '✅ Copied!';
        setTimeout(() => { $('copy-summary').textContent = '📋 Copy Summary'; }, 2000);
    } catch {
        prompt('Copy your summary:', summary);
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

// ---------- Init (restore saved progress) ----------
load();
$('name').value = profile.name;
$('role').value = profile.role;
$('days').value = profile.days;
$('days-value').textContent = profile.days;
$('current-year').textContent = new Date().getFullYear();
render();