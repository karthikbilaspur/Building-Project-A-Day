
# 🗺 Progress Steps

Project 113 · Build Your Profile Quest

A gamified multi-step form wizard with validation, XP, confetti, auto-save, and a downloadable profile card. No frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](./index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. The classic "progress steps" component, turned into a small quest: tell it who you are, pick your skills, choose a goal, and earn a profile card.

It is a form wizard, so the interesting parts are state, validation, and not losing the user's work.

## ✨ Features

| Feature | Details |

|---|---|
| 🗺 Four-step quest | About, Skills, Goal, Review |
| ⭕ Progress steps | Icon circles, checkmarks for completed steps, gradient bar |
| ⭐ XP and levels | Earn XP per step and per skill, Beginner to Quest Complete |
| ✅ Per-step validation | Name and role, at least 2 skills, a goal |
| 🛠 Skill chips | Toggle chips with a live count and remaining needed |
| 🎯 Goal cards | Selectable cards plus a target-days slider |
| 📅 Finish date | Slider shows the actual calendar date you would finish |
| 🏆 Profile card | Gradient summary card with level and skills |
| 📋 Copy summary | Plain-text summary to the clipboard |
| ⬇ Download card | 1080 × 1350 JPG, sized for Instagram feed |
| 🎉 Confetti | Canvas confetti on finish, respects reduced motion |
| 💾 Auto-save | Step and profile restored on reload, including selections |
| ↩ Jump back | Click any completed step to edit it |
| ⌨ Arrow keys | Navigate without touching the mouse |
| 🌙 Dark mode | Follows system preference first, then remembers your choice |
| ♿ Accessible | Progressbar role, `aria-pressed` toggles, alert errors |
| 📱 Responsive | Step labels hide and controls shrink on mobile |

## 🛠 Tech Stack

- HTML5 Semantic markup, form controls, Canvas
- CSS3 Flexbox, Grid, custom properties, transitions, themes
- Vanilla JavaScript State management, validation, `localStorage`, Clipboard API

## 📁 Project Structure

```text
113-progress-steps/
├── index.html       # Progress header, four step panels, controls
├── styles.css       # Themes, step circles, chips, goals, card
├── script.js        # State, validation, rendering, confetti, export
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/113-progress-steps
python -m http.server 8000
# visit http://localhost:8000
```

## 🎮 Usage

- Enter your name and role, then Next
- Pick at least 2 skills
- Choose a goal and drag the target days slider
- Review your profile card, copy the summary, or download it as a JPG
- Click Finish for confetti
- Reload halfway through: your progress is restored
- Click a completed step circle to go back and edit

## 🧠 How It Works

### Load before you build

Saved state is read before the skill chips and goal cards are created, so restored selections render as selected. Building the UI first and loading afterwards leaves the data correct but the screen wrong, which is a classic wizard bug.

### One state object

```js
const profile = { name, role, skills, goal, days };
let currentStep = 0;
```

Every input writes into `profile` and saves immediately, so auto-save captures typing, not just step changes. Rendering is a single `render()` that derives circles, bar width, percentage, XP, and buttons from state.

### Validation per step

Each step has one rule, checked only when moving forward. Going backwards is always allowed, and completed steps stay clickable, so editing an earlier answer never forces you to redo the rest.

### Progress bar alignment

The track line runs from the centre of the first circle to the centre of the last, not edge to edge. The fill width is calculated against that same span, so 100% lands exactly on the final circle instead of overshooting it.

### Safe rendering

The name is user input rendered into the profile card, so it is HTML-escaped first. Typing `<b>hi</b>` as your name shows the literal text instead of injecting markup.

## ⚠️ Limitations

- Data lives in `localStorage` in one browser. There is no account or server submission.
- Four fixed steps with fixed skills and goals, all defined in code.
- XP and levels are cosmetic. Nothing unlocks.
- The downloaded card is drawn with Canvas text, so very long names shrink to fit.
- Clipboard API needs a secure context, with a prompt fallback otherwise.
- Reset clears everything. There is no undo.

## 🔮 Roadmap

- [x] Four-step wizard with validation and auto-save
- [x] XP, levels, confetti, copy summary
- [x] Downloadable profile card JPG
- [ ] More steps: avatar picker and weekly schedule
- [ ] Custom skill entry
- [ ] Shareable profile link encoding state in the URL
- [ ] Streak tracker tied to the chosen goal
- [ ] Submit to a real API endpoint

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 113 · Progres-Steps](../113-progress-steps/) · [Next Project ➡](../)
