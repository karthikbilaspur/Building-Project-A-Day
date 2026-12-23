# Memora — Memory Game

A card-matching memory game built with plain HTML, CSS, and JavaScript.
Flip two cards at a time, remember where they are, and find all the pairs
in as few moves as possible.

Part of the **100 Days 100 Websites** challenge.

## Features

- 4 difficulties — Easy (6 pairs), Medium (8), Hard (12), Expert (18)
- 4 card themes — Animals, Food, Space, Symbols
- 3D card flip animation with shake feedback on a wrong match
- Live HUD — timer, moves, pairs found, best score
- Best score saved per difficulty in `localStorage`
- Pause / Resume (`P` or Space) with board blur
- Peek button — reveals all cards for 1.5s, costs +3 moves
- Restart anytime (`R`)
- Fully responsive, keyboard accessible, reduced-motion friendly

## How to Play

1. Pick a difficulty and theme.
2. Press **New game**.
3. Click two cards. If they match, they stay face up.
4. Match all pairs to win. Fewer moves = better score.

## Tech

- HTML5 — semantic layout, ARIA labels, live status region
- CSS3 — Grid board, `preserve-3d` card flips, custom properties
- Vanilla JavaScript — Fisher-Yates shuffle, no libraries or frameworks

## Project Structure
