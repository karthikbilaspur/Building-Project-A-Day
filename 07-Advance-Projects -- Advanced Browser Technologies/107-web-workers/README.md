
# 🖼️ Image Lab

Project 107 · Image effects in a background Web Worker

Upload a photo, apply effects off the main thread, and watch the UI heartbeat keep ticking while millions of pixels are processed. No frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[Web Workers](https://img.shields.io/badge/Web_Workers-FF6F00?style=for-the-badge)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](./index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. Projects 103 and 104 used workers for numbers and task queues. This one uses a worker for what workers are most often used for in real apps: image processing.

Pixel loops are slow. A 1600 × 1200 image is 1.9 million pixels, and a convolution effect reads 9 neighbours per pixel. On the main thread that freezes scrolling, clicks, and animations. In a worker, the page stays alive, which the heartbeat counter proves.

## ✨ Features

| Feature | Details |

|---|---|
| 🎨 12 effects | Grayscale, sepia, invert, brighten, contrast, saturate, threshold, posterize, blur, sharpen, edge detect, emboss |
| 🎚 Intensity slider | Every effect is adjustable from 0 to 100 |
| 🧵 Background worker | One reusable worker, created from a Blob, no separate worker file |
| ⚡ Transferable buffers | Pixel data is transferred, not copied, in both directions |
| 📊 Progress bar | Worker reports progress as it walks the image rows |
| 💓 UI heartbeat | Counter ticks every 500ms to prove the interface never freezes |
| ⏱ Timing breakdown | Worker compute time and full round-trip time, shown separately |
| 🆚 Main-thread comparison | Optional same-effect run on the UI thread so you can feel the freeze |
| 🖼 Sample image | Generated gradient landscape, so it demos with no upload |
| 📥 Drag, drop, paste | Drop a file anywhere or paste from the clipboard |
| 👁 Hold to compare | Press and hold the processed image to peek at the original |
| 💾 Download JPG | Save the processed result |
| 📐 Smart scaling | Large images scaled to fit 1600 × 1200, original dimensions reported |
| 🎨 Responsive UI | Previews stack on mobile |

## 🛠 Tech Stack

- HTML5 Canvas, file input, drag and drop
- CSS3 Grid, Flexbox, custom properties, responsive
- Vanilla JavaScript Web Workers, Blob URLs, Transferable Objects, `ImageData`, Clipboard events

## 📁 Project Structure

```text
107-image-lab/
├── index.html       # Controls, stats, original and processed previews
├── styles.css       # Panels, stat grid, preview grid, progress bar
├── script.js        # Worker, effects, convolution, loading, download
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation. Worker code lives inside `script.js` as a Blob, so there is no `worker.js` file to keep in sync.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/107-image-lab
python -m http.server 8000
# visit http://localhost:8000
```

Click Use sample image, pick Edge detect, then Process in worker. No upload needed to try it.

## 🎮 Usage

- Choose image, drag and drop, paste with Ctrl + V, or use the sample
- Pick an effect and set intensity
- Process in worker and watch the progress bar and heartbeat
- Hold the processed image to compare with the original
- Download JPG to save, Reset to start over
- Tick Also run on main thread with a large image and a convolution effect to feel the difference

## 🧠 How It Works

1. Read pixels. `ctx.getImageData()` returns an `ImageData` object: a flat `Uint8ClampedArray` of RGBA bytes, 4 per pixel.
2. Transfer, don't copy. The buffer is passed in the transfer list of `postMessage`, so ownership moves to the worker with zero copying. The main thread's copy is detached, which is safe here because `getImageData` already returned a copy and the original canvas is untouched.
3. Process. Per-pixel effects loop over the array in steps of 4. Convolution effects, blur, sharpen, edge, emboss, apply a 3 × 3 kernel: each output pixel is a weighted sum of itself and its 8 neighbours, with edge pixels clamped to the border. Intensity controls extra passes for convolution effects.
4. Report progress. Every 40 rows the worker posts a progress message, so the bar moves without flooding the message channel.
5. Transfer back. The finished buffer is transferred back and drawn with `putImageData`.

Grayscale uses the Rec. 709 luminance weights, `0.2126R + 0.7152G + 0.0722B`, because human eyes are far more sensitive to green than blue. A plain average looks wrong.

### Why the heartbeat matters

The counter increments on a 500ms timer on the main thread. If processing ran there, the timer could not fire and the counter would stall. It keeps counting, which is the whole point of the project in one number.

## ⚠️ Limitations

- Images are scaled down to 1600 × 1200 maximum. Processing a full 24MP photo would be slow and memory heavy in a demo.
- Effects always apply to the original, they do not stack. Applying sepia then grayscale gives grayscale of the original.
- The main-thread comparison only duplicates the simple per-pixel effects, not convolution, so its timing is indicative rather than exact for blur and edge.
- Download is JPG, so transparency is flattened onto the canvas background.
- Animated GIFs and video are not supported, only the first frame loads.
- Very large images on low-memory devices can still be slow, even in a worker.

## 🔮 Roadmap

- [x] Worker-based effects with transferable buffers
- [x] 12 effects including convolution kernels
- [x] Intensity, progress, timing breakdown
- [x] Sample image, drag and drop, paste, JPG download
- [ ] Stack effects with an undo history
- [ ] Split the image across a worker pool, like Project 103
- [ ] Custom kernel editor, type your own 3 × 3 matrix
- [ ] Histogram display before and after
- [ ] OffscreenCanvas rendering inside the worker

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 106 · Realtime Chat Room](../106-realtime-chat-room/) · [Next Project ➡](../)
