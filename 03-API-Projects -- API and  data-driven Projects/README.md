# API & Data-Driven Projects

A collection of five browser-based projects built with HTML5, CSS3, and vanilla JavaScript. Together, these applications demonstrate practical front-end development concepts including third-party API integration, data rendering, search and filtering, browser storage, localization, interactive visualizations, accessibility, and responsive user interfaces.

The collection is part of the 122 Days · 122 Websites Challenge.
Table of Contents

- Projects
  - 74 — Reel: Movie Discovery
  - 75 — News Website
  - 76 — CurrenSee: Currency Converter
  - 77 — Multi Utility
  - 78 — Solar System Explorer
- Technology Stack
- Getting Started
- Project Structure
- Data, APIs, and Browser Storage
- Accessibility and Responsive Design
- License and Attribution
Projects
74 — Reel: Movie Discovery
A movie and television discovery application powered by The Movie Database (TMDB) API. Users can explore popular titles, search the catalogue, inspect title details, and maintain a personal watchlist.

Key features

- Browse popular movies and popular TV shows in separate sections.
- Load additional catalogue results through pagination.
- Search movies and TV shows with debounced requests.
- Open a details dialog containing a poster, release year, rating, and overview.
- Add or remove titles from a personal watchlist.
- View skeleton loading states while catalogue data is retrieved.
- Connect or disconnect a TMDB Read Access Token through the app's API settings.
- Responsive title grids and accessible interaction states.
Data and implementation
- Uses TMDB endpoints for popular movies, popular TV shows, multi-search, and configuration verification.
- Uses fetch() and AbortController to manage requests and cancel outdated searches.
- Stores the watchlist in localStorage (reel-watchlist).
- Stores the TMDB token in sessionStorage (reel-token), so it is cleared when the browser tab session ends.
- Builds API-driven text content with safe DOM text insertion.
External service: TMDB API documentation

Setup note: A TMDB API Read Access Token is required to load catalogue data. Create an account at TMDB, request API access, and enter the long Bearer token in the app's API settings. Do not enter a private server secret.
75 — News Website
A searchable and filterable news-reading interface with article bookmarks, reading statistics, theme switching, and an in-page article reader.

Key features

- Breaking-news ticker with a continuous scrolling effect.
- Featured “Most read” story on the default view.
- Search across article titles, descriptions, categories, and tags.
- Filter articles by category and saved status.
- Sort stories by newest, oldest, or most read.
- Bookmark and unbookmark articles from cards or the reader.
- Track reading counts and display estimated reading time.
- Light and dark themes, with the initial theme informed by the system preference.
- Article reader dialog and Load More pagination.
- Responsive navigation, back-to-top control, and footer sitemap.
- Contact form with client-side validation and a demo confirmation.
Data and implementation
- Article content is provided by a local data array in script.js; this project does not describe a live news API integration.
- Search input is debounced.
- Bookmarks are stored in localStorage under news-saved.
- Read counts are stored in localStorage under news-reads.
- Theme preference is stored under news-theme and applied through the document's data-theme attribute.
- The contact form is a front-end demonstration; no PHP service or back-end submission endpoint is included.
76 — CurrenSee: Currency Converter
A multilingual currency conversion tool that retrieves current exchange-rate data from the Frankfurter API and formats conversion results for the selected locale.

Key features

- Convert between 30 supported currencies.
- Retrieve live exchange rates without requiring an API key.
- Swap the source and target currencies.
- Copy conversion results.
- Use shortcuts for popular currency conversions.
- Format values with the browser's Intl.NumberFormat API.
- Review recent conversions with timestamps.
- Use the interface in English, Hindi (हिन्दी), Kannada (ಕನ್ನಡ), and Marathi (मराठी).
- Remember the selected language between visits.
Data and implementation
- Fetches exchange-rate information from the Frankfurter API.
- Uses browser locale-aware number formatting.
- Saves recent conversion history and language preference in localStorage.
External service: Frankfurter API

Network requirement: Internet access is required to retrieve live exchange rates.
77 — Multi Utility
A collection of everyday utilities in one interface, including converters, timestamp tools, text transformations, and generators.

Tools and features

- Unit Converter: Convert kilometres and miles, kilograms and pounds, Celsius and Fahrenheit, and megabytes and gigabytes.
- Timestamp Converter: Convert Unix timestamps in seconds or milliseconds into readable dates and ISO strings; convert dates back into timestamps.
- Live Timestamp: Display a current timestamp that updates every second, with a copy action.
- Text Tools: Count words and characters, and transform text to uppercase, lowercase, or title case.
- Generators: Generate passwords using crypto.getRandomValues and generate random numbers.
- Local History: Keep timestamped records of utility results, clear the history, and retain generated password entries in masked form.
- Localization: Interface instructions are available in English, Hindi (हिन्दी), Kannada (ಕನ್ನಡ), and Marathi (मराठी).
Data and implementation
- Runs its utility calculations in the browser.
- Uses the Web Crypto API's crypto.getRandomValues for password generation.
- Stores local history in localStorage.
- Works offline after the project files have been opened locally.
78 — Solar System Explorer
An interactive educational visualization where the planets orbit the Sun and users can select individual planets to explore their characteristics.

Key features

- Animated planetary orbits around the Sun.
- Pause and resume orbit animation.
- Adjust animation speed.
- Select planets by clicking them in the visualization or using the planet navigation bar.
- Explore planet details including distance from the Sun, year length, day length, number of moons, average temperature, and diameter.
- Expand and collapse additional planet descriptions.
- Open a related Wikipedia page for each planet.
- Starfield background and a responsive visualization stage.
- Keyboard-accessible planet controls and reduced-motion support.
Data and implementation
- Planet information and visualization parameters are defined locally in script.js.
- Orbit positions are animated with requestAnimationFrame.
- The visualization adjusts to window resizing.
- The project works offline; opening Wikipedia links requires internet access.
Visualization note: Planet sizes and orbital distances are stylized for visibility and are not to scale. The visualization is illustrative rather than a physically scaled model.
Technology Stack
Technology Role across the collection
HTML5 Semantic page structure, forms, dialogs, and interactive controls
CSS3 Layout, responsive styling, visual effects, themes, and animations
Vanilla JavaScript (ES6+) Application logic, DOM updates, event handling, data processing, and interaction
Fetch API Retrieving external data in the movie and currency projects
TMDB API Movie and television catalogue data
Frankfurter API Currency exchange-rate data
Web Storage Persisting user preferences, watchlists, bookmarks, history, and counters
Web Crypto API Secure random-value generation for passwords
Browser APIs Dialogs, animation frames, clipboard-related actions, date/number formatting, and media preferences
No front-end framework or build system is required. The projects use standard browser technologies and can be run as static websites.
Getting Started
Requirements
- A modern web browser with JavaScript enabled.
- A local static web server is recommended.
- Internet access for the features that retrieve data from external services:
  - Reel requires a valid TMDB Read Access Token and network access.
  - CurrenSee requires network access to retrieve exchange rates.
  - The News Website, Multi Utility, and Solar System Explorer use local project data for their main functionality.
Run the collection

1. Download or clone this repository.
2. Open the project directory.
3. Start a local server from the collection's parent directory:
python -m http.server 8000
4. Open the relevant project folder through the local server in your browser. For example:
<http://localhost:8000/74-movie-app/>
<http://localhost:8000/75-news-website/>
<http://localhost:8000/76-currency-converter/>
<http://localhost:8000/77-multi-utility/>
<http://localhost:8000/78-solar-system-explorer/>
You can also open an individual index.html file directly in a browser. Using a local server is generally preferable for consistent browser behavior.
TMDB configuration
Only Reel — Movie Discovery requires a user-provided API credential:
5. Register or sign in at themoviedb.org.
6. Request API access from your TMDB account settings.
7. Copy the API Read Access Token (Bearer token).
8. Open Reel, choose API settings, paste the token, and connect.
The app keeps the token in browser sessionStorage; it is not a substitute for secure server-side secret management.
Project Structure
API-and-Data-Driven-Projects/
├── 74-movie-app/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   ├── README.md
│   └── output-images/
│
├── 75-news-website/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   ├── README.md
│   └── output-images/
│
├── 76-currency-converter/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   ├── README.md
│   └── output-images/
│
├── 77-multi-utility/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   ├── README.md
│   └── output-images/
│
└── 78-solar-system-explorer/
    ├── index.html
    ├── styles.css
    ├── script.js
    ├── README.md
    └── output-images/
Each project is a self-contained front-end application with its own HTML, CSS, and JavaScript files. The original project pages also reference shared navigation assets at the collection's parent level (../../nav.css and ../../nav.js); keep those shared files in their expected location if they are part of the surrounding repository.
Data, APIs, and Browser Storage
The projects demonstrate different ways of working with application data:
Project Data source Browser persistence
Reel — Movie Discovery TMDB API Watchlist in localStorage; API token in sessionStorage
News Website Local JavaScript article data Bookmarks, read counts, and theme in localStorage
CurrenSee Frankfurter API Recent conversions and language preference in localStorage
Multi Utility Browser-based calculations and generated values Utility history in localStorage
Solar System Explorer Local JavaScript planet data No persistent user data is required for the documented core experience
This separation keeps the applications lightweight while demonstrating API consumption, local datasets, client-side state, and persistence.
Accessibility and Responsive Design
Across the collection, the interfaces use responsive layouts and browser-native interaction patterns. Implemented accessibility considerations include semantic page structure, keyboard-operable controls, visible interaction states, accessible labels and status announcements where applicable, and reduced-motion support in animation-heavy interfaces.

Specific examples include:

- Reel uses semantic landmarks, status announcements, accessible button states, and a native dialog.
- The News Website uses a native article-reader dialog and responsive navigation.
- The Solar System Explorer provides keyboard-accessible planet selection and respects prefers-reduced-motion.
License and Attribution
The project READMEs identify the projects as available under the MIT License. Refer to the repository's license file, if included, for the complete license text.
- TMDB: Movie and television metadata and images used by Reel are provided by The Movie Database. This product uses the TMDB API but is not endorsed or certified by TMDB.
- Frankfurter: CurrenSee retrieves exchange-rate data from the Frankfurter API.
- Wikipedia: Solar System Explorer links to Wikipedia for additional reading.
Project collection: Projects 74–78 of the 122 Days · 122 Websites Challenge.

Author: V. Karthik

© 2026 V. Karthik. All rights reserved.
