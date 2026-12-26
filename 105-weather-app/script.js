// Open-Meteo API - free, NO api key required
const weatherForm = document.getElementById('weather-form');
const cityInput = document.getElementById('city-input');
const weatherDataDiv = document.getElementById('weather-data');
const weatherForecastDiv = document.getElementById('weather-forecast');
const errorMessageDiv = document.getElementById('error-message');
const loadingIndicatorDiv = document.getElementById('loading-indicator');
const currentBtn = document.getElementById('current-weather-btn');
const forecastBtn = document.getElementById('weather-forecast-btn');
const settingsBtn = document.getElementById('settings-btn');
const settingsSection = document.getElementById('settings-section');

let settings = JSON.parse(localStorage.getItem('weather-settings') ||
    '{"dark":false,"contrast":false,"unit":"celsius","theme":"blue"}');
let lastPlace = null; // { name, country, latitude, longitude }

// WMO weather codes -> emoji + text
function describeWeather(code) {
    const map = {
        0: ['☀️', 'Clear sky'], 1: ['🌤️', 'Mainly clear'], 2: ['⛅', 'Partly cloudy'],
        3: ['☁️', 'Overcast'], 45: ['🌫️', 'Fog'], 48: ['🌫️', 'Rime fog'],
        51: ['🌦️', 'Light drizzle'], 53: ['🌦️', 'Drizzle'], 55: ['🌦️', 'Dense drizzle'],
        61: ['🌧️', 'Light rain'], 63: ['🌧️', 'Rain'], 65: ['🌧️', 'Heavy rain'],
        66: ['🌧️', 'Freezing rain'], 67: ['🌧️', 'Freezing rain'],
        71: ['🌨️', 'Light snow'], 73: ['🌨️', 'Snow'], 75: ['❄️', 'Heavy snow'], 77: ['🌨️', 'Snow grains'],
        80: ['🌦️', 'Light showers'], 81: ['🌦️', 'Showers'], 82: ['⛈️', 'Violent showers'],
        85: ['🌨️', 'Snow showers'], 86: ['🌨️', 'Snow showers'],
        95: ['⛈️', 'Thunderstorm'], 96: ['⛈️', 'Thunderstorm with hail'], 99: ['⛈️', 'Thunderstorm with hail']
    };
    return map[code] || ['🌡️', 'Unknown'];
}

const unitSymbol = () => settings.unit === 'fahrenheit' ? '°F' : '°C';

async function geocodeCity(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Could not reach the weather service. Check your connection.');
    const data = await res.json();
    if (!data.results || !data.results.length) {
        throw new Error(`City "${city}" not found. Check the spelling and try again.`);
    }
    const r = data.results[0];
    return { name: r.name, country: r.country, latitude: r.latitude, longitude: r.longitude };
}

async function fetchWeather(place) {
    const params = new URLSearchParams({
        latitude: place.latitude,
        longitude: place.longitude,
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,pressure_msl',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
        temperature_unit: settings.unit,
        wind_speed_unit: 'kmh',
        timezone: 'auto',
        forecast_days: 6
    });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
    if (!res.ok) throw new Error('Weather service error. Please try again.');
    return res.json();
}

function displayWeatherData(place, data) {
    const c = data.current;
    const [emoji, condition] = describeWeather(c.weather_code);
    weatherDataDiv.innerHTML = `
        <div class="current-card">
            <div class="big-emoji">${emoji}</div>
            <h2>${place.name}, ${place.country}</h2>
            <p class="condition">${condition}</p>
            <div class="big-temp">${Math.round(c.temperature_2m)}${unitSymbol()}</div>
            <p class="feels">Feels like ${Math.round(c.apparent_temperature)}${unitSymbol()}</p>
            <div class="detail-grid">
                <div class="detail"><div class="icon">💧</div><div class="value">${c.relative_humidity_2m}%</div><div class="label">Humidity</div></div>
                <div class="detail"><div class="icon">💨</div><div class="value">${Math.round(c.wind_speed_10m)} km/h</div><div class="label">Wind Speed</div></div>
                <div class="detail"><div class="icon">🌡️</div><div class="value">${Math.round(data.daily.temperature_2m_max[0])}${unitSymbol()}</div><div class="label">Today's High</div></div>
                <div class="detail"><div class="icon">❄️</div><div class="value">${Math.round(data.daily.temperature_2m_min[0])}${unitSymbol()}</div><div class="label">Today's Low</div></div>
                <div class="detail"><div class="icon">☔</div><div class="value">${data.daily.precipitation_probability_max[0] ?? 0}%</div><div class="label">Rain Chance</div></div>
                <div class="detail"><div class="icon">🧭</div><div class="value">${Math.round(c.pressure_msl)} hPa</div><div class="label">Pressure</div></div>
            </div>
        </div>`;
}

function displayWeatherForecast(place, data) {
    const d = data.daily;
    const cards = d.time.slice(1).map((date, i) => {
        const idx = i + 1;
        const [emoji, condition] = describeWeather(d.weather_code[idx]);
        const day = new Date(date + 'T00:00:00')
            .toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
        return `
            <div class="forecast-day">
                <div class="day">${day}</div>
                <div class="emoji">${emoji}</div>
                <div class="cond">${condition}</div>
                <div class="temps">${Math.round(d.temperature_2m_max[idx])}° <span class="min">${Math.round(d.temperature_2m_min[idx])}°</span></div>
                <div class="rain">☔ ${d.precipitation_probability_max[idx] ?? 0}%</div>
            </div>`;
    }).join('');

    weatherForecastDiv.innerHTML = `
        <h2>5-Day Forecast — ${place.name}</h2>
        <div class="forecast-grid">${cards}</div>`;
}

async function loadWeather(place) {
    loadingIndicatorDiv.style.display = 'block';
    errorMessageDiv.textContent = '';
    try {
        const data = await fetchWeather(place);
        lastPlace = place;
        displayWeatherData(place, data);
        displayWeatherForecast(place, data);
        localStorage.setItem('weather-last-city', place.name);
    } catch (error) {
        errorMessageDiv.textContent = '⚠️ ' + error.message;
    } finally {
        loadingIndicatorDiv.style.display = 'none';
    }
}

weatherForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const city = cityInput.value.trim();
    if (!city) {
        errorMessageDiv.textContent = '⚠️ Please enter a city name.';
        return;
    }
    loadingIndicatorDiv.style.display = 'block';
    errorMessageDiv.textContent = '';
    try {
        const place = await geocodeCity(city);
        await loadWeather(place);
    } catch (error) {
        errorMessageDiv.textContent = '⚠️ ' + error.message;
        loadingIndicatorDiv.style.display = 'none';
    }
});

// Quick city chips
document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
        cityInput.value = chip.dataset.city;
        weatherForm.requestSubmit();
    });
});

// Use my location
document.getElementById('locate-btn').addEventListener('click', () => {
    if (!navigator.geolocation) {
        errorMessageDiv.textContent = '⚠️ Geolocation is not supported by your browser.';
        return;
    }
    loadingIndicatorDiv.style.display = 'block';
    navigator.geolocation.getCurrentPosition(
        (pos) => loadWeather({
            name: 'My Location', country: '',
            latitude: pos.coords.latitude, longitude: pos.coords.longitude
        }),
        () => {
            loadingIndicatorDiv.style.display = 'none';
            errorMessageDiv.textContent = '⚠️ Location permission denied. Search a city instead.';
        }
    );
});

// Tabs: Current / Forecast
function showTab(tab) {
    weatherDataDiv.style.display = tab === 'current' ? 'block' : 'none';
    weatherForecastDiv.style.display = tab === 'forecast' ? 'block' : 'none';
    currentBtn.classList.toggle('active', tab === 'current');
    forecastBtn.classList.toggle('active', tab === 'forecast');
}
currentBtn.addEventListener('click', (e) => { e.preventDefault(); showTab('current'); });
forecastBtn.addEventListener('click', (e) => { e.preventDefault(); showTab('forecast'); });

// Settings panel toggle
settingsBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const open = settingsSection.style.display === 'none';
    settingsSection.style.display = open ? 'block' : 'none';
    settingsBtn.setAttribute('aria-expanded', open);
    if (open) settingsSection.scrollIntoView({ behavior: 'smooth' });
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') settingsSection.style.display = 'none';
});

// Apply + save settings
function applySettings() {
    document.body.classList.toggle('dark-mode', settings.dark);
    document.body.classList.toggle('high-contrast-mode', settings.contrast);
    document.body.classList.remove('theme-green', 'theme-purple');
    if (settings.theme !== 'blue') document.body.classList.add('theme-' + settings.theme);

    document.getElementById('dark-mode-checkbox').checked = settings.dark;
    document.getElementById('high-contrast-checkbox').checked = settings.contrast;
    document.querySelector(`input[name="unit"][value="${settings.unit}"]`).checked = true;
    document.querySelector(`input[name="theme"][value="${settings.theme}"]`).checked = true;
}

document.getElementById('settings-form').addEventListener('submit', (e) => {
    e.preventDefault(); // the missing line that caused page reload
    const oldUnit = settings.unit;
    settings = {
        dark: document.getElementById('dark-mode-checkbox').checked,
        contrast: document.getElementById('high-contrast-checkbox').checked,
        unit: document.querySelector('input[name="unit"]:checked').value,
        theme: document.querySelector('input[name="theme"]:checked').value
    };
    localStorage.setItem('weather-settings', JSON.stringify(settings));
    applySettings();
    document.getElementById('settings-msg').textContent = '✅ Settings saved!';
    if (oldUnit !== settings.unit && lastPlace) loadWeather(lastPlace);
});

// Live preview for dark/contrast/theme
document.getElementById('dark-mode-checkbox').addEventListener('change', (e) =>
    document.body.classList.toggle('dark-mode', e.target.checked));
document.getElementById('high-contrast-checkbox').addEventListener('change', (e) =>
    document.body.classList.toggle('high-contrast-mode', e.target.checked));

applySettings();

// Load last searched city, or Bengaluru by default
cityInput.value = localStorage.getItem('weather-last-city') || 'Bengaluru';
weatherForm.requestSubmit();