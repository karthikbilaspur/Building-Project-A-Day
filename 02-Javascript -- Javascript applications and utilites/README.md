# JavaScript — Applications and Utilities

A collection of **31 standalone JavaScript projects** exploring browser-based applications, useful utilities, interactive tools, and practical front-end patterns.

Built with **HTML, CSS, and vanilla JavaScript** — from small interface experiments to complete mini-applications, dashboards, editors, and productivity tools.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Projects](https://img.shields.io/badge/Projects-31-6C5CE7?style=for-the-badge)

---

## Overview

This repository brings together **31 independent JavaScript applications and utilities**, numbered **43–73**, from the *Building Projects a Day / 122 Days · 122 Websites Challenge*.

The collection covers practical browser features such as audio interaction, canvas drawing, calculators, form validation, timers, data tracking, image editing, API-powered applications, and local-storage-based tools.

Projects are organized into numbered folders. Each project has its own `index.html`, supporting CSS and JavaScript files, and an individual `README.md` with project-specific details.

## Project Gallery

### Audio, media & visual creativity

| # | Project | What it includes |

|---:|---|---|
| 43 | [Virtual Piano](./43-piano/) | Play piano notes with mouse, touch, or keyboard using the Web Audio API. Record a phrase, replay it, or listen to the built-in demo. |
| 48 | [Drawing App](./48-drawing-app/) | Canvas drawing with brush, eraser, shapes, fill, color and size controls, undo/redo, and PNG export. |
| 52 | [Gradient Generator](./52-gradient-generator/) | Generate linear, radial, and conic gradients; use presets, randomize colors, copy CSS, and export a PNG. |
| 63 | [Audio Visualizer](./63-audio-visualizer/) | Visualize uploaded audio or generated tones in bars, waveform, and circle modes using Web Audio API and Canvas. |
| 65 | [Image Filter Editor](./65-image-filter-editor/) | Upload and edit images with filter controls and presets, before/after comparison, rotate/flip, and PNG export. |
| 67 | [Infinite Scroll Gallery](./67-infinite-scroll-gallery/) | Paginated photo gallery with lazy loading, skeleton states, search, lightbox navigation, and retry handling. |

### Generators, calculators & browser utilities

| # | Project | What it includes |

|---:|---|---|
| 45 | [Dynamic Background Color](./45-dynamic-background-color/) | Explore solid colors, gradients, animated gradients, mesh blobs, presets, HSL controls, palette generation, and color history. |
| 46 | [Custom Range Slider](./46-custom-range/) | Customize a range slider's track, thumb, fill, bubble, and ticks; preview and copy the generated CSS. |
| 49 | [Event Keycodes](./49-event-keycodes/) | Inspect keyboard events, including key, code, keyCode, and modifiers; copy event JSON and review recent key history. |
| 51 | [Calculator Vanilla](./51-calculator-vanilla/) | Basic calculator with keypad, keyboard input, calculation history, and rounded results. |
| 59 | [Password Generator](./59-password-generator/) | Generate secure passwords with configurable length and character sets, ambiguity exclusion, strength feedback, and copy. |
| 62 | [Expression Calculator](./62-expression-calculator/) | Evaluate full expressions with DEG/RAD modes, functions, constants, implicit multiplication, factorial, keyboard support, and history. Uses a tokenizer/parser rather than `eval()`. |
| 69 | [Markdown Editor](./69-markdown-editor/) | Write Markdown with a live preview, editing toolbar, word count, and `.md` download. |

### Forms, interaction & interface components

| # | Project | What it includes |

|---:|---|---|
| 47 | [Drag and Drop](./47-drag-and-drop/) | Kanban board with To Do, In Progress, and Done columns; drag/reorder tasks, edit, delete, search, and view progress. |
| 50 | [Form Validation](./50-form-validation/) | Sign-up form with live field validation, password-strength feedback, show/hide password, and accessible error messages. |
| 68 | [Multi-Step Form](./68-multi-step-form/) | Four-step form for personal details, account, preferences, and review, with validation, progress, draft saving, and success summary. |

### Productivity, timers & personal tracking

| # | Project | What it includes |

|---:|---|---|
| 53 | [Incrementing Counter](./53-incrementing-counter/) | Animated statistic counters with easing, scroll-triggered animation, and configurable custom counters. |
| 54 | [Animated Countdown](./54-animated-countdown/) | Configurable countdown with an SVG progress ring, start/pause/reset, speed controls, and a custom completion message. |
| 55 | [Countdown Timer](./55-countdown-timer/) | Live date-and-time countdown with presets, start/stop/reset, validation, completion state, and local storage. |
| 57 | [Notes App](./57-notes-app/) | Create, edit, delete, pin, and search notes; saves automatically in local storage. |
| 58 | [Drink Water](./58-drink-water/) | Daily water-goal tracker with clickable glasses, progress and remaining amounts, adjustable goal, and daily reset. |
| 60 | [Pomodoro Timer](./60-pomodoro-timer/) | Focus and break cycles with adjustable durations, pause/reset/skip, session tracking, progress, and optional notifications. |
| 61 | [Project Starter](./61-project-starter/) | Reusable starter template with theme toggle, demo counter, and starter checklist; persistent state and CSS theme variables. |
| 64 | [Typing Speed Test](./64-typing-speed-test/) | Timed typing test with live character feedback, WPM, accuracy, results, and saved best scores by duration. |
| 72 | [Habit Tracker](./72-habit-tracker/) | Daily habit check-ins with streak tracking and local storage. |

### Data, APIs & everyday applications

| # | Project | What it includes |

|---:|---|---|
| 44 | [Inspirational Quote Typer](./44-inspirational-quote-typer/) | Typewriter-style inspirational quotes with six languages and topics, adjustable speed and theme, favourites, and copy. |
| 56 | [Language Translator](./56-language-translator/) | Translate text using the MyMemory API; includes 23 languages, language/text swap, copy, speech, character count, and error handling. |
| 66 | [Expense Tracker](./66-expense-tracker/) | Track income and expenses with add/edit/delete, search/filter, monthly summaries, a Chart.js category chart, and CSV export. |
| 70 | [Weather Dashboard](./70-weather-dashboard/) | Weather dashboard using Open-Meteo, with location search, geolocation, and Chart.js visualizations. No API key is noted in the project README. |
| 71 | [Recipe Finder](./71-recipe-finder/) | Search recipes with TheMealDB, view recipe details in a modal, and save favourites in local storage. |
| 73 | [Product Filter Store](./73-product-filter-store/) | Product listing with search, category filtering, sorting, and a cart saved in local storage. |

## Tech Stack

- **HTML5** — page structure and semantic markup.
- **CSS3** — responsive layouts, styling, transitions, and animations.
- **Vanilla JavaScript** — DOM interaction, application logic, browser APIs, and client-side state.
- **Web Audio API** — piano and audio visualization features.
- **Canvas API** — drawing, image editing, and visual rendering.
- **Chart.js** — charts in the expense tracker and weather dashboard.
- **Marked.js** — Markdown rendering in the Markdown editor.
- **External APIs** — MyMemory, Open-Meteo, and TheMealDB, among others.

Some projects load remote data, images, or libraries from external services/CDNs. An internet connection may be needed for those features.

## Getting Started

### 1. Download or clone the repository

If this folder is part of the larger project repository, clone that repository and move into this collection's directory. Otherwise, download and extract the ZIP archive.

```bash
cd "02-Javascript -- Javascript applications and utilites"
```

### 2. Open a project

Choose any numbered project folder and open its `index.html` file in your browser.

```text
43-piano/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/
```

For the smoothest development experience, open the folder in [Visual Studio Code](https://code.visualstudio.com/) and run the selected project with the Live Server extension.

You can also use a simple local static server:

```bash
cd 43-piano
npx serve .
```

> Note: Keep each project's files and asset folders together. Some projects use remote APIs or CDN libraries, and a few reference shared navigation files from the larger repository. Check the individual README for project-specific requirements.

## Repository Structure

```text
02-Javascript -- Javascript applications and utilites/
├── README.md
├── 43-piano/
├── 44-inspirational-quote-typer/
├── 45-dynamic-background-color/
├── 46-custom-range/
├── 47-drag-and-drop/
├── 48-drawing-app/
├── 49-event-keycodes/
├── 50-form-validation/
├── 51-calculator-vanilla/
├── 52-gradient-generator/
├── 53-incrementing-counter/
├── 54-animated-countdown/
├── 55-countdown-timer/
├── 56-language-translator/
├── 57-notes-app/
├── 58-drink-water/
├── 59-password-generator/
├── 60-pomodoro-timer/
├── 61-project-starter/
├── 62-expression-calculator/
├── 63-audio-visualizer/
├── 64-typing-speed-test/
├── 65-image-filter-editor/
├── 66-expense-tracker/
├── 67-infinite-scroll-gallery/
├── 68-multi-step-form/
├── 69-markdown-editor/
├── 70-weather-dashboard/
├── 71-recipe-finder/
├── 72-habit-tracker/
└── 73-product-filter-store/
```

Each project folder may contain:

- `index.html` — page markup.
- `styles.css` — styling and responsive behavior.
- `script.js` — interactive functionality.
- `output-images/` — screenshots or visual output, when available.
- `README.md` — project-specific documentation and instructions.

The exact files vary by project.

## What You Can Explore

- Interactive audio applications, piano keys, and audio visualizations.
- Color tools, gradient generation, custom sliders, and visual editors.
- Calculators, keyboard-event inspection, and password generation.
- Forms, validation, and multi-step user experiences.
- Notes, countdowns, focus sessions, and habit tracking.
- Image galleries, drawing tools, and image filtering.
- API-powered translation, weather, and recipe applications.
- Expense tracking and product filtering experiences.

## Learning Goals

These projects are useful for practicing:

1. Structuring browser applications with semantic HTML.
2. Creating responsive interfaces with modern CSS.
3. Handling user input and DOM events with JavaScript.
4. Working with browser APIs such as Canvas, Web Audio, and local storage.
5. Building reusable interface patterns and interactive components.
6. Fetching and displaying data from external APIs.
7. Managing application state, validation, and user feedback.
8. Exporting or downloading user-generated content.

## Project Documentation

Every project includes its own `README.md` where provided. Refer to those files for detailed feature lists, implementation notes, keyboard shortcuts, dependencies, and project-specific structure.

## Contributing

Suggestions, bug reports, and improvements are welcome.

1. Keep changes scoped to the relevant project folder.
2. Preserve each project's independent structure.
3. Test the project in a browser at desktop and mobile widths.
4. Update the relevant project README when changing features or setup instructions.
5. Include screenshots when they help explain a visual change.

## License

No collection-wide license is specified in this README. Check individual project assets and dependencies before reuse or redistribution, and add a repository-level `LICENSE` file if you intend to publish the collection under specific reuse terms.

---

Built to learn, experiment, and create — one JavaScript project at a time.
