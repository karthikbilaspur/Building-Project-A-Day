# 🧮 Scientific Calculator

A full scientific calculator with its own expression parser,
history, memory and a function grapher.

## ✨ Features

- Real parser, no `eval()` — tokenizer + recursive descent, so
  `2+3*4`, `2^3^2`, `3(4+1)`, `2pi` and `-5!` all behave correctly
- Functions: sin/cos/tan + inverses, ln, log₁₀, √, x², xʸ, |x|,
  eˣ, factorial, %, mod, constants π and e
- DEG / RAD toggle, ANS key, memory (MC/MR/M+/M−)
- History panel — last 30 calculations saved, click to reuse
- Graph f(x) on canvas: `sin(x)`, `x^2`, `1/x` (asymptotes handled)
- Smart editing: DEL removes a whole `sin(` at once; after `=`,
  typing a number starts fresh, typing an operator continues from ANS
- Keyboard: digits, operators, Enter, Backspace, Esc
- Floating-point cleanup (`0.1+0.2 = 0.3`), scientific notation for
  very large/small results, friendly error messages
- Dark mode, responsive

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo root so
`../nav.css` and `../nav.js` resolve for previous/next navigation.

## 🧪 Try these

- `sin(30)` → 0.5 (DEG mode)
- `2^10` → 1024
- `5!` → 120
- `sqrt(2)^2` → 2
- Graph: `sin(x)*x`

## 🛠 Tech

HTML5 · CSS Grid · Vanilla JS (recursive-descent parser) · Canvas · localStorage

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
