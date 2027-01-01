const PROJECT_ID = "113";
const $ = id => document.getElementById(id);

const STEPS = [
    { icon: "👤", label: "About" },
    { icon: "🛠", label: "Skills" },
    { icon: "🎯", label: "Goal" },
    { icon: "🏆", label: "Review" }
];
const SKILLS = ["Python", "JavaScript", "HTML/CSS", "Java", "React",
                "OpenCV", "Git", "SQL", "Node.js", "UI Design"];
const GOALS = [
    { emoji: "💯", label: "100 Days Challenge" },
    { emoji: "💼", label: "Get a Job" },
    { emoji: "🚀", label: "Launch a Product" },
    { emoji: "🎓", label: "Learn a New Skill" }
];
const XP_PER_STEP = 25;

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) {
        try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {}
    },
    remove(k) {
        try { localStorage.removeItem(PROJECT_ID + ":" + k); } catch {}
    }
};

/* Load BEFORE building anything, so restored skills and goal are
   already selected when the chips and cards are created. */
const saved = store.get("profile", null);
let currentStep = Math.min(Math.max(saved?.currentStep ?? 0, 0), STEPS.length - 1);
const profile = {
    name: "", role: "", skills: [], goal: "", days: 100,
    ...(saved?.profile || {})
};
if (!Array.isArray(profile.skills)) profile.skills = [];

const save = () => store.set("profile", { currentStep, profile });
const escapeHtml = text => String(text).replace(/[&<>"']/g, ch =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

/* ---------- Build ---------- */

const circles = STEPS.map((step, index) => {
    const circle = document.createElement("button");
    circle.type = "button";
    circle.className = "step-circle";
    circle.innerHTML = `<span>${step.icon}</span><small>${step.label}</small>`;
    circle.setAttribute("aria-label", `Step ${index + 1}: ${step.label}`);
    circle.addEventListener("click", () => {
        if (index < currentStep) goToStep(index);
    });
    $("progress-container").appendChild(circle);
    return circle;
});

const chipEls = SKILLS.map(skill => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = skill;
    chip.setAttribute("aria-pressed", String(profile.skills.includes(skill)));
    chip.classList.toggle("selected", profile.skills.includes(skill));
    chip.addEventListener("click", () => {
        profile.skills = profile.skills.includes(skill)
            ? profile.skills.filter(s => s !== skill)
            : [...profile.skills, skill];
        chip.classList.toggle("selected");
        chip.setAttribute("aria-pressed", String(profile.skills.includes(skill)));
        clearError();
        updateSkillCount();
        save();
    });
    $("skill-chips").appendChild(chip);
    return chip;
});

const goalEls = GOALS.map(goal => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "goal";
    card.innerHTML = `<span class="emoji">${goal.emoji}</span>${escapeHtml(goal.label)}`;
    card.setAttribute("aria-pressed", String(profile.goal === goal.label));
    card.classList.toggle("selected", profile.goal === goal.label);
    card.addEventListener("click", () => {
        profile.goal = goal.label;
        goalEls.forEach((el, i) => {
            el.classList.toggle("selected", GOALS[i].label === profile.goal);
            el.setAttribute("aria-pressed", String(GOALS[i].label === profile.goal));
        });
        clearError();
        save();
    });
    $("goal-grid").appendChild(card);
    return card;
});

/* ---------- Sync inputs into state ---------- */

function syncFromInputs() {
    profile.name = $("name").value.trim();
    profile.role = $("role").value;
    profile.days = Number($("days").value);
}

$("name").addEventListener("input", () => {
    syncFromInputs();
    $("name").classList.remove("invalid");
    clearError();
    save();
});
$("role").addEventListener("change", () => { syncFromInputs(); clearError(); save(); });
$("days").addEventListener("input", e => {
    profile.days = Number(e.target.value);
    updateDays();
    save();
});

function updateSkillCount() {
    $("skill-count").textContent =
        `· ${profile.skills.length} selected${profile.skills.length < 2 ? `, ${2 - profile.skills.length} more needed` : " ✓"}`;
}
function updateDays() {
    $("days-value").textContent = profile.days;
    const finish = new Date(Date.now() + profile.days * 86400000);
    $("days-hint").textContent =
        `· finishes ${finish.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}`;
}

/* ---------- Validation ---------- */

function validateStep(step) {
    syncFromInputs();
    if (step === 0) {
        if (profile.name.length < 2) return "Please enter your name (at least 2 characters).";
        if (!profile.role) return "Please select a role.";
    }
    if (step === 1 && profile.skills.length < 2) return "Pick at least 2 skills to continue.";
    if (step === 2 && !profile.goal) return "Choose a goal to continue.";
    return "";
}

function showError(text, success = false) {
    const el = $("error-message");
    el.textContent = text ? (success ? text : `⚠ ${text}`) : "";
    el.classList.toggle("success", success);
}
const clearError = () => showError("");

/* ---------- Rendering ---------- */

function level() {
    const xp = currentStep * XP_PER_STEP + profile.skills.length * 5;
    if (currentStep === STEPS.length - 1) return { xp: xp + XP_PER_STEP, title: "Quest Complete" };
    if (xp >= 60) return { xp, title: "Adventurer" };
    if (xp >= 30) return { xp, title: "Explorer" };
    return { xp, title: "Beginner" };
}

function render() {
    const last = STEPS.length - 1;
    const percent = Math.round(currentStep / last * 100);

    circles.forEach((circle, index) => {
        circle.classList.toggle("done", index < currentStep);
        circle.classList.toggle("active", index === currentStep);
        circle.querySelector("span").textContent =
            index < currentStep ? "✓" : STEPS[index].icon;
        circle.disabled = index > currentStep;
    });

    /* Bar spans centre to centre, matching the track line */
    $("progress-bar").style.width =
        `calc((100% - 92px) * ${currentStep / last})`;
    $("progress-container").setAttribute("aria-valuenow", percent);
    $("step-label").textContent = `Step ${currentStep + 1} of ${STEPS.length}`;
    $("percent-label").textContent = percent + "%";
    $("xp-label").textContent = `⭐ ${level().xp} XP · ${level().title}`;

    document.querySelectorAll(".step-panel").forEach(panel =>
        panel.classList.toggle("active", Number(panel.dataset.step) === currentStep));

    $("prev-btn").disabled = currentStep === 0;
    $("next-btn").textContent = currentStep === last ? "🎉 Finish" : "Next →";
    updateSkillCount();
    updateDays();
    if (currentStep === last) renderProfileCard();
}

function renderProfileCard() {
    syncFromInputs();
    $("profile-card").innerHTML = `
        <h3>${escapeHtml(profile.name || "Your Name")}</h3>
        <p class="level">⭐ ${level().xp} XP · ${level().title}</p>
        <p>${escapeHtml(profile.role)} · 🎯 ${escapeHtml(profile.goal)}</p>
        <p>⏱ Target: ${profile.days} days</p>
        <div class="card-skills">
            ${profile.skills.map(s => `<span>${escapeHtml(s)}</span>`).join("")}
        </div>`;
}

/* ---------- Navigation ---------- */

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
        if (currentStep === 0 && profile.name.length < 2) {
            $("name").classList.add("invalid");
            $("name").focus();
        }
        return;
    }
    if (currentStep === STEPS.length - 1) {
        confetti();
        showError("🎉 Quest complete! Your profile is ready.", true);
        return;
    }
    goToStep(currentStep + 1);
}

const prev = () => goToStep(currentStep - 1);

$("next-btn").addEventListener("click", next);
$("prev-btn").addEventListener("click", prev);
$("reset-btn").addEventListener("click", () => {
    if (!confirm("Reset the quest and clear your saved profile?")) return;
    store.remove("profile");
    location.reload();
});

/* Arrow keys, but never while typing or adjusting the slider */
document.addEventListener("keydown", e => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === "ArrowRight") { e.preventDefault(); next(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
});

/* ---------- Copy and download ---------- */

function summaryText() {
    syncFromInputs();
    return `${profile.name} (${profile.role})\n` +
        `Skills: ${profile.skills.join(", ")}\n` +
        `Goal: ${profile.goal} in ${profile.days} days\n` +
        `Level: ${level().title} · ${level().xp} XP`;
}

$("copy-summary").addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(summaryText());
        $("copy-summary").textContent = "✅ Copied!";
    } catch {
        prompt("Copy your summary:", summaryText());
    }
    setTimeout(() => { $("copy-summary").textContent = "📋 Copy Summary"; }, 2000);
});

$("download-card").addEventListener("click", () => {
    syncFromInputs();
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const x = canvas.getContext("2d");
    const gradient = x.createLinearGradient(0, 0, 1080, 1350);
    gradient.addColorStop(0, "#3498db");
    gradient.addColorStop(1, "#9b59b6");
    x.fillStyle = gradient;
    x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = "#ffffff";
    x.textAlign = "center";
    x.font = "700 92px Arial";
    x.fillText(profile.name || "Your Name", 540, 360, 940);
    x.font = "600 44px Arial";
    x.fillText(`${profile.role} · ${level().title}`, 540, 450, 940);
    x.font = "44px Arial";
    x.fillText(`🎯 ${profile.goal}`, 540, 560, 940);
    x.fillText(`⏱ ${profile.days} days · ⭐ ${level().xp} XP`, 540, 640, 940);

    x.font = "600 40px Arial";
    let lineY = 800;
    profile.skills.forEach((skill, i) => {
        x.fillText(skill, 540, lineY + Math.floor(i / 2) * 76, 460);
        if (i % 2 === 0 && profile.skills[i + 1]) {
            x.fillText(profile.skills[i + 1], 540, lineY + Math.floor(i / 2) * 76, 460);
        }
    });
    x.font = "36px Arial";
    x.globalAlpha = 0.85;
    x.fillText("Project 113 · Progress Steps", 540, 1250);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/jpeg", 0.92);
    a.download = "profile-card.jpg";
    a.click();
});

/* ---------- Confetti ---------- */

let confettiFrame = null;
function confetti() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = $("confetti");
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pieces = Array.from({ length: 150 }, () => ({
        x: Math.random() * innerWidth,
        y: -20 - Math.random() * innerHeight / 2,
        speed: 2 + Math.random() * 4,
        drift: Math.random() * 2 - 1,
        size: 5 + Math.random() * 7,
        hue: Math.random() * 360,
        angle: Math.random() * Math.PI
    }));

    cancelAnimationFrame(confettiFrame);
    let frame = 0;
    (function animate() {
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        for (const p of pieces) {
            p.y += p.speed;
            p.x += p.drift;
            p.angle += 0.05;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.fillStyle = `hsl(${p.hue}, 90%, 60%)`;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            ctx.restore();
        }
        if (++frame < 180) confettiFrame = requestAnimationFrame(animate);
        else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })();
}

/* ---------- Theme ---------- */

let dark = store.get("theme", null) === "dark" ||
    (store.get("theme", null) === null &&
     matchMedia("(prefers-color-scheme: dark)").matches);

function applyTheme() {
    document.body.classList.toggle("dark-mode", dark);
    $("theme-toggle").textContent = dark ? "🌙" : "💡";
    store.set("theme", dark ? "dark" : "light");
}
$("theme-toggle").addEventListener("click", () => { dark = !dark; applyTheme(); });

/* ---------- Init ---------- */

$("name").value = profile.name;
$("role").value = profile.role;
$("days").value = profile.days;
applyTheme();
render();