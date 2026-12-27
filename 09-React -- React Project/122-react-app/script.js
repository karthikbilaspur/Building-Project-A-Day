const $ = s => document.querySelector(s);

$("#year").textContent = new Date().getFullYear();

$("#menu").onclick = () => $("#links").classList.toggle("open");

document.querySelectorAll("#links a").forEach(a => {
  a.onclick = () => $("#links").classList.remove("open");
});

const quotes = [
  ["“A thoughtful approach to every detail.”", "— Client feedback"],
  ["“Responsive, clear and easy to work with.”", "— Project partner"],
  ["“The result exceeded our expectations.”", "— Happy customer"]
];

let current = 0;

function show() {
  $("#quote").textContent = quotes[current][0];
  $("#author").textContent = quotes[current][1];
}

$("#prev").onclick = () => {
  current = (current + quotes.length - 1) % quotes.length;
  show();
};

$("#next").onclick = () => {
  current = (current + 1) % quotes.length;
  show();
};

document.querySelectorAll("[data-message]").forEach(b => {
  b.onclick = () => alert(b.dataset.message);
});

const sections = [...document.querySelectorAll("main section")];

window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#progress").style.width = (max ? (scrollY / max) * 100 : 0) + "%";

  const currentId =
    sections.filter(s => s.getBoundingClientRect().top < 150).at(-1)?.id || "home";

  document.querySelectorAll("#links a").forEach(a => {
    a.classList.toggle("active", a.hash === "#" + currentId);
  });
});
