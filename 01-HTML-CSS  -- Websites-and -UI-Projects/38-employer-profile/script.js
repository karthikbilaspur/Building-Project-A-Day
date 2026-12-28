const PROJECT_ID = "38";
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

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));

const salaryText = (lpa) => "₹" + lpa + " LPA";

const JOBS = [
  { id: 0,  title: "Frontend Developer",        department: "Engineering", location: "Bengaluru", type: "Full-time",  remote: false, experience: "1–3 years", salary: 9,  postedDays: 1,  applicants: 142, icon: "💻", skills: ["HTML", "CSS", "JavaScript", "React"] },
  { id: 1,  title: "Backend Developer",         department: "Engineering", location: "Remote",    type: "Full-time",  remote: true,  experience: "2–4 years", salary: 14, postedDays: 2,  applicants: 98,  icon: "⚙️", skills: ["Node.js", "APIs", "SQL"] },
  { id: 2,  title: "Python Developer",          department: "Engineering", location: "Hyderabad", type: "Full-time",  remote: false, experience: "1–3 years", salary: 10, postedDays: 3,  applicants: 176, icon: "🐍", skills: ["Python", "Django", "REST API"] },
  { id: 3,  title: "Full Stack Developer",      department: "Engineering", location: "Remote",    type: "Full-time",  remote: true,  experience: "3–5 years", salary: 18, postedDays: 1,  applicants: 231, icon: "🧑‍💻", skills: ["React", "Node.js", "MongoDB"] },
  { id: 4,  title: "UI/UX Designer",            department: "Design",      location: "Bengaluru", type: "Full-time",  remote: false, experience: "1–3 years", salary: 8,  postedDays: 4,  applicants: 87,  icon: "🎨", skills: ["Figma", "UI Design", "Prototyping"] },
  { id: 5,  title: "Graphic Designer",          department: "Design",      location: "Remote",    type: "Contract",   remote: true,  experience: "0–2 years", salary: 5,  postedDays: 6,  applicants: 64,  icon: "🖌️", skills: ["Photoshop", "Illustrator", "Branding"] },
  { id: 6,  title: "Data Analyst",              department: "Data",        location: "Pune",      type: "Full-time",  remote: false, experience: "1–3 years", salary: 9,  postedDays: 2,  applicants: 154, icon: "📊", skills: ["SQL", "Excel", "Power BI"] },
  { id: 7,  title: "Machine Learning Engineer", department: "Data",        location: "Remote",    type: "Full-time",  remote: true,  experience: "3–5 years", salary: 22, postedDays: 5,  applicants: 203, icon: "🤖", skills: ["Python", "ML", "TensorFlow"] },
  { id: 8,  title: "HR Executive",              department: "HR",          location: "Bengaluru", type: "Full-time",  remote: false, experience: "1–2 years", salary: 5,  postedDays: 7,  applicants: 73,  icon: "🧑‍🤝‍🧑", skills: ["Recruitment", "Communication"] },
  { id: 9,  title: "Digital Marketer",          department: "Marketing",   location: "Remote",    type: "Full-time",  remote: true,  experience: "1–3 years", salary: 7,  postedDays: 3,  applicants: 119, icon: "📣", skills: ["SEO", "Ads", "Social Media"] },
  { id: 10, title: "Content Writer",            department: "Marketing",   location: "Remote",    type: "Part-time",  remote: true,  experience: "0–2 years", salary: 4,  postedDays: 8,  applicants: 58,  icon: "✍️", skills: ["Writing", "SEO", "Research"] },
  { id: 11, title: "QA Tester",                 department: "Engineering", location: "Chennai",   type: "Full-time",  remote: false, experience: "0–2 years", salary: 6,  postedDays: 4,  applicants: 91,  icon: "🧪", skills: ["Manual Testing", "Selenium"] },
  { id: 12, title: "DevOps Engineer",           department: "Engineering", location: "Remote",    type: "Full-time",  remote: true,  experience: "3–6 years", salary: 20, postedDays: 2,  applicants: 112, icon: "☁️", skills: ["AWS", "Docker", "CI/CD"] },
  { id: 13, title: "Product Manager",           department: "Product",     location: "Bengaluru", type: "Full-time",  remote: false, experience: "4–6 years", salary: 24, postedDays: 6,  applicants: 167, icon: "🧭", skills: ["Roadmap", "Analytics", "Agile"] },
  { id: 14, title: "Web Development Intern",    department: "Engineering", location: "Remote",    type: "Internship", remote: true,  experience: "Fresher",   salary: 3,  postedDays: 1,  applicants: 412, icon: "🌱", skills: ["HTML", "CSS", "JavaScript"] },
];

const REVIEWS = [
  { name: "Ananya S.", role: "Frontend Developer", rating: 5, text: "Great learning environment. Seniors actually review your code and help you improve." },
  { name: "Rahul M.",  role: "Backend Developer",  rating: 4, text: "Good projects and flexible hours. Workload gets heavy near release weeks." },
  { name: "Priya K.",  role: "UI/UX Designer",     rating: 5, text: "Design team is respected here. Our opinions are heard in product decisions." },
  { name: "Arun V.",   role: "Data Analyst",       rating: 4, text: "Nice hybrid culture and learning budget. Salary hikes could be better." },
  { name: "Sneha R.",  role: "HR Executive",       rating: 5, text: "Friendly people, transparent management and fun team events." },
  { name: "Vikram D.", role: "QA Tester",          rating: 4, text: "Good place to start a career. Clear process and supportive leads." },
];

const byId = (id) => JOBS.find((job) => job.id === id);

let saved = store.get("saved", []);       // [jobId]
let applied = store.get("applied", []);   // [{ id, date, applicationId }]
let following = store.get("following", false);
let showSavedOnly = false;

saved = saved.filter((id) => byId(id));
applied = applied.filter((item) => byId(item.id));

/* ---------------- Stats ---------------- */

function renderStats() {
  const avgRating = (REVIEWS.reduce((sum, r) => sum + r.rating, 0) / REVIEWS.length).toFixed(1);
  const remoteCount = JOBS.filter((job) => job.remote).length;

  $("#stats").innerHTML = `
    <div class="stat"><b>${JOBS.length}</b><span>Open Jobs</span></div>
    <div class="stat"><b>⭐ ${avgRating}</b><span>Employee Rating</span></div>
    <div class="stat"><b>${remoteCount}</b><span>Remote Jobs</span></div>
    <div class="stat"><b>${applied.length}</b><span>My Applications</span></div>`;

  $("#saved-count").textContent = saved.length;
  $("#follow-btn").textContent = following ? "✅ Following" : "+ Follow Company";
}

/* ---------------- Jobs ---------------- */

const departments = [...new Set(JOBS.map((job) => job.department))];
$("#department").innerHTML =
  `<option value="all">All departments</option>` +
  departments.map((department) => `<option>${esc(department)}</option>`).join("");

function visibleJobs() {
  const query = $("#search").value.trim().toLowerCase();
  const department = $("#department").value;
  const sort = $("#sort").value;
  const remoteOnly = $("#remote-only").checked;

  const list = JOBS.filter(
    (job) =>
      (job.title + " " + job.department + " " + job.location + " " + job.skills.join(" "))
        .toLowerCase()
        .includes(query) &&
      (department === "all" || job.department === department) &&
      (!remoteOnly || job.remote) &&
      (!showSavedOnly || saved.includes(job.id))
  );

  const sorters = {
    "salary-high": (a, b) => b.salary - a.salary,
    "salary-low": (a, b) => a.salary - b.salary,
    recent: (a, b) => a.postedDays - b.postedDays,
    applicants: (a, b) => b.applicants - a.applicants,
    name: (a, b) => a.title.localeCompare(b.title),
  };
  return sorters[sort] ? list.sort(sorters[sort]) : list;
}

function renderJobs() {
  const list = visibleJobs();
  $("#result-count").textContent =
    `${list.length} of ${JOBS.length} jobs` +
    (showSavedOnly ? " · showing saved jobs only" : "");

  $("#job-list").innerHTML = list.length
    ? list.map((job) => {
        const isSaved = saved.includes(job.id);
        const isApplied = applied.some((item) => item.id === job.id);
        return `
        <article class="card">
          <div class="product-art">${job.icon}</div>
          <div class="row between">
            <span class="badge">${esc(job.department)}</span>
            <button class="save-btn" data-save="${job.id}" aria-label="Save job">${isSaved ? "🔖" : "🏷️"}</button>
          </div>
          <h3>${esc(job.title)}</h3>
          <p class="muted small">📍 ${esc(job.location)} · ${esc(job.type)}${job.remote ? " · 🌍 Remote" : ""}</p>
          <p class="muted small">🧑‍💼 ${esc(job.experience)} · 🕒 ${job.postedDays === 1 ? "1 day" : job.postedDays + " days"} ago</p>
          <p class="muted small">👥 ${job.applicants} applicants</p>
          <div class="skills">${job.skills.map((skill) => `<span class="skill">${esc(skill)}</span>`).join("")}</div>
          <div class="row between">
            <strong class="salary">${salaryText(job.salary)}</strong>
          </div>
          <button class="btn ${isApplied ? "applied" : ""}" data-apply="${job.id}" ${isApplied ? "disabled" : ""}>
            ${isApplied ? "✅ Applied" : "Apply Now"}
          </button>
        </article>`;
      }).join("")
    : `<div class="empty">No matching jobs. Try a different search or turn off filters.</div>`;
}

/* ---------------- Applications ---------------- */

function renderApplications() {
  $("#applied-list").innerHTML = applied.length
    ? applied.map((item) => {
        const job = byId(item.id);
        return `
        <div class="applied-line">
          <span>${job.icon} <strong>${esc(job.title)}</strong>
            <span class="muted small">${esc(job.location)} · ${salaryText(job.salary)}</span></span>
          <span class="row">
            <span class="muted small">${esc(item.applicationId)} · ${esc(item.date)}</span>
            <span class="badge">Under Review</span>
            <button class="btn ghost" data-withdraw="${job.id}">Withdraw</button>
          </span>
        </div>`;
      }).join("")
    : "You have not applied to any job yet.";

  store.set("saved", saved);
  store.set("applied", applied);
  store.set("following", following);
}

/* ---------------- Reviews ---------------- */

function renderReviews() {
  $("#reviews").innerHTML = REVIEWS.map((review) => `
    <article class="card">
      <p class="stars">${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}</p>
      <p>“${esc(review.text)}”</p>
      <p class="muted small"><strong>${esc(review.name)}</strong> · ${esc(review.role)}</p>
    </article>`).join("");
}

function render() {
  renderStats();
  renderJobs();
  renderApplications();
  renderReviews();
}

function setStatus(text) {
  $("#job-status").textContent = text;
}

/* ---------------- Events ---------------- */

$("#search").addEventListener("input", renderJobs);
$("#department").addEventListener("change", renderJobs);
$("#sort").addEventListener("change", renderJobs);
$("#remote-only").addEventListener("change", renderJobs);

$("#saved-toggle").addEventListener("click", () => {
  showSavedOnly = !showSavedOnly;
  $("#saved-toggle").classList.toggle("active", showSavedOnly);
  renderJobs();
  $("#jobs").scrollIntoView({ behavior: "smooth" });
});

$("#follow-btn").addEventListener("click", () => {
  following = !following;
  setStatus(following
    ? "✅ You are now following NovaTech Solutions. New jobs will appear here first (demo)."
    : "You unfollowed NovaTech Solutions.");
  render();
});

$("#job-list").addEventListener("click", (event) => {
  const applyButton = event.target.closest("[data-apply]");
  const saveButton = event.target.closest("[data-save]");

  if (applyButton) {
    const job = byId(Number(applyButton.dataset.apply));
    if (applied.some((item) => item.id === job.id)) return;

    const applicationId = "APP-" + Date.now().toString(36).toUpperCase();
    applied.push({
      id: job.id,
      applicationId,
      date: new Date().toLocaleDateString("en-IN"),
    });
    setStatus(`✅ Applied for ${job.title}. Application ID: ${applicationId} (demo only).`);
    render();
  } else if (saveButton) {
    const id = Number(saveButton.dataset.save);
    saved = saved.includes(id)
      ? saved.filter((savedId) => savedId !== id)
      : [...saved, id];
    render();
  }
});

$("#applied-list").addEventListener("click", (event) => {
  const withdrawButton = event.target.closest("[data-withdraw]");
  if (!withdrawButton) return;
  const job = byId(Number(withdrawButton.dataset.withdraw));
  applied = applied.filter((item) => item.id !== job.id);
  setStatus(`Application withdrawn for ${job.title}.`);
  render();
});

$("#clear-applications").addEventListener("click", () => {
  applied = [];
  setStatus("All applications cleared.");
  render();
});

render();