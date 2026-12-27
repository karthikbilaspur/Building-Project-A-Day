# 🎤 Super Soundboard Ultimate

A soundboard where every sound is synthesized live with WebAudio —
no mp3 files to load, lose, or 404.

## ✨ Features

- 31 built-in sounds across Crowd 👏, Bells 🔔, Effects 💥,
  Alerts 🚨, Animals 🐱 and Funny 🤡 — applause is 90 randomized
  noise claps, boing is a decaying spring-wobble oscillator, etc.
- 🎙️ Record your own sounds or ⬆️ upload audio files —
  saved as base64 in localStorage, so they survive reloads
  (delete with 🗑)
- ⭐ Favorites section pinned on top, persisted
- Search, category filter, sort (A–Z / Z–A)
- Volume + mute, speed 0.5x–2x, loop — all persisted
- 🎲 Random sound, ⏹ Stop All, click a playing sound to stop it
- Keys 1–9 trigger the first nine visible sounds (hint badges shown)
- Progress bar on playing buttons

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo root so
`../nav.css` and `../nav.js` resolve for previous/next navigation.
Recording needs mic permission (localhost or HTTPS).

## 🛠 Tech

HTML5 · CSS Grid · Vanilla JS · WebAudio synthesis · MediaRecorder · localStorage

## Version History

- 1.0.0: Loaded 24 mp3s from assets/audio (missing), recordings
  stored as blob URLs (lost on reload)
- 2.0.0: Fully synthesized sounds, persistent recordings/uploads,
  favorites, random, keyboard hints

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
