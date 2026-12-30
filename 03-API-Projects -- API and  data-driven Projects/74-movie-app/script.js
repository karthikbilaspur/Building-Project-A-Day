(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const API = "https://api.themoviedb.org/3";
  const IMG = "https://image.tmdb.org/t/p/w500";
  const store = {
    get(k, fallback) { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  let token = "";
  try { token = sessionStorage.getItem("reel-token") || ""; } catch {}
  let watch = store.get("reel-watchlist", []);
  if (!Array.isArray(watch)) watch = [];
  const pages = { movie: 1, tv: 1 };
  let searchAbort = null, debounce = null;

  async function api(path, signal) {
    if (!token) throw new Error("Add your TMDB Read Access Token using API settings.");
    const r = await fetch(API + path, { signal, headers: { Authorization: `Bearer ${token}`, accept: "application/json" } });
    if (!r.ok) {
      let msg = `TMDB request failed (${r.status}).`;
      try { msg = (await r.json()).status_message || msg; } catch {}
      throw new Error(msg);
    }
    return r.json();
  }

  const titleOf = i => i.title || i.name || "Untitled";
  const yearOf = i => (i.release_date || i.first_air_date || "").slice(0, 4);
  const ratingOf = i => i.vote_average ? `★ ${Number(i.vote_average).toFixed(1)}` : "★ —";
  const isSaved = (i, t) => watch.some(w => w.id === i.id && w.type === t);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  function emptyBox(text) { return el("div", "empty", text); }
  function skeletons(n = 10) { return Array.from({ length: n }, () => el("div", "skeleton")); }

  function card(item, type) {
    const article = el("article", "movie-card");
    if (item.poster_path) {
      const img = el("img", "poster");
      img.src = IMG + item.poster_path; img.alt = `Poster for ${titleOf(item)}`;
      img.loading = "lazy"; img.decoding = "async";
      img.addEventListener("error", () => img.replaceWith(el("div", "poster-placeholder", "REEL")), { once: true });
      article.append(img);
    } else article.append(el("div", "poster-placeholder", "REEL"));

    const info = el("div", "movie-info");
    const actions = el("div", "movie-actions");
    const details = el("button", "small-btn", "Details");
    details.type = "button";
    details.addEventListener("click", () => showDetails(item, type));
    const add = el("button", "small-btn");
    add.type = "button"; add.dataset.watch = `${type}:${item.id}`;
    add.setAttribute("aria-pressed", String(isSaved(item, type)));
    add.textContent = isSaved(item, type) ? "Saved ✓" : "+ Watchlist";
    add.addEventListener("click", () => toggleWatch(item, type));
    actions.append(details, add);
    info.append(el("h3", "", titleOf(item)), el("span", "movie-meta", yearOf(item) || "Release date unknown"),
      el("span", "rating", ratingOf(item)), actions);
    article.append(info);
    return article;
  }

  function render(items, container, type, append = false) {
    if (!append) container.replaceChildren();
    if (!items?.length && !append) { container.append(emptyBox("No titles found.")); return; }
    const frag = document.createDocumentFragment();
    items.forEach(x => frag.append(card(x, type)));
    container.append(frag);
  }

  function syncWatchButtons() {
    document.querySelectorAll("[data-watch]").forEach(btn => {
      const [type, id] = btn.dataset.watch.split(":");
      const saved = watch.some(w => w.type === type && w.id === Number(id));
      btn.textContent = saved ? "Saved ✓" : "+ Watchlist";
      btn.setAttribute("aria-pressed", String(saved));
    });
    $("#watchCount").textContent = watch.length;
  }

  function toggleWatch(item, type) {
    const idx = watch.findIndex(w => w.id === item.id && w.type === type);
    if (idx >= 0) watch.splice(idx, 1);
    else watch.push({ id: item.id, type, title: titleOf(item), poster_path: item.poster_path || null,
      release_date: item.release_date || item.first_air_date || "", vote_average: item.vote_average || 0,
      overview: item.overview || "" });
    store.set("reel-watchlist", watch);
    renderWatch(); syncWatchButtons();
  }

  function renderWatch() {
    const c = $("#watchGrid");
    if (!watch.length) c.replaceChildren(emptyBox("Your watchlist is empty. Add titles from the catalogue."));
    else { const f = document.createDocumentFragment(); watch.forEach(x => f.append(card(x, x.type))); c.replaceChildren(f); }
    $("#watchCount").textContent = watch.length;
  }

  function showDetails(item, type) {
    const content = $("#detailContent"); content.replaceChildren();
    const wrap = el("div", "detail-layout");
    if (item.poster_path) { const img = el("img"); img.src = IMG + item.poster_path; img.alt = `Poster for ${titleOf(item)}`; wrap.append(img); }
    const body = el("div");
    const h = el("h2", "", titleOf(item)); h.id = "detailTitle";
    const parts = [type === "movie" ? "Movie" : "TV show", yearOf(item), ratingOf(item)].filter(Boolean);
    body.append(h, el("p", "", parts.join(" · ")), el("p", "", item.overview || "No overview is available."),
      el("p", "muted", `TMDB ID: ${item.id}`));
    wrap.append(body); content.append(wrap);
    $("#details").showModal();
  }

  async function loadSection(type, page = 1, append = false) {
    const grid = type === "movie" ? $("#movieGrid") : $("#showGrid");
    const state = type === "movie" ? $("#movieState") : $("#showState");
    const more = type === "movie" ? $("#moreMovies") : $("#moreShows");
    if (!append) { grid.replaceChildren(...skeletons()); grid.setAttribute("aria-busy", "true"); }
    state.textContent = "Loading…";
    try {
      const data = await api(`/${type}/popular?language=en-US&page=${page}`);
      render(data.results, grid, type, append);
      pages[type] = page;
      state.textContent = `${grid.querySelectorAll(".movie-card").length} titles`;
      more.hidden = page >= (data.total_pages || 1);
    } catch (e) {
      if (!append) grid.replaceChildren(emptyBox(e.message));
      state.textContent = "Unable to load";
    } finally { grid.setAttribute("aria-busy", "false"); }
  }

  function loadPopular() {
    if (!token) {
      $("#movieState").textContent = "Connect TMDB to load titles";
      $("#movieGrid").replaceChildren(emptyBox("Add your TMDB token in API settings to browse movies."));
      $("#showGrid").replaceChildren(emptyBox("TV recommendations will appear here."));
      return;
    }
    // Independent: one failing section never blocks the other.
    loadSection("movie"); loadSection("tv");
  }

  function setPanel(open) {
    $("#apiPanel").hidden = !open;
    $("#settingsToggle").setAttribute("aria-expanded", String(open));
    if (open && token) $("#apiToken").value = token;
  }
  $("#settingsToggle").addEventListener("click", () => setPanel($("#apiPanel").hidden));

  $("#tokenForm").addEventListener("submit", async e => {
    e.preventDefault();
    const value = $("#apiToken").value.trim(); if (!value) return;
    token = value; $("#apiStatus").textContent = "Checking token…";
    try {
      await api("/configuration");
      try { sessionStorage.setItem("reel-token", token); } catch {}
      $("#apiStatus").textContent = "Connected to TMDB.";
      setPanel(false); loadPopular();
    } catch (err) {
      token = ""; try { sessionStorage.removeItem("reel-token"); } catch {}
      $("#apiStatus").textContent = err.message;
    }
  });

  $("#disconnect").addEventListener("click", () => {
    token = ""; try { sessionStorage.removeItem("reel-token"); } catch {}
    $("#apiToken").value = "";
    $("#apiStatus").textContent = "Disconnected. Add a token to load catalogue data.";
    $("#searchGrid").replaceChildren(); $("#searchStatus").textContent = "";
    $("#moreMovies").hidden = $("#moreShows").hidden = true;
    loadPopular();
  });

  $("#moreMovies").addEventListener("click", () => loadSection("movie", pages.movie + 1, true));
  $("#moreShows").addEventListener("click", () => loadSection("tv", pages.tv + 1, true));

  async function runSearch(q) {
    searchAbort?.abort();
    if (!q) { $("#searchStatus").textContent = "Type a title to search."; $("#searchGrid").replaceChildren(); return; }
    searchAbort = new AbortController();
    $("#searchStatus").textContent = "Searching…";
    try {
      const data = await api(`/search/multi?query=${encodeURIComponent(q)}&include_adult=false&language=en-US&page=1`, searchAbort.signal);
      const results = (data.results || []).filter(x => x.media_type === "movie" || x.media_type === "tv");
      $("#searchStatus").textContent = `${results.length} result${results.length === 1 ? "" : "s"}`;
      const grid = $("#searchGrid"); grid.replaceChildren();
      if (!results.length) grid.append(emptyBox("No matching movies or TV shows."));
      else { const f = document.createDocumentFragment(); results.forEach(x => f.append(card(x, x.media_type))); grid.append(f); }
    } catch (err) {
      if (err.name !== "AbortError") $("#searchStatus").textContent = err.message;
    }
  }
  $("#searchForm").addEventListener("submit", e => { e.preventDefault(); runSearch($("#query").value.trim()); });
  $("#query").addEventListener("input", e => {
    clearTimeout(debounce);
    const q = e.target.value.trim();
    if (q.length >= 2) debounce = setTimeout(() => runSearch(q), 400);
  });

  $("#closeDetails").addEventListener("click", () => $("#details").close());
  $("#details").addEventListener("click", e => { if (e.target === e.currentTarget) e.currentTarget.close(); });

  renderWatch();
  if (token) { setPanel(false); loadPopular(); }
  else { setPanel(true); $("#apiStatus").textContent = "A TMDB token is required to fetch live catalogue data."; loadPopular(); }
})();
