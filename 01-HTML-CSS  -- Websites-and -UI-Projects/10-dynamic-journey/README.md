# 🗺 Dynamic Journey: The Explorer's Quest

Project **10** from my 100 Days 100 Websites challenge.

A small arcade game. Move the explorer, collect gems,
dodge rocks and the chasing slime, and use power-ups
to stay alive as long as you can.

## How to Play

| Action | Control |

|---|---|
| Move | Arrow keys, WASD, or on-screen touch buttons |
| Activate power-up | `P` key or the Activate Power-up button |
| Pause / resume | `Esc` key or the Pause button |

| Item | Effect |

|---|---|
| 💎 Gem | +10 score |
| 🔵 Power-up orb | +1 power-up in inventory |
| ⚡ Active power-up | Invincible for 10 seconds |
| 🪨 Rock | -5 health |
| 🟣 Slime | -10 health, chases you |

Game ends when health reaches 0.

## Features

- Start, pause, and game over overlay
- Slime enemy that chases the explorer every frame
- Random placement that avoids overlapping other items
- 6 switchable environment gradients
- Health bar that changes color: green, orange, red
- Score, gems, and high score stats cards
- High score saved in `localStorage`
- Sound effects generated with WebAudio, no audio files
- Sound on/off toggle
- Dark mode and larger font toggle
- Touch controls for mobile
- Previous / Next project navigation via shared `../../nav.js` and `../../nav.css`
- Responsive layout with collapsible sidebar on mobile

## How It Works

Positions are kept in JavaScript variables as percentages
and written to the DOM each frame. They are never read back
from `style`, so a missing value can never become `NaN`.

The game loop uses `requestAnimationFrame` with delta time,
so movement speed stays consistent on 60Hz and 120Hz screens.

Collision is distance based:

```js
function distance(a, b) {
  const dx = a.x - b.x;
  const dy = (a.y - b.y) * 1.6;
  return Math.hypot(dx, dy);
}
```

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript

## Author

V.Karthik
