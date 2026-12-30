let chart;
const $ = id => document.getElementById(id);

async function weather(lat, lon, name) {
  $('status').textContent = 'Loading...';

  let d = await (await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&hourly=temperature_2m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
  )).json();

  $('status').textContent =
    `${name}: ${d.current.temperature_2m}°C Humidity ${d.current.relative_humidity_2m}% Wind ${d.current.wind_speed_10m}km/h`;

  $('cards').innerHTML = d.daily.time.map((t, i) =>
    `<div class=card><b>${t}</b><br>↑${d.daily.temperature_2m_max[i]}° ↓${d.daily.temperature_2m_min[i]}°</div>`
  ).join('');

  chart?.destroy();

  if (window.Chart) {
    chart = new Chart($('chart'), {
      type: 'line',
      data: {
        labels: d.hourly.time.slice(0, 24).map(t => t.slice(11)),
        datasets: [{
          label: '°C',
          data: d.hourly.temperature_2m.slice(0, 24)
        }]
      }
    });
  }
}

$('search').onclick = async () => {
  let d = await (await fetch(
    'https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent($('city').value)
  )).json();

  d.results
    ? weather(d.results[0].latitude, d.results[0].longitude, d.results[0].name)
    : $('status').textContent = 'City not found';
};

$('geo').onclick = () => navigator.geolocation.getCurrentPosition(
  p => weather(p.coords.latitude, p.coords.longitude, 'Your Location')
);

weather(15.85, 74.5, 'Belgaum');