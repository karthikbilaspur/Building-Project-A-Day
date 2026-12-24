const canvas = document.getElementById('wave-canvas');
const ctx = canvas.getContext('2d');

const settings = {
    amplitude: 60,
    frequency: 0.010,
    speed: 1.0,
    layers: 4,
    color: '#00b4d8',
    bg: '#0b1d3a'
};

let time = 0;
let running = true;
let mouse = { x: -9999, y: -9999 };

// Keep canvas resolution matched to its displayed size
function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
}
window.addEventListener('resize', resize);
resize();

// Convert #rrggbb + alpha to rgba()
function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawWaves() {
    ctx.fillStyle = settings.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let layer = 0; layer < settings.layers; layer++) {
        const progress = settings.layers === 1 ? 1 : layer / (settings.layers - 1);
        const layerAmp = settings.amplitude * (0.35 + progress * 0.85);
        const baseY = canvas.height * (0.35 + progress * 0.45);
        const phase = layer * 1.4;

        ctx.beginPath();
        ctx.moveTo(0, canvas.height);
        for (let x = 0; x <= canvas.width; x += 4) {
            let y = baseY + Math.sin(x * settings.frequency + time + phase) * layerAmp
                + Math.sin(x * settings.frequency * 0.5 - time * 0.7 + phase) * layerAmp * 0.4;

            // Mouse pushes waves up nearby
            const dx = x - mouse.x;
            const influence = Math.exp(-(dx * dx) / 12000);
            y -= influence * 55 * progress;

            ctx.lineTo(x, y);
        }
        ctx.lineTo(canvas.width, canvas.height);
        ctx.closePath();
        ctx.fillStyle = hexToRgba(settings.color, 0.18 + progress * 0.65);
        ctx.fill();
    }
}

function animate() {
    if (running) {
        time += 0.02 * settings.speed;
        drawWaves();
    }
    requestAnimationFrame(animate);
}
animate();

// Mouse tracking (relative to canvas)
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
});
canvas.addEventListener('mouseleave', () => { mouse.x = -9999; });
canvas.addEventListener('touchmove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.touches[0].clientX - rect.left;
}, { passive: true });

// Controls
const $ = id => document.getElementById(id);

function syncLabels() {
    $('amp-val').textContent = settings.amplitude;
    $('freq-val').textContent = settings.frequency.toFixed(3);
    $('speed-val').textContent = settings.speed.toFixed(1);
    $('layers-val').textContent = settings.layers;
}
function syncInputs() {
    $('amplitude').value = settings.amplitude;
    $('frequency').value = settings.frequency * 1000;
    $('speed').value = settings.speed * 10;
    $('layers').value = settings.layers;
    $('color').value = settings.color;
    $('bg-color').value = settings.bg;
    syncLabels();
    if (!running) drawWaves(); // still update frame while paused
}

$('amplitude').addEventListener('input', e => { settings.amplitude = +e.target.value; syncLabels(); });
$('frequency').addEventListener('input', e => { settings.frequency = +e.target.value / 1000; syncLabels(); });
$('speed').addEventListener('input', e => { settings.speed = +e.target.value / 10; syncLabels(); });
$('layers').addEventListener('input', e => { settings.layers = +e.target.value; syncLabels(); });
$('color').addEventListener('input', e => { settings.color = e.target.value; if (!running) drawWaves(); });
$('bg-color').addEventListener('input', e => { settings.bg = e.target.value; if (!running) drawWaves(); });

// Pause / Resume
$('pause-btn').addEventListener('click', (e) => {
    running = !running;
    e.target.textContent = running ? '⏸️ Pause' : '▶️ Play';
});

// Randomize
$('random-btn').addEventListener('click', () => {
    const randColor = () => '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
    settings.amplitude = 20 + Math.floor(Math.random() * 110);
    settings.frequency = (3 + Math.floor(Math.random() * 25)) / 1000;
    settings.speed = Math.floor(Math.random() * 25) / 10;
    settings.layers = 2 + Math.floor(Math.random() * 6);
    settings.color = randColor();
    settings.bg = randColor();
    syncInputs();
});

// Download current frame as PNG
$('download-btn').addEventListener('click', () => {
    drawWaves();
    const link = document.createElement('a');
    link.download = 'forwave.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
});

// Presets
const PRESETS = {
    ocean: { amplitude: 60, frequency: 0.010, speed: 1.0, layers: 4, color: '#00b4d8', bg: '#0b1d3a' },
    sunset: { amplitude: 45, frequency: 0.008, speed: 0.7, layers: 5, color: '#ff7b54', bg: '#2b1055' },
    neon: { amplitude: 80, frequency: 0.014, speed: 1.4, layers: 6, color: '#b517f5', bg: '#0a0018' },
    calm: { amplitude: 22, frequency: 0.006, speed: 0.4, layers: 3, color: '#52b788', bg: '#081c15' },
    storm: { amplitude: 130, frequency: 0.020, speed: 2.4, layers: 7, color: '#90a4ae', bg: '#102027' },
    lava: { amplitude: 70, frequency: 0.012, speed: 0.9, layers: 5, color: '#ff3d00', bg: '#1a0500' }
};

document.querySelectorAll('.preset').forEach(btn => {
    btn.addEventListener('click', () => {
        Object.assign(settings, PRESETS[btn.dataset.preset]);
        syncInputs();
    });
});

syncLabels();