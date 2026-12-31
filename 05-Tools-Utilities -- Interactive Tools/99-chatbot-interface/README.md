
# 🩺 MediBot

AI Health Information Assistant

Chat for general health information on common ailments, with emergency keyword detection, context-aware follow-ups, and dark mode. No frameworks, no build step, no API key.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

 [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

> ⚠️ Disclaimer: MediBot provides general health information only. It is not a substitute for professional medical advice, diagnosis, or treatment. In an emergency, contact your local emergency services or go to the nearest emergency room.

---

## 📖 About

Part of my Building-Projects-A-Day challenge. A rule-based chatbot whose knowledge base is checked in a deliberate order: crisis and emergency phrases first, then every matching topic, so *"fever and headache"* answers both instead of stopping at the first hit.

## ✨ Features

| Feature | Details |

|---|---|
| 🚨 Emergency detection | Chest pain, breathing difficulty, stroke signs and more, checked before all topics, shown as a red alert bubble |
| 🤝 Crisis response | Self-harm phrases get a supportive reply urging immediate help from a trusted person, emergency services, or a local crisis helpline |
| 🧠 18 topics | Fever, headache, cold, cough, sore throat, stomach ache, acidity, diarrhoea, constipation, back pain, allergies, dizziness, toothache, ear pain, eye strain, sleep, hydration, exercise |
| 🔀 Multi-symptom | All matching topics are answered in one reply |
| 💬 Context follow-ups | *"Fever warning signs"*, *"headache types"* after the main topic |
| 🏷 Dynamic chips | Quick replies change to relevant follow-ups per topic |
| 🌙 Dark mode | Toggle + system preference, applied before first paint, saved in `localStorage` |
| 🎤 Voice input | Web Speech API where supported, hidden gracefully where not |
| ⬇ Export chat | Download the conversation as `medibot-chat.txt` |
| 💾 History | Last 100 messages restored on reload; Clear Chat also cancels a pending reply |
| ♿ Accessible | Labelled input, `aria-live` region, visible focus, reduced-motion support |
| 📱 Responsive | Full-height layout on mobile via `100dvh` |

## 🛠 Tech Stack

- HTML5 semantic markup, inline pre-paint theme script
- CSS3 custom properties for light/dark themes, Flexbox, typing animation
- Vanilla JavaScript regex knowledge base, event delegation, `localStorage`, Web Speech API, Blob download

## 📁 Project Structure

```text
medibot/
├── index.html    # Chat UI, header actions, pre-paint theme script
├── styles.css    # Light/dark variables, bubbles, alert style, responsive
├── script.js     # Knowledge base, matching, history, theme, voice, export
└── README.md     # You are here
```

> Uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/medibot
```

Open `index.html`, or serve it with `npx serve .` / VS Code Live Server.

## 🎮 Usage

| You say | MediBot does |

|---|---|
| `topics` | Lists everything it knows |
| `I have fever and headache` | Answers both topics |
| `fever warning signs` | Contextual follow-up |
| `headache types` | Tension vs migraine vs cluster |
| `chest pain` | Red emergency alert, no other topic mixed in |
| `sleep tips` / `hydration` / `exercise` | Lifestyle information |

## 🧠 How It Works

1. `getBotResponse()` checks for a contextual follow-up on the last topic.
2. Crisis/emergency entries are tested next and return immediately.
3. Otherwise all matching topics are collected and joined into one reply, with that topic's follow-up chips.
4. Replies render after a typing indicator; history (capped at 100) is saved to `localStorage` under `medicalChatHistory`.
5. The theme class is set by a tiny script in `<head>` before CSS paints, so there is no flash.

## ➕ Adding a Topic

Add an entry to `knowledgeBase` in `script.js`. Use word boundaries (`\b`) so short keywords do not match inside other words:

```js
{
    keywords: /\b(knee pain|sore knee)\b/i,
    response: 'Your general information response here, including when to seek care.',
    topic: 'knee_pain',
    chips: ['Back pain', 'Exercise']   // optional follow-up chips
}
```

Keep crisis and emergency entries at the top. Every response should state when to seek professional care.

## 🔒 Privacy Note

Chat history is stored in plain text in the browser's `localStorage` until Clear Chat is clicked. On a shared computer, other users of the same browser profile can read it. Do not enter personal or sensitive medical details.

## ⚠️ Limitations

- Keyword matching only: no understanding of meaning, spelling mistakes, severity, or negation (*"no fever"* still matches fever).
- General information only, never a diagnosis or personalised treatment.
- Voice input depends on browser support.

## 🔮 Roadmap

- [ ] Negation handling (*"no fever, just cough"*)
- [ ] Fuzzy matching for typos
- [ ] Hindi language support
- [ ] Optional backend / LLM fallback with strict medical guardrails

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR. Medical content changes should cite a reputable source.

## 📄 License

Distributed under the MIT License.

## 👨💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ Previous Project](../) · [Next Project ➡](../)
