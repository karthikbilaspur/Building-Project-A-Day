const form = document.querySelector("#register-form");
const nameField = document.querySelector("#full-name");
const email = document.querySelector("#email");
const dob = document.querySelector("#dob");
const country = document.querySelector("#country");
const password = document.querySelector("#password");
const confirm = document.querySelector("#confirm");
const terms = document.querySelector("#terms");
const feedback = document.querySelector("#feedback");
const strength = document.querySelector("#strength");

dob.max = new Date().toISOString().slice(0, 10);

function passwordScore(value) {
  return [
    value.length >= 8,
    /[a-z]/.test(value) && /[A-Z]/.test(value),
    /\d/.test(value),
    /[^A-Za-z0-9]/.test(value)
  ].filter(Boolean).length;
}

password.addEventListener("input", () => {
  const score = passwordScore(password.value);
  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong"];

  strength.textContent = password.value
    ? `Password strength: ${labels[score]}`
    : "Use 8+ characters with mixed character types.";

  strength.className = score >= 3 ? "small success" : "small muted";
});

document.querySelector("#toggle").addEventListener("click", event => {
  const show = password.type === "password";
  password.type = show ? "text" : "password";
  event.currentTarget.textContent = show ? "Hide" : "Show";
});

function validate() {
  if (nameField.value.trim().length < 2) {
    return "Enter a name with at least 2 characters.";
  }

  if (!email.validity.valid) {
    return "Enter a valid email address.";
  }

  if (!dob.value || dob.value > dob.max) {
    return "Choose a valid date of birth that is not in the future.";
  }

  if (!country.value) {
    return "Choose a country.";
  }

  if (password.value.length < 8 || passwordScore(password.value) < 3) {
    return "Use a stronger password (8+ characters and at least three character groups).";
  }

  if (password.value !== confirm.value) {
    return "Passwords do not match.";
  }

  if (!terms.checked) {
    return "Please accept the demo terms.";
  }

  return "";
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const error = validate();
  feedback.className = error ? "small error" : "small success";
  feedback.textContent = error || "All fields passed front-end validation. No data was submitted.";
});