# 🌱 34 · Crowdfunding

A crowdfunding platform with live campaign progress, reward tiers,
pledge tracking, and confetti. Part of the Building-Projects-A-Day
series by V.Karthik.

## ✨ Features

- Campaign of the Week hero card + responsive campaign grid
- Animated progress bars with raised amount, % funded, backer count,
  and "days left" badges (urgent highlight under 7 days)
- Live search, category filter chips, sorting
  (trending / ending soon / most funded / highest goal)
- Platform stats header: total raised, backers, campaigns, your pledges
- Campaign reader modal with full story and:
- Reward tiers — click to select, amount fills automatically
- Quick amounts (₹100–₹2,500) or any custom amount from ₹10
- Simulated payment with processing state
- Confetti celebration on every successful pledge
- Special message if your pledge pushes a campaign to 100%
- Recent backers list, with your own pledges shown first
- Pledges persist in `localStorage` — totals, backer counts, and
  "💚 You backed ₹X" badges survive page refresh
- "My pledges" view, deep links (`index.html#campaign-3`),
  copy-link sharing, dark mode with saved preference

## 🛠 Technologies Used

- HTML5, CSS3 (grid, gradients, custom properties, keyframe animations)
- Vanilla JavaScript (rendering from data, localStorage, timers)
- Google Fonts (Poppins)

## 📁 Project Structure

34-crowdfunding/
├── index.html # Header, hero stats, campaigns, how-it-works, reader
├── styles.css # Layout, cards, progress bars, tiers, confetti
├── script.js # CAMPAIGNS data, search/filter, pledge flow
└── README.md

Also uses shared `../../nav.css` and `../../nav.js` for previous/next
project navigation and the site footer — remove those two lines from
`index.html` if using the project standalone.

## ✍ Adding a Campaign

Add one object to the `CAMPAIGNS` array in `script.js`:

```js
{ id: 9, emoji: '🎯', cover: 'linear-gradient(135deg,#111,#555)',
  category: 'Education', creator: 'Your Name', goal: 100000,
  raised: 25000, backers: 120, daysLeft: 15,
  title: 'My Campaign', desc: 'One-line summary.',
  story: 'The full story shown in the reader…',
  tiers: [[250, 'Supporter', 'Reward description.']],
  recentBackers: [['Priya S.', 500]] }

  Categories, filters, and stats update automatically.
Set featured: true on one campaign for the hero card.

🚀 Usage
Open index.html in a browser. Pick a campaign, choose a reward tier
or amount, and pledge — watch the progress bar move. Try pledging
₹8,700 to the Street Dog campaign to push it past 100%.

🔮 Future Improvements
 Create-a-campaign form
 Real payment gateway (Razorpay / UPI)
 Campaign updates feed from creators
 Email receipts for pledges
👨‍💻 Author
V. Karthik — Built as part of the 100 Days 100 Websites challenge.
© 2026 V.Karthik. All Rights Reserved.

