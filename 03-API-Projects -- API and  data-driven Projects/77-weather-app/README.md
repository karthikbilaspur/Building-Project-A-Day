# 🌤️ Weather App

A weather app that shows current conditions and a 5-day forecast for any city, with dark mode, themes, and unit settings. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- Search Any City - Worldwide geocoding, friendly error for invalid names
- Current Weather - Temperature, feels-like, condition, humidity, wind, pressure, rain chance
- 5-Day Forecast - Daily high/low, condition emoji, rain probability
- Quick City Chips - Bengaluru, Mysuru, Mumbai, Delhi, Chennai in one tap
- 📍 My Location - Browser geolocation support
- Current / Forecast Tabs - With active highlighting
- Settings - Dark mode, high contrast, °C/°F, 3 color themes (Ocean/Forest/Sunset)
- Remembered - Settings and last city saved in `localStorage`; auto-loads on open
- Loading Spinner and clear error messages
- Project Navigation - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5
- CSS3 (Grid, Flexbox, CSS Variables, Dark/High-Contrast modes)
- JavaScript (ES6+, Fetch API, async/await, Geolocation API)
- [Open-Meteo API](https://open-meteo.com) — free, no API key required
- Google Fonts (Montserrat)

> The original used OpenWeatherMap with an `api-key.js` import that crashed the script. Open-Meteo needs no key and no signup.

## 📁 Project Structure

weather-app/
├── index.html    # Search, tabs, weather display, settings panel
├── styles.css    # Cards, forecast grid, themes, dark/high-contrast
├── script.js     # Geocoding, weather fetch, rendering, settings
└── README.md     # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 Installation

1. Clone the repository
2. Open `index.html` in your browser, or use VS Code Live Server
3. That's it — no API key to configure. Bengaluru loads by default.

> Internet connection required for live weather data.

## 🎮 Usage

- Type a city and click Get Weather, or tap a quick-city chip
- Click 📍 to use your current location
- Switch between Current Weather and Weather Forecast tabs
- Open Settings to change theme/unit, then Save Settings

## 🌐 How It Works

Two API calls per search:

1. Geocoding:  city name → latitude/longitude
   [Open-Meteo Geocoding API](https://geocoding-api.open-meteo.com/v1/search?name=Bengaluru)

2. Forecast:   coordinates → current + daily weather
   [Open-Meteo Forecast API](https://api.open-meteo.com/v1/forecast?latitude=12.97&longitude=77.59&current=...)

Weather condition codes (WMO standard) are mapped to emoji + text in `describeWeather()`.

## 🔮 Future Improvements

- [ ] Hourly forecast chart
- [ ] Search suggestions dropdown while typing
- [ ] Favorite cities list
- [ ] Background that changes with weather condition
- [ ] Air quality index

## 📄 License

MIT License

## 🙏 Acknowledgments

Weather data by [Open-Meteo](https://open-meteo.com).

## 👨‍💻 Author

V. Karthik — Built as part of the 100 Days 100 Websites challenge.
