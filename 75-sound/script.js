// ============================================================
// Super Soundboard Ultimate — script.js
// All built-in sounds are synthesized with WebAudio.
// Recordings/uploads are saved as base64 in localStorage.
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
        try { localStorage.setItem(key, JSON.stringify(value)); return true; }
        catch { return false; }
    },
};

// ============================================================
// Audio engine
// ============================================================

let audioCtx = null;
let masterGain = null;

function ensureAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        masterGain = audioCtx.createGain();
        masterGain.connect(audioCtx.destination);
        applyVolume();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
}

// A "voice" tracks every node a sound creates so Stop works.
function makeVoice() {
    const ctx = ensureAudio();
    const gain = ctx.createGain();
    gain.connect(masterGain);
    const nodes = [];
    return {
        ctx,
        out: gain,
        track(node) { nodes.push(node); return node; },
        stop() {
            nodes.forEach((node) => {
                try { node.stop?.(); } catch { /* already stopped */ }
                try { node.disconnect(); } catch { /* ignore */ }
            });
            gain.disconnect();
        },
    };
}

function tone(voice, { freq, freqEnd, type = 'sine', at = 0, dur = 0.3, vol = 0.5 }) {
    const { ctx } = voice;
    const start = ctx.currentTime + at;
    const osc = voice.track(ctx.createOscillator());
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), start + dur);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(gain).connect(voice.out);
    osc.start(start);
    osc.stop(start + dur + 0.05);
}

let noiseBuffer = null;
function noise(voice, { at = 0, dur = 0.3, vol = 0.4, filterType = 'bandpass',
    freq = 1000, freqEnd, q = 1 }) {
    const { ctx } = voice;
    if (!noiseBuffer) {
        noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const start = ctx.currentTime + at;
    const source = voice.track(ctx.createBufferSource());
    source.buffer = noiseBuffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freq, start);
    if (freqEnd) filter.frequency.exponentialRampToValueAtTime(freqEnd, start + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(vol, start + Math.min(0.05, dur / 3));
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    source.connect(filter).connect(gain).connect(voice.out);
    source.start(start);
    source.stop(start + dur + 0.05);
}

// Crowd = many short noise claps / voices at random pitches
function crowd(voice, { dur, claps, baseFreq }) {
    for (let i = 0; i < claps; i++) {
        noise(voice, {
            at: Math.random() * dur * 0.85,
            dur: 0.06 + Math.random() * 0.08,
            vol: 0.12 + Math.random() * 0.15,
            freq: baseFreq + Math.random() * 1200,
            q: 2,
        });
    }
}

// ============================================================
// Sound definitions: play(voice, rate) -> duration in seconds
// ============================================================

const SOUNDS = [
    // Applause & crowd
    {
        id: 'applause-1', name: 'Applause', emoji: '👏', category: 'Crowd',
        play: (v, r) => { crowd(v, { dur: 2.2 / r, claps: 90, baseFreq: 1200 }); return 2.2 / r; }
    },
    {
        id: 'applause-big', name: 'Big Applause', emoji: '👏👏', category: 'Crowd',
        play: (v, r) => { crowd(v, { dur: 3.5 / r, claps: 180, baseFreq: 1000 }); return 3.5 / r; }
    },
    {
        id: 'cheering', name: 'Cheering', emoji: '🎉', category: 'Crowd',
        play: (v, r) => {
            crowd(v, { dur: 2.5 / r, claps: 70, baseFreq: 700 });
            [523, 659, 784].forEach((f, i) =>
                tone(v, { freq: f * r, type: 'triangle', at: i * 0.12 / r, dur: 0.5 / r, vol: 0.12 }));
            return 2.5 / r;
        }
    },
    {
        id: 'boo', name: 'Boos', emoji: '👎', category: 'Crowd',
        play: (v, r) => {
            for (let i = 0; i < 6; i++) {
                tone(v, {
                    freq: (220 + Math.random() * 60) * r, freqEnd: 150 * r,
                    type: 'sawtooth', at: Math.random() * 0.5 / r, dur: 1.4 / r, vol: 0.07
                });
            }
            return 2 / r;
        }
    },
    {
        id: 'aww', name: 'Aww', emoji: '🥺', category: 'Crowd',
        play: (v, r) => {
            for (let i = 0; i < 5; i++) {
                tone(v, {
                    freq: 500 * r, freqEnd: 350 * r, type: 'triangle',
                    at: Math.random() * 0.3 / r, dur: 0.9 / r, vol: 0.09
                });
            }
            return 1.3 / r;
        }
    },
    {
        id: 'laugh', name: 'Laugh Track', emoji: '😂', category: 'Crowd',
        play: (v, r) => {
            for (let i = 0; i < 14; i++) {
                tone(v, {
                    freq: (600 + Math.random() * 400) * r, freqEnd: 400 * r,
                    type: 'triangle', at: (i * 0.13 + Math.random() * 0.05) / r,
                    dur: 0.1 / r, vol: 0.1
                });
            }
            return 2.1 / r;
        }
    },
    {
        id: 'drumroll', name: 'Drum Roll', emoji: '🥁', category: 'Crowd',
        play: (v, r) => {
            for (let i = 0; i < 40; i++) {
                noise(v, {
                    at: (i * i * 0.0012) / r, dur: 0.05, vol: 0.1 + i * 0.006,
                    filterType: 'lowpass', freq: 900
                });
            }
            noise(v, { at: 2 / r, dur: 0.6 / r, vol: 0.5, filterType: 'highpass', freq: 4000 });
            return 2.7 / r;
        }
    },
    {
        id: 'tada', name: 'Ta-Da!', emoji: '🎺', category: 'Crowd',
        play: (v, r) => {
            [523, 659, 784, 1046].forEach((f, i) =>
                tone(v, {
                    freq: f * r, type: 'square', at: i * 0.11 / r,
                    dur: (i === 3 ? 0.8 : 0.18) / r, vol: 0.14
                }));
            return 1.3 / r;
        }
    },

    // Bells
    {
        id: 'bell-ding', name: 'Bell Ding', emoji: '🔔', category: 'Bells',
        play: (v, r) => {
            [1568, 2093, 2637].forEach((f, i) =>
                tone(v, { freq: f * r, dur: 1.4 / r, vol: 0.22 / (i + 1) }));
            return 1.4 / r;
        }
    },
    {
        id: 'bell-toll', name: 'Church Bell', emoji: '⛪', category: 'Bells',
        play: (v, r) => {
            [0, 1.1].forEach((at) =>
                [392, 587, 784].forEach((f, i) =>
                    tone(v, { freq: f * r, at: at / r, dur: 1.6 / r, vol: 0.25 / (i + 1) })));
            return 2.8 / r;
        }
    },
    {
        id: 'doorbell', name: 'Doorbell', emoji: '🚪', category: 'Bells',
        play: (v, r) => {
            tone(v, { freq: 659 * r, dur: 0.7 / r, vol: 0.3 });
            tone(v, { freq: 523 * r, at: 0.45 / r, dur: 1 / r, vol: 0.3 });
            return 1.5 / r;
        }
    },
    {
        id: 'chime', name: 'Wind Chime', emoji: '🎐', category: 'Bells',
        play: (v, r) => {
            [1568, 1760, 2093, 2349, 2637].forEach((f, i) =>
                tone(v, { freq: f * r, at: i * 0.16 / r, dur: 1.2 / r, vol: 0.14 }));
            return 2 / r;
        }
    },

    // Whooshes & effects
    {
        id: 'whoosh', name: 'Whoosh', emoji: '💨', category: 'Effects',
        play: (v, r) => {
            noise(v, { dur: 0.7 / r, vol: 0.5, freq: 300 * r, freqEnd: 3000 * r, q: 2 });
            return 0.7 / r;
        }
    },
    {
        id: 'whoosh-down', name: 'Swoosh Down', emoji: '🌪️', category: 'Effects',
        play: (v, r) => {
            noise(v, { dur: 0.7 / r, vol: 0.5, freq: 3000 * r, freqEnd: 250 * r, q: 2 });
            return 0.7 / r;
        }
    },
    {
        id: 'laser', name: 'Laser', emoji: '🔫', category: 'Effects',
        play: (v, r) => {
            tone(v, { freq: 1400 * r, freqEnd: 120 * r, type: 'square', dur: 0.35 / r, vol: 0.18 });
            return 0.4 / r;
        }
    },
    {
        id: 'powerup', name: 'Power-Up', emoji: '⭐', category: 'Effects',
        play: (v, r) => {
            [523, 659, 784, 1046, 1318].forEach((f, i) =>
                tone(v, { freq: f * r, type: 'square', at: i * 0.08 / r, dur: 0.22 / r, vol: 0.13 }));
            return 0.7 / r;
        }
    },
    {
        id: 'coin', name: 'Coin', emoji: '🪙', category: 'Effects',
        play: (v, r) => {
            tone(v, { freq: 988 * r, type: 'square', dur: 0.09 / r, vol: 0.15 });
            tone(v, { freq: 1319 * r, type: 'square', at: 0.09 / r, dur: 0.45 / r, vol: 0.15 });
            return 0.6 / r;
        }
    },
    {
        id: 'explosion', name: 'Explosion', emoji: '💥', category: 'Effects',
        play: (v, r) => {
            noise(v, { dur: 1.1 / r, vol: 0.8, filterType: 'lowpass', freq: 3000, freqEnd: 60 });
            tone(v, { freq: 120 * r, freqEnd: 30 * r, dur: 1 / r, vol: 0.6 });
            return 1.2 / r;
        }
    },
    {
        id: 'thunder', name: 'Thunder', emoji: '⛈️', category: 'Effects',
        play: (v, r) => {
            noise(v, { dur: 2.4 / r, vol: 0.55, filterType: 'lowpass', freq: 500, freqEnd: 80 });
            return 2.5 / r;
        }
    },
    {
        id: 'heartbeat', name: 'Heartbeat', emoji: '💓', category: 'Effects',
        play: (v, r) => {
            [0, 0.28, 0.95, 1.23].forEach((at, i) =>
                tone(v, {
                    freq: 65 * r, freqEnd: 45 * r, at: at / r, dur: 0.18 / r,
                    vol: i % 2 === 0 ? 0.8 : 0.55
                }));
            return 1.6 / r;
        }
    },

    // Alerts
    {
        id: 'beep', name: 'Beep', emoji: '📟', category: 'Alerts',
        play: (v, r) => {
            [0, 0.25, 0.5].forEach((at) =>
                tone(v, { freq: 880 * r, type: 'square', at: at / r, dur: 0.15 / r, vol: 0.16 }));
            return 0.8 / r;
        }
    },
    {
        id: 'siren', name: 'Siren', emoji: '🚨', category: 'Alerts',
        play: (v, r) => {
            for (let i = 0; i < 3; i++) {
                tone(v, {
                    freq: 700 * r, freqEnd: 1300 * r, type: 'triangle',
                    at: i * 0.7 / r, dur: 0.35 / r, vol: 0.22
                });
                tone(v, {
                    freq: 1300 * r, freqEnd: 700 * r, type: 'triangle',
                    at: (i * 0.7 + 0.35) / r, dur: 0.35 / r, vol: 0.22
                });
            }
            return 2.2 / r;
        }
    },
    {
        id: 'alarm', name: 'Alarm Clock', emoji: '⏰', category: 'Alerts',
        play: (v, r) => {
            for (let i = 0; i < 12; i++) {
                tone(v, { freq: 2093 * r, type: 'square', at: i * 0.11 / r, dur: 0.07 / r, vol: 0.1 });
            }
            return 1.4 / r;
        }
    },
    {
        id: 'error', name: 'Error Buzz', emoji: '❌', category: 'Alerts',
        play: (v, r) => {
            tone(v, { freq: 160 * r, type: 'sawtooth', dur: 0.45 / r, vol: 0.25 });
            tone(v, { freq: 152 * r, type: 'sawtooth', dur: 0.45 / r, vol: 0.25 });
            return 0.5 / r;
        }
    },

    // Animals (approximations!)
    {
        id: 'cat', name: 'Cat Meow', emoji: '🐱', category: 'Animals',
        play: (v, r) => {
            tone(v, { freq: 700 * r, freqEnd: 1100 * r, type: 'triangle', dur: 0.25 / r, vol: 0.3 });
            tone(v, { freq: 1100 * r, freqEnd: 500 * r, type: 'triangle', at: 0.25 / r, dur: 0.4 / r, vol: 0.3 });
            return 0.7 / r;
        }
    },
    {
        id: 'dog', name: 'Dog Bark', emoji: '🐶', category: 'Animals',
        play: (v, r) => {
            [0, 0.32].forEach((at) => {
                tone(v, { freq: 400 * r, freqEnd: 150 * r, type: 'sawtooth', at: at / r, dur: 0.14 / r, vol: 0.35 });
                noise(v, { at: at / r, dur: 0.12 / r, vol: 0.25, freq: 800, q: 1 });
            });
            return 0.6 / r;
        }
    },
    {
        id: 'bird', name: 'Bird Chirp', emoji: '🐦', category: 'Animals',
        play: (v, r) => {
            [0, 0.22, 0.4, 0.68].forEach((at) =>
                tone(v, { freq: 2800 * r, freqEnd: 3800 * r, at: at / r, dur: 0.12 / r, vol: 0.16 }));
            return 0.9 / r;
        }
    },
    {
        id: 'frog', name: 'Frog', emoji: '🐸', category: 'Animals',
        play: (v, r) => {
            [0, 0.4].forEach((at) =>
                tone(v, { freq: 180 * r, freqEnd: 90 * r, type: 'square', at: at / r, dur: 0.22 / r, vol: 0.22 }));
            return 0.8 / r;
        }
    },
    {
        id: 'owl', name: 'Owl Hoot', emoji: '🦉', category: 'Animals',
        play: (v, r) => {
            tone(v, { freq: 380 * r, freqEnd: 340 * r, dur: 0.3 / r, vol: 0.3 });
            tone(v, { freq: 380 * r, freqEnd: 300 * r, at: 0.45 / r, dur: 0.5 / r, vol: 0.3 });
            return 1.1 / r;
        }
    },

    // Funny
    {
        id: 'boing', name: 'Boing', emoji: '🌀', category: 'Funny',
        play: (v, r) => {
            const { ctx } = v;
            const osc = v.track(ctx.createOscillator());
            const gain = ctx.createGain();
            osc.type = 'sine';
            const start = ctx.currentTime;
            // Spring wobble: frequency oscillates while decaying
            for (let i = 0; i <= 20; i++) {
                const t = i / 20;
                osc.frequency.setValueAtTime(
                    (300 + Math.sin(t * Math.PI * 8) * 220 * (1 - t)) * r,
                    start + t * 0.7 / r
                );
            }
            gain.gain.setValueAtTime(0.4, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.75 / r);
            osc.connect(gain).connect(v.out);
            osc.start(start);
            osc.stop(start + 0.8 / r);
            return 0.8 / r;
        }
    },
    {
        id: 'honk', name: 'Clown Horn', emoji: '🤡', category: 'Funny',
        play: (v, r) => {
            [0, 0.28].forEach((at) =>
                tone(v, { freq: 466 * r, type: 'square', at: at / r, dur: 0.2 / r, vol: 0.16 }));
            return 0.6 / r;
        }
    },
    {
        id: 'wahwah', name: 'Wah Wah', emoji: '🎭', category: 'Funny',
        play: (v, r) => {
            [392, 370, 349, 311].forEach((f, i) =>
                tone(v, {
                    freq: f * r, freqEnd: f * 0.94 * r, type: 'sawtooth',
                    at: i * 0.42 / r, dur: (i === 3 ? 0.9 : 0.4) / r, vol: 0.13
                }));
            return 2.2 / r;
        }
    },
    {
        id: 'slide-whistle', name: 'Slide Whistle', emoji: '🛝', category: 'Funny',
        play: (v, r) => {
            tone(v, { freq: 600 * r, freqEnd: 1800 * r, dur: 0.5 / r, vol: 0.22 });
            tone(v, { freq: 1800 * r, freqEnd: 400 * r, at: 0.55 / r, dur: 0.7 / r, vol: 0.22 });
            return 1.3 / r;
        }
    },
    {
        id: 'pop', name: 'Pop', emoji: '🫧', category: 'Funny',
        play: (v, r) => {
            tone(v, { freq: 900 * r, freqEnd: 200 * r, dur: 0.09 / r, vol: 0.45 });
            return 0.15 / r;
        }
    },
    {
        id: 'fart', name: 'Whoopee', emoji: '💨', category: 'Funny',
        play: (v, r) => {
            tone(v, { freq: 90 * r, freqEnd: 55 * r, type: 'sawtooth', dur: 0.55 / r, vol: 0.4 });
            noise(v, { dur: 0.55 / r, vol: 0.12, filterType: 'lowpass', freq: 400 });
            return 0.6 / r;
        }
    },
];

// ============================================================
// State
// ============================================================

let favorites = new Set(store.get('sbFavorites', []));
let customSounds = store.get('sbCustomSounds', []); // {id, name, dataUrl}
const customBuffers = new Map(); // id -> AudioBuffer
const playing = new Map();       // id -> { voice, timer }

const settings = {
    volume: store.get('sbVolume', 60),
    muted: store.get('sbMuted', false),
    loop: store.get('sbLoop', false),
    rate: store.get('sbRate', 1),
};

function allSounds() {
    const custom = customSounds.map((sound) => ({
        id: sound.id,
        name: sound.name,
        emoji: '🎙️',
        category: 'My Sounds',
        custom: true,
    }));
    return [...SOUNDS, ...custom];
}

// ============================================================
// Playback
// ============================================================

async function playSound(sound) {
    ensureAudio();
    if (playing.has(sound.id)) {
        stopSound(sound.id);
        return;
    }

    const voice = makeVoice();
    let duration;

    if (sound.custom) {
        let buffer = customBuffers.get(sound.id);
        if (!buffer) {
            const record = customSounds.find((s) => s.id === sound.id);
            const arrayBuffer = await (await fetch(record.dataUrl)).arrayBuffer();
            buffer = await audioCtx.decodeAudioData(arrayBuffer);
            customBuffers.set(sound.id, buffer);
        }
        const source = voice.track(audioCtx.createBufferSource());
        source.buffer = buffer;
        source.playbackRate.value = settings.rate;
        source.loop = settings.loop;
        source.connect(voice.out);
        source.start();
        duration = buffer.duration / settings.rate;
        if (settings.loop) duration = Infinity;
    } else {
        duration = sound.play(voice, settings.rate);
    }

    const button = document.querySelector(`[data-sound-id="${sound.id}"]`);
    button?.classList.add('playing');
    const progress = button?.querySelector('.sound-progress');
    if (progress && Number.isFinite(duration)) {
        progress.style.transition = 'none';
        progress.style.width = '0%';
        requestAnimationFrame(() => {
            progress.style.transition = `width ${duration}s linear`;
            progress.style.width = '100%';
        });
    }

    let timer = null;
    if (settings.loop && !sound.custom) {
        // Re-trigger synthesized sounds to loop them
        timer = setInterval(() => {
            if (!playing.has(sound.id)) return;
            stopVoiceOnly(sound.id);
            const nextVoice = makeVoice();
            sound.play(nextVoice, settings.rate);
            playing.get(sound.id).voice = nextVoice;
        }, duration * 1000);
    } else if (Number.isFinite(duration)) {
        timer = setTimeout(() => stopSound(sound.id), duration * 1000 + 80);
    }

    playing.set(sound.id, { voice, timer });
    setStatus(`▶ ${sound.name}`);
}

function stopVoiceOnly(id) {
    playing.get(id)?.voice.stop();
}

function stopSound(id) {
    const entry = playing.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
    clearInterval(entry.timer);
    entry.voice.stop();
    playing.delete(id);
    const button = document.querySelector(`[data-sound-id="${id}"]`);
    button?.classList.remove('playing');
    const progress = button?.querySelector('.sound-progress');
    if (progress) {
        progress.style.transition = 'none';
        progress.style.width = '0%';
    }
}

function stopAll() {
    [...playing.keys()].forEach(stopSound);
    setStatus('⏹ All stopped');
}

let statusTimer;
function setStatus(text) {
    $('status').textContent = text;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { $('status').textContent = ''; }, 3000);
}

// ============================================================
// Rendering (favorites first, then filtered categories)
// ============================================================

function visibleSounds() {
    const term = $('search-input').value.toLowerCase().trim();
    const category = $('category-filter').value;
    const sort = $('sort-by').value;

    let sounds = allSounds().filter((sound) => {
        const matchesSearch = !term ||
            sound.name.toLowerCase().includes(term) ||
            sound.category.toLowerCase().includes(term);
        const matchesCategory =
            category === 'all' ||
            (category === 'Favorites' ? favorites.has(sound.id) : sound.category === category);
        return matchesSearch && matchesCategory;
    });

    if (sort === 'name-asc') sounds.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'name-desc') sounds.sort((a, b) => b.name.localeCompare(a.name));
    return sounds;
}

function render() {
    const sounds = visibleSounds();
    const board = $('board');
    board.innerHTML = '';
    $('no-results').classList.toggle('hidden', sounds.length > 0);

    // Group: Favorites section first (when showing all), then categories
    const groups = new Map();
    const showFavorites = $('category-filter').value === 'all';
    if (showFavorites) {
        const favs = sounds.filter((s) => favorites.has(s.id));
        if (favs.length) groups.set('⭐ Favorites', favs);
    }
    sounds.forEach((sound) => {
        if (!groups.has(sound.category)) groups.set(sound.category, []);
        groups.get(sound.category).push(sound);
    });

    let keyIndex = 0;
    groups.forEach((groupSounds, categoryName) => {
        const section = document.createElement('div');
        section.className = 'sound-category';
        const heading = document.createElement('h2');
        heading.textContent = categoryName;
        section.appendChild(heading);

        const grid = document.createElement('ul');
        grid.className = 'sound-grid';

        groupSounds.forEach((sound) => {
            keyIndex++;
            const item = document.createElement('li');
            item.className = 'sound-wrap';

            const button = document.createElement('button');
            button.className = 'sound-button' + (playing.has(sound.id) ? ' playing' : '');
            button.dataset.soundId = sound.id;
            button.innerHTML =
                (keyIndex <= 9 ? `<span class="key-hint">${keyIndex}</span>` : '') +
                `<span class="emoji">${sound.emoji}</span><span></span>` +
                '<span class="sound-progress"></span>';
            button.children[button.children.length - 2].textContent = sound.name;
            button.addEventListener('click', () => playSound(sound));
            item.appendChild(button);

            // Sibling buttons, NOT nested inside the sound button
            const star = document.createElement('button');
            star.className = 'favorite-toggle' + (favorites.has(sound.id) ? ' active' : '');
            star.textContent = '★';
            star.setAttribute('aria-label', `Favorite ${sound.name}`);
            star.addEventListener('click', () => {
                favorites.has(sound.id) ? favorites.delete(sound.id) : favorites.add(sound.id);
                store.set('sbFavorites', [...favorites]);
                render();
            });
            item.appendChild(star);

            if (sound.custom) {
                const del = document.createElement('button');
                del.className = 'delete-sound';
                del.textContent = '🗑';
                del.setAttribute('aria-label', `Delete ${sound.name}`);
                del.addEventListener('click', () => {
                    if (!confirm(`Delete "${sound.name}"?`)) return;
                    stopSound(sound.id);
                    customSounds = customSounds.filter((s) => s.id !== sound.id);
                    favorites.delete(sound.id);
                    customBuffers.delete(sound.id);
                    store.set('sbCustomSounds', customSounds);
                    store.set('sbFavorites', [...favorites]);
                    populateCategories();
                    render();
                });
                item.appendChild(del);
            }

            grid.appendChild(item);
        });

        section.appendChild(grid);
        board.appendChild(section);
    });
}

function populateCategories() {
    const select = $('category-filter');
    const current = select.value;
    const categories = [...new Set(allSounds().map((s) => s.category))];
    select.innerHTML = '<option value="all">All</option><option value="Favorites">⭐ Favorites</option>' +
        categories.map((c) => `<option value="${c}">${c}</option>`).join('');
    select.value = [...select.options].some((o) => o.value === current) ? current : 'all';
}

// ============================================================
// Controls
// ============================================================

function applyVolume() {
    if (masterGain) masterGain.gain.value = settings.muted ? 0 : settings.volume / 100;
    $('volume-level').textContent = `${settings.volume}%`;
    $('mute-btn').textContent = settings.muted ? '🔇' : '🔊';
    $('mute-btn').classList.toggle('muted', settings.muted);
}

$('volume-slider').value = settings.volume;
$('rate-slider').value = settings.rate;
$('rate-value').textContent = `${Number(settings.rate).toFixed(1)}x`;
$('loop-toggle').checked = settings.loop;
applyVolume();

$('volume-slider').addEventListener('input', (event) => {
    settings.volume = Number(event.target.value);
    settings.muted = false;
    store.set('sbVolume', settings.volume);
    store.set('sbMuted', false);
    ensureAudio();
    applyVolume();
});
$('mute-btn').addEventListener('click', () => {
    settings.muted = !settings.muted;
    store.set('sbMuted', settings.muted);
    ensureAudio();
    applyVolume();
});
$('rate-slider').addEventListener('input', (event) => {
    settings.rate = Number(event.target.value);
    $('rate-value').textContent = `${settings.rate.toFixed(1)}x`;
    store.set('sbRate', settings.rate);
});
$('loop-toggle').addEventListener('change', (event) => {
    settings.loop = event.target.checked;
    store.set('sbLoop', settings.loop);
});

$('search-input').addEventListener('input', () => {
    $('clear-search').classList.toggle('hidden', !$('search-input').value);
    render();
});
$('clear-search').addEventListener('click', () => {
    $('search-input').value = '';
    $('clear-search').classList.add('hidden');
    render();
    $('search-input').focus();
});
$('category-filter').addEventListener('change', render);
$('sort-by').addEventListener('change', render);
$('stop-all-btn').addEventListener('click', stopAll);
$('random-btn').addEventListener('click', () => {
    const sounds = visibleSounds();
    if (sounds.length) playSound(sounds[Math.floor(Math.random() * sounds.length)]);
});

document.addEventListener('keydown', (event) => {
    if (/INPUT|SELECT|TEXTAREA/.test(event.target.tagName)) return;
    const number = Number(event.key);
    if (number >= 1 && number <= 9) {
        const buttons = document.querySelectorAll('.sound-button');
        buttons[number - 1]?.click();
    }
});

// ============================================================
// Recording + upload (saved as base64, survives reload)
// ============================================================

function saveCustomSound(name, dataUrl) {
    const sound = { id: `custom-${Date.now()}`, name, dataUrl };
    customSounds.push(sound);
    if (!store.set('sbCustomSounds', customSounds)) {
        customSounds.pop();
        alert('Storage full — delete some recordings first (browser limit ~5MB).');
        return;
    }
    populateCategories();
    render();
    setStatus(`💾 Saved "${name}"`);
}

let mediaRecorder = null;
let recordChunks = [];
let recordStream = null;

$('record-btn').addEventListener('click', async () => {
    if (mediaRecorder?.state === 'recording') {
        mediaRecorder.stop();
        return;
    }
    try {
        recordStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
        alert('Microphone access denied or unavailable.');
        return;
    }
    recordChunks = [];
    mediaRecorder = new MediaRecorder(recordStream);
    mediaRecorder.ondataavailable = (event) => recordChunks.push(event.data);
    mediaRecorder.onstop = () => {
        recordStream.getTracks().forEach((track) => track.stop());
        $('record-btn').classList.remove('recording');
        $('record-text').textContent = 'Record';
        const blob = new Blob(recordChunks, { type: mediaRecorder.mimeType });
        const name = prompt('Name your recording:', `Recording ${customSounds.length + 1}`);
        if (!name?.trim()) return;
        const reader = new FileReader();
        reader.onload = () => saveCustomSound(name.trim(), reader.result);
        reader.readAsDataURL(blob);
    };
    mediaRecorder.start();
    $('record-btn').classList.add('recording');
    $('record-text').textContent = 'Stop';
    setStatus('🔴 Recording… click Stop when done');
});

if (!navigator.mediaDevices?.getUserMedia) {
    $('record-btn').disabled = true;
    $('record-text').textContent = 'No Mic Support';
}

$('upload-input').addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
        alert('File too large — keep uploads under 2MB for browser storage.');
        return;
    }
    const reader = new FileReader();
    reader.onload = () =>
        saveCustomSound(file.name.replace(/\.[^.]+$/, ''), reader.result);
    reader.readAsDataURL(file);
    event.target.value = '';
});

// Init
$('current-year').textContent = new Date().getFullYear();
populateCategories();
render();