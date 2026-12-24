// ============================================================
// Image Filter Studio — script.js
// Pixel work happens in a Blob worker; buffer is transferred
// (zero-copy) instead of cloned.
// ============================================================

const $ = (id) => document.getElementById(id);
const canvas = $('canvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });

const MAX_DIMENSION = 1600; // downscale huge photos for speed

let originalImageData = null; // untouched pixels
let currentFilter = 'none';
let worker = null;
let jobId = 0; // ignore stale results if user clicks fast

// Heartbeat: proves main thread stays alive during filtering
let beats = 0;
setInterval(() => { $('heartbeat').textContent = ++beats; }, 100);

// ============================================================
// Worker (Blob, so no extra file)
// ============================================================

function createWorker() {
    const code = `
    self.onmessage = (event) => {
      const { jobId, filter, intensity, width, height, buffer } = event.data;
      const data = new Uint8ClampedArray(buffer);
      const original = new Uint8ClampedArray(data); // for blending
      const start = Date.now();
      const totalRows = height;

      const report = (row) => {
        if (row % 80 === 0) {
          self.postMessage({ type: 'progress', jobId,
            percent: Math.round((row / totalRows) * 100) });
        }
      };

      if (filter === 'blur' || filter === 'edges') {
        // Convolution filters need neighbours: read original, write data
        for (let y = 0; y < height; y++) {
          report(y);
          for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            if (filter === 'blur') {
              let r = 0, g = 0, b = 0, samples = 0;
              for (let dy = -2; dy <= 2; dy++) {
                for (let dx = -2; dx <= 2; dx++) {
                  const nx = Math.min(width - 1, Math.max(0, x + dx));
                  const ny = Math.min(height - 1, Math.max(0, y + dy));
                  const j = (ny * width + nx) * 4;
                  r += original[j]; g += original[j + 1]; b += original[j + 2];
                  samples++;
                }
              }
              data[i] = r / samples;
              data[i + 1] = g / samples;
              data[i + 2] = b / samples;
            } else {
              // Sobel-ish: difference from right + below neighbour
              const right = (y * width + Math.min(width - 1, x + 1)) * 4;
              const below = (Math.min(height - 1, y + 1) * width + x) * 4;
              const gray = (p) =>
                0.299 * original[p] + 0.587 * original[p + 1] + 0.114 * original[p + 2];
              const edge = Math.min(255,
                Math.abs(gray(i) - gray(right)) * 3 +
                Math.abs(gray(i) - gray(below)) * 3);
              data[i] = data[i + 1] = data[i + 2] = 255 - edge;
            }
          }
        }
      } else {
        // Per-pixel filters
        for (let y = 0; y < height; y++) {
          report(y);
          for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            let r = original[i], g = original[i + 1], b = original[i + 2];

            switch (filter) {
              case 'grayscale': {
                const gray = 0.299 * r + 0.587 * g + 0.114 * b;
                r = g = b = gray;
                break;
              }
              case 'sepia': {
                const nr = 0.393 * r + 0.769 * g + 0.189 * b;
                const ng = 0.349 * r + 0.686 * g + 0.168 * b;
                const nb = 0.272 * r + 0.534 * g + 0.131 * b;
                r = nr; g = ng; b = nb;
                break;
              }
              case 'invert':
                r = 255 - r; g = 255 - g; b = 255 - b;
                break;
              case 'warm':
                r *= 1.18; g *= 1.02; b *= 0.82;
                break;
              case 'cool':
                r *= 0.85; g *= 1.0; b *= 1.2;
                break;
              case 'posterize': {
                const levels = 4;
                const step = 255 / (levels - 1);
                r = Math.round(r / step) * step;
                g = Math.round(g / step) * step;
                b = Math.round(b / step) * step;
                break;
              }
            }
            data[i] = r; data[i + 1] = g; data[i + 2] = b;
          }
        }
      }

      // Blend filtered with original by intensity (0-1)
      if (intensity < 1) {
        for (let i = 0; i < data.length; i += 4) {
          data[i]     = original[i]     + (data[i]     - original[i])     * intensity;
          data[i + 1] = original[i + 1] + (data[i + 1] - original[i + 1]) * intensity;
          data[i + 2] = original[i + 2] + (data[i + 2] - original[i + 2]) * intensity;
        }
      }

      self.postMessage(
        { type: 'done', jobId, buffer: data.buffer, ms: Date.now() - start },
        [data.buffer] // transfer back, zero-copy
      );
    };
  `;
    return new Worker(
        URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))
    );
}

worker = createWorker();
worker.onmessage = (event) => {
    const data = event.data;
    if (data.jobId !== jobId) return; // stale job, user clicked again

    if (data.type === 'progress') {
        $('progress-bar').style.width = `${data.percent}%`;
        $('status').textContent = `Filtering in worker… ${data.percent}%`;
    } else if (data.type === 'done') {
        const pixels = new Uint8ClampedArray(data.buffer);
        ctx.putImageData(
            new ImageData(pixels, canvas.width, canvas.height), 0, 0
        );
        $('progress-bar').style.width = '100%';
        const megapixels = ((canvas.width * canvas.height) / 1e6).toFixed(2);
        $('status').textContent =
            `✅ ${currentFilter} applied to ${megapixels} MP in ${data.ms}ms (worker thread)`;
        setBusy(false);
    }
};
worker.onerror = (error) => {
    $('status').textContent = `Worker error: ${error.message}`;
    setBusy(false);
};

function setBusy(busy) {
    document.querySelectorAll('.chip').forEach((chip) => {
        chip.disabled = busy;
    });
}

function applyFilter() {
    if (!originalImageData) return;

    if (currentFilter === 'none') {
        ctx.putImageData(originalImageData, 0, 0);
        $('progress-bar').style.width = '0%';
        $('status').textContent = 'Original image.';
        return;
    }

    jobId++;
    setBusy(true);
    $('progress-bar').style.width = '0%';

    // Copy pixels: transferring would detach our original
    const copy = new Uint8ClampedArray(originalImageData.data);

    worker.postMessage(
        {
            jobId,
            filter: currentFilter,
            intensity: Number($('intensity-slider').value) / 100,
            width: canvas.width,
            height: canvas.height,
            buffer: copy.buffer,
        },
        [copy.buffer] // transferable: no copying of megabytes
    );
}

// ============================================================
// Loading images
// ============================================================

function setCanvasFromSource(source, sourceWidth, sourceHeight, label) {
    const scale = Math.min(1, MAX_DIMENSION / Math.max(sourceWidth, sourceHeight));
    canvas.width = Math.round(sourceWidth * scale);
    canvas.height = Math.round(sourceHeight * scale);
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);

    originalImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    canvas.classList.add('loaded');
    $('canvas-empty').hidden = true;
    $('download-btn').disabled = false;
    $('reset-btn').disabled = false;
    $('image-info').textContent =
        `${label} · ${canvas.width}×${canvas.height}` +
        (scale < 1 ? ` (downscaled from ${sourceWidth}×${sourceHeight})` : '');
    applyFilter();
}

$('file-input').addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
        setCanvasFromSource(img, img.naturalWidth, img.naturalHeight, file.name);
        URL.revokeObjectURL(url);
    };
    img.onerror = () => {
        $('status').textContent = 'Could not load that image.';
        URL.revokeObjectURL(url);
    };
    img.src = url;
});

// Generated sample so it works with zero uploads
$('sample-btn').addEventListener('click', () => {
    const sample = document.createElement('canvas');
    sample.width = 1200;
    sample.height = 800;
    const sctx = sample.getContext('2d');

    const sky = sctx.createLinearGradient(0, 0, 0, 800);
    sky.addColorStop(0, '#2b6cb0');
    sky.addColorStop(0.6, '#90cdf4');
    sky.addColorStop(1, '#fefcbf');
    sctx.fillStyle = sky;
    sctx.fillRect(0, 0, 1200, 800);

    sctx.fillStyle = '#f6e05e'; // sun
    sctx.beginPath();
    sctx.arc(950, 170, 90, 0, Math.PI * 2);
    sctx.fill();

    sctx.fillStyle = '#2d3748'; // mountains
    sctx.beginPath();
    sctx.moveTo(0, 800); sctx.lineTo(300, 320); sctx.lineTo(560, 800);
    sctx.closePath(); sctx.fill();
    sctx.fillStyle = '#4a5568';
    sctx.beginPath();
    sctx.moveTo(380, 800); sctx.lineTo(760, 240); sctx.lineTo(1200, 800);
    sctx.closePath(); sctx.fill();

    sctx.fillStyle = '#276749'; // ground
    sctx.fillRect(0, 680, 1200, 120);

    ['#e53e3e', '#dd6b20', '#805ad5', '#d53f8c'].forEach((color, i) => {
        sctx.fillStyle = color;
        sctx.beginPath();
        sctx.arc(180 + i * 260, 730, 34, 0, Math.PI * 2);
        sctx.fill();
    });

    sctx.fillStyle = '#1a202c';
    sctx.font = 'bold 54px system-ui, sans-serif';
    sctx.fillText('KarthikCodingSolutions', 60, 110);

    setCanvasFromSource(sample, 1200, 800, 'Sample image');
});

// ============================================================
// Controls
// ============================================================

document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
        document.querySelectorAll('.chip').forEach((c) =>
            c.classList.toggle('active', c === chip));
        currentFilter = chip.dataset.filter;
        applyFilter();
    });
});

// Debounce slider so we don't flood the worker
let sliderTimer = null;
$('intensity-slider').addEventListener('input', (event) => {
    $('intensity-value').textContent = `${event.target.value}%`;
    clearTimeout(sliderTimer);
    sliderTimer = setTimeout(applyFilter, 180);
});

$('reset-btn').addEventListener('click', () => {
    currentFilter = 'none';
    document.querySelectorAll('.chip').forEach((chip) =>
        chip.classList.toggle('active', chip.dataset.filter === 'none'));
    $('intensity-slider').value = 100;
    $('intensity-value').textContent = '100%';
    applyFilter();
});

$('download-btn').addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = `filtered-${currentFilter}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
});

$('year').textContent = new Date().getFullYear();