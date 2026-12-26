# 🧮 Scientific Calculator

A scientific calculator built with HTML, CSS, and JavaScript. Type full expressions like `2+3*sin(90)`, switch between degrees and radians, use memory, and reuse past results from history.

## ✨ Features

- Expression Input - Chain operations freely: `2+3*4`, `(5+5)/2`, `2^10`
- Scientific Functions - sin, cos, tan, log (base 10), ln (natural), √, exp, xʸ, π, e
- DEG / RAD Toggle - `sin(90)` = 1 in DEG mode
- Implicit Multiplication - `2π` and `2(3+4)` just work
- Memory - MC, MR, MS, M+ with on-screen indicator
- History Panel - Last 20 calculations, saved in `localStorage`, click to reuse
- Dark Mode - Toggle button, remembers your choice, respects system preference first visit
- Keyboard Support - Numbers, operators, Enter (=), Backspace, Esc (clear)
- Smart Formatting - `0.1 + 0.2` shows `0.3`, not `0.30000000000000004`
- Error Handling - Divide by zero and invalid input show `Error`, never `Infinity`/`NaN`
- Project Navigation - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5
- CSS3 (Grid, Dark Mode, Responsive)
- JavaScript (ES6+, localStorage, Event Delegation)

> No MathJS or any library needed — evaluation is done with a sanitized expression parser approach.

## 📁 Project Structure

scientific-calculator/
├── index.html # Display, keypad, memory row, history panel
├── styles.css # Calculator theme, buttons, dark mode
├── script.js # Expression evaluation, memory, history, keyboard
└── README.md # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 Installation

1. Clone the repository to your local machine
2. Open `index.html` in your browser, or use VS Code Live Server

## 🎮 Usage

- Click buttons or type on your keyboard to build an expression
- Press = or Enter to calculate
- DEG/RAD button switches angle mode for trig functions
- MS stores the current value, MR recalls it, M+ adds to it, MC clears it
- C clears only the current expression — memory and history are kept
- Click any history result to load it back into the display
- 🌙 toggles dark mode

## ⌨️ Keyboard Shortcuts

| Key | Action |

|---|---|

| `0-9` `.` `+` `-` `*` `/` `%` `^` `(` `)` | Insert |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete last character |
| `Esc` | Clear expression |

## 🔮 Future Improvements

- [ ] Factorial `n!` and inverse trig (sin⁻¹)
- [ ] Fraction display
- [ ] Graphing mode
- [ ] Copy result button

## 📄 License

MIT License

## 🙏 Acknowledgments

Inspired by the classic scientific calculator design.

## 👨‍💻 Author

V. Karthik — Built as part of the 135 Websites challenge.
