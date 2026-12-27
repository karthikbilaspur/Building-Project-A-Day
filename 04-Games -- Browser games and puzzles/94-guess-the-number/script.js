const difficulty = document.querySelector("#difficulty");
const form = document.querySelector("#guess-form");
const input = document.querySelector("#guess");
const range = document.querySelector("#range");
const message = document.querySelector("#message");
const remaining = document.querySelector("#remaining");
const history = document.querySelector("#history");
const restart = document.querySelector("#restart");

let target, max, attempts, limit;
let finished = false;

function start() {
  limit = Number(difficulty.value);
  max = limit === 10 ? 50 : limit === 7 ? 100 : 200;
  target = Math.floor(Math.random() * max) + 1;
  attempts = 0;
  finished = false;

  input.disabled = false;
  form.querySelector("button").disabled = false;
  input.min = 1;
  input.max = max;
  input.value = "";

  range.textContent = `1–${max}`;
  message.textContent = "Make your first guess.";
  message.className = "";
  remaining.textContent = `Attempts remaining: ${limit}`;
  history.replaceChildren();
  input.focus();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (finished) return;

  const guess = Number(input.value);

  if (!Number.isInteger(guess) || guess < 1 || guess > max) {
    message.textContent = `Enter a whole number from 1 to ${max}.`;
    message.className = "error";
    return;
  }

  attempts++;

  const item = document.createElement("li");
  item.textContent = `Guess ${attempts}: ${guess}`;
  history.append(item);

  if (guess === target) {
    message.textContent = `Correct! You found ${target} in ${attempts} attempt(s).`;
    message.className = "success";
    finished = true;
  } else if (attempts >= limit) {
    message.textContent = `No attempts left. The number was ${target}.`;
    message.className = "error";
    finished = true;
  } else {
    message.textContent = guess < target
      ? "Too low — try a higher number."
      : "Too high — try a lower number.";
    message.className = "";
  }

  remaining.textContent = `Attempts remaining: ${Math.max(0, limit - attempts)}`;

  if (finished) {
    input.disabled = true;
    form.querySelector("button").disabled = true;
  } else {
    input.select();
  }
});

difficulty.addEventListener("change", start);
restart.addEventListener("click", start);

start();