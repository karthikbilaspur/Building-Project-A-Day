
# 💼 Karthik Coding Solutions

Project 122 · Agency Landing Page

A responsive agency landing page with sticky navigation, scroll progress, animated stats, services, testimonials and a working contact form. Vanilla JavaScript, no frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot here: ![Demo](output-images/demo.png) -->

</div>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. A framework-free recreation of a React component composition: the same sections a React app would split into components, built here with semantic HTML and one script.

## ✨ Features

| Feature | Details |

|---|---|
| 🧭 Sticky navigation | Mobile hamburger menu, closes on link tap |
| 📊 Scroll progress | Bar under the nav showing page progress |
| 🔗 Active link highlighting | Nav follows the section you're reading |
| 🦸 Hero | Gradient, glow, dual CTAs, animated stat counters |
| 🛠 Services | Four cards rendered from data, with pricing |
| 📩 Enquire buttons | Jump to contact with the service pre-selected |
| ⭐ Testimonials | Carousel with stars, dots, auto-advance, pause on hover |
| 👥 Split panels | Community and premium content CTAs with toasts |
| 📝 Contact form | Validation, inline errors, success message |
| 🌙 Dark mode | Remembered between visits |
| 🌊 Scroll reveal | Sections fade up via `IntersectionObserver` |
| 📱 Responsive | 4 columns, then 2, then 1 |
| 🐢 Reduced motion | No reveal, counters or auto-advance |

## 🛠 Tech Stack

- HTML5 Semantic sections, form with labels and autocomplete
- CSS3 Custom properties for theming, grid, sticky nav, transitions
- Vanilla JavaScript Data-rendered cards, carousel, observers, `localStorage`

## 📁 Project Structure

```text
122-karthik-coding-solutions/
├── index.html       # Nav, hero, about, services, testimonials, contact
├── styles.css       # Theme variables, layout, reveal animations
├── script.js        # Services, carousel, form, scroll effects
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/122-karthik-coding-solutions
python -m http.server 8000
# visit http://localhost:8000
```

## 🎮 Usage

- Scroll and watch the progress bar and active nav link
- Read testimonials with Previous/Next or the dots
- Click Enquire on a service to pre-fill the contact form
- Send the contact form and try invalid input to see validation
- Toggle 🌙 dark mode

## 🧠 How It Works

### Components without a framework

Services and testimonials are data arrays rendered by script, the same shape React props would take. Adding a fifth service is one object, and it appears in the grid and the contact dropdown automatically.

### Scroll work, throttled

The scroll handler only sets a flag and schedules one `requestAnimationFrame`, so progress and active-link updates run at most once per frame instead of on every scroll event.

### Observers, not scroll maths

Section reveals and stat counters use `IntersectionObserver`, which fires only when visibility changes. Each element is unobserved after triggering, so animations run once.

### Theming with variables

Dark mode flips a handful of custom properties on `body`. Every component already paints with those variables, so no component needs a dark variant of its own.

## ⚠️ Limitations

- Contact form is front-end only. Nothing is actually sent.
- Stats, prices and testimonials are placeholder content.
- Email link uses `hello@example.com`.
- Theme preference is stored per browser in `localStorage`.

## 🔮 Roadmap

- [x] Sticky nav, progress, services, testimonials, contact form, dark mode
- [ ] Portfolio / recent work section with filterable projects
- [ ] Pricing plans with monthly/yearly toggle
- [ ] FAQ accordion
- [ ] Real form endpoint

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 121 · Double Click Heart](../121-double-click-heart/) · [Next Project ➡](../)
