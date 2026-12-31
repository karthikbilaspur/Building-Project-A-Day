# 🤖 Chatbot Projects

Two rule-based chatbots built with HTML, CSS, and Vanilla JavaScript. No frameworks, no build step, no API keys.

🍽 98 · Restaurant Chatbot · 🩺 MediBot

HTML5
CSS3
JavaScript
No API Key
License

▶ Live Demo · 🐛 Report Bug · ✨ Request Feature

<!-- Add screenshots / GIFs here:
Restaurant Chatbot
MediBot
-->

</div>

📖 About
Part of my Building-Projects-A-Day challenge. Both projects explore the same core idea from opposite ends: how far can regex intent matching plus state go without an LLM or a backend?

RestroBot is transactional. It parses quantities, keeps a persistent cart, applies promo codes, books a table through a multi-turn flow, and checks out with a GST bill.
MediBot is informational and safety-first. Crisis and emergency phrases are matched before everything else, multiple symptoms are answered together, and every reply states when to seek professional care.
⚠️ Disclaimer: MediBot provides general health information only. It is not a substitute for professional medical advice, diagnosis, or treatment. In an emergency, contact your local emergency services or go to the nearest emergency room.

⚖️ At a Glance
🍽 98 · Restaurant Chatbot 🩺 MediBot
Purpose Order food, book a table, pay General health information
Matching Ordered intents, first match wins Emergency first, then all matching topics
State Cart, promo, reservation step, order history Last topic for contextual follow-ups
Persistence Cart, promo, history in localStorage Last 100 messages, theme in localStorage
Languages 6, built-in translations English
Extras Promo codes, quantity buttons, live cart badge Dark mode, export chat, red emergency alerts
Shared Typing indicator, quick-reply chips, voice input, responsive, ARIA live region, previous/next nav Same
📁 Repository Structure
.
├── 98-chatbot/
│   ├── index.html    # Chat window, quick replies, language picker
│   ├── styles.css    # Bubbles, chips, quantity buttons, responsive layout
│   ├── script.js     # Menu, intents, cart, promos, reservations, i18n
│   └── README.md     # Project-level documentation
├── medibot/
│   ├── index.html    # Chat UI, header actions, pre-paint theme script
│   ├── styles.css    # Light/dark variables, bubbles, alert style, responsive
│   ├── script.js     # Knowledge base, matching, history, theme, voice, export
│   └── README.md     # Project-level documentation
├── nav.css           # Shared previous/next navigation styles
├── nav.js            # Shared previous/next navigation logic
└── README.md         # You are here
Each project links the shared parent files ../../nav.css and ../../nav.js for previous/next project navigation.

🚀 Getting Started
git clone https://github.com/your-username/Building-Projects-A-Day.git
cd Building-Projects-A-Day
Open either project's index.html in a browser, or serve the folder:

npx serve .        # or VS Code, then Live Server
No API key, no install, everything runs locally and offline. Voice input needs a browser with the Web Speech API and hides itself where unsupported.

🍽 98 · Restaurant Chatbot
Order food by chatting in plain English, in 6 languages.

✨ Features
Feature Details
🗣 Natural ordering 2 pizza, two pizzas and a coffee, ek dosa, aliases like cappuccino, spaghetti
📋 Smart menu Categorised (Starter / Main / Drinks / Dessert), 🟢 veg / 🔴 non-veg, tap + Add
🛒 Live cart + / − quantity buttons inside the bill, header badge with count and total
💾 Persistence Cart, promo, and order history survive refresh via localStorage
🎉 Promo codes TASTY20 (20% above ₹499) and FIRST10 (10%), actually applied to the bill
📅 Reservations Multi-turn flow: "book table for 4 tomorrow 7pm" returns a booking ID
🧾 Billing Itemised table, discount row, 5% GST, grand total
💳 Checkout Simulated payment, order ID, saved to History
🌐 6 languages English, Hindi, Spanish, French, German, Arabic, built-in and offline
💡 Did-you-mean Typo-tolerant suggestions instead of a dead-end "unknown"
🎮 Try It
You say Bot does
menu / veg menu / drinks Full or filtered menu with + Add buttons
two pizzas and a coffee Adds both to the cart
my order Cart with + / − controls
apply TASTY20 Applies promo, unlocks above ₹499
book table for 4 tomorrow 7pm Reserves a table, returns booking ID
bill then pay Itemised bill, then order confirmation
history Last 5 orders
remove pizza / clear cart Cart management
timings · location · offers · help Restaurant info
🍽 Menu
Item Price Item Price
🍕 Pizza ₹299 🫓 Dosa ₹99
🍔 Burger ₹149n ☕ Coffee ₹79
🥗 Salad ₹129 🧃 Juice ₹89
🍝 Pasta ₹249 🍰 Cake ₹119
🍛 Biryani ₹279  
Edit the MENU / PROMOS objects at the top of 98-chatbot/script.js to customise items, prices, categories, and offers.

🩺 MediBot · Health Information Assistant
General information on common ailments, with emergency detection first.

✨ Features
Feature Details
🚨 Emergency detection Chest pain, breathing difficulty, stroke signs and more, checked before all topics, shown as a red alert bubble
🤝 Crisis response Self-harm phrases get a supportive reply urging immediate help from a trusted person, emergency services, or a local crisis helpline
🧠 18 topics Fever, headache, cold, cough, sore throat, stomach ache, acidity, diarrhoea, constipation, back pain, allergies, dizziness, toothache, ear pain, eye strain, sleep, hydration, exercise
🔀 Multi-symptom All matching topics answered in one reply
💬 Context follow-ups "Fever warning signs", "headache types" after the main topic
🏷 Dynamic chips Quick replies change to relevant follow-ups per topic
🌙 Dark mode Toggle plus system preference, applied before first paint, saved
⬇ Export chat Download the conversation as medibot-chat.txt
💾 History Last 100 messages restored on reload; Clear Chat cancels a pending reply
🎮 Try It
You say MediBot does
topics Lists everything it knows
I have fever and headache Answers both topics
fever warning signs Contextual follow-up
headache types Tension vs migraine vs cluster
chest pain Red emergency alert, no other topic mixed in
sleep tips / hydration / exercise Lifestyle information
➕ Adding a Topic
Add an entry to knowledgeBase in medibot/script.js. Use word boundaries (\b) so short keywords do not match inside other words:

{
    keywords: /\b(knee pain|sore knee)\b/i,
    response: 'Your general information response here, including when to seek care.',
    topic: 'knee_pain',
    chips: ['Back pain', 'Exercise']   // optional follow-up chips
}
Keep crisis and emergency entries at the top. Every response should state when to seek professional care.

🧠 How They Work
Both bots share the same skeleton, tuned for different risks:

Intent matching with ordered regex checks.
RestroBot: first match wins, so remove pizza beats ordering pizza. Order parsing captures an optional quantity, digit or word (two, ek), plus item aliases.
MediBot: contextual follow-up first, then crisis/emergency entries return immediately, otherwise all matching topics are joined into one reply.
State across messages.
RestroBot: cart, promo, and a reservation state machine ({ step, guests }) until confirmed or cancelled.
MediBot: lastTopic, so short follow-ups like "types?" resolve against the previous answer.
Totals and safety pipelines.
RestroBot: subtotal → promo discount → 5% GST on the discounted amount → total, recomputed on every cart change and mirrored in the header badge.
MediBot: no reply is shown without its care-seeking guidance, and emergency styling survives a reload.
Persistence in localStorage, with try/catch so blocked storage never breaks the chat.
Theme without flash (MediBot): a tiny script in `<head>` sets the dark class before CSS paints.
🛠 Tech Stack
HTML5 semantic markup, accessibility labels, meta descriptions
CSS3 Flexbox, chat bubbles, CSS custom properties for theming, animations, responsive layouts with 100dvh
Vanilla JavaScript regex intent matching, event delegation, localStorage, Web Speech API, Blob download
Google Fonts Montserrat (Restaurant Chatbot)
No frameworks, no build step, no API key, in either project.

🔒 Privacy Note
Both bots store data in plain text in the browser's localStorage: RestroBot keeps your cart and order history, MediBot keeps your chat history until Clear Chat is clicked. On a shared computer, other users of the same browser profile can read it. Do not enter personal or sensitive medical details into MediBot.

⚠️ Limitations
Keyword matching only: no understanding of meaning, severity, or negation. "No fever, just cough" still matches fever in MediBot, and spelling mistakes only get a did-you-mean hint in RestroBot.
RestroBot payment and reservations are simulated. No real orders are placed.
MediBot gives general information only, never a diagnosis or personalised treatment.
Voice input depends on browser support.
🔮 Roadmap
 Negation handling and fuzzy matching in both bots
 Hindi support for MediBot, matching RestroBot's 6 languages
 Dark mode for RestroBot, matching MediBot
 Order status tracking ("where is my order?") and Razorpay test-mode payments
 Optional LLM fallback with strict guardrails, medical ones for MediBot
🤝 Contributing
Issues and PRs are welcome. Fork, branch, commit, open a PR. Medical content changes should cite a reputable source, and emergency entries must stay at the top of the knowledge base.

📄 License
Distributed under the MIT License. See LICENSE for details.

👨💻 Author
V. Karthik, built as part of the Building-Projects-A-Day challenge.
