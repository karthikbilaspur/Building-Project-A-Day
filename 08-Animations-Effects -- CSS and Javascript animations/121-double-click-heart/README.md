
# ❤ Double Click Heart

Project 121 · Double Tap to Like

An Instagram-style post where double-clicking the photo bursts a heart exactly where you tapped. Manual double-tap detection, so it works on mobile too. No frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

---

## 📖 About

Part of my Building-Projects-A-Day challenge, based on the classic Double Click Heart from 50 Projects in 50 Days, rebuilt as a fuller post card with comments, saving, themes and stats.

## ✨ Features

| Feature | Details |

|---|---|
| ❤ Double click / tap | Heart bursts at the exact tap position, with mini hearts |
| 📱 Manual detection | 300ms window and 60px distance, works where `dblclick` fails |
| 🔘 Action heart | Toggles like/unlike, double-click only likes |
| 🔖 Save button | Bookmark toggle with toast |
| 💬 Comments | Post your own, count updates live |
| 🖼 Four photos | Mountain, beach, forest, city, each with its own like count and caption |
| 🎨 Heart colours | White, red, orange, purple |
| 🏆 Milestones | Toasts at 10, 25, 50 and 100 double clicks |
| 📊 Stats | Double clicks, liked, total likes, comments |
| 🌙 Dark mode + A+ | Theme and larger text, both remembered |
| ☰ Sidebar | Section links, collapsible on mobile |
| 💾 Persistence | Likes, saves, comments, photo, theme all restored |
| ⌨ Keyboard | Focus the photo, press `Enter` or `Space` |

## 🛠 Tech Stack

- HTML5 Semantic article, form, ARIA pressed states
- CSS3 Keyframe heart burst, custom properties, dark theme variables
- Vanilla JavaScript Tap timing, DOM creation, `localStorage`
- Font Awesome 6.5.2 Heart, comment and bookmark icons (CDN)

## 📁 Project Structure

```text
121-double-click-heart/
├── index.html       # Header, sidebar, post card, stats
├── styles.css       # Post layout, heart animations, themes
├── script.js        # Tap detection, state, comments
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/121-double-click-heart
python -m http.server 8000
# visit http://localhost:8000
```

## 🎮 Usage

- Double click / double tap the photo to like it
- Tap the heart icon to like or unlike
- Bookmark to save, comment icon to jump to the comment box
- Switch photos and heart colours below the post
- Reset clears counts, likes, saves and comments

## 🧠 How It Works

### Why not `dblclick`?

The `dblclick` event is unreliable on touch devices and gives no control over timing. Instead, every click records its time and position:

```js
const near = Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 60;
if (now - lastTap.time < 300 && near) doubleLike(e.clientX, e.clientY);
```

The distance check stops two fast taps on opposite corners counting as a double tap.

### Heart at the tap point

```js
const rect = loveMe.getBoundingClientRect();
heart.style.left = (x - rect.left) + "px";
heart.style.top  = (y - rect.top) + "px";
```

Converting viewport coordinates into container coordinates puts the heart under your finger. Using `e.offsetX` instead breaks when the tap lands on a child element.

### Like vs double-like

Matching Instagram: double-clicking always likes and never unlikes, while the action heart toggles. The counter only ever moves by one, no matter how many times you double-click.

## ⚠️ Limitations

- Photos and icons load from Unsplash, pravatar and cdnjs, so they need internet.
- Comments exist only in your browser.
- One post, not a feed.
- State is stored per browser in `localStorage`.

## 🔮 Roadmap

- [x] Double-tap like with burst, comments, save, themes, stats
- [ ] Multiple posts in a scrolling feed
- [ ] Pinch to zoom the photo
- [ ] Heart trail following the cursor
- [ ] Animated like counter rolling up

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 120 · CSS Preloader](../120-css-preloader/) · [Next Project ➡](../)
