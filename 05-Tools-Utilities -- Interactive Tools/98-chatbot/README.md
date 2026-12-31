
# 🤖 98 · Restaurant Chatbot

Order food by chatting in plain English — menu, cart, promo codes, table booking, GST bill and simulated payment, in 6 languages, with zero API keys.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![No API Key](https://img.shields.io/badge/API_Key-Not_Required-2e7d32?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

 [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

---

## 📖 About

Project 98 of my Building-Projects-A-Day challenge. A rule-based chatbot that understands natural-ish orders like *"two pizzas and a coffee"*, manages a persistent cart, applies promo codes, books a table through a short conversation, and checks out with an itemised GST bill — all in vanilla JS, fully offline.

## ✨ Features

| Feature | Details |

|---|---|

| 🗣 Natural ordering | `2 pizza`, `two pizzas and a coffee`, `ek dosa`, aliases like `cappuccino`, `spaghetti` |
| 📋 Smart menu | Categorised (Starter / Main / Drinks / Dessert), 🟢 veg / 🔴 non-veg, tap + Add |
| 🛒 Live cart | `+` / `−` quantity buttons inside the bill, header badge with count + total |
| 💾 Persistence | Cart, promo and order history survive refresh via `localStorage` |
| 🎉 Promo codes | `TASTY20` (20% > ₹499) and `FIRST10` (10%) — actually applied to the bill |
| 📅 Reservations | Multi-turn flow: *"book table for 4 tomorrow 7pm"* → booking ID |
| 🧾 Billing | Itemised table, discount row, 5% GST, grand total |
| 💳 Checkout | Simulated payment, order ID, saved to History |
| 🌐 6 languages | English · Hindi · Spanish · French · German · Arabic (built-in, offline) |
| 🎤 Voice input | Web Speech API where supported, hidden gracefully where not |
| 💡 Did-you-mean | Typo-tolerant suggestions instead of a dead-end "unknown" |
| ⚡ Chat UX | Typing indicator, quick-reply chips, auto-scroll, Enter to send, ARIA live region |

## 🛠 Tech Stack

- HTML5 — semantic markup, accessibility labels
- CSS3 — Flexbox, chat bubbles, pop/pulse animations, responsive layout
- Vanilla JavaScript — regex intent matching, quantity parsing (digits + word-numbers), event delegation, `localStorage`, Web Speech API
- Google Fonts — Montserrat

> No frameworks, no build step, no API key.

## 📁 Project Structure

```text
98-chatbot/
├── index.html    # Chat window, quick replies, language picker
├── styles.css    # Bubbles, chips, quantity buttons, responsive layout
├── script.js     # Menu, intents, cart, promos, reservations, i18n
└── README.md     # You are here
```

> Uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/98-chatbot
```

Then open `index.html` in a browser, or serve it:

```bash
npx serve .        # or VS Code → Live Server
```

## 🎮 Usage

| You say | Bot does |

|---|---|
| `hi` | Greets you |
| `menu` / `veg menu` / `drinks` | Full / filtered menu with + Add buttons |
| `two pizzas and a coffee` | Adds both to the cart |
| `my order` | Cart with `+` / `−` controls |
| `apply TASTY20` | Applies promo (unlocks above ₹499) |
| `book table for 4 tomorrow 7pm` | Reserves a table, returns booking ID |
| `bill` | Itemised bill with discount + GST |
| `pay` | Confirms order, saves it to history |
| `history` | Last 5 orders |
| `remove pizza` / `clear cart` | Cart management |
| `timings` · `location` · `offers` · `help` | Restaurant info |

## 🍽 Menu

| Item | Price | Item | Price |

|---|---|---|---|
| 🍕 Pizza | ₹299 | 🫓 Dosa | ₹99 |
| 🍔 Burger | ₹149 | ☕ Coffee | ₹79 |
| 🥗 Salad | ₹129 | 🧃 Juice | ₹89 |
| 🍝 Pasta | ₹249 | 🍰 Cake | ₹119 |
| 🍛 Biryani | ₹279 | | |

Edit the `MENU` / `PROMOS` objects at the top of `script.js` to customise items, prices, categories and offers.

## 🧠 How It Works

1. Intent matching — ordered regex checks, so `remove pizza` wins over ordering `pizza`.
2. Order parsing — one regex per item captures an optional quantity (digit or word: `two`, `ek`) plus aliases.
3. State machine — reservations hold a `{step, guests}` state across messages until confirmed or cancelled.
4. Totals pipeline — `subtotal → promo discount → 5% GST on discounted amount → total`, recomputed on every cart change and reflected in the header badge.

## 🔮 Roadmap

- [ ] Order status tracking (*"where is my order?"*)
- [ ] Real payment gateway (Razorpay test mode)
- [ ] Date/time picker for reservations
- [ ] LLM fallback for open-ended chat
- [ ] Dark mode

## 🤝 Contributing

Issues and PRs are welcome. Fork → branch → commit → open a PR.

## 📄 License

Distributed under the MIT License. See [`LICENSE`](../../LICENSE) for details.

## 👨💻 Author

V. Karthik — built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ Previous Project](../) · [Next Project ➡](../)

</div>
