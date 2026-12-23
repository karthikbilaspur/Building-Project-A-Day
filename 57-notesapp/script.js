(() => {
    "use strict";
    const $ = s => document.querySelector(s);
    const KEY = "notes-v4";
    let activeTag = "";
    let lastDeleted = null, toastTimer;

    let notes = load();
    function load() {
        try {
            const v4 = JSON.parse(localStorage.getItem(KEY));
            if (Array.isArray(v4)) return v4;
            // Migrate old format: array of plain strings
            const old = JSON.parse(localStorage.getItem("notes")) || [];
            return old.filter(Boolean).map((text, i) => makeNote({ text, created: Date.now() - i }));
        } catch { return []; }
    }
    function makeNote(data = {}) {
        const now = Date.now();
        return {
            id: data.id || now + Math.random().toString(16).slice(2),
            title: data.title || "", text: data.text || "",
            color: data.color || "#9ec862", pinned: !!data.pinned,
            archived: !!data.archived, created: data.created || now,
            updated: data.updated || now
        };
    }
    const save = () => localStorage.setItem(KEY, JSON.stringify(notes));
    const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const tagsOf = n => [...new Set((n.text.match(/#[\p{L}\d_-]+/gu) || []).map(t => t.toLowerCase()))];
    const words = t => (t.trim().match(/\S+/g) || []).length;
    const when = t => new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

    function renderMarkdown(text) {
        if (!text.trim()) return "<em style='color:var(--muted)'>Empty note. Click ✏️ to write. Markdown supported: **bold**, # heading, - list, #tag</em>";
        // Escape raw HTML first so note content cannot inject scripts, then parse Markdown
        return window.marked ? marked.parse(esc(text)) : `<p>${esc(text).replace(/\n/g, "<br>")}</p>`;
    }

    function visibleNotes() {
        const q = $("#search").value.trim().toLowerCase();
        const filter = $("#filter").value;
        let list = notes.filter(n =>
            (filter === "archived" ? n.archived : !n.archived) &&
            (filter !== "pinned" || n.pinned) &&
            (!activeTag || tagsOf(n).includes(activeTag)) &&
            (!q || (n.title + " " + n.text).toLowerCase().includes(q))
        );
        const sort = $("#sort").value;
        list.sort((a, b) => (b.pinned - a.pinned) || (
            sort === "created" ? b.created - a.created :
                sort === "oldest" ? a.created - b.created :
                    sort === "az" ? (a.title || a.text).localeCompare(b.title || b.text) :
                        b.updated - a.updated));
        return list;
    }

    function render() {
        const list = visibleNotes();
        $("#empty").hidden = list.length > 0;
        $("#stats").textContent = `${notes.filter(n => !n.archived).length} notes · ${notes.filter(n => n.pinned && !n.archived).length} pinned · ${notes.reduce((s, n) => s + words(n.text), 0)} words`;

        const allTags = [...new Set(notes.flatMap(tagsOf))].sort();
        $("#tags").innerHTML = allTags.map(t =>
            `<button data-tag="${esc(t)}" class="${t === activeTag ? "active" : ""}">${esc(t)}</button>`).join("");

        $("#notesContainer").innerHTML = list.map(n => `
  <article class="note" data-id="${n.id}" style="--note:${esc(n.color)}">
    <div class="tools">
      <button data-act="pin" title="${n.pinned ? "Unpin" : "Pin"}"><i class="fas fa-thumbtack" style="${n.pinned ? "" : "opacity:.45"}"></i></button>
      <input type="color" data-act="color" value="${esc(n.color)}" title="Note color" aria-label="Note color">
      <span class="spacer"></span>
      <button data-act="edit" title="Edit / Preview"><i class="fas fa-edit"></i></button>
      <button data-act="copy" title="Copy text"><i class="fas fa-copy"></i></button>
      <button data-act="download" title="Download .md"><i class="fas fa-file-arrow-down"></i></button>
      <button data-act="duplicate" title="Duplicate"><i class="fas fa-clone"></i></button>
      <button data-act="archive" title="${n.archived ? "Restore" : "Archive"}"><i class="fas fa-${n.archived ? "box-open" : "box-archive"}"></i></button>
      <button data-act="delete" title="Delete"><i class="fas fa-trash-alt"></i></button>
    </div>
    <input class="title" data-field="title" placeholder="Note title..." value="${esc(n.title)}" aria-label="Note title">
    <div class="main ${n.text ? "" : "hidden"}">${renderMarkdown(n.text)}</div>
    <textarea class="${n.text ? "hidden" : ""}" data-field="text" placeholder="Write in Markdown... use #tag to tag" aria-label="Note text">${esc(n.text)}</textarea>
    <div class="meta"><span>Edited ${when(n.updated)}</span><span>${words(n.text)} words · ${n.text.length} chars</span></div>
  </article>`).join("");
    }

    function toast(msg, undo = false) {
        const el = $("#toast");
        el.innerHTML = `${esc(msg)} ${undo ? '<button id="undoBtn">Undo</button>' : ""}`;
        el.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove("show"), 4500);
        $("#undoBtn")?.addEventListener("click", () => {
            if (lastDeleted) { notes.splice(lastDeleted.index, 0, lastDeleted.note); save(); render(); }
            el.classList.remove("show");
        });
    }

    // Add / search / sort / filter / tags
    $("#add").addEventListener("click", () => {
        notes.unshift(makeNote());
        $("#filter").value = "all"; $("#search").value = ""; activeTag = "";
        save(); render();
        document.querySelector(".note textarea")?.focus();
    });
    ["search", "sort", "filter"].forEach(id => $("#" + id).addEventListener("input", render));
    $("#tags").addEventListener("click", e => {
        const btn = e.target.closest("[data-tag]"); if (!btn) return;
        activeTag = activeTag === btn.dataset.tag ? "" : btn.dataset.tag;
        render();
    });

    // Note actions (event delegation, survives re-renders)
    $("#notesContainer").addEventListener("click", async e => {
        const btn = e.target.closest("[data-act]"); if (!btn || btn.dataset.act === "color") return;
        const id = btn.closest(".note").dataset.id;
        const i = notes.findIndex(n => n.id === id), n = notes[i];
        if (!n) return;

        if (btn.dataset.act === "edit") {
            const card = btn.closest(".note");
            card.querySelector(".main").classList.toggle("hidden");
            const ta = card.querySelector("textarea");
            ta.classList.toggle("hidden");
            if (!ta.classList.contains("hidden")) ta.focus();
            return; // don't re-render, keep cursor state
        }
        if (btn.dataset.act === "pin") n.pinned = !n.pinned;
        if (btn.dataset.act === "archive") { n.archived = !n.archived; toast(n.archived ? "Note archived" : "Note restored"); }
        if (btn.dataset.act === "duplicate") notes.splice(i, 0, makeNote({ ...n, id: undefined, title: (n.title || "Untitled") + " copy", pinned: false }));
        if (btn.dataset.act === "delete") {
            lastDeleted = { note: n, index: i };
            notes.splice(i, 1); save(); render(); toast("Note deleted", true); return;
        }
        if (btn.dataset.act === "copy") { await navigator.clipboard.writeText(n.text); toast("Copied to clipboard"); return; }
        if (btn.dataset.act === "download") {
            download(new Blob([`# ${n.title || "Untitled"}\n\n${n.text}`], { type: "text/markdown" }),
                (n.title || "note").replace(/[^\w-]+/g, "-").toLowerCase() + ".md");
            return;
        }
        n.updated = Date.now(); save(); render();
    });

    // Typing: update data + preview live, without full re-render (keeps focus)
    let saveTimer;
    $("#notesContainer").addEventListener("input", e => {
        const field = e.target.dataset.field;
        const card = e.target.closest(".note"); if (!card) return;
        const n = notes.find(x => x.id === card.dataset.id); if (!n) return;

        if (e.target.dataset.act === "color") {
            n.color = e.target.value;
            card.style.setProperty("--note", n.color);
        } else if (field) {
            n[field] = e.target.value;
            n.updated = Date.now();
            if (field === "text") card.querySelector(".main").innerHTML = renderMarkdown(n.text);
            card.querySelector(".meta").innerHTML =
                `<span>Edited ${when(n.updated)}</span><span>${words(n.text)} words · ${n.text.length} chars</span>`;
        } else return;
        clearTimeout(saveTimer); saveTimer = setTimeout(save, 300);
    });

    // Export / import
    function download(blob, name) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
    $("#exportBtn").addEventListener("click", () =>
        download(new Blob([JSON.stringify(notes, null, 2)], { type: "application/json" }), "notes-backup.json"));

    $("#importFile").addEventListener("change", async e => {
        try {
            const data = JSON.parse(await e.target.files[0].text());
            if (!Array.isArray(data)) throw new Error();
            const imported = data.map(d => typeof d === "string" ? makeNote({ text: d }) : makeNote(d));
            notes = [...imported, ...notes]; save(); render();
            toast(`Imported ${imported.length} notes`);
        } catch { toast("⚠️ Invalid notes file"); }
        e.target.value = "";
    });

    // Theme
    if (localStorage.getItem("notes-theme") === "dark") document.body.classList.add("dark");
    const syncTheme = () => $("#themeBtn").textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
    syncTheme();
    $("#themeBtn").addEventListener("click", () => {
        document.body.classList.toggle("dark");
        localStorage.setItem("notes-theme", document.body.classList.contains("dark") ? "dark" : "light");
        syncTheme();
    });

    // Ctrl/Cmd + K focuses search, Ctrl/Cmd + Enter adds a note
    document.addEventListener("keydown", e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("#search").focus(); }
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !e.target.closest("textarea")) $("#add").click();
    });

    save(); render(); // persist migrated old notes
})();