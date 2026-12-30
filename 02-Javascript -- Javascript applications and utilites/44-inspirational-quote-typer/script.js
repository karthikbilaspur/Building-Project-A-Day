const PROJECT_ID = "44";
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

/* ---------------- Languages & topics ---------------- */

const LANGUAGES = [
  { code: "en", label: "🇬🇧 English" },
  { code: "hi", label: "🇮🇳 Hindi · हिन्दी" },
  { code: "ta", label: "🇮🇳 Tamil · தமிழ்" },
  { code: "te", label: "🇮🇳 Telugu · తెలుగు" },
  { code: "es", label: "🇪🇸 Spanish · Español" },
  { code: "fr", label: "🇫🇷 French · Français" },
];

const TOPICS = [
  { id: "all",        label: "🌈 All Topics" },
  { id: "motivation", label: "🔥 Motivation" },
  { id: "success",    label: "🏆 Success" },
  { id: "life",       label: "🌱 Life" },
  { id: "wisdom",     label: "🦉 Wisdom" },
  { id: "happiness",  label: "😊 Happiness" },
  { id: "courage",    label: "🦁 Courage" },
];

/* ---------------- Quotes: every quote in all 6 languages ---------------- */

const QUOTES = [
  { id: 0, topic: "motivation", author: "Demo Author",
    en: "Small steps every day lead to big changes one day.",
    hi: "हर दिन के छोटे कदम एक दिन बड़े बदलाव लाते हैं।",
    ta: "தினமும் எடுக்கும் சிறு அடிகள் ஒரு நாள் பெரிய மாற்றத்தைத் தரும்.",
    te: "ప్రతిరోజూ వేసే చిన్న అడుగులు ఒక రోజు పెద్ద మార్పును తెస్తాయి.",
    es: "Los pequeños pasos de cada día llevan a grandes cambios un día.",
    fr: "Les petits pas chaque jour mènent à de grands changements un jour." },
  { id: 1, topic: "motivation", author: "Demo Author",
    en: "Do not wait for the perfect moment. Start now and make it perfect.",
    hi: "सही पल का इंतज़ार मत करो। अभी शुरू करो और उसे सही बनाओ।",
    ta: "சரியான தருணத்திற்காக காத்திருக்காதே. இப்போதே தொடங்கி அதைச் சரியாக்கு.",
    te: "సరైన క్షణం కోసం ఎదురుచూడకు. ఇప్పుడే మొదలుపెట్టి దానిని సరైనదిగా మార్చు.",
    es: "No esperes el momento perfecto. Empieza ahora y hazlo perfecto.",
    fr: "N'attends pas le moment parfait. Commence maintenant et rends-le parfait." },
  { id: 2, topic: "success", author: "Demo Author",
    en: "Success is not luck. It is hard work repeated with patience.",
    hi: "सफलता किस्मत नहीं है। यह धैर्य के साथ बार-बार की गई मेहनत है।",
    ta: "வெற்றி அதிர்ஷ்டம் அல்ல. அது பொறுமையுடன் திரும்பத் திரும்ப செய்யும் உழைப்பு.",
    te: "విజయం అదృష్టం కాదు. అది ఓపికతో మళ్లీ మళ్లీ చేసే కష్టం.",
    es: "El éxito no es suerte. Es trabajo duro repetido con paciencia.",
    fr: "Le succès n'est pas la chance. C'est le travail acharné répété avec patience." },
  { id: 3, topic: "success", author: "Demo Author",
    en: "Failure is not the end. It is a lesson wearing a disguise.",
    hi: "असफलता अंत नहीं है। यह भेष बदलकर आया हुआ एक पाठ है।",
    ta: "தோல்வி முடிவு அல்ல. அது வேடமிட்டு வந்த ஒரு பாடம்.",
    te: "వైఫల్యం ముగింపు కాదు. అది వేషం వేసుకుని వచ్చిన పాఠం.",
    es: "El fracaso no es el final. Es una lección disfrazada.",
    fr: "L'échec n'est pas la fin. C'est une leçon déguisée." },
  { id: 4, topic: "life", author: "Demo Author",
    en: "Life becomes beautiful when you stop comparing it with others.",
    hi: "ज़िंदगी तब सुंदर बनती है जब आप उसकी तुलना दूसरों से करना बंद कर देते हैं।",
    ta: "மற்றவர்களுடன் ஒப்பிடுவதை நிறுத்தும்போது வாழ்க்கை அழகாகிறது.",
    te: "ఇతరులతో పోల్చడం ఆపినప్పుడు జీవితం అందంగా మారుతుంది.",
    es: "La vida se vuelve hermosa cuando dejas de compararla con la de otros.",
    fr: "La vie devient belle quand on arrête de la comparer à celle des autres." },
  { id: 5, topic: "life", author: "Demo Author",
    en: "Time is the only wealth you can never earn back.",
    hi: "समय ही वह एकमात्र धन है जिसे आप कभी वापस नहीं कमा सकते।",
    ta: "மீண்டும் சம்பாதிக்க முடியாத ஒரே செல்வம் நேரம் மட்டுமே.",
    te: "మళ్లీ సంపాదించలేని ఏకైక సంపద సమయం మాత్రమే.",
    es: "El tiempo es la única riqueza que nunca podrás recuperar.",
    fr: "Le temps est la seule richesse que l'on ne peut jamais regagner." },
  { id: 6, topic: "wisdom", author: "Demo Author",
    en: "A calm mind can solve problems that anger never can.",
    hi: "शांत मन उन समस्याओं को हल कर सकता है जिन्हें गुस्सा कभी नहीं कर सकता।",
    ta: "கோபத்தால் முடியாத பிரச்சினைகளை அமைதியான மனம் தீர்க்கும்.",
    te: "కోపం ఎప్పటికీ పరిష్కరించలేని సమస్యలను ప్రశాంతమైన మనసు పరిష్కరిస్తుంది.",
    es: "Una mente tranquila puede resolver problemas que la ira nunca podrá.",
    fr: "Un esprit calme peut résoudre des problèmes que la colère ne pourra jamais." },
  { id: 7, topic: "wisdom", author: "Demo Author",
    en: "Listen more than you speak, and you will learn twice as much.",
    hi: "बोलने से ज़्यादा सुनो, और तुम दोगुना सीखोगे।",
    ta: "பேசுவதை விட அதிகம் கேள், இருமடங்கு கற்றுக்கொள்வாய்.",
    te: "మాట్లాడటం కంటే ఎక్కువ విను, రెట్టింపు నేర్చుకుంటావు.",
    es: "Escucha más de lo que hablas y aprenderás el doble.",
    fr: "Écoute plus que tu ne parles, et tu apprendras deux fois plus." },
  { id: 8, topic: "happiness", author: "Demo Author",
    en: "Happiness grows when you share it with others.",
    hi: "खुशी तब बढ़ती है जब आप उसे दूसरों के साथ बाँटते हैं।",
    ta: "மற்றவர்களுடன் பகிரும்போது மகிழ்ச்சி வளர்கிறது.",
    te: "ఇతరులతో పంచుకున్నప్పుడు సంతోషం పెరుగుతుంది.",
    es: "La felicidad crece cuando la compartes con otros.",
    fr: "Le bonheur grandit quand on le partage avec les autres." },
  { id: 9, topic: "happiness", author: "Demo Author",
    en: "Smile today. Someone needs your light more than you know.",
    hi: "आज मुस्कुराओ। किसी को तुम्हारी रोशनी की ज़रूरत तुम्हारी सोच से ज़्यादा है।",
    ta: "இன்று புன்னகை செய். உன் ஒளி யாருக்கோ நீ நினைப்பதை விட அதிகம் தேவை.",
    te: "ఈరోజు నవ్వు. నీ వెలుగు ఎవరికో నువ్వు అనుకున్నదానికంటే ఎక్కువ అవసరం.",
    es: "Sonríe hoy. Alguien necesita tu luz más de lo que imaginas.",
    fr: "Souris aujourd'hui. Quelqu'un a besoin de ta lumière plus que tu ne le crois." },
  { id: 10, topic: "courage", author: "Demo Author",
    en: "Courage is not having no fear. It is moving forward with fear.",
    hi: "साहस का मतलब डर न होना नहीं है। डर के साथ आगे बढ़ना ही साहस है।",
    ta: "தைரியம் என்பது பயம் இல்லாமல் இருப்பதல்ல. பயத்துடனும் முன்னேறுவதே தைரியம்.",
    te: "ధైర్యం అంటే భయం లేకపోవడం కాదు. భయంతోనూ ముందుకు సాగడమే ధైర్యం.",
    es: "El valor no es no tener miedo. Es avanzar con miedo.",
    fr: "Le courage, ce n'est pas ne pas avoir peur. C'est avancer avec la peur." },
  { id: 11, topic: "courage", author: "Demo Author",
    en: "Every expert was once a beginner who refused to give up.",
    hi: "हर विशेषज्ञ कभी एक शुरुआत करने वाला था जिसने हार मानने से इनकार कर दिया।",
    ta: "ஒவ்வொரு நிபுணரும் ஒரு காலத்தில் விட்டுக்கொடுக்க மறுத்த தொடக்கநிலையாளரே.",
    te: "ప్రతి నిపుణుడు ఒకప్పుడు వదులుకోవడానికి నిరాకరించిన ప్రారంభకుడే.",
    es: "Todo experto fue una vez un principiante que se negó a rendirse.",
    fr: "Chaque expert a été un débutant qui a refusé d'abandonner." },
];

/* ---------------- State ---------------- */

let language = store.get("language", "en");
let topic = store.get("topic", "all");
let theme = store.get("theme", "purple");
let favourites = store.get("favourites", []);
let currentId = store.get("currentId", 0);
let typeTimer = null;
let autoTimer = null;

if (!LANGUAGES.some((item) => item.code === language)) language = "en";
if (!TOPICS.some((item) => item.id === topic)) topic = "all";
if (!QUOTES.some((quote) => quote.id === currentId)) currentId = 0;
favourites = favourites.filter((id) => QUOTES.some((quote) => quote.id === id));

const topicLabel = (id) => TOPICS.find((item) => item.id === id)?.label || id;
const languageLabel = (code) => LANGUAGES.find((item) => item.code === code)?.label || code;
const currentQuote = () => QUOTES.find((quote) => quote.id === currentId);
const filteredQuotes = () =>
  QUOTES.filter((quote) => topic === "all" || quote.topic === topic);

/* ---------------- Fill controls ---------------- */

$("#language-select").innerHTML = LANGUAGES.map(
  (item) => `<option value="${item.code}">${esc(item.label)}</option>`
).join("");

$("#topic-select").innerHTML = TOPICS.map(
  (item) => `<option value="${item.id}">${esc(item.label)}</option>`
).join("");

function renderChips() {
  $("#topic-chips").innerHTML = TOPICS.map((item) => `
    <button class="chip ${item.id === topic ? "active" : ""}" data-topic="${item.id}">
      ${esc(item.label)}
    </button>`).join("");
}

function renderStats() {
  $("#stats").innerHTML = `
    <div class="stat"><b>${QUOTES.length}</b><span>Quotes</span></div>
    <div class="stat"><b>${LANGUAGES.length}</b><span>Languages</span></div>
    <div class="stat"><b>${TOPICS.length - 1}</b><span>Topics</span></div>
    <div class="stat"><b>${favourites.length}</b><span>Favourites</span></div>`;
}

/* ---------------- Typewriter ---------------- */

function typeQuote() {
  const quote = currentQuote();
  const text = quote[language];
  const speed = Number($("#speed-select").value);

  clearInterval(typeTimer);
  $("#quote-author").textContent = "";
  $("#quote-meta").textContent =
    `${topicLabel(quote.topic)} · ${languageLabel(language)}`;
  $("#fav-btn").textContent =
    favourites.includes(quote.id) ? "❤️ Favourited" : "🤍 Favourite";
  $("#fav-btn").classList.toggle("active", favourites.includes(quote.id));

  if (speed === 0) {
    $("#typed-text").textContent = text;
    $("#quote-author").textContent = "— " + quote.author;
    return;
  }

  let index = 0;
  $("#typed-text").textContent = "";
  typeTimer = setInterval(() => {
    index += 1;
    $("#typed-text").textContent = text.slice(0, index);
    if (index >= text.length) {
      clearInterval(typeTimer);
      $("#quote-author").textContent = "— " + quote.author;
    }
  }, speed);
}

function setStatus(text) {
  $("#quote-status").textContent = text;
}

function showQuote(id, statusText) {
  currentId = id;
  store.set("currentId", currentId);
  typeQuote();
  renderList();
  if (statusText) setStatus(statusText);
}

function randomQuote() {
  const list = filteredQuotes();
  if (list.length <= 1) return list[0];
  let next;
  do {
    next = list[Math.floor(Math.random() * list.length)];
  } while (next.id === currentId);
  return next;
}

/* ---------------- Lists ---------------- */

function renderList() {
  const list = filteredQuotes();
  $("#quote-list").innerHTML = list.length
    ? list.map((quote) => `
        <button class="card ${quote.id === currentId ? "selected" : ""}" data-quote="${quote.id}">
          <span class="badge">${esc(topicLabel(quote.topic))}</span>
          <p>“${esc(quote[language])}”</p>
          <span class="muted small">— ${esc(quote.author)} ${favourites.includes(quote.id) ? "· ❤️" : ""}</span>
        </button>`).join("")
    : `<div class="empty">No quotes in this topic yet.</div>`;

  renderChips();
  renderStats();
}

function renderFavourites() {
  $("#fav-list").innerHTML = favourites.length
    ? favourites.map((id) => {
        const quote = QUOTES.find((item) => item.id === id);
        return `
        <div class="fav-line">
          <p>“${esc(quote[language])}”
            <span class="muted small">${esc(topicLabel(quote.topic))}</span></p>
          <span class="row">
            <button class="btn secondary" data-load-fav="${quote.id}">⌨️ Type it</button>
            <button class="btn ghost" data-remove-fav="${quote.id}">Remove</button>
          </span>
        </div>`;
      }).join("")
    : "No favourite quotes yet. Tap 🤍 Favourite on a quote you love.";

  store.set("favourites", favourites);
}

function renderAll() {
  document.body.dataset.theme = theme;
  $("#language-select").value = language;
  $("#topic-select").value = topic;
  $("#theme-select").value = theme;
  typeQuote();
  renderList();
  renderFavourites();
  store.set("language", language);
  store.set("topic", topic);
  store.set("theme", theme);
}

/* ---------------- Auto play ---------------- */

function stopAuto() {
  clearInterval(autoTimer);
  autoTimer = null;
  $("#auto-btn").textContent = "▶️ Auto Play";
  $("#auto-btn").classList.remove("active");
}

$("#auto-btn").addEventListener("click", () => {
  if (autoTimer) {
    stopAuto();
    setStatus("Auto play stopped.");
    return;
  }
  $("#auto-btn").textContent = "⏹️ Stop Auto";
  $("#auto-btn").classList.add("active");
  setStatus("▶️ Auto play on — a new quote every 6 seconds.");
  autoTimer = setInterval(() => showQuote(randomQuote().id), 6000);
});

/* ---------------- Events ---------------- */

$("#language-select").addEventListener("change", (event) => {
  language = event.target.value;
  renderAll();
  setStatus(`🌍 Language changed to ${languageLabel(language)}.`);
});

function changeTopic(nextTopic) {
  topic = nextTopic;
  const list = filteredQuotes();
  if (!list.some((quote) => quote.id === currentId)) currentId = list[0].id;
  renderAll();
  setStatus(`🎯 Showing ${topicLabel(topic)} quotes.`);
}

$("#topic-select").addEventListener("change", (event) => changeTopic(event.target.value));

$("#topic-chips").addEventListener("click", (event) => {
  const chip = event.target.closest("[data-topic]");
  if (chip) changeTopic(chip.dataset.topic);
});

$("#speed-select").addEventListener("change", typeQuote);

$("#theme-select").addEventListener("change", (event) => {
  theme = event.target.value;
  renderAll();
});

$("#next-btn").addEventListener("click", () =>
  showQuote(randomQuote().id, "🔀 Here is a new quote.")
);

$("#retype-btn").addEventListener("click", () => {
  typeQuote();
  setStatus("⌨️ Typing the quote again…");
});

$("#copy-btn").addEventListener("click", async () => {
  const quote = currentQuote();
  const text = `“${quote[language]}” — ${quote.author}`;
  try {
    await navigator.clipboard.writeText(text);
    setStatus("📋 Quote copied. Paste it anywhere to share.");
  } catch {
    setStatus("Copy failed in this browser. Quote: " + text);
  }
});

$("#fav-btn").addEventListener("click", () => {
  favourites = favourites.includes(currentId)
    ? favourites.filter((id) => id !== currentId)
    : [...favourites, currentId];
  typeQuote();
  renderList();
  renderFavourites();
  setStatus(favourites.includes(currentId)
    ? "❤️ Added to your favourites."
    : "Removed from favourites.");
});

$("#quote-list").addEventListener("click", (event) => {
  const card = event.target.closest("[data-quote]");
  if (!card) return;
  showQuote(Number(card.dataset.quote));
  $("#quote-card").scrollIntoView({ behavior: "smooth" });
});

$("#fav-list").addEventListener("click", (event) => {
  const loadButton = event.target.closest("[data-load-fav]");
  const removeButton = event.target.closest("[data-remove-fav]");

  if (loadButton) {
    showQuote(Number(loadButton.dataset.loadFav));
    $("#quote-card").scrollIntoView({ behavior: "smooth" });
  } else if (removeButton) {
    favourites = favourites.filter((id) => id !== Number(removeButton.dataset.removeFav));
    typeQuote();
    renderList();
    renderFavourites();
  }
});

$("#clear-favs").addEventListener("click", () => {
  favourites = [];
  typeQuote();
  renderList();
  renderFavourites();
  setStatus("All favourite quotes cleared.");
});

document.addEventListener("keydown", (event) => {
  if (event.target.matches("select, input, textarea")) return;
  if (event.key === " " || event.key.toLowerCase() === "n") {
    event.preventDefault();
    showQuote(randomQuote().id, "🔀 Here is a new quote.");
  }
});

renderAll();