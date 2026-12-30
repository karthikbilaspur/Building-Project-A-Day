const STORAGE_KEY = 'notes';
const box = document.getElementById('notes');
const searchInput = document.getElementById('search');
const countEl = document.getElementById('count');
const emptyEl = document.getElementById('empty');

function loadNotes() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    // Migrate old format: array of plain strings
    return parsed.map((n) =>
      typeof n === 'string'
        ? { id: crypto.randomUUID(), title: '', body: n, pinned: false, createdAt: Date.now(), updatedAt: Date.now() }
        : n
    );
  } catch {
    return []; // corrupted storage should not crash the app
  }
}

let notes = loadNotes();

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function formatDate(ts) {
  return new Date(ts).toLocaleString([], {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  });
}

function render(focusId = null) {
  const q = searchInput.value.trim().toLowerCase();

  const visible = notes
    .filter((n) => `${n.title} ${n.body}`.toLowerCase().includes(q))
    .sort((a, b) => (b.pinned - a.pinned) || (b.updatedAt - a.updatedAt));

  box.innerHTML = '';

  visible.forEach((note) => {
    const card = document.createElement('article');
    card.className = `card${note.pinned ? ' pinned' : ''}`;

    // Build with DOM APIs and .value, never innerHTML with user text
    const title = document.createElement('input');
    title.className = 'title';
    title.placeholder = 'Title';
    title.value = note.title;
    title.setAttribute('aria-label', 'Note title');

    const body = document.createElement('textarea');
    body.placeholder = 'Write your note...';
    body.value = note.body;
    body.setAttribute('aria-label', 'Note text');

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = `${note.pinned ? '📌 Pinned · ' : ''}Edited ${formatDate(note.updatedAt)}`;

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const pinBtn = document.createElement('button');
    pinBtn.type = 'button';
    pinBtn.className = 'ghost';
    pinBtn.textContent = note.pinned ? 'Unpin' : 'Pin';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'danger';
    deleteBtn.textContent = 'Delete';

    // Always act by id, never by filtered index
    const update = (patch) => {
      const target = notes.find((n) => n.id === note.id);
      if (!target) return;
      Object.assign(target, patch, { updatedAt: Date.now() });
      save();
      meta.textContent = `${target.pinned ? '📌 Pinned · ' : ''}Edited ${formatDate(target.updatedAt)}`;
    };

    title.addEventListener('input', () => update({ title: title.value }));
    body.addEventListener('input', () => update({ body: body.value }));

    pinBtn.addEventListener('click', () => {
      update({ pinned: !note.pinned });
      render();
    });

    deleteBtn.addEventListener('click', () => {
      const label = note.title.trim() || note.body.trim().slice(0, 40) || 'this empty note';
      if (!confirm(`Delete "${label}"?`)) return;
      notes = notes.filter((n) => n.id !== note.id);
      save();
      render();
    });

    actions.append(pinBtn, deleteBtn);
    card.append(title, body, meta, actions);
    box.appendChild(card);

    if (focusId === note.id) title.focus();
  });

  countEl.textContent = q
    ? `${visible.length} of ${notes.length} notes match "${searchInput.value.trim()}"`
    : `${notes.length} note${notes.length === 1 ? '' : 's'}`;

  emptyEl.hidden = visible.length > 0;
  emptyEl.textContent = notes.length === 0
    ? 'No notes yet. Click "+ Add Note" to create your first one.'
    : 'No notes match your search.';
}

document.getElementById('add').addEventListener('click', () => {
  searchInput.value = ''; // so the new note is not hidden by an active search
  const note = {
    id: crypto.randomUUID(),
    title: '',
    body: '',
    pinned: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  notes.unshift(note);
  save();
  render(note.id);
});

searchInput.addEventListener('input', () => render());

render();