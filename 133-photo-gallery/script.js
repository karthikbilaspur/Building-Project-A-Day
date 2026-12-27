const $ = (s) => document.querySelector(s);

const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));

const say = (text) => { $("#status").textContent = text; };

let photos = [];
let lightboxIndex = 0;

const formatSize = (bytes) =>
    bytes < 1024 ? bytes + " B"
        : bytes < 1024 ** 2 ? (bytes / 1024).toFixed(1) + " KB"
            : (bytes / 1024 ** 2).toFixed(2) + " MB";

const captionFromName = (name) =>
    name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() || "Untitled";

/* [STRIPPED 66 bytes] */
/* Adding photos                                                       */
/* [STRIPPED 66 bytes] */

function addFiles(fileList) {
    const files = [...fileList].filter((f) => f.type.startsWith("image/"));
    if (!files.length) return say("No image files found in that selection.");

    let added = 0;
    let skipped = 0;

    files.forEach((file) => {
        const duplicate = photos.some(
            (p) => p.name === file.name && p.size === file.size
        );
        if (duplicate) { skipped++; return; }

        const photo = {
            id: crypto.randomUUID(),
            name: file.name,
            caption: captionFromName(file.name),
            size: file.size,
            url: URL.createObjectURL(file),
            fav: false,
            addedAt: Date.now() + added,
            width: 0,
            height: 0,
        };

        const probe = new Image();
        probe.onload = () => {
            photo.width = probe.naturalWidth;
            photo.height = probe.naturalHeight;
            render();
        };
        probe.src = photo.url;

        photos.push(photo);
        added++;
    });

    render();
    say(
        "Added " + added + (added === 1 ? " photo" : " photos") +
        (skipped ? ", skipped " + skipped + " duplicate" + (skipped === 1 ? "" : "s") : "") + "."
    );
}

$("#upload").addEventListener("change", (e) => {
    addFiles(e.target.files);
    e.target.value = "";
});

/* Drag and drop */
const zone = $("#drop-zone");
["dragenter", "dragover"].forEach((event) =>
    zone.addEventListener(event, (e) => {
        e.preventDefault();
        zone.classList.add("dragging");
    })
);
["dragleave", "drop"].forEach((event) =>
    zone.addEventListener(event, (e) => {
        e.preventDefault();
        zone.classList.remove("dragging");
    })
);
zone.addEventListener("drop", (e) => addFiles(e.dataTransfer.files));

/* Paste from clipboard */
document.addEventListener("paste", (e) => {
    const files = [...e.clipboardData.files];
    if (files.length) addFiles(files);
});

/* [STRIPPED 66 bytes] */
/* Filtering, sorting, rendering                                       */
/* [STRIPPED 66 bytes] */

function visiblePhotos() {
    const query = $("#search").value.trim().toLowerCase();
    const favouritesOnly = $("#filter").value === "favourites";

    const list = photos.filter(
        (p) =>
            (p.caption + " " + p.name).toLowerCase().includes(query) &&
            (!favouritesOnly || p.fav)
    );

    const sort = $("#sort").value;
    const sorted = [...list];
    if (sort === "newest") sorted.sort((a, b) => b.addedAt - a.addedAt);
    if (sort === "oldest") sorted.sort((a, b) => a.addedAt - b.addedAt);
    if (sort === "name") sorted.sort((a, b) => a.caption.localeCompare(b.caption));
    if (sort === "size") sorted.sort((a, b) => b.size - a.size);
    return sorted;
}

function render() {
    const list = visiblePhotos();
    const favCount = photos.filter((p) => p.fav).length;

    if (photos.length) {
        say(
            "Showing " + list.length + " of " + photos.length + " photos · " +
            favCount + " favourite" + (favCount === 1 ? "" : "s") + " · " +
            formatSize(photos.reduce((sum, p) => sum + p.size, 0)) + " total"
        );
    }

    $("#gallery").innerHTML = list.length
        ? list.map((p) => `
        <article class="photo">
          <button class="thumb" data-open="${p.id}" aria-label="View ${esc(p.caption)}">
            <img src="${p.url}" alt="${esc(p.caption)}" loading="lazy">
          </button>
          <div class="photo-meta">
            <input class="caption" data-caption="${p.id}" value="${esc(p.caption)}"
                   aria-label="Caption for ${esc(p.name)}" maxlength="80">
            <p class="meta">${esc(p.name)} · ${formatSize(p.size)}${p.width ? " · " + p.width + "×" + p.height : ""}</p>
            <div class="photo-actions">
              <button class="btn ghost icon ${p.fav ? "fav" : ""}" data-fav="${p.id}"
                      aria-pressed="${p.fav}" aria-label="Favourite ${esc(p.caption)}">${p.fav ? "♥" : "♡"}</button>
              <a href="${p.url}" download="${esc(p.name)}">Download</a>
              <span class="spacer"></span>
              <button class="btn ghost icon" data-delete="${p.id}"
                      aria-label="Remove ${esc(p.caption)}">Remove</button>
            </div>
          </div>
        </article>`).join("")
        : `<div class="empty">
         <span class="big">🖼️</span>
         <strong>${photos.length ? "No photos match." : "Choose photos to build your gallery."}</strong>
         <span class="small">${photos.length
            ? "Try a different search or filter."
            : "Use Add photos, drag files here, or paste with Ctrl+V."}</span>
       </div>`;
}

["search", "filter", "sort"].forEach((id) =>
    $("#" + id).addEventListener("input", render)
);

/* Caption edits update state without re-rendering, so typing keeps focus. */
$("#gallery").addEventListener("input", (e) => {
    const input = e.target.closest("[data-caption]");
    if (!input) return;
    const photo = photos.find((p) => p.id === input.dataset.caption);
    if (photo) photo.caption = input.value;
});

$("#gallery").addEventListener("click", (e) => {
    const fav = e.target.closest("[data-fav]");
    const del = e.target.closest("[data-delete]");
    const open = e.target.closest("[data-open]");

    if (fav) {
        const photo = photos.find((p) => p.id === fav.dataset.fav);
        photo.fav = !photo.fav;
        render();
    }
    if (del) {
        const photo = photos.find((p) => p.id === del.dataset.delete);
        URL.revokeObjectURL(photo.url);
        photos = photos.filter((p) => p !== photo);
        render();
        say("Removed " + photo.caption + ".");
    }
    if (open) {
        lightboxIndex = visiblePhotos().findIndex((p) => p.id === open.dataset.open);
        showLightbox();
    }
});

$("#clear-all").addEventListener("click", () => {
    if (!photos.length) return say("Gallery is already empty.");
    photos.forEach((p) => URL.revokeObjectURL(p.url));
    photos = [];
    render();
    say("Gallery cleared.");
});

/* [STRIPPED 66 bytes] */
/* Lightbox                                                            */
/* [STRIPPED 66 bytes] */

function showLightbox() {
    const list = visiblePhotos();
    if (!list.length) return;
    lightboxIndex = (lightboxIndex + list.length) % list.length;
    const photo = list[lightboxIndex];

    $("#lightbox-img").src = photo.url;
    $("#lightbox-img").alt = photo.caption;
    $("#lightbox-caption").textContent =
        photo.caption + " · " + (lightboxIndex + 1) + " of " + list.length +
        (photo.width ? " · " + photo.width + "×" + photo.height : "");
    $("#lightbox").hidden = false;
    document.body.style.overflow = "hidden";
    $("#lightbox-close").focus();
}

function closeLightbox() {
    $("#lightbox").hidden = true;
    document.body.style.overflow = "";
}

$("#lightbox-close").addEventListener("click", closeLightbox);
$("#lightbox-prev").addEventListener("click", () => { lightboxIndex--; showLightbox(); });
$("#lightbox-next").addEventListener("click", () => { lightboxIndex++; showLightbox(); });
$("#lightbox").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeLightbox();
});

document.addEventListener("keydown", (e) => {
    if ($("#lightbox").hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") { lightboxIndex--; showLightbox(); }
    if (e.key === "ArrowRight") { lightboxIndex++; showLightbox(); }
});

render();