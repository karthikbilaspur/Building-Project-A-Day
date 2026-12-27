const PROJECT_ID = "120";
const $ = (s, root = document) => root.querySelector(s);
const store = {
    get(k, fallback) { try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; } catch { return fallback; } },
    set(k, v) { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); }
};
const say = (selector, text) => { const el = $(selector); if (el) el.textContent = text; };

const canvas = $("#space"), ctx = canvas.getContext("2d");
const W = canvas.width, H = canvas.height;
const COLS = 8, ROWS = 5, ALIEN_W = 34, ALIEN_H = 24, GAP_X = 54, GAP_Y = 40;
const SHIP_Y = H - 38;

const SPRITES = [
    [["00100000100", "00010001000", "00111111100", "01101110110", "11111111111", "10111111101", "10100000101", "00011011000"],
    ["00100000100", "10010001001", "10111111101", "11101110111", "11111111111", "01111111110", "00100000100", "01000000010"]],
    [["00011011000", "01111111110", "11111111111", "11100100111", "11111111111", "00011011000", "00110110100", "11000000011"],
    ["00011011000", "01111111110", "11111111111", "11100100111", "11111111111", "00110001100", "01100110010", "00110001100"]],
    [["000011110000", "011111111110", "111111111111", "111001100111", "111111111111", "000110011000", "001101101100", "110000000011"],
    ["000011110000", "011111111110", "111111111111", "111001100111", "111111111111", "001100001100", "011000000110", "001100001100"]]
];
const ROW_STYLE = [
    { sprite: 0, points: 30, color: "#ff7185" },
    { sprite: 1, points: 20, color: "#ffbd69" },
    { sprite: 1, points: 20, color: "#c59cff" },
    { sprite: 2, points: 10, color: "#50d6bd" },
    { sprite: 2, points: 10, color: "#8b9cff" }
];

let ship, shots, enemyShots, aliens, shields, particles, ufo;
let score, lives, wave, running = false, paused = false, keys = {};
let formation = { x: 0, y: 0, dir: 1, stepTimer: 0, frame: 0 };
let fireCooldown = 0, enemyTimer = 0, ufoTimer = 0, invincible = 0, shake = 0, last = 0, raf;
let nextExtraLife = 1000;
let best = store.get("best", 0), bestWave = store.get("bestWave", 1);
let soundOn = store.get("sound", true);
const stars = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: Math.random() * 1.8 + .4, v: Math.random() * 14 + 4 }));

/* Sound */
let audioCtx = null;
function beep(freq, dur = .08, type = "square", vol = .04, slideTo = null) {
    if (!soundOn) return;
    try {
        audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + dur);
        gain.gain.setValueAtTime(vol, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + dur);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(); osc.stop(audioCtx.currentTime + dur);
    } catch { /* audio unavailable */ }
}
const sfx = {
    shoot: () => beep(880, .12, "square", .03, 220),
    hit: () => beep(220, .1, "sawtooth", .05, 60),
    explode: () => beep(140, .35, "sawtooth", .07, 40),
    ufo: () => beep(1200, .25, "sine", .05, 600),
    extra: () => [660, 880, 1100].forEach((f, i) => setTimeout(() => beep(f, .12, "sine", .05), i * 90))
};

function makeShields() {
    shields = [90, 270, 450].map(x => {
        const blocks = [];
        for (let r = 0; r < 4; r++)
            for (let c = 0; c < 7; c++) {
                if (r === 3 && c >= 2 && c <= 4) continue;
                if (r === 0 && (c === 0 || c === 6)) continue;
                blocks.push({ x: x + c * 9, y: H - 105 + r * 9, alive: true });
            }
        return blocks;
    }).flat();
}

function setupWave() {
    aliens = [];
    for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < COLS; c++)
            aliens.push({ col: c, row: r, alive: true, ...ROW_STYLE[r] });
    formation = { x: 55, y: 42 + Math.min(60, (wave - 1) * 14), dir: 1, stepTimer: 0, frame: 0 };
    shots = []; enemyShots = []; particles = []; ufo = null;
    enemyTimer = 900; ufoTimer = 12000 + Math.random() * 8000;
    makeShields();
}
const alienPos = a => ({ x: formation.x + a.col * GAP_X, y: formation.y + a.row * GAP_Y });
const aliveAliens = () => aliens.filter(a => a.alive);

function updateHud() {
    say("#score", score);
    say("#lives", lives);
    say("#wave", wave);
    say("#remaining", aliveAliens().length);
    say("#best", Math.max(best, score || 0));
    say("#best-wave", Math.max(bestWave, wave || 1));
}

function start() {
    score = 0; lives = 3; wave = 1; nextExtraLife = 1000;
    ship = { x: W / 2 };
    invincible = 0; paused = false; running = true;
    setupWave();
    $("#pause").disabled = false;
    say("#pause", "Pause");
    say("#status", "Defend the ship! Clear wave 1.");
    cancelAnimationFrame(raf);
    last = performance.now();
    raf = requestAnimationFrame(loop);
    updateHud();
}

function gameOver(reason) {
    running = false;
    $("#pause").disabled = true;
    if (score > best) { best = score; store.set("best", best); }
    if (wave > bestWave) { bestWave = wave; store.set("bestWave", bestWave); }
    say("#status", `Game over — ${reason} Final score ${score}, reached wave ${wave}. Press Start game to play again.`);
    draw();
    updateHud();
}

function explode(x, y, color, count = 16) {
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2, speed = Math.random() * 130 + 30;
        particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: .55, color });
    }
}

function addScore(points) {
    score += points;
    if (score >= nextExtraLife) {
        lives++;
        nextExtraLife += 1000;
        sfx.extra();
        say("#status", "Extra life earned!");
    }
}

function shoot() {
    if (!running || paused || fireCooldown > 0 || shots.length >= 2) return;
    shots.push({ x: ship.x, y: SHIP_Y - 16 });
    fireCooldown = 260;
    sfx.shoot();
}

function hitShip() {
    lives--;
    shake = 10;
    invincible = 2000;
    enemyShots = [];
    explode(ship.x, SHIP_Y, "#8b9cff", 26);
    sfx.explode();
    ship.x = W / 2;
    updateHud();
    if (lives <= 0) gameOver("your ship was destroyed.");
    else say("#status", `Ship hit! ${lives} ${lives === 1 ? "life" : "lives"} left.`);
}

function update(dt) {
    const speed = 330;
    if (keys.ArrowLeft || keys.a) ship.x -= speed * dt;
    if (keys.ArrowRight || keys.d) ship.x += speed * dt;
    ship.x = Math.max(22, Math.min(W - 22, ship.x));
    if (keys[" "]) shoot();

    fireCooldown = Math.max(0, fireCooldown - dt * 1000);
    invincible = Math.max(0, invincible - dt * 1000);
    shake = Math.max(0, shake - dt * 30);
    stars.forEach(s => { s.y += s.v * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } });

    /* Formation march: faster as aliens die and waves rise */
    const alive = aliveAliens();
    const stepInterval = Math.max(90, 620 - wave * 45 - (COLS * ROWS - alive.length) * 11);
    formation.stepTimer += dt * 1000;
    if (formation.stepTimer >= stepInterval && alive.length) {
        formation.stepTimer = 0;
        formation.frame ^= 1;
        const xs = alive.map(a => alienPos(a).x);
        const minX = Math.min(...xs), maxX = Math.max(...xs) + ALIEN_W;
        if ((formation.dir > 0 && maxX + 12 > W - 8) || (formation.dir < 0 && minX - 12 < 8)) {
            formation.dir *= -1;
            formation.y += 18;
        } else {
            formation.x += formation.dir * 12;
        }
        if (Math.max(...alive.map(a => alienPos(a).y)) + ALIEN_H >= H - 105)
            return gameOver("the aliens reached your shields.");
    }

    /* Enemy fire from the lowest alien in a random column */
    enemyTimer -= dt * 1000;
    if (enemyTimer <= 0 && alive.length) {
        enemyTimer = Math.max(320, 950 - wave * 70) * (0.6 + Math.random() * 0.8);
        const cols = [...new Set(alive.map(a => a.col))];
        const col = cols[Math.floor(Math.random() * cols.length)];
        const shooter = alive.filter(a => a.col === col).sort((a, b) => b.row - a.row)[0];
        const p = alienPos(shooter);
        enemyShots.push({ x: p.x + ALIEN_W / 2, y: p.y + ALIEN_H + 4, vy: 215 + wave * 18 });
    }

    /* UFO */
    ufoTimer -= dt * 1000;
    if (!ufo && ufoTimer <= 0) {
        const fromLeft = Math.random() < .5;
        ufo = { x: fromLeft ? -50 : W + 50, vx: fromLeft ? 135 : -135 };
        sfx.ufo();
    }
    if (ufo) {
        ufo.x += ufo.vx * dt;
        if (ufo.x < -60 || ufo.x > W + 60) { ufo = null; ufoTimer = 14000 + Math.random() * 9000; }
    }

    /* Player shots */
    shots.forEach(s => s.y -= 520 * dt);
    for (const s of shots) {
        if (ufo && s.x > ufo.x && s.x < ufo.x + 46 && s.y < 34) {
            const bonus = [100, 150, 200, 300][Math.floor(Math.random() * 4)];
            explode(ufo.x + 23, 22, "#ff7185", 24);
            addScore(bonus);
            say("#status", `Mystery UFO destroyed for ${bonus} points!`);
            ufo = null; ufoTimer = 16000 + Math.random() * 9000;
            s.y = -99;
            continue;
        }
        const target = alive.find(a => {
            const p = alienPos(a);
            return s.x > p.x && s.x < p.x + ALIEN_W && s.y > p.y && s.y < p.y + ALIEN_H;
        });
        if (target) {
            target.alive = false;
            const p = alienPos(target);
            explode(p.x + ALIEN_W / 2, p.y + ALIEN_H / 2, target.color);
            addScore(target.points);
            s.y = -99;
            sfx.hit();
        }
    }
    shots = shots.filter(s => s.y > -20);

    /* Enemy shots */
    enemyShots.forEach(s => s.y += s.vy * dt);
    for (const s of enemyShots) {
        if (invincible <= 0 && Math.abs(s.x - ship.x) < 20 && s.y > SHIP_Y - 12 && s.y < SHIP_Y + 14) {
            s.y = H + 99;
            hitShip();
            if (!running) return;
        }
    }
    enemyShots = enemyShots.filter(s => s.y < H + 20);

    /* Shields block both sides */
    const hitShield = shot => {
        const block = shields.find(b => b.alive && shot.x > b.x - 2 && shot.x < b.x + 11 && shot.y > b.y - 6 && shot.y < b.y + 11);
        if (block) { block.alive = false; explode(block.x + 4, block.y + 4, "#50d6bd", 5); return true; }
        return false;
    };
    shots = shots.filter(s => !hitShield(s));
    enemyShots = enemyShots.filter(s => !hitShield(s));

    particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; p.life -= dt; });
    particles = particles.filter(p => p.life > 0);

    if (!aliveAliens().length) {
        wave++;
        addScore(100);
        setupWave();
        invincible = 1200;
        say("#status", `Wave cleared! Wave ${wave} incoming, faster and lower.`);
    }
    updateHud();
}

function drawAlien(a) {
    const p = alienPos(a);
    const rows = SPRITES[a.sprite][formation.frame];
    const px = ALIEN_W / rows[0].length, py = ALIEN_H / rows.length;
    ctx.fillStyle = a.color;
    rows.forEach((row, r) => [...row].forEach((ch, c) => {
        if (ch === "1") ctx.fillRect(p.x + c * px, p.y + r * py, Math.ceil(px), Math.ceil(py));
    }));
}

function draw() {
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
    ctx.fillStyle = "#070d19";
    ctx.fillRect(-12, -12, W + 24, H + 24);
    ctx.fillStyle = "#cbd7f5";
    stars.forEach(s => ctx.fillRect(s.x, s.y, s.s, s.s));

    if (ufo) {
        ctx.fillStyle = "#ff7185";
        ctx.beginPath(); ctx.ellipse(ufo.x + 23, 24, 23, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffdbe2";
        ctx.beginPath(); ctx.ellipse(ufo.x + 23, 18, 11, 6, 0, Math.PI, 0); ctx.fill();
    }

    aliens?.forEach(a => { if (a.alive) drawAlien(a); });

    ctx.fillStyle = "#50d6bd";
    shields?.forEach(b => { if (b.alive) ctx.fillRect(b.x, b.y, 9, 9); });

    ctx.fillStyle = "#a8f5e3";
    shots?.forEach(s => ctx.fillRect(s.x - 2, s.y - 10, 4, 12));
    ctx.fillStyle = "#ffbd69";
    enemyShots?.forEach(s => {
        ctx.fillRect(s.x - 2, s.y, 4, 11);
        ctx.fillRect(s.x - 5, s.y + 3, 3, 4);
        ctx.fillRect(s.x + 2, s.y + 3, 3, 4);
    });

    if (ship && !(invincible > 0 && Math.floor(performance.now() / 120) % 2)) {
        ctx.fillStyle = "#8b9cff";
        ctx.beginPath();
        ctx.moveTo(ship.x, SHIP_Y - 16);
        ctx.lineTo(ship.x + 7, SHIP_Y - 4);
        ctx.lineTo(ship.x + 21, SHIP_Y + 8);
        ctx.lineTo(ship.x + 21, SHIP_Y + 13);
        ctx.lineTo(ship.x - 21, SHIP_Y + 13);
        ctx.lineTo(ship.x - 21, SHIP_Y + 8);
        ctx.lineTo(ship.x - 7, SHIP_Y - 4);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#50d6bd";
        ctx.fillRect(ship.x - 3, SHIP_Y - 8, 6, 10);
    }

    particles?.forEach(p => {
        ctx.globalAlpha = Math.max(0, p.life * 1.8);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    });
    ctx.globalAlpha = 1;

    if (!running) {
        ctx.fillStyle = "#000a";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#eef3ff";
        ctx.font = "700 30px Arial, Helvetica, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(score ? "GAME OVER" : "SPACE INVADERS", W / 2, H / 2 - 14);
        ctx.font = "16px Arial, Helvetica, sans-serif";
        ctx.fillStyle = "#9aa8c2";
        ctx.fillText(score ? `Score ${score} · Wave ${wave}` : "Press Start game", W / 2, H / 2 + 22);
    } else if (paused) {
        ctx.fillStyle = "#000a";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#eef3ff";
        ctx.font = "700 30px Arial, Helvetica, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("PAUSED", W / 2, H / 2);
    }
    ctx.restore();
}

function loop(now) {
    if (!running) return;
    const dt = Math.min(.033, (now - last) / 1000);
    last = now;
    if (!paused) update(dt);
    draw();
    if (running) raf = requestAnimationFrame(loop);
}

function togglePause() {
    if (!running) return;
    paused = !paused;
    say("#pause", paused ? "Resume" : "Pause");
    say("#status", paused ? "Paused." : "Defend the ship!");
    draw();
}

document.addEventListener("keydown", e => {
    if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
    keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = true;
    if (e.key.toLowerCase() === "p") togglePause();
    if (e.key === " " && !running) start();
});
document.addEventListener("keyup", e => {
    keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false;
});

/* Touch: drag to move, tap to shoot, plus hold buttons */
let touchStart = null;
canvas.addEventListener("pointerdown", e => { touchStart = { x: e.clientX, t: Date.now() }; });
canvas.addEventListener("pointermove", e => {
    if (!touchStart || !running) return;
    const rect = canvas.getBoundingClientRect();
    ship.x = (e.clientX - rect.left) / rect.width * W;
});
canvas.addEventListener("pointerup", () => {
    if (touchStart && Date.now() - touchStart.t < 250) shoot();
    touchStart = null;
});
const hold = (id, key) => {
    const el = $(id);
    el.addEventListener("pointerdown", e => { e.preventDefault(); keys[key] = true; });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev =>
        el.addEventListener(ev, () => keys[key] = false));
};
hold("#touch-left", "ArrowLeft");
hold("#touch-right", "ArrowRight");
hold("#touch-fire", " ");

$("#start").onclick = start;
$("#pause").onclick = togglePause;
$("#sound").onclick = () => {
    soundOn = !soundOn;
    store.set("sound", soundOn);
    say("#sound", "Sound: " + (soundOn ? "on" : "off"));
};
say("#sound", "Sound: " + (soundOn ? "on" : "off"));

score = 0; lives = 3; wave = 1;
ship = { x: W / 2 };
setupWave();
draw();
updateHud();