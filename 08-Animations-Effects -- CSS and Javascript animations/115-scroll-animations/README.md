
# 🎞 Dynamic Scroll Experience

Project 115 · Scroll-Driven Storytelling

Five full-screen sections with reveal animations, a scroll progress bar, a draggable scrollbar, dot navigation, count-up stats, and lazy-loaded photo backgrounds. No frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](./index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. A scroll experience page: each section is a full screen, reveals as it arrives, and can swap its gradient for a real photo.

The interesting part is knowing where the user is without listening to every scroll event.

## ✨ Features

| Feature | Details |

|---|---|
| 🎞 Five full-screen sections | Welcome, Features, Stats, Gallery, Contact |
| ✨ Reveal animations | Glass cards fade and rise as sections arrive |
| 📊 Scroll progress bar | Gradient bar across the top |
| 🖱 Draggable scrollbar | Custom thumb sized to the visible fraction, click track to jump |
| ⚪ Dot navigation | Labelled dots showing the current section |
| 🏷 Section pill | `03 / 05 · Stats` always visible in the toolbar |
| 🔢 Count-up stats | Eased counters that run once, when first seen |
| 🖼 Lazy backgrounds | Seeded picsum photos per section, shuffle for a new one |
| 🖼 Load all | Fetch every background at once |
| 🧲 Scroll snap toggle | Optional snapping, remembered between visits |
| ⌨ Keyboard navigation | Arrow keys, Page Up/Down, Home, End |
| 🔗 Deep links | `#section-3` opens on that section, URL updates as you scroll |
| 📣 Screen reader announcements | Section changes announced via a live region |
| 🐢 Reduced motion | No smooth scroll, no reveal, counters jump to final |
| 📱 Responsive | Toolbar wraps, custom scrollbar hides on mobile |

## 🛠 Tech Stack

- HTML5 Semantic sections, progressbar role, live region
- CSS3 Scroll snap, backdrop blur, gradients, transitions
- Vanilla JavaScript IntersectionObserver, Pointer Events, `requestAnimationFrame`
- picsum.photos Seeded placeholder photography

## 📁 Project Structure

```text
115-dynamic-scroll-experience/
├── index.html       # Progress bar, dots, toolbar, five sections
├── styles.css       # Themes, glass cards, scrollbar, snap, responsive
├── script.js        # Observer, counters, lazy images, navigation
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/115-dynamic-scroll-experience
python -m http.server 8000
# visit http://localhost:8000
```

## 🎮 Usage

- Scroll, use the dots, or press ↑ / ↓
- Drag the scrollbar thumb on the right, or click its track
- Click Load Dynamic Background, then Shuffle for another photo
- Turn on Snap for section-by-section scrolling
- Share a link ending in `#section-3` to start at Stats

## 🧠 How It Works

### Which section is active

```js
new IntersectionObserver(handler, { rootMargin: "-45% 0px -45% 0px" });
```

Shrinking the root by 45% top and bottom leaves a thin band across the middle of the screen. Whichever section crosses that band is the active one. A visibility threshold like `0.55` looks simpler but never fires when a section is taller than the viewport, which happens on phones, leaving the dots stuck.

### Progress without jank

The scroll listener does no work itself. It schedules one `requestAnimationFrame` update and ignores further events until that frame runs, so the progress bar and thumb update at most once per frame.

### A scrollbar that is honest

The custom thumb is an overlay, and the native scrollbar is left alone. Hiding the real one removes it from keyboard and assistive users and breaks find-in-page expectations. The thumb height is the visible fraction of the page, and dragging maps pointer movement back to scroll position by the same ratio.

### Seeded images

`picsum.photos/seed/section-3/1920/1080` always returns the same photo, so a section keeps its identity across reloads. Shuffling appends a counter to the seed. The image is preloaded with an `Image` object and only applied on `onload`, so there is never a half-painted background, and a failed load leaves the gradient in place.

### Counters once

Counters are marked done before they animate, so scrolling away and back does not restart them. They use a cubic ease-out, fast at first and settling into the final number.

## ⚠️ Limitations

- Backgrounds come from picsum.photos and need internet. Offline, sections keep their gradients.
- Photos are 1920×1080, so loading all five is a few megabytes.
- Scroll snap is `proximity`, not `mandatory`, so tall content is never trapped.
- The custom scrollbar is mouse and touch only. Keyboard users use the native one and arrow keys.
- Section content is fixed in HTML. There is no CMS or routing beyond the hash.

## 🔮 Roadmap

- [x] Reveal animations, progress bar, dot navigation
- [x] Draggable scrollbar, counters, lazy seeded backgrounds
- [x] Deep links, snap toggle, reduced motion support
- [ ] Parallax background movement per section
- [ ] Auto-advance slideshow mode
- [ ] Per-section accent colour driving the progress bar
- [ ] Remember loaded backgrounds between visits

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 114 · Rotating Navigation](../114-rotating-navigation/) · [Next Project ➡](../)
