# 🗂️ Tabbed Demo

Accessible tabbed content rendered from a demo data object.

## ✨ Features

- 5 tabs: Overview (profile + stats), Projects, Skills,
  Timeline, FAQ — all rendered from one `DEMO_DATA` object
- Sliding underline indicator that tracks the active tab
- Keyboard support: ← → arrows, Home/End, roving tabindex,
  proper `role="tablist/tab/tabpanel"` + ARIA wiring
- Hash deep-linking: open with `#projects`, `#skills`…;
  switching tabs updates the URL without scrolling
- Projects tab: live search, category filter, sort by
  day/name, count badge on the tab
- Skills tab: bars animate in on first open
- FAQ tab: accordion, one answer open at a time
- Dark mode (saved), horizontally scrollable tab bar on mobile

## 🚀 Run

Open `index.html` — try `index.html#projects` too.
Keep the folder one level below the repo root so `../nav.css`
and `../nav.js` resolve for previous/next navigation.

## 🛠 Tech

HTML5 · CSS transitions · Vanilla JS

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
