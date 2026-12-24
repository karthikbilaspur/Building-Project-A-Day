# 🎓 EduLearn — E-Learning Website

An e-learning platform page with searchable courses, audio lesson intros using text-to-speech, enrollment and progress tracking. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- 6 Courses - HTML, CSS, JavaScript, Python, React, Node.js
- Audio Intros - Play button reads the lesson intro aloud via the Web Speech API (no audio files, no library)
- Play / Stop Toggle - Only one lesson speaks at a time
- Search + Level Filter - Filter by keyword and Beginner / Intermediate / Advanced
- Enroll & Progress - Progress bar per course, Mark Done to complete
- Saved State - Enrollments and completions persist in `localStorage`
- Live Stats - Total courses, enrolled, and completed counters in the hero
- Lesson Modal - Full intro text with its own Play/Stop controls
- Contact Form - Validated, with success message, no page reload
- Project Navigation - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5
- CSS3 (Grid, Flexbox, Gradients)
- JavaScript (Vanilla JS, Web Speech API, localStorage, Event Delegation)
- Google Fonts (Montserrat)
- Font Awesome 6.2.1 (CDN)

> The original used a `soundbound` CDN script that does not exist, which crashed the page. It was replaced with the browser's built-in `speechSynthesis`.

## 📁 Project Structure

e-learning/
├── index.html    # Hero, courses, about, contact, lesson modal
├── styles.css    # Cards, badges, progress bars, modal
├── script.js     # Course data, text-to-speech, enroll/progress state
└── README.md     # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 How to Run

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder
2. Open `index.html` in your browser, or use VS Code Live Server
3. Click ▶️ Play on any course to hear its intro

> Text-to-speech works in Chrome, Edge, Safari, and Firefox. Voice quality depends on your device.

## 🔊 How Audio Works

```javascript
const utterance = new SpeechSynthesisUtterance(course.intro);
utterance.rate = 0.95;
speechSynthesis.speak(utterance);
````

Each course object has an `intro` string that gets spoken. Clicking Play again, opening another course, or closing the modal stops the current speech.

## ➕ Adding a Course

Add one object to the `COURSES` array in `script.js` with `id`, `emoji`, `title`, `level`, `lessons`, `hours`, `desc`, and `intro` — the grid, search, and stats update automatically.

## 🔮 Future Improvements

- [ ] Real video lessons with a player
- [ ] Quiz at the end of each course
- [ ] Certificates on completion
- [ ] User login and cloud progress sync
- [ ] Voice selection and speed control for audio

## 👨‍💻 Author

V. Karthik — Built as part of the 100 Days 100 Websites challenge.

## 📄 License

MIT License
