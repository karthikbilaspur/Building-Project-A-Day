const PROJECT_ID = "130";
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

/* name, abbreviation, city, conference, division, primary colour */
const TEAMS = [
    ["【entity-Boston Celtics¦canonical_name=Boston Celtics】", "BOS", "Boston, Massachusetts", "Eastern", "Atlantic", "#007a33"],
    ["Brooklyn Nets", "BKN", "Brooklyn, New York", "Eastern", "Atlantic", "#8a8d8f"],
    ["New York Knicks", "NYK", "New York, New York", "Eastern", "Atlantic", "#f58426"],
    ["Philadelphia 76ers", "PHI", "Philadelphia, Pennsylvania", "Eastern", "Atlantic", "#006bb6"],
    ["Toronto Raptors", "TOR", "Toronto, Ontario", "Eastern", "Atlantic", "#ce1148"],
    ["Chicago Bulls", "CHI", "Chicago, Illinois", "Eastern", "Central", "#ce1141"],
    ["Cleveland Cavaliers", "CLE", "Cleveland, Ohio", "Eastern", "Central", "#860038"],
    ["Detroit Pistons", "DET", "Detroit, Michigan", "Eastern", "Central", "#c8102e"],
    ["Indiana Pacers", "IND", "Indianapolis, Indiana", "Eastern", "Central", "#fdbb30"],
    ["Milwaukee Bucks", "MIL", "Milwaukee, Wisconsin", "Eastern", "Central", "#00471b"],
    ["Atlanta Hawks", "ATL", "Atlanta, Georgia", "Eastern", "Southeast", "#e03a3e"],
    ["Charlotte Hornets", "CHA", "Charlotte, North Carolina", "Eastern", "Southeast", "#00788c"],
    ["Miami Heat", "MIA", "Miami, Florida", "Eastern", "Southeast", "#98002e"],
    ["Orlando Magic", "ORL", "Orlando, Florida", "Eastern", "Southeast", "#0077c0"],
    ["Washington Wizards", "WAS", "Washington, D.C.", "Eastern", "Southeast", "#e31837"],
    ["Denver Nuggets", "DEN", "Denver, Colorado", "Western", "Northwest", "#fec524"],
    ["Minnesota Timberwolves", "MIN", "Minneapolis, Minnesota", "Western", "Northwest", "#0c2340"],
    ["Oklahoma City Thunder", "OKC", "Oklahoma City, Oklahoma", "Western", "Northwest", "#007ac1"],
    ["Portland Trail Blazers", "POR", "Portland, Oregon", "Western", "Northwest", "#e03a3e"],
    ["Utah Jazz", "UTA", "Salt Lake City, Utah", "Western", "Northwest", "#f9a01b"],
    ["Golden State Warriors", "GSW", "San Francisco, California", "Western", "Pacific", "#ffc72c"],
    ["LA Clippers", "LAC", "Inglewood, California", "Western", "Pacific", "#c8102e"],
    ["Los Angeles Lakers", "LAL", "Los Angeles, California", "Western", "Pacific", "#552583"],
    ["Phoenix Suns", "PHX", "Phoenix, Arizona", "Western", "Pacific", "#e56020"],
    ["Sacramento Kings", "SAC", "Sacramento, California", "Western", "Pacific", "#5a2d81"],
    ["Dallas Mavericks", "DAL", "Dallas, Texas", "Western", "Southwest", "#00538c"],
    ["【entity-Houston Rockets¦canonical_name=Houston Rockets】", "HOU", "Houston, Texas", "Western", "Southwest", "#ce1141"],
    ["【entity-Memphis Grizzlies¦canonical_name=Memphis Grizzlies】", "MEM", "Memphis, Tennessee", "Western", "Southwest", "#5d76a9"],
    ["【entity-New Orleans Pelicans¦canonical_name=New Orleans Pelicans】", "NOP", "New Orleans, Louisiana", "Western", "Southwest", "#85714d"],
    ["【entity-San Antonio Spurs¦canonical_name=San Antonio Spurs】", "SAS", "San Antonio, Texas", "Western", "Southwest", "#c4ced4"],
].map(([name, abbr, city, conference, division, color]) => ({
    name, abbr, city, conference, division, color,
}));

const DIVISIONS = {
    Eastern: ["Atlantic", "Central", "Southeast"],
    Western: ["Northwest", "Pacific", "Southwest"],
};

let selectedAbbr = null;
let favouriteAbbr = store.get("favourite", null);

/* [STRIPPED 66 bytes] */
/* Dependent division dropdown                                         */
/* [STRIPPED 66 bytes] */

function updateDivisionOptions() {
    const conference = $("#conference").value;
    const previous = $("#division").value;

    const divisions =
        conference === "all"
            ? [...DIVISIONS.Eastern, ...DIVISIONS.Western]
            : DIVISIONS[conference];

    $("#division").innerHTML =
        `<option value="all">All divisions</option>` +
        divisions.map((division) => `<option>${division}</option>`).join("");

    /* Keep the old choice only if it still exists in this conference. */
    $("#division").value = divisions.includes(previous) ? previous : "all";
}

/* [STRIPPED 66 bytes] */
/* Filtering and sorting                                               */
/* [STRIPPED 66 bytes] */

function visibleTeams() {
    const query = $("#search").value.trim().toLowerCase();
    const conference = $("#conference").value;
    const division = $("#division").value;

    const list = TEAMS.filter(
        (team) =>
            (team.name + " " + team.city + " " + team.abbr)
                .toLowerCase()
                .includes(query) &&
            (conference === "all" || team.conference === conference) &&
            (division === "all" || team.division === division)
    );

    const sort = $("#sort").value;
    if (sort === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "city") return [...list].sort((a, b) => a.city.localeCompare(b.city));
    return list;
}

/* [STRIPPED 66 bytes] */
/* Rendering                                                           */
/* [STRIPPED 66 bytes] */

function renderTeams() {
    const list = visibleTeams();

    $("#result-count").textContent =
        `Showing ${list.length} of ${TEAMS.length} teams`;

    $("#teams").innerHTML = list.length
        ? list
            .map(
                (team) => `
            <button class="card ${team.abbr === selectedAbbr ? "selected" : ""}"
                    data-team="${team.abbr}" style="--team:${team.color}"
                    aria-pressed="${team.abbr === selectedAbbr}">
              <span class="abbr">${team.abbr}</span>
              <h3>${esc(team.name)}</h3>
              <p class="muted small">📍 ${esc(team.city)}</p>
              <span class="row">
                <span class="badge">${team.conference} · ${team.division}</span>
                ${team.abbr === favouriteAbbr ? `<span class="badge favourite">♥ Favourite</span>` : ""}
              </span>
              <span class="muted small">View team details →</span>
            </button>`
            )
            .join("")
        : `<div class="empty">No teams match your search and filters.
         <button class="btn ghost" id="empty-reset">Reset filters</button></div>`;

    $("#empty-reset")?.addEventListener("click", resetFilters);
}

function renderDetail(team) {
    selectedAbbr = team.abbr;
    const detail = $("#team-detail");
    detail.style.setProperty("--team", team.color);

    const rivals = TEAMS.filter(
        (other) => other.division === team.division && other.abbr !== team.abbr
    );
    const isFavourite = team.abbr === favouriteAbbr;

    detail.innerHTML = `
    <span class="badge">${team.conference} Conference · ${team.division} Division</span>
    <h2>${esc(team.name)} <span class="muted">(${team.abbr})</span></h2>
    <p class="muted">📍 ${esc(team.city)}</p>

    <div class="detail-grid">
      <div class="stat"><span>Conference</span><strong>${team.conference}</strong></div>
      <div class="stat"><span>Division</span><strong>${team.division}</strong></div>
      <div class="stat"><span>Home city</span><strong>${esc(team.city.split(",")[0])}</strong></div>
      <div class="stat"><span>Abbreviation</span><strong>${team.abbr}</strong></div>
    </div>

    <p class="small muted"><strong>Division rivals:</strong></p>
    <div class="row">
      ${rivals.map((rival) => `<button class="rival" data-team="${rival.abbr}">${esc(rival.name)}</button>`).join("")}
    </div>

    <div class="row" style="margin-top:16px">
      <button class="btn secondary" id="toggle-favourite">
        ${isFavourite ? "♥ Your favourite team" : "♡ Set as favourite"}
      </button>
    </div>

    <p class="small muted" style="margin-top:14px">
      This explorer contains team names, cities and division assignments,
      not live standings, schedules or player statistics.
    </p>`;

    $("#toggle-favourite").addEventListener("click", () => {
        favouriteAbbr = isFavourite ? null : team.abbr;
        store.set("favourite", favouriteAbbr);
        renderTeams();
        renderDetail(team);
    });

    renderTeams();
}

function selectTeam(abbr, scroll = false) {
    const team = TEAMS.find((item) => item.abbr === abbr);
    if (!team) return;
    renderDetail(team);
    if (scroll) {
        $("#team-detail").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
}

function resetFilters() {
    $("#search").value = "";
    $("#conference").value = "all";
    $("#sort").value = "division";
    updateDivisionOptions();
    renderTeams();
}

/* [STRIPPED 66 bytes] */
/* Events                                                              */
/* [STRIPPED 66 bytes] */

$("#search").addEventListener("input", renderTeams);
$("#division").addEventListener("change", renderTeams);
$("#sort").addEventListener("change", renderTeams);

$("#conference").addEventListener("change", () => {
    updateDivisionOptions();
    renderTeams();
});

$("#reset").addEventListener("click", resetFilters);

$("#random").addEventListener("click", () => {
    const team = TEAMS[Math.floor(Math.random() * TEAMS.length)];
    selectTeam(team.abbr, true);
});

document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-team]");
    if (button) selectTeam(button.dataset.team);
});

updateDivisionOptions();
renderTeams();

/* Restore the favourite team's details on load. */
if (favouriteAbbr) selectTeam(favouriteAbbr);