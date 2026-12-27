const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));

const CONTACT_EMAIL = "hello@example.com";

/* [STRIPPED 66 bytes] */
/* Mobile menu                                                         */
/* [STRIPPED 66 bytes] */

const navbar = $("#navbar");
const toggle = $("#menu-toggle");
const navLinks = $("#nav-links");

function setMenu(open) {
    navLinks.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.innerHTML = open
        ? '<span aria-hidden="true">✕</span> Close'
        : '<span aria-hidden="true">☰</span> Menu';
}

const isMenuOpen = () => navLinks.classList.contains("open");

toggle.addEventListener("click", () => setMenu(!isMenuOpen()));

/* Close after choosing a section. */
navLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
});

/* Close on Escape and return focus to the button. */
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isMenuOpen()) {
        setMenu(false);
        toggle.focus();
    }
});

/* Close when tapping outside the navbar. */
document.addEventListener("click", (event) => {
    if (isMenuOpen() && !navbar.contains(event.target)) setMenu(false);
});

/* If the window grows past the mobile breakpoint, reset the menu state
   so it is never stuck open or closed. */
window.matchMedia("(min-width: 761px)").addEventListener("change", (event) => {
    if (event.matches) setMenu(false);
});

/* Shadow once the sticky navbar is scrolled. */
window.addEventListener(
    "scroll",
    () => navbar.classList.toggle("scrolled", window.scrollY > 8),
    { passive: true }
);

/* [STRIPPED 66 bytes] */
/* Scrollspy: highlight the section currently in view                  */
/* [STRIPPED 66 bytes] */

const linksById = new Map(
    $$("#nav-links a").map((link) => [link.getAttribute("href").slice(1), link])
);

const spy = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            linksById.forEach((link) => link.classList.remove("active"));
            linksById.get(entry.target.id)?.classList.add("active");
        });
    },
    { rootMargin: "-40% 0px -55% 0px" }
);

linksById.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) spy.observe(section);
});

/* [STRIPPED 66 bytes] */
/* Destinations                                                        */
/* [STRIPPED 66 bytes] */

const PLACES = [
    { name: "Mysuru", state: "Karnataka", icon: "🏰", tag: "Palaces", text: "Palace lights, silk, sandalwood and slow evenings." },
    { name: "Bengaluru", state: "Karnataka", icon: "🌳", tag: "City", text: "Gardens, cafés and a food scene that never sleeps." },
    { name: "Goa", state: "Goa", icon: "🏖️", tag: "Beach", text: "Beaches, shacks and sunsets over the Arabian Sea." },
    { name: "Jaipur", state: "Rajasthan", icon: "🕌", tag: "Heritage", text: "Pink walls, forts and bazaars full of colour." },
    { name: "Kochi", state: "Kerala", icon: "⛵", tag: "Coast", text: "Chinese fishing nets, spice markets and old streets." },
    { name: "Manali", state: "Himachal Pradesh", icon: "🏔️", tag: "Mountains", text: "Pine forests, river valleys and snow on the passes." },
];

function renderPlaces() {
    const query = $("#search").value.trim().toLowerCase();
    const list = PLACES.filter((place) =>
        (place.name + " " + place.state + " " + place.tag).toLowerCase().includes(query)
    );

    $("#result-count").textContent = `${list.length} of ${PLACES.length} destinations`;

    $("#places").innerHTML = list.length
        ? list
            .map(
                (place) => `
            <article class="card">
              <div class="place-art" aria-hidden="true">${place.icon}</div>
              <span class="badge">${esc(place.tag)}</span>
              <h3>${esc(place.name)}</h3>
              <p class="muted small">📍 ${esc(place.state)}</p>
              <p class="muted small">${esc(place.text)}</p>
            </article>`
            )
            .join("")
        : `<div class="empty">No destinations match “${esc($("#search").value.trim())}”.</div>`;
}

$("#search").addEventListener("input", renderPlaces);
renderPlaces();

/* [STRIPPED 66 bytes] */
/* Stories                                                             */
/* [STRIPPED 66 bytes] */

const STORIES = [
    { icon: "🚂", title: "The slow train south", text: "Why the overnight train beats the red-eye flight, every single time.", read: "4 min read" },
    { icon: "🍜", title: "Eating like a local", text: "Skip the famous place. Follow the queue of office workers instead.", read: "3 min read" },
    { icon: "🎒", title: "Packing for two weeks", text: "One bag, seven outfits, zero checked luggage. Here is the system.", read: "5 min read" },
];

$("#story-cards").innerHTML = STORIES.map(
    (story) => `
    <article class="card">
      <div class="place-art" aria-hidden="true">${story.icon}</div>
      <span class="badge">${esc(story.read)}</span>
      <h3>${esc(story.title)}</h3>
      <p class="muted small">${esc(story.text)}</p>
    </article>`
).join("");

/* [STRIPPED 66 bytes] */
/* Contact form: compose an email, nothing is sent by this page        */
/* [STRIPPED 66 bytes] */

$("#contact-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const name = String(data.get("name")).trim();
    const email = String(data.get("email")).trim();
    const message = String(data.get("message")).trim();

    const subject = encodeURIComponent(`Explore enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\nReply to: ${email}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

    $("#contact-status").textContent =
        "Your email application should open with a prepared message. Nothing was sent by this page.";
});