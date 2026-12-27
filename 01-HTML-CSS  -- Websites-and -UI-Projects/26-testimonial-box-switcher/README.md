# 💬 Client Success Stories

Testimonial carousel with flip cards, plus an all-reviews grid
and an add-your-own-review form.

## ✨ Features

- Working 3D flip cards — front quote, gradient back with the
  longer story (click or Enter/Space)
- Autoplay with honest progress bar (requestAnimationFrame):
  pauses on hover, keyboard focus, or hidden tab, and *resumes
  where it left off* instead of restarting
- Prev/next, pill dots, counter, shuffle 🔀, swipe, ← → keys
  (ignored while typing in the form)
- Summary chips: average rating, review count, % five-star
- All Reviews grid: filter by rating, sort by rating/name,
  click a card to jump the carousel to it
- Add your review: star picker with hover preview, saved in
  localStorage, appears instantly with a YOURS tag
- Initials avatars with per-name gradients (no external images),
  dark mode, screen-reader announcements without focus stealing

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo root so
`../nav.css` and `../nav.js` resolve for previous/next navigation.

## 🛠 Tech

HTML5 · CSS 3D transforms · Vanilla JS · localStorage

## Version History

- 1.0.0: Flip/icons broken by missing CSS descendant spaces,
  autoplay stole focus, progress bar double-animated
- 2.0.0: Fixed flip, rAF autoplay with pause-resume, reviews
  grid, add-review form, shuffle, dark mode

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
