// Dynamic Analog Clock — script.js
const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, '0');

const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  },
};

let use24Hour = store.get('clock24h', false);
let smoothSweep = store.get('clockSweep', true);
let showNumerals = store.get('clockNumerals', true);
let selectedZone = store.get('clockZone', null);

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

// ---------- Cached Intl formatters (constructing them is expensive) ----------
const formatterCache = new Map();
function formatter(locale, zone, options) {
  const key = `${locale}|${zone}|${JSON.stringify(options)}`;
  if (!formatterCache.has(key)) {
    formatterCache.set(key, new Intl.DateTimeFormat(locale, {
      timeZone: zone || undefined, ...options,
    }));
  }
  return formatterCache.get(key);
}

function partsInZone(date, zone) {
  const parts = formatter('en-GB', zone, {
    hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(date);
  const get = (t) => Number(parts.find((p) => p.type === t).value) % 24;
  return { hours: get('hour'), minutes: get('minute'), seconds: get('second') };
}

function offsetLabel(date, zone) {
  const label = formatter('en-GB', zone, { timeZoneName: 'longOffset' })
    .formatToParts(date).find((p) => p.type === 'timeZoneName');
  return label ? label.value.replace('GMT', 'GMT ') : '';
}

// ---------- Build face ----------
(function buildFace() {
  let ticks = '';
  for (let i = 0; i < 60; i++) {
    ticks += `<span class="tick${i % 5 === 0 ? ' major' : ''}" style="transform:translateX(-50%) rotate(${i * 6}deg)"></span>`;
  }
  $('ticks').innerHTML = ticks;

  let numerals = '';
  for (let n = 1; n <= 12; n++) {
    const a = (n * 30 - 90) * Math.PI / 180;
    numerals += `<span class="numeral" style="left:${50 + 39 * Math.cos(a)}%;top:${50 + 39 * Math.sin(a)}%">${n}</span>`;
  }
  $('numerals').innerHTML = numerals;
})();

// ---------- World cards: build once, update text only ----------
const cityCards = CITIES.map((city) => {
  const btn = document.createElement('button');
  btn.className = 'city-card';
  btn.innerHTML = `<span class="day-night"></span>
    <span class="city-name">${city.flag} ${city.name}</span>
    <div class="city-time">--:--</div><span class="city-meta"></span>`;
  btn.addEventListener('click', () => {
    selectedZone = city.zone;
    store.set('clockZone', selectedZone);
    $('zone-label').textContent = selectedZone
      ? `Showing ${city.name} time (${selectedZone})`
      : 'Showing your local time';
    lastDigitalSecond = -1;
  });
  $('world-grid').appendChild(btn);
  return { city, btn, time: btn.querySelector('.city-time'),
           meta: btn.querySelector('.city-meta'), icon: btn.querySelector('.day-night') };
});

function renderWorld(now) {
  cityCards.forEach(({ city, btn, time, meta, icon }) => {
    const { hours, minutes } = partsInZone(now, city.zone);
    time.textContent = use24Hour
      ? `${pad(hours)}:${pad(minutes)}`
      : `${hours % 12 || 12}:${pad(minutes)} ${hours < 12 ? 'AM' : 'PM'}`;
    const day = formatter('en-GB', city.zone, { weekday: 'short' }).format(now);
    meta.textContent = `${day} · ${offsetLabel(now, city.zone)}`;
    icon.textContent = hours >= 6 && hours < 18 ? '☀' : '🌙';
    btn.classList.toggle('active', (city.zone || null) === (selectedZone || null));
  });
}

// ---------- Main loop ----------
let lastDigitalSecond = -1;
let lastAriaMinute = -1;

function tick() {
  const now = new Date();
  const { hours, minutes, seconds } = partsInZone(now, selectedZone);
  const ms = smoothSweep ? now.getMilliseconds() : 0;

  $('second-hand').style.transform = `translateX(-50%) rotate(${(seconds + ms / 1000) * 6}deg)`;
  $('minute-hand').style.transform = `translateX(-50%) rotate(${(minutes + seconds / 60 + ms / 60000) * 6}deg)`;
  $('hour-hand').style.transform = `translateX(-50%) rotate(${((hours % 12) + minutes / 60 + seconds / 3600) * 30}deg)`;

  if (seconds !== lastDigitalSecond) {
    lastDigitalSecond = seconds;
    renderDigital(now, hours, minutes, seconds);
    renderWorld(now);
  }
  if (minutes !== lastAriaMinute) {
    lastAriaMinute = minutes;
    $('clock').setAttribute('aria-label', `Analog clock showing ${pad(hours)}:${pad(minutes)}`);
  }
  requestAnimationFrame(tick);
}

function renderDigital(now, hours, minutes, seconds) {
  $('digital-time').innerHTML = use24Hour
    ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(hours % 12 || 12)}:${pad(minutes)}:${pad(seconds)}<span class="ampm">${hours < 12 ? 'AM' : 'PM'}</span>`;
  $('digital-date').textContent = formatter('en-IN', selectedZone, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(now);
  $('gmt-offset').textContent = offsetLabel(now, selectedZone);
  const city = CITIES.find((c) => (c.zone || null) === (selectedZone || null));
  document.title = `${pad(hours)}:${pad(minutes)}:${pad(seconds)} ${city ? city.name : ''} · Dynamic Analog Clock`;
}

if (selectedZone) {
  const city = CITIES.find((c) => c.zone === selectedZone);
  if (city) $('zone-label').textContent = `Showing ${city.name} time (${selectedZone})`;
  else selectedZone = null;
}

// ---------- Controls ----------
const syncControl = (id, pressed) => $(id).setAttribute('aria-pressed', String(pressed));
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
  else $('clock').requestFullscreen().catch(() => {});
});

// ---------- Themes ----------
const CUSTOM_DEFAULTS = {
  '--bg-color': '#fce4ec', '--panel-color': '#fff5f8', '--primary-text-color': '#880e4f',
  '--secondary-text-color': '#ad1457', '--accent-color': '#d81b60', '--face-color': '#ffe0b2',
  '--border-color': '#ffcc80', '--hand-color': '#880e4f', '--second-hand-color': '#d81b60',
  '--digital-bg': '#f8bbd0', '--digital-time-color': '#4a148c', '--digital-date-color': '#7b1fa2',
  '--header-bg': '#880e4f',
};
let customColors = { ...CUSTOM_DEFAULTS, ...store.get('customClockColors', {}) };

const applyCustomColors = () => Object.entries(customColors)
  .forEach(([p, v]) => document.documentElement.style.setProperty(p, v));
const clearCustomColors = () => Object.keys(CUSTOM_DEFAULTS)
  .forEach((p) => document.documentElement.style.removeProperty(p));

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
  if (theme === 'custom') { applyCustomColors(); syncPickers(); }
  else clearCustomColors();
}

document.querySelectorAll('.theme-btn').forEach((btn) =>
  btn.addEventListener('click', () => applyTheme(btn.dataset.theme)));

const PICKER_MAP = {
  'bg-color': ['--bg-color'],
  'face-color': ['--face-color', '--panel-color'],
  'primary-color': ['--primary-text-color', '--hand-color', '--header-bg'],
  'accent-color': ['--accent-color', '--second-hand-color'],
};
Object.entries(PICKER_MAP).forEach(([id, props]) => {
  $(id).addEventListener('input', (e) => {
    props.forEach((p) => { customColors[p] = e.target.value; });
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
applyTheme(store.get('clockTheme', null) ||
  (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
requestAnimationFrame(tick);