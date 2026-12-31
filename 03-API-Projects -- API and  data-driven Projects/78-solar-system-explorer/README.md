# Solar System Explorer

An interactive educational solar system experience built with HTML, CSS, and vanilla JavaScript. Explore the eight planets, watch their stylised orbits around the Sun, and select a planet to view a collection of facts and an expanded description.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

## Features

- Animated solar system: View the eight planets moving along individual orbit paths around the Sun.
- Playback controls: Pause and resume orbital motion.
- Speed control: Adjust the animation speed with the range control.
- Planet selection: Select a planet from the orbital scene or the planet navigation bar.
- Planet information: View distance from the Sun, year length, day length, moon count, average temperature, and diameter.
- Expandable descriptions: Use Read more / Read less to show additional information.
- Reference links: Open the selected planet's Wikipedia page in a new tab.
- Responsive layout: The orbital stage recalculates its positions when the viewport is resized.
- Motion accessibility: The initial animation state respects the `prefers-reduced-motion` media preference.

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- `requestAnimationFrame` for animation
- `matchMedia` for reduced-motion preference detection
- Wikipedia links for further reading

No framework, API key, package installation, or build step is required. The core explorer works offline; Wikipedia links require an internet connection.

## Getting Started

1. Open the `78-solar-system-explorer` directory.
2. Open `index.html` in a modern browser, or start a local server:

```bash
python -m http.server 8000
```

3.Visit [http://localhost:8000](http://localhost:8000).
4.Select a planet from the orbital scene or the planet bar.
5.Adjust the speed or pause the orbits using the controls in the header.

## Planet Data

The application includes information for:

- Mercury
- Venus
- Earth
- Mars
- Jupiter
- Saturn
- Uranus
- Neptune

The displayed planet sizes and orbital distances are intentionally stylised to make the interface readable. They are not to scale and should not be used as a physical model of the solar system.

## Project Structure

```text
78-solar-system-explorer/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/
```

The project references shared navigation assets at `../../nav.css` and `../../nav.js` when run inside the complete parent repository.

## Accessibility

- Planet selection is available through native buttons.
- Controls expose accessible labels and state.
- The detail region uses live-region semantics to announce updated planet information.
- The animation starts paused when the user's system preference requests reduced motion.

## License

MIT License. See the repository's license file for the full license text.

Project 78 of the *122 Days · 122 Websites Challenge*.

© 2026 V.Karthik.
