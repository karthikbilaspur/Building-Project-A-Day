# Virtual Piano

Project: `132-piano`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

Play piano notes with mouse or keyboard using the Web Audio API, record a short phrase and replay it.

## Features

- One octave, C to C, with correctly positioned black keys
- Mouse, touch and keyboard input: `A W S E D F T G Y H U J K`
- Press and hold to sustain, slide across keys while holding
- Octave shift from C2 to C6 with `Z` / `X` or the on-screen buttons
- Volume control and four waveforms: sine, triangle, square, sawtooth
- Record a phrase with timing, replay it with key highlighting
- Recording saved in `localStorage` and restored on reload
- Built-in demo song, Twinkle Twinkle Little Star

## Files

- `index.html` — piano, recording controls and settings.
- `styles.css` — piano-only styling, cleaned of unused shared rules.
- `script.js` — Web Audio synthesis, input handling, recording and playback.
- `../nav.css`, `../nav.js` — shared previous/next project navigation.
- `output-images/` — intentionally empty folder reserved for screenshots and output images.

## Run locally

1. Open `index.html` in a modern browser, or
2. Run a local static server, for example `python -m http.server 8000`, then visit `http://localhost:8000`.

Audio starts after your first click or key press, as browsers require a user gesture.

## Notes and limitations

- No framework, audio files or build step is used. Every note is synthesized.
- A synthesized oscillator does not sound like a real piano.
- Only the latest recording is kept, and clearing site data removes it.

## Customization

Edit `NOTES` or `DEMO` in `script.js` to change keys or the demo song. Add screenshots to `output-images/` when ready.
