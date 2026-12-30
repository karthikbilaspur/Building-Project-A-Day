# 44 · Inspirational Quote Typer — Different Languages & Topics

An inspirational quote typer with a typewriter effect. Switch between **6 languages** and **6 topics**, change typing speed and theme, save favourites and copy quotes to share.

> Vanilla Web Project · 44 — part of the Building-Projects-A-Day / 100 Day 100 Websites challenge.

## ✨ Features

### 🌍 Different Languages

Every quote is available in all 6 languages:

- 🇬🇧 English
- 🇮🇳 Hindi · हिन्दी
- 🇮🇳 Tamil · தமிழ்
- 🇮🇳 Telugu · తెలుగు
- 🇪🇸 Spanish · Español
- 🇫🇷 French · Français

### 🎯 Different Topics

- 🔥 Motivation
- 🏆 Success
- 🌱 Life
- 🦉 Wisdom
- 😊 Happiness
- 🦁 Courage

### ⌨️ Typer Features

- Typewriter effect with blinking cursor
- Typing speed control: Slow, Normal, Fast or Instant
- 🔀 New Quote button — random quote from the selected topic
- ⌨️ Retype button to replay the typing animation
- 📋 Copy quote to clipboard for sharing
- ❤️ Favourite quotes with load and remove options
- ▶️ Auto Play mode — new quote every 6 seconds
- Topic dropdown **and** topic chips, kept in sync
- 5 colour themes: Purple Night, Ocean Blue, Sunset, Forest, Black & White
- Browse-all-quotes grid that updates with language and topic
- Press `Space` or `N` for the next quote
- Language, topic, theme, favourites and current quote saved in `localStorage`
- Responsive layout for desktop, tablet and mobile
- Previous / Next navigation using shared `nav.css` and `nav.js`

## 🛠️ Technologies Used

- HTML5
- CSS3 — CSS variables for themes, Grid, Flexbox, keyframe cursor blink
- Vanilla JavaScript
- Clipboard API
- `localStorage`

## 📂 Project Structure

```text
44-inspirational-quote-typer/
├── index.html
├── styles.css
├── script.js
└── README.md

🚀 How to Run
Keep index.html, styles.css and script.js in the same folder.
Open index.html in your browser.
No build step, server or installation is required.

✨ How to Use
Pick a language and a topic from the dropdowns.
Watch the quote type itself on screen.
Press New Quote or hit Space for another one.
Tap Favourite to save quotes you love.
Turn on Auto Play and sit back.
➕ Adding Your Own Quote
Add one object to the QUOTES array in script.js with a translation for every language:

JavaScript
{ id: 12, topic: "motivation", author: "Your Name",
  en: "Your quote in English.",
  hi: "हिन्दी में आपका उद्धरण।",
  ta: "தமிழில் உங்கள் மேற்கோள்.",
  te: "తెలుగులో మీ ఉల్లేఖనం.",
  es: "Tu cita en español.",
  fr: "Votre citation en français." }


All quotes are original demo lines written for this project, credited to "Demo Author". Translations are provided for learning and demo purposes.

👨‍💻 Author
V.Karthik — KarthikCodingSolutions

© 2026 V.Karthik. All Rights Reserved.
