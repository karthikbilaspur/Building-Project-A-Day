# 💧 Drink Water

Project **26** from my 100 Days 100 Websites challenge.

A daily water intake tracker. Set a goal in liters, click the
250ml glasses as you drink, and watch the big cup fill up.

## Features

- Set a custom daily goal (snapped to 250ml steps)
- Small cups are generated from the goal — 2L = 8 cups, 3L = 12 cups, 1.5L = 6 cups
- Click the last filled cup again to un-fill it
- Big cup shows percentage filled and liters remaining
- Stats cards: today, % of goal done, all-time total
- Progress saved in `localStorage`
- Cups reset automatically on a new day, all-time total is kept
- Dark mode, larger font toggle, and accent color changer
- Collapsible "How it works" section
- Share links for Facebook, X, LinkedIn, and WhatsApp
- Previous / Next project navigation via shared `nav.js` and `nav.css`
- Responsive layout with collapsible sidebar on mobile

## Usage

1. Open `index.html` in a browser, or visit the live demo.
2. Enter a goal in liters and click **Set Goal** (optional, default is 2L).
3. Click a small cup for every 250ml glass you drink.
4. Click **Reset Today** to start the day over.

No build step or dependencies. Just HTML, CSS, and vanilla JavaScript.

## How It Works

Each small cup is 250ml (`0.25L`).

```js
const totalCups = () => Math.max(1, Math.round(goal / 0.25));
