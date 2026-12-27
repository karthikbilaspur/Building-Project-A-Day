const options = [...document.querySelectorAll(".rating")];
const submit = document.querySelector("#submit");
const status = document.querySelector("#status");
const comment = document.querySelector("#comment");

let selected = "";

options.forEach(button => {
  button.addEventListener("click", () => {
    selected = button.dataset.rating;

    options.forEach(option => {
      const active = option === button;
      option.classList.toggle("selected", active);
      option.setAttribute("aria-pressed", String(active));
    });

    submit.disabled = false;
    status.textContent = "";
  });
});

submit.addEventListener("click", () => {
  if (!selected) return;

  const feedback = {
    rating: selected,
    comment: comment.value.trim(),
    createdAt: new Date().toISOString()
  };

  status.className = "small success";
  status.textContent = `Thank you! Your “${feedback.rating}” feedback has been recorded in this demo.`;

  options.forEach(button => button.disabled = true);
  comment.disabled = true;
  submit.disabled = true;
});