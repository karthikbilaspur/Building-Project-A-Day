const PROJECT_ID = "118";
const $ = (s, root = document) => root.querySelector(s);
const store = {
    get(k, fallback) { try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; } catch { return fallback; } },
    set(k, v) { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); }
};
const say = (selector, text) => { const el = $(selector); if (el) el.textContent = text; };

const WORDS = [
    ["javascript", "Programming", "The language running this page"],
    ["python", "Programming", "Named after a comedy troupe, not a snake"],
    ["algorithm", "Programming", "Step-by-step recipe for solving a problem"],
    ["database", "Programming", "Organised store of records"],
    ["compiler", "Programming", "Turns source code into machine code"],
    ["function", "Programming", "Reusable block of code"],
    ["galaxy", "Space", "The Milky Way is one"],
    ["telescope", "Space", "Instrument for looking at distant stars"],
    ["asteroid", "Space", "Rocky body orbiting the Sun"],
    ["eclipse", "Space", "When one body blocks the light of another"],
    ["nebula", "Space", "Cloud of gas where stars are born"],
    ["orbit", "Space", "Curved path around a planet"],
    ["mountain", "Nature", "Everest is the tallest"],
    ["rainbow", "Nature", "Appears after rain with sunlight"],
    ["waterfall", "Nature", "River dropping over a cliff"],
    ["volcano", "Nature", "Mountain that can erupt"],
    ["desert", "Nature", "Sahara is the largest hot one"],
    ["glacier", "Nature", "Slow-moving river of ice"],
    ["elephant", "Animals", "Largest land animal"],
    ["penguin", "Animals", "Flightless bird of Antarctica"],
    ["kangaroo", "Animals", "Australian animal that hops"],
    ["octopus", "Animals", "Eight arms and three hearts"],
    ["giraffe", "Animals", "Tallest land animal"],
    ["dolphin", "Animals", "Smart marine mammal"],
    ["keyboard", "Technology", "You type on it"],
    ["internet", "Technology", "Network of networks"],
    ["battery", "Technology", "Stores electrical energy"],
    ["camera", "Technology", "Captures photos"],
    ["robot", "Technology", "Machine that performs tasks"],
    ["satellite", "Technology", "Orbits Earth for signals"],
    ["puzzle", "Games", "Jigsaw is one type"],
    ["chess", "Games", "Checkmate ends it"],
    ["cricket", "Games", "Bat, ball and wickets"],
    ["football", "Games", "World Cup sport"],
    ["sudoku", "Games", "Digits 1 to 9 in a grid"],
    ["tennis", "Games", "Played with rackets and a net"],
    ["mango", "Food", "King of fruits in India"],
    ["biryani", "Food", "Layered rice dish"],
    ["chocolate", "Food", "Made from cacao beans"],
    ["pineapple", "Food", "Spiky tropical fruit"],
    ["sandwich", "Food", "Filling between bread slices"],
    ["pancake", "Food", "Flat breakfast cake"],
    ["library", "Places", "Borrow books here"],
    ["airport", "Places", "Planes take off here"],
    ["museum", "Places", "Exhibits and artefacts"],
    ["hospital", "Places", "Doctors work here"],
    ["temple", "Places", "Place of worship"],
    ["market", "Places", "Buy and sell goods"]
].map(([word, category, clue]) => ({ word, category, clue }));

const LEVELS = {
    easy: { attempts: 8, min: 3, max: 7 },
    normal: { attempts: 6, min: 4, max: 10 },
    hard: { attempts: 5, min: 7, max: 20 }
};

let entry, guessed, hintedLetters, wrong, maxWrong, done, seconds, timer;
let stats = store.get("stats", { wins: 0, losses: 0, streak: 0, bestStreak: 0 });
let usedWords = store.get("used", []);

const categories = [...new Set(WORDS.map(w => w.category))];
$("#category-select").innerHTML =
    `<option value="all" selected>All categories</option>` +
    categories.map(c => `<option value="${c}">${c}</option>`).join("");

function pool() {
    const level = LEVELS[$("#difficulty").value];
    const cat = $("#category-select").value;
    let list = WORDS.filter(w =>
        (cat === "all" || w.category === cat) &&
        w.word.length >= level.min && w.word.length <= level.max);
    if (!list.length) list = WORDS.filter(w => cat === "all" || w.category === cat);
    let fresh = list.filter(w => !usedWords.includes(w.word));
    if (!fresh.length) {
        usedWords = usedWords.filter(word => !list.some(w => w.word === word));
        fresh = list;
    }
    return fresh;
}

function fresh() {
    const options = pool();
    entry = options[Math.floor(Math.random() * options.length)];
    usedWords.push(entry.word);
    store.set("used", usedWords);
    guessed = new Set();
    hintedLetters = new Set();
    wrong = 0;
    maxWrong = LEVELS[$("#difficulty").value].attempts;
    done = false;
    seconds = 0;
    say("#time", "0:00");
    say("#category", entry.category);
    say("#clue", "Clue: " + entry.clue);
    say("#status", `You have ${maxWrong} attempts. The word has ${entry.word.length} letters.`);
    $("#letter").value = "";
    clearInterval(timer);
    timer = setInterval(() => {
        if (done) return;
        seconds++;
        say("#time", Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0"));
    }, 1000);
    render();
}

function render() {
    $("#word").innerHTML = [...entry.word].map(ch => {
        const shown = guessed.has(ch) || done;
        const cls = ["slot", done && !guessed.has(ch) ? "missed" : "", hintedLetters.has(ch) ? "hinted" : ""].join(" ");
        return `<span class="${cls}">${shown ? ch : ""}</span>`;
    }).join("");

    $("#keyboard").innerHTML = "abcdefghijklmnopqrstuvwxyz".split("").map(ch => {
        const state = guessed.has(ch) ? (entry.word.includes(ch) ? "correct" : "wrong") : "";
        return `<button data-letter="${ch}" class="${state}" ${guessed.has(ch) || done ? "disabled" : ""}>${ch}</button>`;
    }).join("");

    const partsToShow = Math.round(wrong / maxWrong * 8);
    document.querySelectorAll("#gallows .part").forEach(part =>
        part.classList.toggle("show", +part.dataset.part < partsToShow));

    say("#tries", maxWrong - wrong);
    say("#wins", stats.wins);
    say("#losses", stats.losses);
    const played = stats.wins + stats.losses;
    say("#winrate", played ? Math.round(stats.wins / played * 100) + "%" : "—");
    say("#streak", stats.streak);
    say("#best-streak", stats.bestStreak);
}

function end(won, message) {
    done = true;
    clearInterval(timer);
    if (won) {
        stats.wins++;
        stats.streak++;
        stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
    } else {
        stats.losses++;
        stats.streak = 0;
    }
    store.set("stats", stats);
    say("#status", message);
    render();
}
const isSolved = () => [...entry.word].every(ch => guessed.has(ch));

function guessLetter(ch) {
    ch = ch.toLowerCase();
    if (done || !/^[a-z]$/.test(ch)) return;
    if (guessed.has(ch)) return say("#status", `You already guessed ${ch.toUpperCase()}.`);
    guessed.add(ch);
    if (entry.word.includes(ch)) {
        if (isSolved()) return end(true, `You solved "${entry.word.toUpperCase()}" in ${$("#time").textContent}! 🎉`);
        say("#status", `Good guess. ${ch.toUpperCase()} is in the word.`);
    } else {
        wrong++;
        if (wrong >= maxWrong) return end(false, `Out of attempts. The word was "${entry.word.toUpperCase()}".`);
        say("#status", `${ch.toUpperCase()} is not in the word. ${maxWrong - wrong} attempts left.`);
    }
    render();
}

function guessWord(text) {
    if (done) return;
    if (text === entry.word) {
        [...entry.word].forEach(ch => guessed.add(ch));
        return end(true, `Correct. The word was "${entry.word.toUpperCase()}". 🎉`);
    }
    wrong++;
    if (wrong >= maxWrong) return end(false, `Wrong word. It was "${entry.word.toUpperCase()}".`);
    say("#status", `Not the word. ${maxWrong - wrong} attempts left.`);
    render();
}

$("#keyboard").onclick = e => {
    const btn = e.target.closest("[data-letter]");
    if (btn) guessLetter(btn.dataset.letter);
};
$("#guess").onclick = () => {
    const text = $("#letter").value.trim().toLowerCase();
    $("#letter").value = "";
    if (!text) return;
    text.length === 1 ? guessLetter(text) : guessWord(text);
};
$("#letter").onkeydown = e => { if (e.key === "Enter") $("#guess").click(); };
document.addEventListener("keydown", e => {
    if (e.target.matches("input, select, textarea")) return;
    if (/^[a-z]$/i.test(e.key)) guessLetter(e.key);
});
$("#hint").onclick = () => {
    if (done) return;
    const remaining = [...new Set(entry.word)].filter(ch => !guessed.has(ch));
    if (!remaining.length) return;
    const ch = remaining[Math.floor(Math.random() * remaining.length)];
    guessed.add(ch);
    hintedLetters.add(ch);
    wrong++;
    if (isSolved()) return end(true, `Hint completed the word: "${entry.word.toUpperCase()}".`);
    if (wrong >= maxWrong) return end(false, `Hint used your last attempt. The word was "${entry.word.toUpperCase()}".`);
    say("#status", `Hint revealed ${ch.toUpperCase()}. ${maxWrong - wrong} attempts left.`);
    render();
};
$("#new").onclick = fresh;
$("#category-select").onchange = fresh;
$("#difficulty").onchange = fresh;
$("#reset-stats").onclick = () => {
    stats = { wins: 0, losses: 0, streak: 0, bestStreak: 0 };
    usedWords = [];
    store.set("stats", stats);
    store.set("used", usedWords);
    say("#status", "Stats and used-word history reset.");
    render();
};

fresh();