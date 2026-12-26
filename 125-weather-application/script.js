const PROJECT_ID = "125";
const $ = (selector) => document.querySelector(selector);

const store = {
    get(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + key)) ?? fallback;
        } catch {
            return fallback;
        }
    },
    set(key, value) {
        localStorage.setItem(PROJECT_ID + ":" + key, JSON.stringify(value));
    },
};

const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));

/* WMO weather codes used by Open-Meteo */
const CONDITIONS = {
    0: ["☀️", "Clear sky"],
    1: ["🌤️", "Mainly clear"],
    2: ["⛅", "Partly cloudy"],
    3: ["☁️", "Overcast"],
    45: ["🌫️", "Fog"],
    48: ["🌫️", "Rime fog"],
    51: ["🌦️", "Light drizzle"],
    53: ["🌦️", "Drizzle"],
    55: ["🌦️", "Dense drizzle"],
    56: ["🌧️", "Freezing drizzle"],
    57: ["🌧️", "Freezing drizzle"],
    61: ["🌧️", "Light rain"],
    63: ["🌧️", "Rain"],
    65: ["🌧️", "Heavy rain"],
    66: ["🌧️", "Freezing rain"],
    67: ["🌧️", "Freezing rain"],
    71: ["🌨️", "Light snow"],
    73: ["🌨️", "Snow"],
    75: ["❄️", "Heavy snow"],
    77: ["🌨️", "Snow grains"],
    80: ["🌦️", "Light showers"],
    81: ["🌦️", "Showers"],
    82: ["⛈️", "Violent showers"],
    85: ["🌨️", "Snow showers"],
    86: ["🌨️", "Snow showers"],
    95: ["⛈️", "Thunderstorm"],
    96: ["⛈️", "Thunderstorm with hail"],
    99: ["⛈️", "Thunderstorm with hail"],
};

const condition = (code) => CONDITIONS[code] || ["🌡️", "Unknown"];

let unit = store.get("unit", "C"); // "C" or "F"
let lastData = null;               // kept so the unit toggle needs no refetch
let lastLabel = "";
let requestId = 0;                 // ignore stale responses

const temp = (celsius) =>
    unit === "C"
        ? `${Math.round(celsius)}°C`
        : `${Math.round((celsius * 9) / 5 + 32)}°F`;

const compass = (degrees) =>
    ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round(degrees / 45) % 8];

const timeOnly = (iso) => iso.slice(11, 16);

function setStatus(text, isError = false) {
    const box = $("#status");
    box.textContent = text;
    box.classList.toggle("error", isError);
}

function setBusy(busy) {
    $("#search").disabled = busy;
    $("#locate").disabled = busy;
}

/* [STRIPPED 66 bytes] */
/* Fetching                                                            */
/* [STRIPPED 66 bytes] */

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Request failed (${response.status}).`);
    return response.json();
}

async function loadWeather(latitude, longitude, label) {
    const id = ++requestId;
    setBusy(true);
    setStatus(`Loading weather for ${label}…`);

    try {
        const params = new URLSearchParams({
            latitude,
            longitude,
            current:
                "temperature_2m,relative_humidity_2m,apparent_temperature," +
                "weather_code,wind_speed_10m,wind_direction_10m,pressure_msl",
            hourly: "temperature_2m,weather_code,precipitation_probability",
            daily:
                "weather_code,temperature_2m_max,temperature_2m_min," +
                "precipitation_probability_max,sunrise,sunset,uv_index_max",
            timezone: "auto",
            forecast_days: 7,
        });

        const data = await fetchJson(
            `https://api.open-meteo.com/v1/forecast?${params}`
        );
        if (id !== requestId) return; // a newer search superseded this one

        lastData = data;
        lastLabel = label;
        store.set("lastPlace", { latitude, longitude, label });
        render();
        setStatus(`Weather for ${label} · updated ${data.current.time.replace("T", " ")} (${data.timezone}).`);
    } catch {
        if (id === requestId) {
            setStatus("Could not load weather. Check your internet connection and try again.", true);
        }
    } finally {
        if (id === requestId) setBusy(false);
    }
}

async function searchCity() {
    const query = $("#city").value.trim();
    if (!query) return setStatus("Enter a city name.", true);

    const id = ++requestId;
    setBusy(true);
    setStatus(`Finding “${query}”…`);
    $("#suggestions").innerHTML = "";

    try {
        const params = new URLSearchParams({
            name: query,
            count: 5,
            language: "en",
            format: "json",
        });
        const data = await fetchJson(
            `https://geocoding-api.open-meteo.com/v1/search?${params}`
        );
        if (id !== requestId) return;

        const results = data.results || [];
        if (!results.length) {
            setStatus(`No place found for “${query}”. Check the spelling.`, true);
            return;
        }

        const places = results.map((place) => ({
            latitude: place.latitude,
            longitude: place.longitude,
            label: [place.name, place.admin1, place.country].filter(Boolean).join(", "),
        }));

        if (places.length > 1) {
            $("#suggestions").innerHTML =
                `<span class="muted small">Did you mean:</span>` +
                places
                    .map(
                        (place, i) =>
                            `<button class="btn ghost" data-place="${i}">${esc(place.label)}</button>`
                    )
                    .join("");
            $("#suggestions").dataset.places = JSON.stringify(places);
        }

        rememberRecent(places[0]);
        await loadWeather(places[0].latitude, places[0].longitude, places[0].label);
    } catch {
        if (id === requestId) {
            setStatus("City search failed. Check your internet connection.", true);
        }
    } finally {
        if (id === requestId) setBusy(false);
    }
}

/* [STRIPPED 66 bytes] */
/* Rendering                                                           */
/* [STRIPPED 66 bytes] */

function render() {
    if (!lastData) return;
    const { current, hourly, daily } = lastData;
    const [icon, label] = condition(current.weather_code);

    const stats = [
        ["hero", `${icon} ${label}`, temp(current.temperature_2m)],
        ["", "Feels like", temp(current.apparent_temperature)],
        ["", "Humidity", `${current.relative_humidity_2m}%`],
        ["", "Wind", `${Math.round(current.wind_speed_10m)} km/h ${compass(current.wind_direction_10m)}`],
        ["", "Pressure", `${Math.round(current.pressure_msl)} hPa`],
        ["", "Location", lastLabel],
    ];

    $("#current").innerHTML = stats
        .map(
            ([cls, name, value]) =>
                `<div class="stat ${cls}"><span class="label">${esc(name)}</span><strong>${esc(value)}</strong></div>`
        )
        .join("");

    // Next 24 hours starting from the current hour
    const startIndex = Math.max(
        0,
        hourly.time.findIndex((time) => time >= current.time.slice(0, 13))
    );

    $("#hourly").innerHTML = hourly.time
        .slice(startIndex, startIndex + 24)
        .map((time, offset) => {
            const i = startIndex + offset;
            const [hourIcon] = condition(hourly.weather_code[i]);
            const rain = hourly.precipitation_probability?.[i];
            return `
        <div class="hour">
          <div class="muted small">${offset === 0 ? "Now" : timeOnly(time)}</div>
          <div class="icon">${hourIcon}</div>
          <strong>${temp(hourly.temperature_2m[i])}</strong>
          <div class="muted small">${rain == null ? "" : `💧 ${rain}%`}</div>
        </div>`;
        })
        .join("");

    $("#forecast").innerHTML = daily.time
        .map((date, i) => {
            const [dayIcon, dayLabel] = condition(daily.weather_code[i]);
            const dayName =
                i === 0
                    ? "Today"
                    : new Date(date + "T12:00").toLocaleDateString(undefined, { weekday: "short" });
            const rain = daily.precipitation_probability_max?.[i];

            return `
        <article class="card">
          <h3>${dayName}</h3>
          <div class="icon">${dayIcon}</div>
          <p>${esc(dayLabel)}</p>
          <p><strong>${temp(daily.temperature_2m_max[i])}</strong> / ${temp(daily.temperature_2m_min[i])}</p>
          <p class="muted small">${rain == null ? "" : `💧 ${rain}% · `}UV ${Math.round(daily.uv_index_max[i])}</p>
          <p class="muted small">🌅 ${timeOnly(daily.sunrise[i])} · 🌇 ${timeOnly(daily.sunset[i])}</p>
        </article>`;
        })
        .join("");
}

/* [STRIPPED 66 bytes] */
/* Recent searches                                                     */
/* [STRIPPED 66 bytes] */

function rememberRecent(place) {
    let recent = store.get("recent", []);
    recent = [place, ...recent.filter((item) => item.label !== place.label)].slice(0, 5);
    store.set("recent", recent);
    renderRecent();
}

function renderRecent() {
    const recent = store.get("recent", []);
    $("#recent").innerHTML = recent.length
        ? `<span class="muted small">Recent:</span>` +
        recent
            .map(
                (place, i) =>
                    `<button class="btn ghost" data-recent="${i}">${esc(place.label.split(",")[0])}</button>`
            )
            .join("")
        : "";
}

/* [STRIPPED 66 bytes] */
/* Controls                                                            */
/* [STRIPPED 66 bytes] */

$("#search").addEventListener("click", searchCity);
$("#city").addEventListener("keydown", (event) => {
    if (event.key === "Enter") searchCity();
});

$("#suggestions").addEventListener("click", (event) => {
    const button = event.target.closest("[data-place]");
    if (!button) return;
    const places = JSON.parse($("#suggestions").dataset.places || "[]");
    const place = places[Number(button.dataset.place)];
    if (!place) return;
    rememberRecent(place);
    loadWeather(place.latitude, place.longitude, place.label);
});

$("#recent").addEventListener("click", (event) => {
    const button = event.target.closest("[data-recent]");
    if (!button) return;
    const place = store.get("recent", [])[Number(button.dataset.recent)];
    if (place) loadWeather(place.latitude, place.longitude, place.label);
});

$("#locate").addEventListener("click", () => {
    if (!navigator.geolocation) {
        return setStatus("Geolocation is not supported by this browser.", true);
    }
    setStatus("Getting your location…");
    navigator.geolocation.getCurrentPosition(
        (position) =>
            loadWeather(position.coords.latitude, position.coords.longitude, "Your location"),
        () =>
            setStatus(
                "Location permission was denied. Search for a city instead. (Geolocation also needs HTTPS or localhost.)",
                true
            ),
        { timeout: 10000 }
    );
});

$("#unit").addEventListener("click", (event) => {
    unit = unit === "C" ? "F" : "C";
    event.target.textContent = "°" + unit;
    store.set("unit", unit);
    render(); // re-render from cached data, no new request
});

/* [STRIPPED 66 bytes] */
/* Initial load                                                        */
/* [STRIPPED 66 bytes] */

$("#unit").textContent = "°" + unit;
renderRecent();

const lastPlace = store.get("lastPlace", null);
if (lastPlace) {
    loadWeather(lastPlace.latitude, lastPlace.longitude, lastPlace.label);
}