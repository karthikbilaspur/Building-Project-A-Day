# 🤖 Restaurant Chatbot

A rule-based restaurant chatbot that shows the menu, takes orders in plain English, builds a bill with GST, and simulates payment — in 6 languages, with no API key. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- Natural-ish Ordering - "2 pizzas and a coffee", "I want a burger", "3 dosa please"
- Intent Detection - Greetings, menu, timings, location, offers, help, thanks, bye
- Cart Management - Add, view (`my order`), remove item, clear cart
- Bill with GST - Itemised table, 5% GST, grand total
- Place Order / Pay Now buttons that actually work, with order ID confirmation
- Quick-Reply Chips - Menu, 2 Pizza, My Order, Bill, Timings, Help
- 6 Languages - English, Hindi, Spanish, French, German, Arabic
  (built-in translations — the original Google Translate API key was a
  placeholder that crashed every non-English reply)
- Chat UI - Message bubbles, typing indicator, auto-scroll, Enter to send
- Project Navigation - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5
- CSS3 (Flexbox, chat bubbles, animations)
- JavaScript (Vanilla JS, regex intent matching, quantity parsing)
- Google Fonts (Montserrat)

## 📁 Project Structure

restaurant-chatbot/
├── index.html # Chat window, quick replies, language picker
├── styles.css # Bubbles, typing indicator, responsive layout
├── script.js # Menu, intents, cart, billing, translations
└── README.md # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 Installation

1. Clone the repository
2. Open `index.html` in your browser, or use VS Code Live Server
3. No API key needed — everything runs locally

## 🎮 Usage

Try typing:

| You say | Bot does |

|---|---|
| `hi` | Greets you |
| `menu` | Shows menu with prices |
| `2 pizza and 1 coffee` | Adds both to cart |
| `my order` | Shows your cart |
| `remove pizza` | Removes it |
| `bill` | Itemised bill with GST |
| `pay` | Confirms order with order ID |
| `timings` / `location` / `offers` | Restaurant info |

## 🍽️ Menu

Pizza ₹299 · Burger ₹149 · Salad ₹129 · Pasta ₹249 · Biryani ₹279 ·
Dosa ₹99 · Coffee ₹79 · Juice ₹89 · Cake ₹119

Edit the `MENU` object in `script.js` to change items and prices.

## 🔮 Future Improvements

- [ ] Table reservation flow (date, time, guests)
- [ ] Voice input with Web Speech API
- [ ] Real payment gateway (Razorpay test mode)
- [ ] Order status tracking ("where is my order?")
- [ ] Connect to an LLM API for open-ended chat

## 📄 License

MIT License

## 👨‍💻 Author

V. Karthik — Built as part of the 135 Websites challenge.
