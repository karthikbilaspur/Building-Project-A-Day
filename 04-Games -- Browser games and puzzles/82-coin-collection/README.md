# Coin Collector

Move with arrow keys or WASD, collect coins, avoid the obstacle, and beat your high score in 60 seconds.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../nav.css` and `../nav.js` in the parent folder for previous/next navigation.
3. Open `index.html` in your web browser and click Start Game.

## How To Play

- Move: Arrow Keys or WASD (on-screen buttons on mobile)
- Coin: +10 points, respawns in a new spot
- Brick: -5 points, 1 second invincibility
- Time: 60 seconds
- High score saved in localStorage

## Fixes From Original

- Removed missing `sprite.png`, character/coin/obstacle use emoji
- Added Up/Down movement, original only had Left/Right
- Bounded arena instead of full window, character cannot leave
- Coin stays until collected, original teleported every 2s
- Obstacle is -5 with cooldown, original reset score to 0 every 100ms
- Smooth movement with requestAnimationFrame

## Files

- `index.html` - structure
- `styles.css` - arena and layout
- `script.js` - game loop, collisions, timer
