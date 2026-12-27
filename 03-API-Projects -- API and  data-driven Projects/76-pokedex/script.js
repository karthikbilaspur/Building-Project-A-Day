(() => {
    "use strict";
    const $ = id => document.getElementById(id);
    const API = "https://pokeapi.co/api/v2";
    const PAGE = 60;

    const TYPE_COLORS = { normal: "#A8A77A", fire: "#EE8130", water: "#6390F0", electric: "#F7D02C", grass: "#7AC74C", ice: "#96D9D6", fighting: "#C22E28", poison: "#A33EA1", ground: "#E2BF65", flying: "#A98FF3", psychic: "#F95587", bug: "#A6B91A", rock: "#B6A136", ghost: "#735797", dragon: "#6F35FC", dark: "#705746", steel: "#B7B7CE", fairy: "#D685AD" };
    const CARD_BG = { normal: "#F5F5F5", fire: "#FDDFDF", water: "#DEF3FD", electric: "#FCF7DE", grass: "#DEFDE0", ice: "#D8F1F8", fighting: "#E6E0D4", poison: "#E1D5F5", ground: "#F4E7DA", flying: "#EEF0FF", psychic: "#FDE2E4", bug: "#F8D5A3", rock: "#D5D5D4", ghost: "#DDD5F5", dragon: "#97B3E6", dark: "#D8D0C8", steel: "#E2E2E2", fairy: "#FCEAFF" };
    const GENS = { 1: [1, 151], 2: [152, 251], 3: [252, 386], 4: [387, 493], 5: [494, 649], 6: [650, 721], 7: [722, 809], 8: [810, 905], 9: [906, 1025], all: [1, 1025] };

    /* Attacking type -> defending types it is 2x / 0.5x / 0x against */
    const CHART = {
        normal: { half: ["rock", "steel"], zero: ["ghost"] },
        fire: { double: ["grass", "ice", "bug", "steel"], half: ["fire", "water", "rock", "dragon"] },
        water: { double: ["fire", "ground", "rock"], half: ["water", "grass", "dragon"] },
        electric: { double: ["water", "flying"], half: ["electric", "grass", "dragon"], zero: ["ground"] },
        grass: { double: ["water", "ground", "rock"], half: ["fire", "grass", "poison", "flying", "bug", "dragon", "steel"] },
        ice: { double: ["grass", "ground", "flying", "dragon"], half: ["fire", "water", "ice", "steel"] },
        fighting: { double: ["normal", "ice", "rock", "dark", "steel"], half: ["poison", "flying", "psychic", "bug", "fairy"], zero: ["ghost"] },
        poison: { double: ["grass", "fairy"], half: ["poison", "ground", "rock", "ghost"], zero: ["steel"] },
        ground: { double: ["fire", "electric", "poison", "rock", "steel"], half: ["grass", "bug"], zero: ["flying"] },
        flying: { double: ["grass", "fighting", "bug"], half: ["electric", "rock", "steel"] },
        psychic: { double: ["fighting", "poison"], half: ["psychic", "steel"], zero: ["dark"] },
        bug: { double: ["grass", "psychic", "dark"], half: ["fire", "fighting", "poison", "flying", "ghost", "steel", "fairy"] },
        rock: { double: ["fire", "ice", "flying", "bug"], half: ["fighting", "ground", "steel"] },
        ghost: { double: ["psychic", "ghost"], half: ["dark"], zero: ["normal"] },
        dragon: { double: ["dragon"], half: ["steel"], zero: ["fairy"] },
        dark: { double: ["psychic", "ghost"], half: ["fighting", "dark", "fairy"] },
        steel: { double: ["ice", "rock", "fairy"], half: ["fire", "water", "electric", "steel"] },
        fairy: { double: ["fighting", "dragon", "dark"], half: ["fire", "poison", "steel"] }
    };
    function effectiveness(defTypes) {
        const weak = [], resist = [], immune = [];
        for (const atk of Object.keys(TYPE_COLORS)) {
            let mult = 1;
            for (const def of defTypes) {
                const c = CHART[atk] || {};
                if (c.zero?.includes(def)) mult = 0;
                else if (c.double?.includes(def)) mult *= 2;
                else if (c.half?.includes(def)) mult *= .5;
            }
            if (mult === 0) immune.push(atk);
            else if (mult > 1) weak.push(`${atk} ×${mult}`);
            else if (mult < 1) resist.push(`${atk} ×${mult}`);
        }
        return { weak, resist, immune };
    }

    let all = [], filtered = [], index = 0, shown = PAGE, shiny = false, favOnly = false;
    let favorites = new Set(JSON.parse(localStorage.getItem("pokedex-favs") || "[]"));
    const cache = new Map();
    const pretty = s => s.replace(/-/g, " ");
    const pad = id => "#" + String(id).padStart(3, "0");
    const badge = t => `<span class="badge" style="background:${TYPE_COLORS[t]}">${t}</span>`;

    async function getJSON(url) {
        if (cache.has(url)) return cache.get(url);
        const res = await fetch(url);
        if (!res.ok) throw new Error(res.status);
        const data = await res.json();
        cache.set(url, data);
        return data;
    }

    /* Load a generation in parallel batches so the UI fills progressively */
    async function loadGen() {
        const [from, to] = GENS[$("gen").value];
        all = []; filtered = []; index = 0; shown = PAGE;
        $("grid").innerHTML = Array.from({ length: 12 }, () => `<div class="skeleton"></div>`).join("");
        $("status").textContent = `Loading ${to - from + 1} Pokémon…`;
        $("count").textContent = "Loading…";
        try {
            const list = await getJSON(`${API}/pokemon?limit=${to - from + 1}&offset=${from - 1}`);
            for (let i = 0; i < list.results.length; i += 40) {
                const batch = await Promise.all(list.results.slice(i, i + 40).map(async p => {
                    const d = await getJSON(p.url);
                    const art = d.sprites.other["official-artwork"];
                    return {
                        id: d.id, name: d.name,
                        types: d.types.map(t => t.type.name),
                        image: art.front_default || d.sprites.front_default,
                        shinyImage: art.front_shiny || d.sprites.front_shiny,
                        height: d.height / 10, weight: d.weight / 10,
                        abilities: d.abilities.map(a => pretty(a.ability.name) + (a.is_hidden ? " (hidden)" : "")),
                        stats: Object.fromEntries(d.stats.map(s => [s.stat.name, s.base_stat])),
                        cry: d.cries?.latest || d.cries?.legacy || "",
                        speciesUrl: d.species.url
                    };
                }));
                all.push(...batch);
                applyFilters(false);
                $("status").textContent = `Loaded ${all.length} / ${to - from + 1}…`;
            }
            $("status").textContent = "";
            applyFilters(true);
        } catch {
            $("grid").innerHTML = "";
            $("status").innerHTML = `⚠️ Could not load Pokémon. Check your internet connection. <button onclick="location.reload()">Retry</button>`;
            $("count").textContent = "Offline";
        }
    }

    function applyFilters(selectFirst = true) {
        const q = $("search").value.trim().toLowerCase().replace(/^#/, "");
        const type = $("typeFilter").value;
        filtered = all.filter(p =>
            (!q || p.name.includes(q) || String(p.id) === q) &&
            (type === "all" || p.types.includes(type)) &&
            (!favOnly || favorites.has(p.id))
        );
        const sort = $("sort").value;
        const total = p => Object.values(p.stats).reduce((a, b) => a + b, 0);
        filtered.sort((a, b) =>
            sort === "name" ? a.name.localeCompare(b.name) :
                sort === "total" ? total(b) - total(a) :
                    sort === "hp" ? b.stats.hp - a.stats.hp :
                        sort === "speed" ? b.stats.speed - a.stats.speed :
                            a.id - b.id);
        if (selectFirst) index = 0;
        index = Math.min(index, Math.max(filtered.length - 1, 0));
        $("count").textContent = `${filtered.length} Pokémon shown · ${favorites.size} favorites`;
        renderGrid();
        if (filtered.length) show(filtered[index]);
        else { $("dName").textContent = "No Pokémon found"; $("dDesc").textContent = "Try another search, type, or generation."; $("dImage").removeAttribute("src"); }
    }

    function renderGrid() {
        const slice = filtered.slice(0, shown);
        $("grid").innerHTML = slice.map((p, i) => `
    <button class="card ${i === index ? "selected" : ""}" data-i="${i}" style="background:${CARD_BG[p.types[0]]}">
      <span class="num">${pad(p.id)}</span>
      ${favorites.has(p.id) ? `<span class="star">⭐</span>` : ""}
      <img loading="lazy" src="${shiny && p.shinyImage ? p.shinyImage : p.image}" alt="${pretty(p.name)}">
      <h3>${pretty(p.name)}</h3>
      <span class="badges">${p.types.map(badge).join("")}</span>
    </button>`).join("");
        $("moreBtn").hidden = shown >= filtered.length;
        $("moreBtn").textContent = `Load More (${filtered.length - shown} remaining)`;
    }

    async function show(p) {
        if (!p) return;
        $("dId").textContent = pad(p.id);
        $("dName").textContent = pretty(p.name);
        $("dTypes").innerHTML = p.types.map(badge).join("");
        $("detailArt").style.background = CARD_BG[p.types[0]];
        $("dImage").src = shiny && p.shinyImage ? p.shinyImage : p.image;
        $("dImage").alt = pretty(p.name);
        $("dHeight").textContent = p.height + " m";
        $("dWeight").textContent = p.weight + " kg";
        $("dAbilities").textContent = p.abilities.join(", ");
        $("favToggle").textContent = favorites.has(p.id) ? "⭐ Favorited" : "☆ Favorite";
        $("favToggle").setAttribute("aria-pressed", favorites.has(p.id));

        const { weak, resist, immune } = effectiveness(p.types);
        $("dWeak").innerHTML = weak.map(w => badge(w.split(" ")[0]).replace("</span>", ` ${w.split(" ")[1]}</span>`)).join(" ") || "None";
        $("dResist").textContent = [...resist, ...immune.map(t => t + " (immune)")].join(", ") || "None";

        const labels = { hp: "HP", attack: "Attack", defense: "Defense", "special-attack": "Sp. Atk", "special-defense": "Sp. Def", speed: "Speed" };
        const total = Object.values(p.stats).reduce((a, b) => a + b, 0);
        $("dStats").innerHTML = Object.entries(p.stats).map(([k, v]) => `
    <div class="stat"><span>${labels[k]}</span><b>${v}</b>
      <span class="bar"><span class="fill" style="display:block;width:${Math.min(v / 255 * 100, 100)}%;background:${v < 50 ? "#ef4444" : v < 90 ? "#f59e0b" : "#22c55e"}"></span></span>
    </div>`).join("") + `<p><b>Total: ${total}</b></p>`;

        renderGridSelection();
        /* Species flavor text + evolution load after the basics, so the UI feels instant */
        $("dDesc").textContent = "Loading description…";
        $("dGenus").textContent = ""; $("dCatch").textContent = "–"; $("dEvo").textContent = "…";
        try {
            const species = await getJSON(p.speciesUrl);
            if (filtered[index]?.id !== p.id) return; // user already moved on
            const entry = [...species.flavor_text_entries].reverse().find(e => e.language.name === "en");
            $("dDesc").textContent = entry ? entry.flavor_text.replace(/[\n\f]/g, " ") : "";
            $("dGenus").textContent = species.genera.find(g => g.language.name === "en")?.genus || "";
            $("dCatch").textContent = species.capture_rate + " / 255";
            const chain = await getJSON(species.evolution_chain.url);
            if (filtered[index]?.id !== p.id) return;
            const stages = [];
            (function walk(node) {
                stages.push(node.species);
                node.evolves_to.forEach(walk);
            })(chain.chain);
            $("dEvo").innerHTML = stages.map((s, i) => {
                const id = +s.url.split("/").filter(Boolean).pop();
                return `${i ? `<span class="arrow">→</span>` : ""}
        <button data-evo="${id}"><img loading="lazy" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png" alt="">${pretty(s.name)}</button>`;
            }).join("");
        } catch { $("dDesc").textContent = ""; $("dEvo").textContent = "Unavailable"; }
    }
    function renderGridSelection() {
        document.querySelectorAll(".card").forEach((c, i) => c.classList.toggle("selected", i === index));
    }
    function move(step) {
        if (!filtered.length) return;
        index = (index + step + filtered.length) % filtered.length;
        if (index >= shown) shown = index + PAGE;
        renderGrid(); show(filtered[index]);
        document.querySelector(".card.selected")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    /* ---------- Events ---------- */
    Object.keys(TYPE_COLORS).forEach(t => {
        const o = document.createElement("option");
        o.value = t; o.textContent = t[0].toUpperCase() + t.slice(1);
        $("typeFilter").appendChild(o);
    });
    let debounce;
    $("search").addEventListener("input", () => { clearTimeout(debounce); debounce = setTimeout(() => { shown = PAGE; applyFilters(); }, 180); });
    $("typeFilter").addEventListener("change", () => { shown = PAGE; applyFilters(); });
    $("sort").addEventListener("change", () => applyFilters());
    $("gen").addEventListener("change", loadGen);
    $("moreBtn").addEventListener("click", () => { shown += PAGE; renderGrid(); });
    $("prevBtn").addEventListener("click", () => move(-1));
    $("nextBtn").addEventListener("click", () => move(1));
    $("randomBtn").addEventListener("click", () => {
        if (!filtered.length) return;
        index = Math.floor(Math.random() * filtered.length);
        if (index >= shown) shown = index + PAGE;
        renderGrid(); show(filtered[index]);
        $("detail").scrollIntoView({ behavior: "smooth" });
    });
    $("grid").addEventListener("click", e => {
        const card = e.target.closest(".card"); if (!card) return;
        index = +card.dataset.i;
        show(filtered[index]);
        $("detail").scrollIntoView({ behavior: "smooth" });
    });
    $("dEvo").addEventListener("click", async e => {
        const btn = e.target.closest("[data-evo]"); if (!btn) return;
        const id = +btn.dataset.evo;
        const inList = filtered.findIndex(p => p.id === id);
        if (inList > -1) { index = inList; if (index >= shown) shown = index + PAGE; renderGrid(); show(filtered[index]); }
        else {
            // Evolution is in another generation: jump to All and select it
            $("gen").value = "all"; $("search").value = ""; $("typeFilter").value = "all";
            await loadGen();
            index = Math.max(filtered.findIndex(p => p.id === id), 0);
            shown = Math.max(shown, index + PAGE);
            renderGrid(); show(filtered[index]);
        }
    });
    $("shinyBtn").addEventListener("click", () => {
        shiny = !shiny;
        $("shinyBtn").setAttribute("aria-pressed", shiny);
        renderGrid(); if (filtered[index]) show(filtered[index]);
    });
    $("cryBtn").addEventListener("click", () => {
        const cry = filtered[index]?.cry;
        if (cry) new Audio(cry).play().catch(() => { });
    });
    $("favToggle").addEventListener("click", () => {
        const p = filtered[index]; if (!p) return;
        favorites.has(p.id) ? favorites.delete(p.id) : favorites.add(p.id);
        localStorage.setItem("pokedex-favs", JSON.stringify([...favorites]));
        applyFilters(false);
    });
    $("favBtn").addEventListener("click", () => {
        favOnly = !favOnly;
        $("favBtn").setAttribute("aria-pressed", favOnly);
        shown = PAGE; applyFilters();
    });
    document.addEventListener("keydown", e => {
        if (e.key === "/" && !e.target.matches("input, select, textarea")) { e.preventDefault(); $("search").focus(); }
        if (e.target.matches("input, select, textarea")) return;
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
    });

    /* Theme */
    if (localStorage.getItem("pokedex-theme") === "dark") document.body.classList.add("dark");
    const syncTheme = () => $("themeBtn").textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
    syncTheme();
    $("themeBtn").addEventListener("click", () => {
        document.body.classList.toggle("dark");
        localStorage.setItem("pokedex-theme", document.body.classList.contains("dark") ? "dark" : "light");
        syncTheme();
    });

    loadGen();
})();