const $ = (id) => document.getElementById(id);
const cv = $('cv');
const ctx = cv.getContext('2d');

const FILTERS = [
  // key, label, min, max, default, unit
  ['brightness', 'Brightness', 0, 200, 100, '%'],
  ['contrast', 'Contrast', 0, 200, 100, '%'],
  ['saturate', 'Saturate', 0, 300, 100, '%'],
  ['grayscale', 'Grayscale', 0, 100, 0, '%'],
  ['sepia', 'Sepia', 0, 100, 0, '%'],
  ['invert', 'Invert', 0, 100, 0, '%'],
  ['hue-rotate', 'Hue', 0, 360, 0, 'deg'],
  ['blur', 'Blur', 0, 10, 0, 'px'],
];
const DEFAULTS = Object.fromEntries(FILTERS.map(([k, , , , d]) => [k, d]));

const PRESETS = {
  normal: {},
  vintage: { sepia: 70, contrast: 90, brightness: 105, saturate: 80 },
  bw: { grayscale: 100, contrast: 115 },
  vivid: { saturate: 180, contrast: 115, brightness: 105 },
  warm: { sepia: 35, saturate: 130, brightness: 108, 'hue-rotate': 350 },
  cool: { saturate: 110, brightness: 102, 'hue-rotate': 15 },
  dramatic: { contrast: 150, saturate: 70, brightness: 92 },
};

let f = { ...DEFAULTS };
let img = new Image();
let rotation = 0;   // 0, 90, 180, 270
let flipped = false;
let objectUrl = null;
let fileBaseName = 'filtered';

function filterString(scale = 1) {
  return FILTERS
    .map(([key, , , , , unit]) => `${key}(${key === 'blur' ? f[key] * scale : f[key]}${unit})`)
    .join(' ');
}

function drawTo(context, width, height, useFilter, scale = 1) {
  context.save();
  context.clearRect(0, 0, width, height);
  context.filter = useFilter ? filterString(scale) : 'none';
  context.translate(width / 2, height / 2);
  context.rotate((rotation * Math.PI) / 180);
  context.scale(flipped ? -1 : 1, 1);
  const swapped = rotation % 180 !== 0;
  const dw = swapped ? height : width;
  const dh = swapped ? width : height;
  // Slight overscan so blur does not leave transparent edges
  const pad = useFilter ? f.blur * scale * 2 : 0;
  context.drawImage(img, -dw / 2 - pad, -dh / 2 - pad, dw + pad * 2, dh + pad * 2);
  context.restore();
}

function draw() {
  if (!img.naturalWidth) return;

  // Preserve aspect ratio, fit inside 800x560
  const swapped = rotation % 180 !== 0;
  const srcW = swapped ? img.naturalHeight : img.naturalWidth;
  const srcH = swapped ? img.naturalWidth : img.naturalHeight;
  const scale = Math.min(800 / srcW, 560 / srcH, 1);
  cv.width = Math.round(srcW * scale);
  cv.height = Math.round(srcH * scale);

  drawTo(ctx, cv.width, cv.height, true);

  // Before/after: original clipped to the left of the slider
  const compare = Number($('compare').value);
  $('compare-val').textContent = compare === 100 ? 'After' : compare === 0 ? 'Before' : `${compare}%`;
  if (compare < 100) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, (cv.width * (100 - compare)) / 100, cv.height);
    ctx.clip();
    drawTo(ctx, cv.width, cv.height, false);
    ctx.restore();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect((cv.width * (100 - compare)) / 100 - 1, 0, 2, cv.height);
  }
}

// Build sliders with value readouts
FILTERS.forEach(([key, label, min, max, def, unit]) => {
  const row = document.createElement('label');
  const name = document.createElement('span');
  name.textContent = label;
  const input = document.createElement('input');
  input.type = 'range';
  input.id = key;
  input.min = min;
  input.max = max;
  input.value = def;
  const output = document.createElement('output');
  output.textContent = `${def}${unit}`;
  input.addEventListener('input', () => {
    f[key] = Number(input.value);
    output.textContent = `${input.value}${unit}`;
    draw();
  });
  row.append(name, input, output);
  $('sliders').appendChild(row);
});

function syncSliders() {
  FILTERS.forEach(([key, , , , , unit]) => {
    const input = $(key);
    input.value = f[key];
    input.nextElementSibling.textContent = `${f[key]}${unit}`;
  });
}

function setStatus(message = '', isError = false) {
  $('status').textContent = message;
  $('status').className = `status${isError ? ' error' : ''}`;
}

function loadImage(src, label) {
  const next = new Image();
  next.crossOrigin = 'anonymous';
  next.onload = () => {
    img = next;
    rotation = 0;
    flipped = false;
    $('file-name').textContent = `${label} · ${img.naturalWidth}×${img.naturalHeight}`;
    setStatus('');
    draw();
  };
  next.onerror = () => setStatus('Could not load that image.', true);
  next.src = src;
}

function loadFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    setStatus('Please choose an image file.', true);
    return;
  }
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  fileBaseName = file.name.replace(/\.[^.]+$/, '') || 'filtered';
  loadImage(objectUrl, file.name);
}

$('file').addEventListener('change', (e) => loadFile(e.target.files[0]));

const dropZone = $('drop-zone');
['dragenter', 'dragover'].forEach((ev) =>
  dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.add('dragging'); })
);
['dragleave', 'drop'].forEach((ev) =>
  dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.remove('dragging'); })
);
dropZone.addEventListener('drop', (e) => loadFile(e.dataTransfer.files[0]));

document.querySelectorAll('[data-preset]').forEach((btn) =>
  btn.addEventListener('click', () => {
    f = { ...DEFAULTS, ...PRESETS[btn.dataset.preset] };
    syncSliders();
    draw();
  })
);

$('rotate').addEventListener('click', () => { rotation = (rotation + 90) % 360; draw(); });
$('flip').addEventListener('click', () => { flipped = !flipped; draw(); });
$('compare').addEventListener('input', draw);

$('reset').addEventListener('click', () => {
  f = { ...DEFAULTS };
  rotation = 0;
  flipped = false;
  $('compare').value = 100;
  syncSliders();
  draw();
});

$('download').addEventListener('click', () => {
  if (!img.naturalWidth) {
    setStatus('Load an image first.', true);
    return;
  }
  // Export at original resolution, not preview size
  const swapped = rotation % 180 !== 0;
  const out = document.createElement('canvas');
  out.width = swapped ? img.naturalHeight : img.naturalWidth;
  out.height = swapped ? img.naturalWidth : img.naturalHeight;
  const blurScale = out.width / Math.max(cv.width, 1);
  drawTo(out.getContext('2d'), out.width, out.height, true, blurScale);

  try {
    const a = document.createElement('a');
    a.download = `${fileBaseName}-filtered.png`;
    a.href = out.toDataURL('image/png');
    a.click();
    setStatus(`Downloaded ${out.width}×${out.height} PNG`);
  } catch {
    setStatus('Download blocked for this image (cross-origin). Upload it instead.', true);
  }
});

loadImage('https://picsum.photos/800/500', 'Sample image');