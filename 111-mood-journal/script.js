const MOODS = {
    happy: { emoji: '😊', label: 'Happy', color: '#f9a825', bg: '#fff8e1', score: 2 },
    calm: { emoji: '😌', label: 'Calm', color: '#00897b', bg: '#e0f2f1', score: 1 },
    neutral: { emoji: '😐', label: 'Neutral', color: '#78909c', bg: '#eceff1', score: 0 },
    tired: { emoji: '😴', label: 'Tired', color: '#5e35b1', bg: '#ede7f6', score: -1 },
    sad: { emoji: '😢', label: 'Sad', color: '#1e88e5', bg: '#e3f2fd', score: -2 },
    angry: { emoji: '😠', label: 'Angry', color: '#e53935', bg: '#ffebee', score: -2 }
};

let entries = JSON.parse(localStorage.getItem('mood-journal') || '[]');
let selectedMood = 'happy';
let activeFilter = 'all';
let search = '';
let chart = null;

const $ = id => document.getElementById(id);

const escapeHtml = s => {
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
};

const dayKey = ts => new Date(ts).toDateString();

$('today-label').textContent = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
});

// --- Mood picker ---
$('mood-picker').innerHTML = Object.entries(MOODS).map(([key, m]) => `
  <button type="button" class="mood-btn ${key === selectedMood ? 'selected' : ''}"
    data-mood="${key}" style="--mood-color:${m.color};--mood-bg:${m.bg}">
    <span class="emoji">${m.emoji}</span><small>${m.label}</small>
  </button>`).join('');

$('mood-picker').addEventListener('click', e => {
    const btn = e.target.closest('.mood-btn');
    if (!btn) return;
    selectedMood = btn.dataset.mood;
    document.querySelectorAll('.mood-btn').forEach(b =>
        b.classList.toggle('selected', b.dataset.mood === selectedMood));
});

$('intensity').addEventListener('input', e =>
    $('intensity-label').textContent = e.target.value);

// Tag suggestions from your own history
function renderTagSuggestions() {
    const tags = [...new Set(entries.flatMap(e => e.tags))].slice(0, 8);
    $('tag-suggestions').innerHTML = tags.map(t =>
        `<button type="button" class="tag-chip" data-tag="${escapeHtml(t)}">#${escapeHtml(t)}</button>`
    ).join('');
}

$('tag-suggestions').addEventListener('click', e => {
    const chip = e.target.closest('.tag-chip');
    if (!chip) return;
    const current = $('tags').value.split(',').map(s => s.trim()).filter(Boolean);
    if (!current.includes(chip.dataset.tag)) current.push(chip.dataset.tag);
    $('tags').value = current.join(', ');
});

// --- Save entry ---
$('entry-form').addEventListener('submit', e => {
    e.preventDefault();
    const text = $('entry').value.trim();

    if (!text) {
        $('form-msg').textContent = '✍️ Write a little something first.';
        $('form-msg').style.color = '#c62828';
        return;
    }

    entries.unshift({
        id: Date.now(),
        mood: selectedMood,
        intensity: Number($('intensity').value),
        entry: text,
        tags: $('tags').value.split(',').map(s => s.trim().toLowerCase()).filter(Boolean),
        date: Date.now()
    });
    save();
    e.target.reset();
    $('intensity').value = 5;
    $('intensity-label').textContent = '5';

    $('form-msg').textContent =
        `${MOODS[selectedMood].emoji} Entry saved. Take care of yourself.`;
    $('form-msg').style.color = '#2e7d32';
    renderAll();
});

function save() {
    localStorage.setItem('mood-journal', JSON.stringify(entries));
}

// --- Stats (always derived from entries — no separate counters to desync) ---
function moodCounts() {
    const counts = Object.fromEntries(Object.keys(MOODS).map(k => [k, 0]));
    entries.forEach(e => {
        if (counts[e.mood] !== undefined) counts[e.mood]++;
    });
    return counts;
}

function renderStats() {
    const counts = moodCounts();

    $('stats-grid').innerHTML = Object.entries(MOODS).map(([key, m]) => `
    <div class="stat-card" style="background:${m.bg}">
      <div class="emoji">${m.emoji}</div>
      <strong>${counts[key]}</strong><small>${m.label}</small>
    </div>`).join('');

    // Insight: dominant mood + average intensity
    if (!entries.length) {
        $('insight').textContent = 'Save your first entry to see insights 🌱';
    } else {
        const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
        const avg = (entries.reduce((s, e) => s + e.intensity, 0) / entries.length).toFixed(1);
        const positive = entries.filter(e => MOODS[e.mood]?.score > 0).length;

        $('insight').textContent =
            `Most common mood: ${MOODS[top[0]].emoji} ${MOODS[top[0]].label} (${top[1]}×) · ` +
            `Average intensity ${avg}/10 · ` +
            `${Math.round(positive / entries.length * 100)}% positive entries`;
    }

    // Streak: consecutive days ending today or yesterday
    const days = new Set(entries.map(e => dayKey(e.date)));
    let streak = 0;
    const cursor = new Date();
    if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);

    while (days.has(dayKey(cursor))) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
    }

    $('streak-badge').textContent = `🔥 ${streak} day streak`;
}

// --- Tag correlation: which tags go with your best / toughest days ---
function renderTagInsights() {
    const box = $('tag-insights');
    if (!box) return;

    const byTag = {};
    entries.forEach(e => {
        const score = (MOODS[e.mood]?.score ?? 0) * (e.intensity / 5);
        e.tags.forEach(tag => {
            byTag[tag] ??= { total: 0, count: 0, moods: {} };
            byTag[tag].total += score;
            byTag[tag].count++;
            byTag[tag].moods[e.mood] = (byTag[tag].moods[e.mood] || 0) + 1;
        });
    });

    const ranked = Object.entries(byTag)
        .filter(([, v]) => v.count >= 2)
        .map(([tag, v]) => ({
            tag,
            count: v.count,
            avg: v.total / v.count,
            topMood: Object.entries(v.moods).sort((a, b) => b[1] - a[1])[0][0]
        }))
        .sort((a, b) => b.avg - a.avg);

    if (!ranked.length) {
        box.innerHTML = entries.length
            ? '<p class="tag-insights-empty">🏷️ Reuse a tag on 2+ entries and patterns will show up here —<br>like which tags go with your happiest days.</p>'
            : '';
        return;
    }

    const card = (t, type, headline) => `
    <div class="tag-insight-card ${type}">
      ${headline} <strong>#${escapeHtml(t.tag)}</strong> days
      <small>${t.count} entries · mostly ${MOODS[t.topMood].emoji} ${MOODS[t.topMood].label}</small>
    </div>`;

    const best = ranked[0];
    const toughest = ranked.at(-1);
    let html = '';
    if (best.avg > 0) html += card(best, 'good', '🌟 You\'re happiest on');
    if (toughest !== best && toughest.avg < 0) {
        html += card(toughest, 'tough', '🌧️ Tougher days tend to be');
    }
    if (!html) html = card(best, 'good', '🏷️ Your most positive tag so far is');

    const rest = ranked.filter(t => t !== best && t !== toughest).slice(0, 4);
    if (rest.length) {
        html += `
      <div class="tag-insight-card" style="background:#f3e5f5;color:#4527a0;">
        <strong>Also tracked:</strong><br>
        ${rest.map(t => `#${escapeHtml(t.tag)} ${t.avg >= 0 ? '↗' : '↘'} (${t.count}×)`).join(' · ')}
      </div>`;
    }
    box.innerHTML = html;
}

// --- Heatmap: last 28 days, latest entry per day wins ---
function renderHeatmap() {
    const byDay = {};
    [...entries].reverse().forEach(e => { byDay[dayKey(e.date)] = e; });

    let cells = '';
    for (let i = 27; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const entry = byDay[dayKey(d)];
        const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

        cells += entry
            ? `<div class="heat-cell" title="${label}: ${MOODS[entry.mood].label}"
           style="background:${MOODS[entry.mood].bg}">${MOODS[entry.mood].emoji}</div>`
            : `<div class="heat-cell" title="${label}: no entry"></div>`;
    }
    $('heatmap').innerHTML = cells;

    $('heatmap-legend').innerHTML = Object.values(MOODS)
        .map(m => `<span>${m.emoji} ${m.label}</span>`).join('');
}

// --- Chart: create once, update data (the original recreated it every time) ---
function renderChart() {
    if (!window.Chart) return;
    const counts = moodCounts();
    const data = Object.keys(MOODS).map(k => counts[k]);

    if (chart) {
        chart.data.datasets[0].data = data;
        chart.update();
        return;
    }

    chart = new Chart($('mood-chart'), {
        type: 'bar',
        data: {
            labels: Object.values(MOODS).map(m => `${m.emoji} ${m.label}`),
            datasets: [{
                label: 'Entries',
                data,
                backgroundColor: Object.values(MOODS).map(m => m.color + '55'),
                borderColor: Object.values(MOODS).map(m => m.color),
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } // Chart.js v4 syntax
        }
    });
}

// --- Entry list + filters ---
$('filters').innerHTML = ['all', ...Object.keys(MOODS)].map(key => `
  <button class="filter-btn ${key === 'all' ? 'active' : ''}" data-filter="${key}">
    ${key === 'all' ? 'All' : MOODS[key].emoji + ' ' + MOODS[key].label}
  </button>`).join('');

$('filters').addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach(b =>
        b.classList.toggle('active', b === btn));
    renderEntries();
});

$('search-input').addEventListener('input', e => {
    search = e.target.value.toLowerCase().trim();
    renderEntries();
});

function renderEntries() {
    const visible = entries.filter(e =>
        (activeFilter === 'all' || e.mood === activeFilter) &&
        (e.entry.toLowerCase().includes(search) || e.tags.join(' ').includes(search)));

    $('entry-list').innerHTML = visible.map(e => {
        const m = MOODS[e.mood] || MOODS.neutral;
        const date = new Date(e.date).toLocaleDateString('en-IN',
            { weekday: 'short', day: 'numeric', month: 'short' });

        return `
      <li style="--mood-color:${m.color}">
        <div class="entry-head">
          <span class="emoji">${m.emoji}</span>
          <strong>${m.label}</strong>
          <span class="entry-date">${date}</span>
          <span class="intensity-dots" title="Intensity ${e.intensity}/10">
            ${'●'.repeat(e.intensity)}${'○'.repeat(10 - e.intensity)}
          </span>
        </div>
        <p class="entry-text">${escapeHtml(e.entry)}</p>
        ${e.tags.length ? `
          <div class="entry-tags">
            ${e.tags.map(t =>
            `<button type="button" class="tag-chip" data-search-tag="${escapeHtml(t)}">#${escapeHtml(t)}</button>`
        ).join('')}
          </div>` : ''}
        <button class="delete-entry" data-delete="${e.id}">🗑️ Delete entry</button>
      </li>`;
    }).join('');

    $('empty-msg').innerHTML = entries.length
        ? (visible.length ? '' : 'No entries match this filter 🔍')
        : 'No entries yet.<br>How are you feeling today? Write your first one above 📔<br>or load a sample week to see how it looks.';
}

$('entry-list').addEventListener('click', e => {
    const del = e.target.closest('[data-delete]');
    if (del) {
        entries = entries.filter(en => en.id !== Number(del.dataset.delete));
        save();
        renderAll();
        return;
    }

    const tag = e.target.closest('[data-search-tag]');
    if (tag) {
        $('search-input').value = tag.dataset.searchTag;
        search = tag.dataset.searchTag;
        renderEntries();
    }
});

$('delete-all-btn').addEventListener('click', () => {
    if (entries.length && confirm('Delete ALL journal entries? This cannot be undone.')) {
        entries = [];
        save();
        renderAll();
    }
});

// Sample week so stats/heatmap/chart have something to show
$('sample-btn').addEventListener('click', () => {
    const samples = [
        ['happy', 8, 'Finished the project demo, team loved it!', ['work', 'win']],
        ['calm', 6, 'Morning walk and filter coffee. Slow start, good start.', ['morning', 'walk']],
        ['tired', 7, 'Late night debugging. Eyes burning but bug is dead.', ['work', 'code']],
        ['happy', 9, 'Family lunch, mom made biryani. Best Sunday in a while.', ['family', 'food']],
        ['sad', 5, 'Rain cancelled the trip plan. Stayed in with a book instead.', ['weather']],
        ['neutral', 4, 'Ordinary day. Groceries, laundry, early sleep.', ['routine']],
        ['angry', 6, 'Traffic on ORR ate 2 hours. Need to leave earlier.', ['traffic', 'bangalore']]
    ];

    samples.forEach(([mood, intensity, entry, tags], i) => {
        entries.push({
            id: Date.now() + i,
            mood,
            intensity,
            entry,
            tags,
            date: Date.now() - i * 24 * 60 * 60 * 1000
        });
    });
    entries.sort((a, b) => b.date - a.date);
    save();
    renderAll();
});

function renderAll() {
    renderStats();
    renderTagInsights();
    renderHeatmap();
    renderChart();
    renderEntries();
    renderTagSuggestions();
}

renderAll();