const PROJECT_ID = "40";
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

/* Demo data — invented records, not real 【entity-NBA¦canonical_name=NBA】 standings */
const TEAMS = [
  { id: 0,  name: "【entity-Boston Celtics¦canonical_name=Boston Celtics】",        city: "Boston",       conference: "East", division: "Atlantic",  wins: 48, losses: 14, ppg: 118.4, oppPpg: 109.2, icon: "☘️", arena: "TD Garden (Demo)" },
  { id: 1,  name: "【entity-New York Knicks¦canonical_name=New York Knicks】",       city: "New York",     conference: "East", division: "Atlantic",  wins: 41, losses: 21, ppg: 114.1, oppPpg: 110.5, icon: "🗽", arena: "Madison Square Garden (Demo)" },
  { id: 2,  name: "【entity-Philadelphia 76ers¦canonical_name=Philadelphia 76ers】",    city: "Philadelphia", conference: "East", division: "Atlantic",  wins: 36, losses: 26, ppg: 113.8, oppPpg: 112.1, icon: "🔔", arena: "Wells Fargo Center (Demo)" },
  { id: 3,  name: "【entity-Milwaukee Bucks¦canonical_name=Milwaukee Bucks】",       city: "Milwaukee",    conference: "East", division: "Central",   wins: 40, losses: 22, ppg: 117.2, oppPpg: 113.4, icon: "🦌", arena: "Fiserv Forum (Demo)" },
  { id: 4,  name: "【entity-Cleveland Cavaliers¦canonical_name=Cleveland Cavaliers】",   city: "Cleveland",    conference: "East", division: "Central",   wins: 44, losses: 18, ppg: 115.6, oppPpg: 108.7, icon: "⚔️", arena: "Rocket Arena (Demo)" },
  { id: 5,  name: "【entity-Chicago Bulls¦canonical_name=Chicago Bulls】",         city: "Chicago",      conference: "East", division: "Central",   wins: 29, losses: 33, ppg: 112.3, oppPpg: 115.9, icon: "🐂", arena: "United Center (Demo)" },
  { id: 6,  name: "【entity-Miami Heat¦canonical_name=Miami Heat】",            city: "Miami",        conference: "East", division: "Southeast", wins: 35, losses: 27, ppg: 111.9, oppPpg: 110.8, icon: "🔥", arena: "Kaseya Center (Demo)" },
  { id: 7,  name: "【entity-Orlando Magic¦canonical_name=Orlando Magic】",         city: "Orlando",      conference: "East", division: "Southeast", wins: 38, losses: 24, ppg: 112.7, oppPpg: 109.9, icon: "✨", arena: "Kia Center (Demo)" },
  { id: 8,  name: "【entity-Atlanta Hawks¦canonical_name=Atlanta Hawks】",         city: "Atlanta",      conference: "East", division: "Southeast", wins: 31, losses: 31, ppg: 118.9, oppPpg: 119.4, icon: "🦅", arena: "State Farm Arena (Demo)" },
  { id: 9,  name: "Los Angeles 【entity-Lakers¦canonical_name=Lakers】",    city: "Los Angeles",  conference: "West", division: "Pacific",   wins: 39, losses: 23, ppg: 116.3, oppPpg: 113.1, icon: "💜", arena: "Crypto.com Arena (Demo)" },
  { id: 10, name: "【entity-Golden State Warriors¦canonical_name=Golden State Warriors】", city: "San Francisco",conference: "West", division: "Pacific",   wins: 37, losses: 25, ppg: 117.8, oppPpg: 114.6, icon: "🌉", arena: "Chase Center (Demo)" },
  { id: 11, name: "【entity-Phoenix Suns¦canonical_name=Phoenix Suns】",          city: "Phoenix",      conference: "West", division: "Pacific",   wins: 34, losses: 28, ppg: 115.2, oppPpg: 114.0, icon: "☀️", arena: "Footprint Center (Demo)" },
  { id: 12, name: "【entity-Denver Nuggets¦canonical_name=Denver Nuggets】",        city: "Denver",       conference: "West", division: "Northwest", wins: 45, losses: 17, ppg: 116.9, oppPpg: 110.3, icon: "⛏️", arena: "Ball Arena (Demo)" },
  { id: 13, name: "【entity-Oklahoma City Thunder¦canonical_name=Oklahoma City Thunder】", city: "Oklahoma City",conference: "West", division: "Northwest", wins: 47, losses: 15, ppg: 119.1, oppPpg: 108.4, icon: "⚡", arena: "Paycom Center (Demo)" },
  { id: 14, name: "【entity-Minnesota Timberwolves¦canonical_name=Minnesota Timberwolves】",city: "Minneapolis",  conference: "West", division: "Northwest", wins: 42, losses: 20, ppg: 113.5, oppPpg: 107.9, icon: "🐺", arena: "Target Center (Demo)" },
  { id: 15, name: "【entity-Dallas Mavericks¦canonical_name=Dallas Mavericks】",      city: "Dallas",       conference: "West", division: "Southwest", wins: 38, losses: 24, ppg: 117.4, oppPpg: 114.8, icon: "🐴", arena: "American Airlines Center (Demo)" },
  { id: 16, name: "【entity-Houston Rockets¦canonical_name=Houston Rockets】",       city: "Houston",      conference: "West", division: "Southwest", wins: 40, losses: 22, ppg: 114.8, oppPpg: 111.6, icon: "🚀", arena: "Toyota Center (Demo)" },
  { id: 17, name: "【entity-San Antonio Spurs¦canonical_name=San Antonio Spurs】",     city: "San Antonio",  conference: "West", division: "Southwest", wins: 27, losses: 35, ppg: 111.4, oppPpg: 116.2, icon: "🤠", arena: "Frost Bank Center (Demo)" },
];

const PLAYERS = [
  { id: 0,  name: "【entity-Jayson Tatum¦canonical_name=Jayson Tatum】",       team: "【entity-Boston Celtics¦canonical_name=Boston Celtics】",        position: "Forward", ppg: 27.4, rpg: 8.6,  apg: 5.1,  spg: 1.1, bpg: 0.6 },
  { id: 1,  name: "【entity-Jalen Brunson¦canonical_name=Jalen Brunson】",      team: "【entity-New York Knicks¦canonical_name=New York Knicks】",       position: "Guard",   ppg: 28.1, rpg: 3.8,  apg: 7.4,  spg: 0.9, bpg: 0.2 },
  { id: 2,  name: "【entity-Giannis Antetokounmpo¦canonical_name=Giannis Antetokounmpo】", team: "【entity-Milwaukee Bucks¦canonical_name=Milwaukee Bucks】",    position: "Forward", ppg: 30.6, rpg: 11.8, apg: 6.2,  spg: 1.2, bpg: 1.4 },
  { id: 3,  name: "【entity-Donovan Mitchell¦canonical_name=Donovan Mitchell】",   team: "【entity-Cleveland Cavaliers¦canonical_name=Cleveland Cavaliers】",   position: "Guard",   ppg: 26.8, rpg: 4.6,  apg: 6.1,  spg: 1.8, bpg: 0.5 },
  { id: 4,  name: "【entity-LeBron James¦canonical_name=LeBron James】",       team: "【entity-Los Angeles Lakers¦canonical_name=Los Angeles Lakers】",    position: "Forward", ppg: 25.9, rpg: 7.8,  apg: 8.3,  spg: 1.3, bpg: 0.7 },
  { id: 5,  name: "【entity-Stephen Curry¦canonical_name=Stephen Curry】",      team: "【entity-Golden State Warriors¦canonical_name=Golden State Warriors】", position: "Guard",   ppg: 28.7, rpg: 4.9,  apg: 6.4,  spg: 1.5, bpg: 0.4 },
  { id: 6,  name: "【entity-Nikola Jokic¦canonical_name=Nikola Jokic】",       team: "【entity-Denver Nuggets¦canonical_name=Denver Nuggets】",        position: "Center",  ppg: 29.3, rpg: 12.7, apg: 9.8,  spg: 1.4, bpg: 0.9 },
  { id: 7,  name: "【entity-Shai Gilgeous-Alexander¦canonical_name=Shai Gilgeous-Alexander】", team: "【entity-Oklahoma City Thunder¦canonical_name=Oklahoma City Thunder】", position: "Guard", ppg: 31.2, rpg: 5.6, apg: 6.8, spg: 2.1, bpg: 0.9 },
  { id: 8,  name: "【entity-Anthony Edwards¦canonical_name=Anthony Edwards】",    team: "【entity-Minnesota Timberwolves¦canonical_name=Minnesota Timberwolves】",position: "Guard",   ppg: 27.9, rpg: 5.8,  apg: 5.4,  spg: 1.4, bpg: 0.8 },
  { id: 9,  name: "Luka Doncic",        team: "【entity-Dallas Mavericks¦canonical_name=Dallas Mavericks】",      position: "Guard",   ppg: 30.1, rpg: 9.2,  apg: 9.5,  spg: 1.5, bpg: 0.6 },
  { id: 10, name: "【entity-Victor Wembanyama¦canonical_name=Victor Wembanyama】",  team: "【entity-San Antonio Spurs¦canonical_name=San Antonio Spurs】",     position: "Center",  ppg: 24.6, rpg: 11.1, apg: 3.9,  spg: 1.2, bpg: 3.6 },
  { id: 11, name: "【entity-Joel Embiid¦canonical_name=Joel Embiid】",        team: "【entity-Philadelphia 76ers¦canonical_name=Philadelphia 76ers】",    position: "Center",  ppg: 29.8, rpg: 10.9, apg: 4.2,  spg: 1.0, bpg: 1.8 },
];

const GAMES = {
  today: [
    { home: "【entity-Boston Celtics¦canonical_name=Boston Celtics】", away: "【entity-New York Knicks¦canonical_name=New York Knicks】", homeScore: 112, awayScore: 104, status: "Final" },
    { home: "【entity-Los Angeles Lakers¦canonical_name=Los Angeles Lakers】", away: "【entity-Golden State Warriors¦canonical_name=Golden State Warriors】", homeScore: 118, awayScore: 121, status: "Final" },
    { home: "【entity-Denver Nuggets¦canonical_name=Denver Nuggets】", away: "【entity-Phoenix Suns¦canonical_name=Phoenix Suns】", homeScore: 0, awayScore: 0, status: "8:00 PM" },
  ],
  yesterday: [
    { home: "【entity-Miami Heat¦canonical_name=Miami Heat】", away: "【entity-Chicago Bulls¦canonical_name=Chicago Bulls】", homeScore: 105, awayScore: 99, status: "Final" },
    { home: "【entity-Dallas Mavericks¦canonical_name=Dallas Mavericks】", away: "【entity-Houston Rockets¦canonical_name=Houston Rockets】", homeScore: 116, awayScore: 110, status: "Final" },
    { home: "【entity-Milwaukee Bucks¦canonical_name=Milwaukee Bucks】", away: "Cleveland Cavaliers", homeScore: 108, awayScore: 114, status: "Final" },
  ],
  tomorrow: [
    { home: "Oklahoma City Thunder", away: "Minnesota Timberwolves", homeScore: 0, awayScore: 0, status: "7:30 PM" },
    { home: "Atlanta Hawks", away: "Orlando Magic", homeScore: 0, awayScore: 0, status: "7:00 PM" },
    { home: "San Antonio Spurs", away: "【entity-Philadelphia 76ers¦canonical_name=Philadelphia 76ers】", homeScore: 0, awayScore: 0, status: "8:30 PM" },
  ],
};

const STAT_LABELS = {
  ppg: "Points Per Game",
  rpg: "Rebounds Per Game",
  apg: "Assists Per Game",
  spg: "Steals Per Game",
  bpg: "Blocks Per Game",
};

let favourites = store.get("favourites", []);
let selectedTeamId = store.get("selectedTeam", 9);
let showFavouritesOnly = false;

favourites = favourites.filter((id) => TEAMS.some((team) => team.id === id));
if (!TEAMS.some((team) => team.id === selectedTeamId)) selectedTeamId = 0;

const winPct = (team) => team.wins / (team.wins + team.losses);

/* ---------------- Fill dropdowns ---------------- */

function fillDivisionDropdown() {
  const conference = $("#conference-select").value;
  const divisions = [...new Set(
    TEAMS
      .filter((team) => conference === "all" || team.conference === conference)
      .map((team) => team.division)
  )];

  $("#division-select").innerHTML =
    `<option value="all">All Divisions</option>` +
    divisions.map((division) => `<option>${esc(division)}</option>`).join("");
}

function fillTeamDropdown() {
  $("#team-select").innerHTML = TEAMS.map(
    (team) => `<option value="${team.id}">${team.icon} ${esc(team.name)}</option>`
  ).join("");
  $("#team-select").value = selectedTeamId;
}

function fillPlayerDropdowns() {
  const position = $("#position-select").value;
  const list = PLAYERS.filter(
    (player) => position === "all" || player.position === position
  );

  const options = list.map(
    (player) => `<option value="${player.id}">${esc(player.name)} · ${esc(player.position)}</option>`
  ).join("");

  const previousOne = $("#player-one").value;
  const previousTwo = $("#player-two").value;

  $("#player-one").innerHTML = options;
  $("#player-two").innerHTML = options;

  $("#player-one").value = list.some((p) => p.id == previousOne) ? previousOne : list[0].id;
  $("#player-two").value = list.some((p) => p.id == previousTwo)
    ? previousTwo
    : (list[1] || list[0]).id;
}

/* ---------------- Stats ---------------- */

function renderStats() {
  const season = $("#season-select").selectedOptions[0].textContent;
  const bestTeam = [...TEAMS].sort((a, b) => b.wins - a.wins)[0];
  const topScorer = [...PLAYERS].sort((a, b) => b.ppg - a.ppg)[0];

  $("#stats").innerHTML = `
    <div class="stat"><b>${TEAMS.length}</b><span>Demo Teams</span></div>
    <div class="stat"><b>${PLAYERS.length}</b><span>Star Players</span></div>
    <div class="stat"><b>${esc(bestTeam.city)}</b><span>Best Record · ${bestTeam.wins}–${bestTeam.losses}</span></div>
    <div class="stat"><b>${topScorer.ppg}</b><span>Top PPG · ${esc(topScorer.name.split(" ").pop())}</span></div>`;

  $("#fav-count").textContent = favourites.length;
  document.title = `Demo NBA Website · ${season} | Project 40`;
}

/* ---------------- Team detail ---------------- */

function renderTeamDetail() {
  const team = TEAMS.find((item) => item.id === selectedTeamId);
  const isFav = favourites.includes(team.id);
  const star = PLAYERS.find((player) => player.team === team.name);

  $("#team-detail").innerHTML = `
    <div class="team-hero">
      <div class="logo">${team.icon}</div>
      <div>
        <span class="badge ${team.conference.toLowerCase()}">${team.conference}ern Conference · ${esc(team.division)}</span>
        <h2>${esc(team.name)}</h2>
        <p>📍 ${esc(team.city)} · 🏟️ ${esc(team.arena)}</p>
        <p>${star ? `⭐ Star player: <strong>${esc(star.name)}</strong> · ${star.ppg} PPG` : "⭐ Star player data coming soon (demo)"}</p>
      </div>
    </div>
    <div class="mini-stats">
      <div class="mini-stat"><b>${team.wins}–${team.losses}</b><span>Record</span></div>
      <div class="mini-stat"><b>${(winPct(team) * 100).toFixed(1)}%</b><span>Win %</span></div>
      <div class="mini-stat"><b>${team.ppg}</b><span>Points / Game</span></div>
      <div class="mini-stat"><b>${team.oppPpg}</b><span>Opp. Points / Game</span></div>
      <div class="mini-stat"><b>${(team.ppg - team.oppPpg > 0 ? "+" : "") + (team.ppg - team.oppPpg).toFixed(1)}</b><span>Point Difference</span></div>
    </div>
    <div style="margin-top:18px;max-width:280px">
      <button class="btn ${isFav ? "fav" : ""}" id="detail-fav-btn" style="width:100%">
        ${isFav ? "⭐ Favourite Team" : "☆ Add to Favourites"}
      </button>
    </div>`;

  $("#detail-fav-btn").addEventListener("click", () => toggleFavourite(team.id));
}

function toggleFavourite(id) {
  favourites = favourites.includes(id)
    ? favourites.filter((favId) => favId !== id)
    : [...favourites, id];
  store.set("favourites", favourites);
  render();
}

/* ---------------- Teams ---------------- */

function visibleTeams() {
  const query = $("#search").value.trim().toLowerCase();
  const conference = $("#conference-select").value;
  const division = $("#division-select").value;
  const sort = $("#sort-select").value;

  const list = TEAMS.filter(
    (team) =>
      (team.name + " " + team.city + " " + team.division).toLowerCase().includes(query) &&
      (conference === "all" || team.conference === conference) &&
      (division === "all" || team.division === division) &&
      (!showFavouritesOnly || favourites.includes(team.id))
  );

  const sorters = {
    wins: (a, b) => b.wins - a.wins,
    winpct: (a, b) => winPct(b) - winPct(a),
    ppg: (a, b) => b.ppg - a.ppg,
    defense: (a, b) => a.oppPpg - b.oppPpg,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return list.sort(sorters[sort]);
}

function renderTeams() {
  const list = visibleTeams();
  $("#result-count").textContent =
    `${list.length} of ${TEAMS.length} teams` +
    (showFavouritesOnly ? " · showing favourites only" : "") +
    " · Click a team card to view it above";

  $("#team-list").innerHTML = list.length
    ? list.map((team, index) => `
        <article class="card ${team.id === selectedTeamId ? "selected" : ""}" data-team="${team.id}">
          <div class="product-art">${team.icon}</div>
          <div class="row between">
            <span class="badge ${team.conference.toLowerCase()}">${team.conference} · ${esc(team.division)}</span>
            <strong>#${index + 1}</strong>
          </div>
          <h3>${esc(team.name)} ${favourites.includes(team.id) ? "⭐" : ""}</h3>
          <p class="record">${team.wins}–${team.losses}
            <span class="muted small">(${(winPct(team) * 100).toFixed(1)}%)</span>
          </p>
          <p class="muted small">🏀 ${team.ppg} PPG · 🛡️ ${team.oppPpg} Opp PPG</p>
          <p class="muted small">📍 ${esc(team.city)}</p>
        </article>`).join("")
    : `<div class="empty">No matching teams. Try a different dropdown combination.</div>`;
}

/* ---------------- Stat leaders ---------------- */

function renderLeaders() {
  const stat = $("#stat-select").value;
  const leaders = [...PLAYERS].sort((a, b) => b[stat] - a[stat]).slice(0, 5);

  $("#leaders-title").textContent = `📊 Stat Leaders — ${STAT_LABELS[stat]}`;
  $("#leaders-list").innerHTML = leaders.map((player, index) => `
    <div class="leader-line">
      <span>
        <span class="rank">${index + 1}</span>
        <strong>${esc(player.name)}</strong>
        <span class="muted small">${esc(player.team)} · ${esc(player.position)}</span>
      </span>
      <span class="leader-value">${player[stat]}</span>
    </div>`).join("");
}

/* ---------------- Player comparison ---------------- */

function renderCompare() {
  const one = PLAYERS.find((player) => player.id == $("#player-one").value);
  const two = PLAYERS.find((player) => player.id == $("#player-two").value);
  if (!one || !two) return;

  const rows = [
    ["Team", one.team, two.team, null],
    ["Position", one.position, two.position, null],
    ["Points / Game", one.ppg, two.ppg, "max"],
    ["Rebounds / Game", one.rpg, two.rpg, "max"],
    ["Assists / Game", one.apg, two.apg, "max"],
    ["Steals / Game", one.spg, two.spg, "max"],
    ["Blocks / Game", one.bpg, two.bpg, "max"],
  ];

  $("#compare-wrap").innerHTML = `
    <table>
      <tr><th>Stat</th><th>🏀 ${esc(one.name)}</th><th>🏀 ${esc(two.name)}</th></tr>
      ${rows.map(([label, valueOne, valueTwo, type]) => `
        <tr>
          <td>${label}</td>
          <td class="${type && valueOne > valueTwo ? "best" : ""}">${esc(valueOne)}</td>
          <td class="${type && valueTwo > valueOne ? "best" : ""}">${esc(valueTwo)}</td>
        </tr>`).join("")}
    </table>`;
}

/* ---------------- Games ---------------- */

function renderGames() {
  const day = $("#gameday-select").value;
  $("#games-list").innerHTML = GAMES[day].map((game) => {
    const played = game.status === "Final";
    const homeWon = played && game.homeScore > game.awayScore;
    return `
    <div class="game-line">
      <span>
        <strong>${esc(game.away)}</strong> at <strong>${esc(game.home)}</strong>
      </span>
      <span class="row">
        ${played
          ? `<strong>${game.awayScore} – ${game.homeScore}</strong>
             <span class="badge">${homeWon ? esc(game.home.split(" ").pop()) : esc(game.away.split(" ").pop())} won</span>`
          : `<span class="badge">🕒 ${esc(game.status)}</span>`}
      </span>
    </div>`;
  }).join("");
}

function render() {
  renderStats();
  renderTeamDetail();
  renderTeams();
  renderLeaders();
  renderCompare();
  renderGames();
  store.set("selectedTeam", selectedTeamId);
}

/* ---------------- Dropdown events ---------------- */

$("#season-select").addEventListener("change", renderStats);

$("#conference-select").addEventListener("change", () => {
  fillDivisionDropdown();   // Division dropdown updates based on conference
  renderTeams();
});

$("#division-select").addEventListener("change", renderTeams);
$("#sort-select").addEventListener("change", renderTeams);
$("#stat-select").addEventListener("change", renderLeaders);
$("#gameday-select").addEventListener("change", renderGames);
$("#search").addEventListener("input", renderTeams);

$("#team-select").addEventListener("change", (event) => {
  selectedTeamId = Number(event.target.value);
  render();
});

$("#position-select").addEventListener("change", () => {
  fillPlayerDropdowns();    // Player dropdowns update based on position
  renderCompare();
});

$("#player-one").addEventListener("change", renderCompare);
$("#player-two").addEventListener("change", renderCompare);

$("#fav-toggle").addEventListener("click", () => {
  showFavouritesOnly = !showFavouritesOnly;
  $("#fav-toggle").classList.toggle("active", showFavouritesOnly);
  renderTeams();
  $("#teams").scrollIntoView({ behavior: "smooth" });
});

$("#team-list").addEventListener("click", (event) => {
  const card = event.target.closest("[data-team]");
  if (!card) return;
  selectedTeamId = Number(card.dataset.team);
  $("#team-select").value = selectedTeamId;
  render();
  $("#team-detail").scrollIntoView({ behavior: "smooth" });
});

/* ---------------- Init ---------------- */

fillDivisionDropdown();
fillTeamDropdown();
fillPlayerDropdowns();
render();