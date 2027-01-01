
# 🌀 Rotating Navigation

Project 114 · The Page That Swings Open

A rotating navigation menu that swings the whole page around its corner to reveal the links hiding underneath. Four working pages, angle control, theme colours, dark mode. No frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. This is the classic rotating navigation from the 50 Projects in 50 Days course, upgraded so the menu links actually go somewhere.

The whole effect is two transforms. Everything else is making it usable: keyboard access, deep links, and preferences that survive a reload.

## ✨ Features

| Feature | Details |

|---|---|
| 🌀 Rotating page | Container swings around its top-left corner |
| ⭕ Counter-rotating button | Circle rotates so the close icon swings into place |
| 📄 Four real pages | Home, About, Projects, Contact switch in place |
| 🔗 Deep links | `#about`, `#projects`, `#contact` open straight to that page |
| ↩ History support | Back and forward buttons move between pages |
| 📐 Angle slider | Rotation from 8° to 35°, remembered |
| 🎨 Theme swatches | Dark, blue, purple, pink revealed background |
| 🌙 Dark mode | Follows system preference first, then remembers |
| ✉ Contact form | Validation with field highlighting and a toast |
| ⌨ Keyboard | `Esc` closes, `M` toggles the menu |
| 🖱 Click to close | Clicking the rotated page closes it |
| ♿ Accessible | Hidden links leave the tab order, `aria-expanded`, `aria-current` |
| 🐢 Reduced motion | No rotation, menu becomes a plain panel |
| 📱 Responsive | Smaller circle and tighter menu on mobile |

## 🛠 Tech Stack

- HTML5 Semantic articles, form, navigation landmarks
- CSS3 Transforms, `transform-origin`, staggered transition delays, custom properties
- Vanilla JavaScript Page routing with the History API, `localStorage` preferences
- Font Awesome 6.5.2 Menu and page icons, via CDN

## 📁 Project Structure

```text
114-rotating-navigation/
├── index.html       # Circle button, four pages, controls, hidden nav
├── styles.css       # Rotation, staggered menu, themes, responsive
├── script.js        # Open/close, routing, preferences, form
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/114-rotating-navigation
python -m http.server 8000
# visit http://localhost:8000
```

## 🎮 Usage

- Click the hamburger in the top-left corner
- Pick Home, About, Projects or Contact
- Press `Esc` or `M`, or click the rotated page, to close
- Drag the Rotation slider and try the colour swatches
- Toggle Dark Mode, then reload: everything is remembered
- Share a link ending in `#projects` to open on that page

## 🧠 How It Works

### Two transforms

```css
.container { transform-origin: top left; transition: transform .5s; }
.container.show-nav { transform: rotate(var(--angle)); }
.container.show-nav .circle { transform: rotate(-70deg); }
```

The page rotates around its corner, which uncovers the dark background underneath. The nav was there all along, fixed at the bottom left, just covered. The circle counter-rotates so its close icon lands where your thumb expects it.

### Staggered menu

Each link starts translated off-screen by a different amount and slides in with an increasing `transition-delay`, so they arrive one after another along the diagonal the rotation creates.

### Hidden means unfocusable

A menu translated off-screen is still in the tab order, so keyboard users would tab into invisible links. Opening and closing toggles `tabindex` and `aria-hidden` on the links, and the same for the open and close buttons, so only what you can see is reachable.

### Scoped nav styles

The menu styles are scoped to `#main-nav`, not the bare `nav` element. A bare `nav` selector also styles the shared previous/next project navigation, which would fix it to the bottom of the screen in white text.

### Routing without a router

Pages are sections toggled by class. Clicking a link pushes `#page` into history, and a `hashchange` listener handles back, forward, and pasted links, so the URL always matches what is on screen.

## ⚠️ Limitations

- Pages are sections in one file, not separate documents. No per-page SEO or loading.
- The contact form is front-end only. Nothing is sent anywhere.
- Font Awesome and the dog photo load from CDNs, so they need internet.
- At large angles on short screens, the bottom of the rotated page can leave the viewport.
- Preferences are stored per browser in `localStorage`.

## 🔮 Roadmap

- [x] Rotating page with staggered menu
- [x] Four working pages with deep links and history
- [x] Angle slider, theme swatches, dark mode, all persisted
- [ ] Swipe gesture to open and close on touch devices
- [ ] Per-page accent colour that changes with the route
- [ ] Focus trap while the menu is open
- [ ] Real form submission to a form endpoint

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 113 · Progress Steps](../113-progress-steps/) · [Next Project ➡](../)
