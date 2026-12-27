const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

/* Edit everything personal here. */
const PROFILE = {
    name: "Karthik",
    email: "hello@example.com", // TODO: replace with your real email
    skills: [
        "HTML5",
        "CSS3",
        "JavaScript",
        "Responsive Design",
        "Git",
        "Python",
        "OpenCV",
    ],
    stats: [
        { value: "128+", label: "Projects built" },
        { value: "0", label: "Frameworks used" },
        { value: "100%", label: "Vanilla JS" },
    ],
};

/* folder must match the real folder name in the repo. */
const PROJECTS = [
    {
        number: 112,
        title: "Tic Tac Toe",
        folder: "112-tic-tac-toe-website",
        type: "game",
        description: "Two-player and AI modes on 3×3, 4×4 and 5×5 boards.",
    },
    {
        number: 113,
        title: "Product Comparison",
        folder: "113-product-comparison",
        type: "app",
        description: "Search, filter and compare up to three products side by side.",
    },
    {
        number: 115,
        title: "AI Snake Game",
        folder: "115-ai-snake-game",
        type: "game",
        description: "Canvas snake game with keyboard controls and an autopilot.",
    },
    {
        number: 117,
        title: "Sudoku Solver",
        folder: "117-sudoku-solver",
        type: "tool",
        description: "Backtracking solver with hints, checking and multiple puzzles.",
    },
    {
        number: 125,
        title: "Weather Application",
        folder: "125-weather-application",
        type: "app",
        description: "Live Open-Meteo data, city search and a 7-day forecast.",
    },
    {
        number: 133,
        title: "Photo Gallery",
        folder: "133-photo-gallery",
        type: "app",
        description: "Upload, search, favourite and remove photos in the browser.",
    },
];

const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));

/* [STRIPPED 66 bytes] */
/* Skills and stats                                                    */
/* [STRIPPED 66 bytes] */

$("#skill-list").innerHTML = PROFILE.skills
    .map((skill) => `<span class="badge">${esc(skill)}</span>`)
    .join("");

$("#stats").innerHTML = PROFILE.stats
    .map(
        (stat) => `
      <div class="stat">
        <strong>${esc(stat.value)}</strong>
        <span class="muted small">${esc(stat.label)}</span>
      </div>`
    )
    .join("");

/* [STRIPPED 66 bytes] */
/* Projects                                                            */
/* [STRIPPED 66 bytes] */

function renderProjects() {
    const filter = $("#project-filter").value;
    const list = PROJECTS.filter(
        (project) => filter === "all" || project.type === filter
    );

    $("#portfolio-projects").innerHTML = list
        .map(
            (project) => `
        <article class="card">
          <span class="badge">Project ${project.number} · ${esc(project.type)}</span>
          <h3>${esc(project.title)}</h3>
          <p class="muted small">${esc(project.description)}</p>
          <a href="../${esc(project.folder)}/index.html">Open project →</a>
        </article>`
        )
        .join("");
}

$("#project-filter").addEventListener("change", renderProjects);
renderProjects();

/* [STRIPPED 66 bytes] */
/* Copy email                                                          */
/* [STRIPPED 66 bytes] */

$("#copy-email").addEventListener("click", async () => {
    const status = $("#copy-status");
    try {
        await navigator.clipboard.writeText(PROFILE.email);
        status.textContent = `Copied ${PROFILE.email}`;
    } catch {
        status.textContent = `Email: ${PROFILE.email}`;
    }
});

/* [STRIPPED 66 bytes] */
/* Contact form: prepares a mailto, sends nothing                      */
/* [STRIPPED 66 bytes] */

$("#contact-form").addEventListener("submit", (event) => {
    event.preventDefault();

    const name = $("#name").value.trim();
    const email = $("#email").value.trim();
    const message = $("#message").value.trim();

    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\nReply to: ${email}`);

    location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    $("#contact-status").textContent =
        "Your email application should open with a prepared message.";
});

/* [STRIPPED 66 bytes] */
/* Scroll reveal and active section link                               */
/* [STRIPPED 66 bytes] */

const revealObserver = new IntersectionObserver(
    (entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        }
    },
    { threshold: 0.12 }
);

$$(".reveal").forEach((element) => revealObserver.observe(element));

const sectionObserver = new IntersectionObserver(
    (entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            $$(".section-nav a").forEach((link) =>
                link.classList.toggle(
                    "active",
                    link.getAttribute("href") === "#" + entry.target.id
                )
            );
        }
    },
    { rootMargin: "-40% 0px -55% 0px" }
);

["about", "skills", "projects", "contact"].forEach((id) => {
    const section = document.getElementById(id);
    if (section) sectionObserver.observe(section);
});