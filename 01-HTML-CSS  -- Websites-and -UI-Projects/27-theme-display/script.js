// ============================================================
// Dynamic Analog Clock — script.js
// ============================================================

const $ = (id) => document.getElementById(id);

const store = {
    get(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : JSON.parse(value);
        } catch { return fallback; }
    },
    set(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
    },
};

// ---------- State ----------
let use24Hour = store.get('clock24h', false);
let smoothSweep = store.get('clockSweep', true);
let showNumerals = store.get('clockNumerals', true);
let selectedZone = store.get('clockZone', null); // null = local

const CITIES = [
    { name: 'Local', flag: '📍', zone: null },
    { name: 'Mysuru', flag: '🇮🇳', zone: 'Asia/Kolkata' },
    { name: 'Dubai', flag: '🇦🇪', zone: 'Asia/Dubai' },
    { name: 'Singapore', flag: '🇸🇬', zone: 'Asia/Singapore' },
    { name: 'Tokyo', flag: '🇯🇵', zone: 'Asia/Tokyo' },
    { name: 'Sydney', flag: '🇦🇺', zone: 'Australia/Sydney' },
    { name: 'London', flag: '🇬🇧', zone: 'Europe/London' },
    { name: 'Paris', flag: '🇫🇷', zone: 'Europe/Paris' },
    { name: 'New York', flag: '🇺🇸', zone: 'America/New_York' },
    { name: 'Los Angeles', flag: '🇺🇸', zone: 'America/Los_Angeles' },
];

// ---------- Build ticks + numerals ----------
(function buildFace() {
    let ticks = '';
    for (let i = 0; i < 60; i++) {
        const angle = i * 6;
        const major = i % 5 === 0;
        ticks += `<span class="tick${major ? ' major' : ''}"
      style="transform: translateY(-50%) rotate(${angle}deg)
             translateY(calc(min(340px, 82vw) / -2 + ${major ? 16 : 12}px))"></span>`;
    }
    $('ticks').innerHTML = ticks;

    let numerals = '';
    for (let n = 1; n <= 12; n++) {
        const angle = (n * 30 - 90) * Math.PI / 180;
        const radius = 39; // percent of clock size
        const x = 50 + radius * Math.cos(angle);
        const y = 50 + radius * Math.sin(angle);
        numerals += `<span class="numeral" style="left:${x}%;top:${y}%">${n}</span>`;
    }
    $('numerals').innerHTML = numerals;
})();

// ---------- Time in a zone ----------
function partsInZone(date, zone) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: zone || undefined,
        hour12: false,
        hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(date);
    const get = (type) => Number(parts.find((p) => p.type === type).value) % 24;
    return { hours: get('hour'), minutes: get('minute'), seconds: get('second') };
}

function offsetLabel(date, zone) {
    const label = new Intl.DateTimeFormat('en-GB', {
        timeZone: zone || undefined,
        timeZoneName: 'longOffset',
    }).formatToParts(date).find((p) => p.type === 'timeZoneName');
    return label ? label.value.replace('GMT', 'GMT ') : '';
}

// ---------- Main clock loop ----------
let lastDigitalSecond = -1;

function tick() {
    const now = new Date();
    const { hours, minutes, seconds } = partsInZone(now, selectedZone);
    const ms = smoothSweep ? now.getMilliseconds() : 0;

    const secondAngle = (seconds + ms / 1000) * 6;
    const minuteAngle = (minutes + seconds / 60) * 6;
    const hourAngle = ((hours % 12) + minutes / 60) * 30;

    $('second-hand').style.transform = `translateX(-50%) rotate(${secondAngle}deg)`;
    $('minute-hand').style.transform = `translateX(-50%) rotate(${minuteAngle}deg)`;
    $('hour-hand').style.transform = `translateX(-50%) rotate(${hourAngle}deg)`;

    // Digital + world cards only need 1 update/sec
    if (seconds !== lastDigitalSecond) {
        lastDigitalSecond = seconds;
        renderDigital(now, hours, minutes, seconds);
        renderWorld(now);
    }
    requestAnimationFrame(tick);
}

function renderDigital(now, hours, minutes, seconds) {
    const pad = (n) => String(n).padStart(2, '0');
    if (use24Hour) {
        $('digital-time').innerHTML = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    } else {
        const h12 = hours % 12 || 12;
        const ampm = hours < 12 ? 'AM' : 'PM';
        $('digital-time').innerHTML =
            `${pad(h12)}:${pad(minutes)}:${pad(seconds)}<span class="ampm">${ampm}</span>`;
    }
    $('digital-date').textContent = new Intl.DateTimeFormat('en-IN', {
        timeZone: selectedZone || undefined,
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    }).format(now);
    $('gmt-offset').textContent = offsetLabel(now, selectedZone);
    document.title = `${pad(hours)}:${pad(minutes)}:${pad(seconds)} · Dynamic Analog Clock`;
}

// ---------- World clock ----------
function renderWorld(now) {
    $('world-grid').innerHTML = CITIES.map((city) => {
        const { hours, minutes } = partsInZone(now, city.zone);
        const pad = (n) => String(n).padStart(2, '0');
        const time = use24Hour
            ? `${pad(hours)}:${pad(minutes)}`
            : `${hours % 12 || 12}:${pad(minutes)} ${hours < 12 ? 'AM' : 'PM'}`;
        const day = new Intl.DateTimeFormat('en-GB', {
            timeZone: city.zone || undefined, weekday: 'short',
        }).format(now);
        const isDay = hours >= 6 && hours < 18;
        const active = (city.zone || null) === (selectedZone || null);
        return `
      <button class="city-card${active ? ' active' : ''}" data-zone="${city.zone || ''}">
        <span class="day-night">${isDay ? '☀️' : '🌙'}</span>
        <span class="city-name">${city.flag} ${city.name}</span>
        <div class="city-time">${time}</div>
        <span class="city-meta">${day} · ${offsetLabel(now, city.zone)}</span>
      </button>`;
    }).join('');

    document.querySelectorAll('.city-card').forEach((card) => {
        card.addEventListener('click', () => {
            selectedZone = card.dataset.zone || null;
            store.set('clockZone', selectedZone);
            const city = CITIES.find((c) => (c.zone || null) === selectedZone);
            $('zone-label').textContent = selectedZone
                ? `Showing ${city.name} time (${selectedZone})`
                : 'Showing your local time';
            lastDigitalSecond = -1; // force instant refresh
        });
    });
}

if (selectedZone) {
    const city = CITIES.find((c) => c.zone === selectedZone);
    if (city) $('zone-label').textContent = `Showing ${city.name} time (${selectedZone})`;
    else selectedZone = null;
}

// ---------- Controls ----------
function syncControl(id, pressed) {
    $(id).setAttribute('aria-pressed', String(pressed));
}
syncControl('format-btn', use24Hour);
$('format-btn').textContent = use24Hour ? '12h' : '24h';
syncControl('sweep-btn', smoothSweep);
syncControl('numerals-btn', showNumerals);
$('clock').classList.toggle('hide-numerals', !showNumerals);

$('format-btn').addEventListener('click', () => {
    use24Hour = !use24Hour;
    store.set('clock24h', use24Hour);
    syncControl('format-btn', use24Hour);
    $('format-btn').textContent = use24Hour ? '12h' : '24h';
    lastDigitalSecond = -1;
});
$('sweep-btn').addEventListener('click', () => {
    smoothSweep = !smoothSweep;
    store.set('clockSweep', smoothSweep);
    syncControl('sweep-btn', smoothSweep);
});
$('numerals-btn').addEventListener('click', () => {
    showNumerals = !showNumerals;
    store.set('clockNumerals', showNumerals);
    syncControl('numerals-btn', showNumerals);
    $('clock').classList.toggle('hide-numerals', !showNumerals);
});
$('fullscreen-btn').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else $('clock').requestFullscreen().catch(() => { });
});

// ============================================================
// Themes
// ============================================================

const CUSTOM_DEFAULTS = {
    '--bg-color': '#fce4ec',
    '--panel-color': '#fff5f8',
    '--primary-text-color': '#880e4f',
    '--secondary-text-color': '#ad1457',
    '--accent-color': '#d81b60',
    '--face-color': '#ffe0b2',
    '--border-color': '#ffcc80',
    '--hand-color': '#880e4f',
    '--second-hand-color': '#d81b60',
    '--digital-bg': '#f8bbd0',
    '--digital-time-color': '#4a148c',
    '--digital-date-color': '#7b1fa2',
    '--header-bg': '#880e4f',
};

let customColors = { ...CUSTOM_DEFAULTS, ...store.get('customClockColors', {}) };

function applyCustomColors() {
    Object.entries(customColors).forEach(([prop, value]) =>
        document.documentElement.style.setProperty(prop, value));
}
function clearCustomColors() {
    Object.keys(CUSTOM_DEFAULTS).forEach((prop) =>
        document.documentElement.style.removeProperty(prop));
}

function syncPickers() {
    $('bg-color').value = customColors['--bg-color'];
    $('face-color').value = customColors['--face-color'];
    $('primary-color').value = customColors['--primary-text-color'];
    $('accent-color').value = customColors['--accent-color'];
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    store.set('clockTheme', theme);
    document.querySelectorAll('.theme-btn').forEach((btn) =>
        btn.setAttribute('aria-pressed', String(btn.dataset.theme === theme)));
    $('custom-options').hidden = theme !== 'custom';
    if (theme === 'custom') {
        applyCustomColors();
        syncPickers();
    } else {
        clearCustomColors();
    }
}

document.querySelectorAll('.theme-btn').forEach((btn) =>
    btn.addEventListener('click', () => applyTheme(btn.dataset.theme)));

// Live custom colors: each picker maps to real variables
const PICKER_MAP = {
    'bg-color': ['--bg-color'],
    'face-color': ['--face-color', '--panel-color'],
    'primary-color': ['--primary-text-color', '--hand-color', '--header-bg'],
    'accent-color': ['--accent-color', '--second-hand-color'],
};
Object.entries(PICKER_MAP).forEach(([id, props]) => {
    $(id).addEventListener('input', (event) => {
        props.forEach((prop) => { customColors[prop] = event.target.value; });
        applyCustomColors();
        store.set('customClockColors', customColors);
    });
});

$('reset-custom-colors').addEventListener('click', () => {
    customColors = { ...CUSTOM_DEFAULTS };
    store.set('customClockColors', customColors);
    applyCustomColors();
    syncPickers();
});

// ---------- Init ----------
const savedTheme = store.get('clockTheme', null);
applyTheme(savedTheme ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

$('current-year').textContent = new Date().getFullYear();
requestAnimationFrame(tick);