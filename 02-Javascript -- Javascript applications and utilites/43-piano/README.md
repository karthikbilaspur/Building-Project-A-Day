# 43 · Virtual Piano

Play piano notes with mouse, touch or keyboard using the Web Audio API. Record a short phrase, replay it, or listen to the built-in demo song.

> Vanilla Web Project · 43 — part of the Building-Projects-A-Day / 100 Day 100 Websites challenge.

## ✨ Features

- 13 piano keys (one full octave, C to C) with realistic white and black keys
- Sound generated locally with the **Web Audio API** — no audio files needed
- Play with mouse click, touch, or sliding your pointer across keys
- Full keyboard support: `A W S E D F T G Y H U J K`
- Octave shift from C2 to C6 using buttons or `Z` / `X` keys
- Volume slider with live percentage
- 4 waveforms: sine, triangle, square and sawtooth
- ● **Record** your playing with exact timing and octave per note
- ▶ **Play recording** to hear your phrase back
- ♪ **Demo song** — Twinkle Twinkle Little Star
- Now-playing display with note name and frequency in Hz
- Recorded note counter badge
- Recording saved in `localStorage` and restored on reload
- Sustained notes with smooth attack and release envelope
- Responsive keys that shrink on tablet and mobile
- Previous / Next navigation using shared `nav.css` and `nav.js`
    - Previous: `42-photo-gallery`

## 🛠️ Technologies Used

- HTML5
- CSS3 — Flexbox, negative margins for black keys, media queries
- Vanilla JavaScript
- Web Audio API (`AudioContext`, `OscillatorNode`, `GainNode`)
- `localStorage`

## 📂 Project Structure

```text
43-virtual-piano/
├── index.html
├── styles.css
├── script.js
└── README.md

🚀 How to Run
Keep index.html, styles.css and script.js in the same folder.
Open index.html in your browser.
Click any key once to unlock browser audio, then play.
No build step, server or installation is required.

🎹 Keyboard Map
Key
A
W
S
E
D
F
T
G
Y
H
U
J
K
Note
C
C#
D
D#
E
F
F#
G
G#
A
A#
B
C
Z — octave down
X — octave up
🎙️ How to Record
Press ● Start recording.
Play any notes with mouse or keyboard.
Press ■ Stop recording to save.
Press ▶️ Play recording to hear it back.
Press Clear to delete the saved recording.
💾 Local Storage
Key
Stores
43:recording

Recorded notes with key, octave and timing
⚠️ Note
This is a synthesized demo piano, not sampled piano audio. Try the triangle waveform for a softer tone, or square for a retro game sound.

👨‍💻 Author
V.Karthik — KarthikCodingSolutions

© 2026 V.Karthik. All Rights Reserved.