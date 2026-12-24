# 🗺️ Progress Steps — Build Your Profile Quest

A gamified upgrade of the classic progress-steps project: instead of
empty circles, each step is a real form stage that builds your profile.

## ✨ Features

- 4 quest steps: 👤 About → 🛠️ Skills → 🎯 Goal → 🏆 Review
- Animated progress bar with % complete and ✓ checkmarks on finished steps
- Per-step validation — can't advance with an empty name, under 2 skills, or no goal
- Click a completed step to jump back and edit it
- Skill chips + goal cards rendered from JS data arrays
- Profile card generated on the final step, with Copy Summary button
- Auto-save to `localStorage` — refresh and resume where you left off
- Confetti on finish, dark mode, arrow-key navigation, responsive

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo root so
`../nav.css` and `../nav.js` resolve for previous/next navigation.

## ✏️ Customize

- Skills / goals / steps: edit the `SKILLS`, `GOALS`, `STEPS` arrays in `script.js`
- Colors: change the CSS variables in `:root` in `styles.css`

## 🛠 Tech

HTML5 · CSS variables + transitions · Vanilla JS · Canvas confetti · localStorage

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
