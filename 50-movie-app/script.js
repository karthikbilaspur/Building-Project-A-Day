(() => {
    "use strict";

    const $ = s => document.querySelector(s);
    const API = "https://api.themoviedb.org/3";
    const IMG = "https://image.tmdb.org/t/p/w500";

    let token = "";
    try { token = sessionStorage.getItem("reel-token") || ""; } catch { }

    let watch = [];
    try { watch = JSON.parse(localStorage.getItem("reel-watchlist")) || []; } catch { }

    function saveWatch() {
        try { localStorage.setItem("reel-watchlist", JSON.stringify(watch)); } catch { }
    }

    async function api(path) {
        if (!token) throw new Error("Add your TMDB Read Access Token using API settings.");
        const r = await fetch(API + path, {
            headers: { Authorization: `Bearer ${token}`, accept: "application/json" }
        });
        if (!r.ok) {
            let message = `TMDB request failed (${r.status}).`;
            try {
                const d = await r.json();
                message = d.status_message || message;
            } catch { }
            throw new Error(message);
        }
        return r.json();
    }

    const isSaved = (item, type) => watch.some(w => w.id === item.id && w.type === type);

    function syncWatchButtons() {
        document.querySelectorAll("[data-watch]").forEach(btn => {
            const [type, id] = btn.dataset.watch.split(":");
            btn.textContent = watch.some(w => w.type === type && w.id === Number(id))
                ? "Saved ✓" : "+ Watchlist";
        });
        $("#watchCount").textContent = watch.length;
    }

    function card(item, type) {
        const title = item.title || item.name || "Untitled";
        const date = item.release_date || item.first_air_date || "";

        const article = document.createElement("article");
        article.className = "movie-card";

        if (item.poster_path) {
            const img = document.createElement("img");
            img.className = "poster";
            img.src = IMG + item.poster_path;
            img.alt = `Poster for ${title}`;
            img.loading = "lazy";
            article.append(img);
        } else {
            const ph = document.createElement("div");
            ph.className = "poster-placeholder";
            ph.textContent = "REEL";
            article.append(ph);
        }

        const info = document.createElement("div");
        info.className = "movie-info";

        const h = document.createElement("h3");
        h.textContent = title;

        const meta = document.createElement("span");
        meta.className = "movie-meta";
        meta.textContent = date ? date.slice(0, 4) : "Release date unknown";

        const rating = document.createElement("span");
        rating.className = "rating";
        rating.textContent = `★ ${Number(item.vote_average || 0).toFixed(1)}`;

        const actions = document.createElement("div");
        actions.className = "movie-actions";

        const details = document.createElement("button");
        details.className = "small-btn";
        details.textContent = "Details";
        details.addEventListener("click", () => showDetails(item, type));

        const add = document.createElement("button");
        add.className = "small-btn";
        add.dataset.watch = `${type}:${item.id}`;
        add.textContent = isSaved(item, type) ? "Saved ✓" : "+ Watchlist";
        add.addEventListener("click", () => toggleWatch(item, type));

        actions.append(details, add);
        info.append(h, meta, rating, actions);
        article.append(info);
        return article;
    }

    function render(items, container, type) {
        container.replaceChildren();
        if (!items?.length) {
            const e = document.createElement("div");
            e.className = "empty";
            e.textContent = "No titles found.";
            container.append(e);
            return;
        }
        items.forEach(x => container.append(card(x, type)));
    }

    function toggleWatch(item, type) {
        const idx = watch.findIndex(w => w.id === item.id && w.type === type);
        if (idx >= 0) {
            watch.splice(idx, 1);
        } else {
            watch.push({
                id: item.id, type,
                title: item.title || item.name,
                poster_path: item.poster_path,
                release_date: item.release_date || item.first_air_date,
                vote_average: item.vote_average,
                overview: item.overview
            });
        }
        saveWatch();
        renderWatch();
        syncWatchButtons();
    }

    function renderWatch() {
        const container = $("#watchGrid");
        container.replaceChildren();
        if (!watch.length) {
            const e = document.createElement("div");
            e.className = "empty";
            e.textContent = "Your watchlist is empty. Add titles from the catalogue.";
            container.append(e);
        } else {
            watch.forEach(x => container.append(card(x, x.type)));
        }
        $("#watchCount").textContent = watch.length;
    }

    function showDetails(item, type) {
        const dialog = $("#details");
        const content = $("#detailContent");
        content.replaceChildren();

        const wrap = document.createElement("div");
        wrap.className = "detail-layout";

        if (item.poster_path) {
            const img = document.createElement("img");
            img.src = IMG + item.poster_path;
            img.alt = `Poster for ${item.title || item.name}`;
            wrap.append(img);
        }

        const body = document.createElement("div");
        const h = document.createElement("h2");
        const meta = document.createElement("p");
        const overview = document.createElement("p");
        const rate = document.createElement("p");

        h.textContent = item.title || item.name || "Untitled";
        meta.textContent = `${type === "movie" ? "Movie" : "TV show"} · ${(item.release_date || item.first_air_date || "").slice(0, 4)} · ★ ${Number(item.vote_average || 0).toFixed(1)}`;
        overview.textContent = item.overview || "No overview is available.";
        rate.textContent = `TMDB ID: ${item.id}`;

        body.append(h, meta, overview, rate);
        wrap.append(body);
        content.append(wrap);
        dialog.showModal();
    }

    async function loadPopular() {
        if (!token) {
            $("#movieState").textContent = "Connect TMDB to load titles";
            $("#showState").textContent = "";
            return;
        }
        $("#movieState").textContent = "Loading…";
        $("#showState").textContent = "Loading…";
        try {
            const [m, t] = await Promise.all([
                api("/movie/popular?language=en-US&page=1"),
                api("/tv/popular?language=en-US&page=1")
            ]);
            render(m.results, $("#movieGrid"), "movie");
            render(t.results, $("#showGrid"), "tv");
            $("#movieState").textContent = `${m.results.length} titles`;
            $("#showState").textContent = `${t.results.length} titles`;
        } catch (e) {
            $("#movieState").textContent = e.message;
            $("#showState").textContent = "Unable to load";
        }
    }

    $("#settingsToggle").addEventListener("click", () => {
        $("#apiPanel").hidden = !$("#apiPanel").hidden;
        if (token) $("#apiToken").value = token;
    });

    $("#tokenForm").addEventListener("submit", async e => {
        e.preventDefault();
        const value = $("#apiToken").value.trim();
        if (!value) return;
        token = value;
        try { sessionStorage.setItem("reel-token", token); } catch { }
        $("#apiStatus").textContent = "Checking token…";
        try {
            await api("/configuration");
            $("#apiStatus").textContent = "Connected to TMDB.";
            $("#apiPanel").hidden = true;
            loadPopular();
        } catch (err) {
            token = "";
            try { sessionStorage.removeItem("reel-token"); } catch { }
            $("#apiStatus").textContent = err.message;
        }
    });

    $("#disconnect").addEventListener("click", () => {
        token = "";
        try { sessionStorage.removeItem("reel-token"); } catch { }
        $("#apiToken").value = "";
        $("#apiStatus").textContent = "Disconnected. Add a token to load catalogue data.";
        $("#movieGrid").innerHTML = `<div class="empty">Add your TMDB token in API settings to browse movies.</div>`;
        $("#showGrid").innerHTML = `<div class="empty">TV recommendations will appear here.</div>`;
        $("#searchGrid").replaceChildren();
        loadPopular();
    });

    $("#searchForm").addEventListener("submit", async e => {
        e.preventDefault();
        const q = $("#query").value.trim();
        if (!q) return;
        $("#searchStatus").textContent = "Searching…";
        $("#searchGrid").replaceChildren();
        try {
            const data = await api(`/search/multi?query=${encodeURIComponent(q)}&include_adult=false&language=en-US&page=1`);
            const results = (data.results || []).filter(x => ["movie", "tv"].includes(x.media_type));
            $("#searchStatus").textContent = `${results.length} results`;
            if (!results.length) {
                const empty = document.createElement("div");
                empty.className = "empty";
                empty.textContent = "No matching movies or TV shows.";
                $("#searchGrid").append(empty);
            } else {
                results.forEach(x => $("#searchGrid").append(card(x, x.media_type)));
            }
        } catch (err) {
            $("#searchStatus").textContent = err.message;
        }
    });

    $("#closeDetails").addEventListener("click", () => $("#details").close());
    $("#details").addEventListener("click", e => {
        if (e.target === $("#details")) $("#details").close();
    });

    renderWatch();

    if (token) {
        $("#apiPanel").hidden = true;
        loadPopular();
    } else {
        $("#apiPanel").hidden = false;
        $("#apiStatus").textContent = "A TMDB token is required to fetch live catalogue data.";
    }
})();