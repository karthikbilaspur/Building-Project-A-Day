const PROJECT_ID = "132";
const $ = (s) => document.querySelector(s);

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); },
};

const say = (text) => { $("#status").textContent = text; };

/* name, keyboard key, semitones from C, isBlack */
const NOTES = [
    ["C", "a", 0, false], ["C#", "w", 1, true], ["D", "s", 2, false],
    ["D#", "e", 3, true], ["E", "d", 4, false], ["F", "f", 5, false],
    ["F#", "t", 6, true], ["G", "g", 7, false], ["G#", "y", 8, true],
    ["A", "h", 9, false], ["A#", "u", 10, true], ["B", "j", 11, false],
    ["C", "k", 12, false],
].map(([name, key, semis, black]) => ({ name, key, semis, black }));

let audio = null;
let octave = 4;
let recording = false;
let playing = false;
let sequence = store.get("recording", []);
let recordStart = 0;
const held = new Map();

function ensureAudio() {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    return audio;
}

const frequency = (note, oct = octave) =>
    261.63 * Math.pow(2, (note.semis + (oct - 4) * 12) / 12);

const noteLabel = (note, oct = octave) =>
    note.name + (note.semis === 12 ? oct + 1 : oct);

/* Start a sustained note, returns a stop function. */
function startTone(note, oct = octave) {
    const ctx = ensureAudio();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const volume = Math.max(+$("#volume").value, 0.001);
    osc.type = $("#wave").value;
    osc.frequency.value = frequency(note, oct);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.015);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    return () => {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.stop(ctx.currentTime + 0.4);
    };
}

function renderKeys() {
    $("#piano").innerHTML = NOTES.map((note) => `
    <button class="piano-key ${note.black ? "black" : ""}" data-key="${note.key}"
            aria-label="Play ${noteLabel(note)}">
      ${noteLabel(note)}<span>${note.key.toUpperCase()}</span>
    </button>`).join("");
    $("#octave-label").textContent = "C" + octave;
}

function updateCount() {
    $("#note-count").textContent =
        sequence.length + (sequence.length === 1 ? " note recorded" : " notes recorded");
}

function press(note, oct = octave) {
    const id = note.key + oct;
    if (held.has(id)) return;
    held.set(id, startTone(note, oct));
    document.querySelector(`[data-key="${note.key}"]`)?.classList.add("active");
    $("#now-playing").textContent =
        "♪ " + noteLabel(note, oct) + " · " + frequency(note, oct).toFixed(1) + " Hz";
    if (recording) {
        sequence.push({ key: note.key, octave: oct, time: Date.now() - recordStart });
        updateCount();
    }
}

function release(note, oct = octave) {
    const id = note.key + oct;
    held.get(id)?.();
    held.delete(id);
    document.querySelector(`[data-key="${note.key}"]`)?.classList.remove("active");
}

const byKey = (key) => NOTES.find((n) => n.key === key.toLowerCase());

/* Pointer: press, slide across keys, release anywhere. */
let pointerDown = false;
$("#piano").addEventListener("pointerdown", (e) => {
    const btn = e.target.closest("[data-key]");
    if (!btn) return;
    pointerDown = true;
    press(byKey(btn.dataset.key));
});
$("#piano").addEventListener("pointerover", (e) => {
    if (!pointerDown) return;
    const btn = e.target.closest("[data-key]");
    if (btn) press(byKey(btn.dataset.key));
});
$("#piano").addEventListener("pointerout", (e) => {
    const btn = e.target.closest("[data-key]");
    if (btn) release(byKey(btn.dataset.key));
});
window.addEventListener("pointerup", () => {
    pointerDown = false;
    NOTES.forEach((n) => release(n));
});

/* Keyboard */
document.addEventListener("keydown", (e) => {
    if (e.repeat || e.target.matches("input, select, textarea")) return;
    if (e.key.toLowerCase() === "z") return setOctave(octave - 1);
    if (e.key.toLowerCase() === "x") return setOctave(octave + 1);
    const note = byKey(e.key);
    if (note) press(note);
});
document.addEventListener("keyup", (e) => {
    const note = byKey(e.key);
    if (note) release(note);
});

function setOctave(next) {
    octave = Math.min(6, Math.max(2, next));
    NOTES.forEach((n) => release(n, octave));
    renderKeys();
    say("Octave set to C" + octave + ".");
}
$("#octave-down").addEventListener("click", () => setOctave(octave - 1));
$("#octave-up").addEventListener("click", () => setOctave(octave + 1));

$("#volume").addEventListener("input", (e) => {
    $("#volume-value").textContent = Math.round(e.target.value * 100) + "%";
});

/* Recording */
$("#record").addEventListener("click", () => {
    recording = !recording;
    $("#record").classList.toggle("recording", recording);
    $("#record").textContent = recording ? "■ Stop recording" : "● Start recording";
    if (recording) {
        sequence = [];
        recordStart = Date.now();
        updateCount();
        say("Recording. Play something.");
    } else {
        store.set("recording", sequence);
        say(sequence.length
            ? "Saved " + sequence.length + " notes. Press Play recording."
            : "Recording stopped, no notes captured.");
    }
});

async function playSequence(items, label) {
    if (playing) return;
    if (!items.length) return say("Record a phrase first.");
    playing = true;
    $("#play").disabled = $("#demo").disabled = true;
    say(label);
    let elapsed = 0;
    for (const item of items) {
        await new Promise((r) => setTimeout(r, Math.max(0, item.time - elapsed)));
        elapsed = item.time;
        const note = byKey(item.key);
        press(note, item.octave ?? 4);
        setTimeout(() => release(note, item.octave ?? 4), 420);
    }
    await new Promise((r) => setTimeout(r, 500));
    playing = false;
    $("#play").disabled = $("#demo").disabled = false;
    say("Playback finished.");
}

$("#play").addEventListener("click", () => playSequence(sequence, "Playing your recording."));

$("#clear").addEventListener("click", () => {
    sequence = [];
    recording = false;
    store.set("recording", []);
    $("#record").classList.remove("recording");
    $("#record").textContent = "● Start recording";
    updateCount();
    say("Recording cleared.");
});

/* Twinkle Twinkle Little Star: key, beats */
const DEMO = [
    ["a", 1], ["a", 1], ["g", 1], ["g", 1], ["h", 1], ["h", 1], ["g", 2],
    ["f", 1], ["f", 1], ["d", 1], ["d", 1], ["s", 1], ["s", 1], ["a", 2],
    ["g", 1], ["g", 1], ["f", 1], ["f", 1], ["d", 1], ["d", 1], ["s", 2],
    ["g", 1], ["g", 1], ["f", 1], ["f", 1], ["d", 1], ["d", 1], ["s", 2],
    ["a", 1], ["a", 1], ["g", 1], ["g", 1], ["h", 1], ["h", 1], ["g", 2],
    ["f", 1], ["f", 1], ["d", 1], ["d", 1], ["s", 1], ["s", 1], ["a", 2],
];

$("#demo").addEventListener("click", () => {
    let time = 0;
    const items = DEMO.map(([key, beats]) => {
        const item = { key, octave: 4, time };
        time += beats * 420;
        return item;
    });
    playSequence(items, "Playing demo song: Twinkle Twinkle Little Star.");
});

renderKeys();
updateCount();
if (sequence.length) say("Saved recording loaded: " + sequence.length + " notes. Press Play recording.");