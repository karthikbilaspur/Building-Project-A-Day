const form = document.querySelector("#account-form");
const tabs = [...document.querySelectorAll(".tab")];
const title = document.querySelector("#form-title");
const nameWrap = document.querySelector("#name-wrap");
const passwordWrap = document.querySelector("#password-wrap");
const nameInput = document.querySelector("#name");
const email = document.querySelector("#email");
const password = document.querySelector("#password");
const message = document.querySelector("#message");
const submit = document.querySelector("#submit");

let mode = "login";

const config = {
  login: ["Welcome back", "Sign in"],
  register: ["Create an account", "Create account"],
  reset: ["Reset your password", "Send reset instructions"]
};

function setMode(next) {
  mode = next;

  title.textContent = config[mode][0];
  submit.textContent = config[mode][1];

  nameWrap.hidden = mode !== "register";
  passwordWrap.hidden = mode === "reset";

  nameInput.required = mode === "register";
  password.required = mode !== "reset";
  password.autocomplete = mode === "register" ? "new-password" : "current-password";

  message.textContent = "";

  tabs.forEach(tab => {
    const active = tab.dataset.tab === mode;
    tab.classList.toggle("active", active);
    tab.classList.toggle("secondary", !active);
  });
}

tabs.forEach(tab => {
  tab.addEventListener("click", () => setMode(tab.dataset.tab));
});

document.querySelector("#toggle-password").addEventListener("click", () => {
  const reveal = password.type === "password";
  password.type = reveal ? "text" : "password";
  document.querySelector("#toggle-password").textContent = reveal ? "Hide" : "Show";
});

form.addEventListener("submit", event => {
  event.preventDefault();
  message.className = "small error";

  if (!email.validity.valid) {
    message.textContent = "Enter a valid email address.";
    email.focus();
    return;
  }

  if (mode === "register" && !nameInput.value.trim()) {
    message.textContent = "Enter your name.";
    nameInput.focus();
    return;
  }

  if (mode !== "reset" && password.value.length < 8) {
    message.textContent = "Password must contain at least 8 characters.";
    password.focus();
    return;
  }

  message.className = "small success";
  message.textContent =
    mode === "reset"
      ? "Demo: reset instructions would be sent by a secure backend."
      : mode === "register"
      ? "Demo: registration validated. Connect a backend to create an account."
      : "Demo: login form validated. No authentication was performed.";
});

setMode("login");