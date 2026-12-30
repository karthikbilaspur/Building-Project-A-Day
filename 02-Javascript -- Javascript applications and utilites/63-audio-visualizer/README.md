# Audio Visualizer

Upload audio or play a tone, live Canvas bars via Web Audio API.

## Advanced Features

- Three modes: Bars, Waveform, and Circle
- Gradient color themes: Blue, Green, Pink, Rainbow
- Tone generator with live frequency slider (50-2000 Hz), toggles instead of stacking oscillators
- Volume control via GainNode
- `AudioContext` resumed correctly under Chrome's autoplay policy
- Object URLs revoked, media source created only once, data arrays allocated once
- Bars scaled to the canvas, rounded tops, HiDPI-sharp responsive canvas
- File name display and playback status / error messages
- Vanilla JS core, no framework
- Previous/Next via `../../nav.js` + `../../nav.css`
- Responsive, keyboard friendly, no hardcoded footer

## Run

Open `index.html`.

## Structure

63-audio-visualizer/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/

Project 63 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
