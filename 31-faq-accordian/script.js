const faqs = [
  {
    question: "What is this project?",
    answer:
      "Project 31 in the 100 Days 100 Websites challenge: an accessible FAQ accordion built with plain HTML, CSS, and JavaScript. No libraries, no framework.",
  },
  {
    question: "How does the accordion work?",
    answer:
      "Each question is a real <button> with aria-expanded and aria-controls. Clicking it toggles the linked answer panel, which is labelled by the button using aria-labelledby.",
  },
  {
    question: "Can I open more than one answer at a time?",
    answer:
      "No. Opening a question closes the previously open one, so the page stays compact and easy to scan. Change ALLOW_MULTIPLE to true in script.js if you want independent panels.",
  },
  {
    question: "Is it keyboard accessible?",
    answer:
      "Yes. Tab moves between questions, Enter or Space toggles one, and Arrow Up / Arrow Down, Home, and End move focus between questions following the WAI-ARIA accordion pattern.",
  },
  {
    question: "How do I add my own questions?",
    answer:
      "Edit the faqs array at the top of script.js. Add an object with a question and an answer, and the accordion renders it automatically with correct IDs and ARIA attributes.",
  },
  {
    question: "Does it remember which question was open?",
    answer:
      "Yes. The open question is saved in localStorage and restored on reload. Clear it by closing the open question.",
  },
];

const ALLOW_MULTIPLE = false;
const STORAGE_KEY = "faq-accordion-open-index";
const container = document.querySelector("#faq");

function createItem({ question, answer }, index) {
  const item = document.createElement("div");
  item.className = "faq-item";

  const heading = document.createElement("h2");
  heading.style.margin = "0";
  heading.style.fontSize = "1rem";

  const button = document.createElement("button");
  button.className = "question";
  button.id = `faq-button-${index}`;
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", `faq-panel-${index}`);
  button.innerHTML = `
    <span></span>
    <span class="plus" aria-hidden="true">+</span>
  `;
  button.firstElementChild.textContent = question;

  const panel = document.createElement("div");
  panel.className = "answer";
  panel.id = `faq-panel-${index}`;
  panel.setAttribute("role", "region");
  panel.setAttribute("aria-labelledby", button.id);
  panel.hidden = true;
  panel.innerHTML = "<p></p>";
  panel.firstElementChild.textContent = answer;

  heading.append(button);
  item.append(heading, panel);

  return item;
}

faqs.forEach((faq, index) => {
  container.append(createItem(faq, index));
});

const buttons = [...container.querySelectorAll(".question")];

function setOpen(index, open) {
  const button = buttons[index];
  const panel = document.getElementById(
    button.getAttribute("aria-controls")
  );

  button.setAttribute("aria-expanded", String(open));
  panel.hidden = !open;
}

function toggle(index) {
  const willOpen =
    buttons[index].getAttribute("aria-expanded") !== "true";

  if (!ALLOW_MULTIPLE) {
    buttons.forEach((_, i) => setOpen(i, false));
  }

  setOpen(index, willOpen);

  try {
    if (willOpen && !ALLOW_MULTIPLE) {
      localStorage.setItem(STORAGE_KEY, String(index));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage unavailable
  }
}

buttons.forEach((button, index) => {
  button.addEventListener("click", () => toggle(index));

  button.addEventListener("keydown", (event) => {
    const last = buttons.length - 1;

    const target = {
      ArrowDown: index === last ? 0 : index + 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];

    if (target !== undefined) {
      event.preventDefault();
      buttons[target].focus();
    }
  });
});

// Restore last open question
try {
  const saved = Number(localStorage.getItem(STORAGE_KEY));

  if (Number.isInteger(saved) && buttons[saved]) {
    setOpen(saved, true);
  } else if (buttons[0]) {
    setOpen(0, true);
  }
} catch {
  if (buttons[0]) {
    setOpen(0, true);
  }
}