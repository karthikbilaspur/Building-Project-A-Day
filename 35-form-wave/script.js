const form = document.querySelector("#login-form");
const email = document.querySelector("#email");
const password = document.querySelector("#password");
const message = document.querySelector("#message");

form.addEventListener("submit", event => {
  event.preventDefault();

  if (!email.validity.valid) {
    message.className = "small error";
    message.textContent = "Enter a valid email address.";
    email.focus();
    return;
  }

  if (password.value.length < 8) {
    message.className = "small error";
    message.textContent = "Password must contain at least 8 characters.";
    password.focus();
    return;
  }

  message.className = "small success";
  message.textContent = "Form validated. Add a secure authentication backend to enable sign-in.";
});