# 🌊 Dynamic Scroll Experience

Full-screen sections that reveal on scroll, with a progress bar,
draggable custom scrollbar and lazy-loaded photo backgrounds.

## ✨ Features

- IntersectionObserver reveals — replaces scroll-event math + throttle
- Gradient progress bar with live `aria-valuenow`
- Draggable custom scrollbar — thumb height proportional to the
  visible page fraction, drag it to scroll
- Dot navigation with hover labels, highlights the active section
- 5 themed sections with glassmorphism cards (text stays readable
  over photos thanks to a dark overlay)
- Lazy-load backgrounds from picsum.photos (seeded per section),
  then 🔀 Shuffle for a new photo; "Load All" button in the toolbar
- Animated counters that count up when scrolled into view
- Scroll-snap toggle, back-to-top, arrow/Page/Home/End keys
  (without hijacking Space on buttons)
- Screen-reader announcements that actually fire, `.sr-only` defined,
  `prefers-reduced-motion` respected

## 🚀 Run

Open `index.html` (internet needed for background photos).
Keep the folder one level below the repo root so `../nav.css`
and `../nav.js` resolve for previous/next navigation.

## 🛠 Tech

HTML5 · CSS (glassmorphism, scroll-snap) · Vanilla JS
(IntersectionObserver, requestAnimationFrame, Pointer Events)

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
