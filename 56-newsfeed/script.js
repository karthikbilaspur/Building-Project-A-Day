(() => {
    "use strict";
    const $ = s => document.querySelector(s);

    const ARTICLES = [
        { id: 1, cat: "Tech", title: "AI Tools Are Changing How Students Build Projects", desc: "From code assistants to design generators, students are shipping projects faster than ever.", body: "Artificial intelligence tools have moved from novelty to daily workflow. Developers now use them to scaffold projects, debug errors, and write documentation, while still reviewing every line themselves. The winners are not those who copy blindly, but those who learn to ask better questions and verify the output.", date: "2026-12-24", reads: 9820, img: "https://picsum.photos/seed/tech1/800/450" },
        { id: 2, cat: "Tech", title: "JavaScript in 2026: What Beginners Should Learn First", desc: "DOM, fetch, modules and async code remain the core skills every web developer needs.", body: "Frameworks change every year, but the fundamentals do not. Mastering DOM manipulation, events, fetch, localStorage and async/await lets you build real apps in vanilla JavaScript and makes any framework easier later.", date: "2026-12-23", reads: 7410, img: "https://picsum.photos/seed/tech2/800/450" },
        { id: 3, cat: "Sports", title: "Last-Over Thriller Seals Dramatic Win", desc: "A boundary off the final ball completed one of the closest finishes of the season.", body: "Needing 14 from the last over, the batting side held its nerve. Two wickets fell, the crowd rose, and a clean strike over long-on sealed a famous victory with one ball to spare.", date: "2026-12-24", reads: 12540, img: "https://picsum.photos/seed/sport1/800/450" },
        { id: 4, cat: "Sports", title: "Young Athletes Shine at National Trials", desc: "Personal bests tumbled across sprint and field events on the opening day.", body: "The next generation announced itself loudly. Three national junior records fell, and selectors now face difficult but welcome choices ahead of the international season.", date: "2026-12-21", reads: 4320, img: "https://picsum.photos/seed/sport2/800/450" },
        { id: 5, cat: "Business", title: "Startups Bet Big on Small, Focused Products", desc: "Founders are trading bloated platforms for single-purpose tools users love.", body: "Investors are rewarding focus. Small teams building one excellent feature, charging early, and growing through word of mouth are outperforming larger rivals with far bigger budgets.", date: "2026-12-22", reads: 6180, img: "https://picsum.photos/seed/biz1/800/450" },
        { id: 6, cat: "Business", title: "Remote Work Reshapes City Office Markets", desc: "Hybrid schedules continue to change where and how companies rent space.", body: "Office demand has not disappeared, it has moved. Companies want smaller, better spaces near transport, while older buildings are being converted into homes and co-working hubs.", date: "2026-12-20", reads: 3890, img: "https://picsum.photos/seed/biz2/800/450" },
        { id: 7, cat: "Science", title: "New Telescope Captures Clearest View Yet of Distant Galaxy", desc: "Astronomers say the images could rewrite models of early star formation.", body: "The new observatory resolved individual star clusters in a galaxy billions of light years away. Researchers say the data challenges current theories about how quickly the first galaxies grew.", date: "2026-12-23", reads: 8640, img: "https://picsum.photos/seed/sci1/800/450" },
        { id: 8, cat: "Science", title: "Ocean Expedition Discovers Dozens of New Species", desc: "Deep-sea cameras recorded creatures never seen alive before.", body: "Two kilometres below the surface, researchers filmed glowing fish, giant sponges and a previously unknown octopus. The findings underline how little of the deep ocean has been explored.", date: "2026-12-19", reads: 5920, img: "https://picsum.photos/seed/sci2/800/450" },
        { id: 9, cat: "Entertainment", title: "Streaming Hits Drive a New Wave of Regional Cinema", desc: "Local-language films are finding global audiences without big budgets.", body: "Subtitles removed the language barrier. Regional stories with strong writing now travel worldwide, and platforms are commissioning more of them than ever before.", date: "2026-12-22", reads: 7110, img: "https://picsum.photos/seed/ent1/800/450" },
    ];

    let category = "All", visible = 6;
    let saved = new Set(JSON.parse(localStorage.getItem("news-saved") || "[]"));
    const fmt = d => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    // Header / theme / ticker
    $("#year").textContent = new Date().getFullYear();
    $("#today").textContent = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const tickerText = ARTICLES.slice(0, 5).map(a => esc(a.title)).join(" &nbsp;•&nbsp; ");
    $("#tickerTrack").innerHTML = tickerText + " &nbsp;•&nbsp; " + tickerText;

    if (localStorage.getItem("news-theme") === "dark") document.body.classList.add("dark");
    const syncTheme = () => $("#themeBtn").textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
    syncTheme();
    $("#themeBtn").addEventListener("click", () => {
        document.body.classList.toggle("dark");
        localStorage.setItem("news-theme", document.body.classList.contains("dark") ? "dark" : "light");
        syncTheme();
    });
    $("#menuBtn").addEventListener("click", e => {
        const nav = document.querySelector(".header nav");
        e.currentTarget.setAttribute("aria-expanded", String(nav.classList.toggle("show")));
    });

    // Category buttons
    const categories = ["All", ...new Set(ARTICLES.map(a => a.cat))];
    $("#cats").innerHTML = categories.map(c =>
        `<button data-cat="${c}" class="${c === "All" ? "active" : ""}">${c}</button>`).join("");
    $("#cats").addEventListener("click", e => {
        const btn = e.target.closest("[data-cat]"); if (!btn) return;
        category = btn.dataset.cat; visible = 6;
        document.querySelectorAll("#cats button").forEach(b => b.classList.toggle("active", b === btn));
        render();
    });

    function getFiltered() {
        const q = $("#search").value.trim().toLowerCase();
        let list = ARTICLES.filter(a =>
            (category === "All" || a.cat === category) &&
            (!$("#savedOnly").checked || saved.has(a.id)) &&
            (!q || (a.title + " " + a.desc + " " + a.cat).toLowerCase().includes(q))
        );
        const sort = $("#sort").value;
        list.sort((a, b) => sort === "read" ? b.reads - a.reads
            : sort === "old" ? a.date.localeCompare(b.date)
                : b.date.localeCompare(a.date));
        return list;
    }

    function render() {
        const list = getFiltered();
        $("#statTotal").textContent = ARTICLES.length;
        $("#statSaved").textContent = saved.size;
        $("#statCats").textContent = categories.length - 1;
        $("#resultTitle").textContent = `${category === "All" ? "Latest" : category} News (${list.length})`;
        $("#empty").hidden = list.length > 0;
        $("#loadMore").hidden = visible >= list.length;

        $("#grid").innerHTML = list.slice(0, visible).map(a => `
    <article class="news-card">
      <img src="${a.img}" alt="" loading="lazy">
      <div class="card-body">
        <span class="badge">${esc(a.cat)}</span>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.desc)}</p>
        <span class="meta">📅 ${fmt(a.date)} · 👁 ${a.reads.toLocaleString("en-IN")} reads</span>
        <div class="card-actions">
          <button class="read" data-read="${a.id}">Read More</button>
          <button data-save="${a.id}" class="${saved.has(a.id) ? "saved" : ""}" aria-label="Bookmark article">${saved.has(a.id) ? "★ Saved" : "☆ Save"}</button>
        </div>
      </div>
    </article>`).join("");
    }

    $("#grid").addEventListener("click", e => {
        const readBtn = e.target.closest("[data-read]");
        const saveBtn = e.target.closest("[data-save]");
        if (saveBtn) {
            const id = +saveBtn.dataset.save;
            saved.has(id) ? saved.delete(id) : saved.add(id);
            localStorage.setItem("news-saved", JSON.stringify([...saved]));
            render();
        }
        if (readBtn) {
            const a = ARTICLES.find(x => x.id === +readBtn.dataset.read);
            a.reads++;
            $("#rCat").textContent = a.cat;
            $("#rTitle").textContent = a.title;
            $("#rMeta").textContent = `${fmt(a.date)} · ${a.reads.toLocaleString("en-IN")} reads`;
            $("#rImg").src = a.img;
            $("#rBody").textContent = a.body;
            $("#reader").showModal();
            render();
        }
    });
    $("#closeReader").addEventListener("click", () => $("#reader").close());
    $("#reader").addEventListener("click", e => { if (e.target === e.currentTarget) e.currentTarget.close(); });

    ["search", "sort", "savedOnly"].forEach(id =>
        $("#" + id).addEventListener("input", () => { visible = 6; render(); }));
    $("#loadMore").addEventListener("click", () => { visible += 6; render(); });

    // Contact form (static demo, no PHP/backend)
    $("#contact-form").addEventListener("submit", e => {
        e.preventDefault();
        const form = e.currentTarget, status = $("#form-status");
        if (!form.checkValidity()) {
            status.textContent = "⚠️ Please fill name, a valid email, and a message of 10+ characters.";
            status.style.color = "#dc2626"; form.reportValidity(); return;
        }
        status.textContent = `✅ Thanks ${form.name.value.trim()}! Message captured in this demo; connect a form service to deliver it.`;
        status.style.color = "#16a34a";
        form.reset();
    });

    // Back to top
    addEventListener("scroll", () => $("#topBtn").style.display = scrollY > 500 ? "block" : "none");
    $("#topBtn").addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

    render();
})();