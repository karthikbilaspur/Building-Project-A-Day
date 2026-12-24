# 🖼️ Image Filter Studio

Photo filters computed pixel-by-pixel in a Web Worker.
Upload a big image: the page (and heartbeat) never freeze.

## ✨ Features

- Upload any image, or use the generated sample scene
- 8 filters: grayscale, sepia, invert, warm, cool,
  posterize, **blur** (5×5 box blur) and **edge detect**
  (convolution filters read neighbouring pixels)
- Intensity slider blends filtered ↔ original
- Live progress bar from the worker
- **Transferable buffers**: pixel data is moved between
  threads zero-copy instead of cloned
- Stale-job protection if you click filters rapidly
- Large photos downscaled to 1600px max dimension
- Download result as PNG
- Worker created from a Blob: no extra `worker.js` file

## 🧠 How it works

Main thread copies pixels → transfers the ArrayBuffer to
the worker → worker loops every pixel → transfers it back →
main thread `putImageData()` paints the result.

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo
root so `../nav.css` and `../nav.js` resolve for
previous/next navigation.

## 🛠 Tech

HTML5 Canvas · CSS · Vanilla JS · Web Workers API

## Version History

- 1.0.0: Initial release

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
