
# ↕ Dynamic Vertical Slider

Project 110 · Opposite-direction split slider

Text and image panels slide in opposite directions and always land as a matched pair. Autoplay, dots, progress, keyboard, swipe, and fullscreen. No frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[Font Awesome](https://img.shields.io/badge/Font_Awesome-528DD7?style=for-the-badge&logo=fontawesome&logoColor=white)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. A classic split-screen slider: the coloured text panel on the left moves one way, the photo panel on the right moves the other, and they meet in the middle as a matched pair.

The whole effect is two lines of transform maths. Everything else is controls, accessibility, and not trapping the user's scroll.

## ✨ Features

| Feature | Details |

|---|---|
| ↕ Opposite motion | Left and right panels translate in opposite directions |
| 🗂 Data-driven slides | Slides defined once in a JS array, both panels generated from it |
| ▶ Autoplay | Adjustable speed, pauses on hover, focus, and hidden tab |
| ⏸ Manual pause | Remembered across reloads, separate from hover pause |
| 🔘 Dots and progress | Jump to any slide, progress bar shows position |
| ⌨ Keyboard | Arrows, Home, and End, only while the slider is focused |
| 👆 Swipe | Vertical or horizontal, whichever axis moved further |
| 🖱 Shift + wheel | Wheel control without trapping normal page scroll |
| ⛶ Fullscreen | Toggle in and out, with a fallback message |
| 🌙 Dark / light theme | Remembered, namespaced storage key |
| 💾 Remembers position | Reload returns to the slide you left on |
| ♿ Accessible | Carousel roles, labelled dots, `aria-live` slide announcements |
| 🖼 Image fallback | Each photo sits on its slide colour if the image fails to load |
| 📱 Responsive | Panels stack vertically on mobile, alignment preserved |
| 🎞 Reduced motion | Autoplay off and transitions removed when the OS asks |

## 🛠 Tech Stack

- HTML5 Semantic markup, ARIA carousel pattern
- CSS3 Flexbox, transforms, custom properties, responsive, fullscreen
- Vanilla JavaScript Data-driven rendering, timers, touch events, `localStorage`
- Font Awesome Arrow icons, via CDN
- Unsplash Slide photography, via CDN

## 📁 Project Structure

```text
110-dynamic-vertical-slider/
├── index.html       # Slider shell, controls
├── styles.css       # Panels, actions, dots, progress, themes
├── script.js        # Slide data, rendering, autoplay, input handling
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/110-dynamic-vertical-slider
python -m http.server 8000
# visit http://localhost:8000
```

An internet connection is needed for the Unsplash photos and Font Awesome icons. Without it, slides still work on their background colours.

## 🎮 Usage

- Click the up / down arrows or the dots
- Click the slider, then use ↑ ↓ ← →, Home, and End
- Swipe up, down, left, or right on touch screens
- Hold Shift and scroll over the slider to change slides
- Pause autoplay, change its speed, or go fullscreen
- Toggle dark / light theme

## 🧠 How It Works

### The opposite-direction trick

Every slide is absolutely positioned inside its panel and offset by its distance from the active index:

```js
R.forEach((el, i) => el.style.transform = `translateY(${(i - idx) * 100}%)`);
L.forEach((el, i) => el.style.transform = `translateY(${(idx - i) * 100}%)`);
```

The signs are reversed, so the panels travel in opposite directions. Because the offsets are percentages of each slide's own height, nothing needs measuring in pixels. Resizing the window, or stacking the panels on mobile, keeps text and image paired automatically. A CSS transition on `transform` animates the whole thing.

### Data-driven slides

Slides live in one array:

```js
{ title, text, color, img }
```

Both panels and the dots are generated from it, so the two sides can never disagree on count or order. Adding a slide is one new object.

### Three reasons autoplay stops

Manual pause, mouse hover or keyboard focus, and a hidden tab are tracked separately. Autoplay only runs when all three are clear, so moving the mouse away never overrides a pause the user chose, and a background tab never advances slides unseen.

### Not trapping the user

Two common slider mistakes are avoided on purpose:

- Keyboard handlers are attached to the slider, not the window, so arrow keys still scroll the page everywhere else.
- Wheel only changes slides with Shift held. Hijacking every wheel event over a large slider makes the page feel stuck.

## ⚠️ Limitations

- Photos and icons load from CDNs. Offline, you get coloured panels and missing arrow glyphs.
- Images are CSS backgrounds, so there is no `srcset` responsive sizing or lazy loading.
- Wrapping from the last slide to the first animates backwards through every slide, rather than looping seamlessly with cloned slides.
- No drag-to-slide with live following. Swipe is detected on release.
- Slide content is fixed in code. There is no editor or CMS.
- Fullscreen support varies, especially on iOS Safari.

## 🔮 Roadmap

- [x] Opposite-direction panels with percentage transforms
- [x] Autoplay with speed control and smart pausing
- [x] Dots, progress, keyboard, swipe, Shift + wheel
- [x] Fullscreen, themes, remembered position
- [ ] Seamless infinite loop with cloned slides
- [ ] Drag with live follow and snap
- [ ] Ken Burns zoom on the active photo
- [ ] Thumbnail strip navigation
- [ ] Local images instead of CDN hotlinks

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 109 · Collaborative Whiteboard](../109-collaborative-whiteboard/) · [Next Project ➡](../)
