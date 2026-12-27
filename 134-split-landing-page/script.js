const PROJECT_ID = "134";
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const store = {
  get(k, fallback) {
    try {
      return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(k, v) {
    localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v));
  },
};

/* [STRIPPED 66 bytes] */
/* Split expansion: hover, tap and keyboard focus                      */
/* [STRIPPED 66 bytes] */

const hero = $("#split-hero");
const sides = $$(".split-side");
let pinned = null; /* side locked open by a tap or click */

function expand(side) {
  hero.classList.toggle("hover-left", side === "ps6");
  hero.classList.toggle("hover-right", side === "ps7");
}

sides.forEach((el) => {
  const side = el.dataset.side;

  el.addEventListener("mouseenter", () => expand(side));
  el.addEventListener("focusin", () => expand(side));

  /* Tap or click pins the side open, tapping it again resets. */
  el.addEventListener("click", (e) => {
    if (e.target.closest("a, button")) return;
    pinned = pinned === side ? null : side;
    expand(pinned);
  });
});

hero.addEventListener("mouseleave", () => expand(pinned));

hero.addEventListener("focusout", (e) => {
  if (!hero.contains(e.relatedTarget)) expand(pinned);
});

/* [STRIPPED 66 bytes] */
/* Vote                                                                */
/* [STRIPPED 66 bytes] */

let votes = store.get("votes", { ps6: 0, ps7: 0 });
let myVote = store.get("myVote", null);

function renderVotes() {
  const total = votes.ps6 + votes.ps7;
  const ps6Percent = total ? Math.round((votes.ps6 / total) * 100) : 50;

  $("#vote-ps6").style.width = ps6Percent + "%";
  $("#vote-ps7").style.width = 100 - ps6Percent + "%";

  $$("[data-vote]").forEach((btn) =>
    btn.classList.toggle("voted", btn.dataset.vote === myVote)
  );

  $("#vote-status").textContent = total
    ? "PS6 " +
      ps6Percent +
      "% · PS7 " +
      (100 - ps6Percent) +
      "% · " +
      total +
      (total === 1 ? " vote" : " votes") +
      " on this device" +
      (myVote ? " · you picked " + myVote.toUpperCase() : "")
    : "Tap a side to expand it, then vote for the concept you would pick.";
}

$$("[data-vote]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const choice = btn.dataset.vote;
    if (myVote === choice) return;

    if (myVote) votes[myVote] = Math.max(0, votes[myVote] - 1);
    votes[choice]++;
    myVote = choice;

    store.set("votes", votes);
    store.set("myVote", myVote);

    expand(choice);
    renderVotes();
  })
);

/* [STRIPPED 66 bytes] */
/* Notify form (demo, stored locally only)                             */
/* [STRIPPED 66 bytes] */

const savedEmail = store.get("notifyEmail", "");

if (savedEmail) {
  $("#notify-email").value = savedEmail;
  $("#notify-status").textContent =
    "You are on the demo list as " + savedEmail + ".";
}

$("#notify-form").addEventListener("submit", (e) => {
  e.preventDefault();

  const input = $("#notify-email");
  const email = input.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

  input.classList.toggle("invalid", !valid);

  if (!valid) {
    $("#notify-status").textContent =
      "Enter a valid email address, for example you@example.com.";
    input.focus();
    return;
  }

  store.set("notifyEmail", email);
  $("#notify-status").textContent =
    "Saved. This is a demo, so no email will actually be sent to " +
    email +
    ".";
});

renderVotes();