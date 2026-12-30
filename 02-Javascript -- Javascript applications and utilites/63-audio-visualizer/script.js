const $ = (id) => document.getElementById(id);
const cv = $('cv');
const ctx = cv.getContext('2d');
const audio = $('audio');

const THEMES = {
  blue: ['#38bdf8', '#0369a1'],
  green: ['#4ade80', '#15803d'],
  pink: ['#f472b6', '#be185d'],
  rainbow: null, // per-bar hue
};

let actx = null;
let analyser = null;
let gainNode = null;
let mediaSource = null; // createMediaElementSource can only be called once
let osc = null;
let objectUrl = null;
let freqData = null;
let timeData = null;
let rafId = null;

function setup() {
  if (!actx) {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = actx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.82;
    gainNode = actx.createGain();
    gainNode.gain.value = $('volume').value / 100;
    analyser.connect(gainNode).connect(actx.destination);
    freqData = new Uint8Array(analyser.frequencyBinCount); // allocate once
    timeData = new Uint8Array(analyser.fftSize);
  }
  if (actx.state === 'suspended') actx.resume(); // Chrome autoplay policy
  if (!rafId) draw();
}

function setStatus(message = '', isError = false) {
  $('status').textContent = message;
  $('status').className = `status${isError ? ' error' : ''}`;
}

function barColor(i, total, heightRatio) {
  const theme = THEMES[$('theme').value];
  if (!theme) return `hsl(${(i / total) * 300}, 90%, ${45 + heightRatio * 25}%)`;
  const gradient = ctx.createLinearGradient(0, cv.height, 0, 0);
  gradient.addColorStop(0, theme[1]);
  gradient.addColorStop(1, theme[0]);
  return gradient;
}

function draw() {
  rafId = requestAnimationFrame(draw);
  const { width: W, height: H } = cv;
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, W, H);
  if (!analyser) return;

  const mode = $('mode').value;

  if (mode === 'wave') {
    analyser.getByteTimeDomainData(timeData);
    ctx.lineWidth = 3;
    ctx.strokeStyle = THEMES[$('theme').value]?.[0] || '#38bdf8';
    ctx.beginPath();
    timeData.forEach((v, i) => {
      const x = (i / (timeData.length - 1)) * W;
      const y = (v / 255) * H;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();
    return;
  }

  analyser.getByteFrequencyData(freqData);
  const bars = 72; // use the musically useful low/mid bins, not all 256
  const step = Math.floor(freqData.length / bars);

  if (mode === 'circle') {
    const cx = W / 2, cy = H / 2, radius = Math.min(W, H) * 0.28;
    for (let i = 0; i < bars; i++) {
      const v = freqData[i * step] / 255;
      const angle = (i / bars) * Math.PI * 2;
      const len = 12 + v * radius * 0.9;
      ctx.strokeStyle = barColor(i, bars, v);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      ctx.lineTo(cx + Math.cos(angle) * (radius + len), cy + Math.sin(angle) * (radius + len));
      ctx.stroke();
    }
    return;
  }

  // bars
  const w = W / bars;
  for (let i = 0; i < bars; i++) {
    const v = freqData[i * step] / 255;
    const h = Math.max(2, v * (H - 8)); // never overflows the canvas
    ctx.fillStyle = barColor(i, bars, v);
    ctx.beginPath();
    ctx.roundRect(i * w + 1, H - h, w - 2, h, 4);
    ctx.fill();
  }
}

// HiDPI-sharp canvas
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssWidth = Math.min(900, window.innerWidth * 0.95);
  cv.width = cssWidth * dpr;
  cv.height = cssWidth * (360 / 900) * dpr;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
draw();

function stopTone() {
  if (!osc) return;
  try { osc.stop(); } catch { /* already stopped */ }
  osc.disconnect();
  osc = null;
  $('tone').textContent = 'Play Tone';
  $('stop').disabled = audio.paused;
}

$('file').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  setup();
  stopTone();

  if (objectUrl) URL.revokeObjectURL(objectUrl); // no leak
  objectUrl = URL.createObjectURL(file);
  audio.src = objectUrl;
  $('file-name').textContent = file.name;

  if (!mediaSource) {
    mediaSource = actx.createMediaElementSource(audio);
    mediaSource.connect(analyser);
  }

  audio.play()
    .then(() => { $('stop').disabled = false; setStatus(`▶ Playing ${file.name}`); })
    .catch(() => setStatus('Could not play that file. Try another audio format.', true));
});

$('tone').addEventListener('click', () => {
  setup();
  if (osc) { stopTone(); setStatus(''); return; } // toggle, never stack

  audio.pause();
  osc = actx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = Number($('freq').value);
  osc.connect(analyser);
  osc.start();
  $('tone').textContent = 'Stop Tone';
  $('stop').disabled = false;
  setStatus(`▶ Tone at ${$('freq').value} Hz`);
});

$('stop').addEventListener('click', () => {
  stopTone();
  audio.pause();
  $('stop').disabled = true;
  setStatus('');
});

audio.addEventListener('ended', () => {
  $('stop').disabled = !osc;
  setStatus('Finished');
});

$('freq').addEventListener('input', () => {
  $('freq-val').textContent = `${$('freq').value} Hz`;
  if (osc) osc.frequency.setTargetAtTime(Number($('freq').value), actx.currentTime, 0.02);
});

$('volume').addEventListener('input', () => {
  $('vol-val').textContent = `${$('volume').value}%`;
  if (gainNode) gainNode.gain.setTargetAtTime($('volume').value / 100, actx.currentTime, 0.02);
  audio.volume = $('volume').value / 100;
});