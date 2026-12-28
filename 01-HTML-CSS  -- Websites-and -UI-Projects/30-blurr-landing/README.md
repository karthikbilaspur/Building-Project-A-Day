# 🦙 Soko — AI Launch

A launch landing page for Soko — revolutionizing the way you experience AI.
Part of the Building-Projects-A-Day series by V.Karthik.

## ✨ Features

- Full-screen blurred gradient background (pure CSS, no image file needed)
- Centered hero overlay with floating logo, heading, tagline, and CTA button
- Learn More modal with 4 feature cards and an email notify form
- Accessible modal: `role="dialog"`, focus trap, focus returns to the
  Learn More button on close, Esc / backdrop / × to dismiss
- Email validation with inline error state; signup saved to `localStorage`
  and recognized on return visits ("You're already on the list")
- Social links with Font Awesome icons and hover animations
- Fade-up entrance animation, responsive text with `clamp()`,
  `prefers-reduced-motion` support

## 🛠 Technologies Used

- HTML5, CSS3 (gradients, blur filter, keyframe animations, grid)
- Vanilla JavaScript (event listeners, localStorage)
- Google Fonts (Montserrat), Font Awesome 6.2.1

## 📁 Project Structure

30-soko-launch/
├── index.html # Hero overlay + modal
├── styles.css # Background, overlay, modal, animations
├── script.js # Modal, focus trap, notify form
└── README.md

Also uses shared `../../nav.css` and `../../nav.js` for previous/next
project navigation and the site footer — remove those two lines from
`index.html` if using the project standalone.

## 🚀 Installation

Open `index.html` in a browser, or use VS Code Live Server.

## 🖼 Using Your Own Background Image

The background is a CSS gradient by default. To use a photo:

1. Add `llama5-background.jpg` to this folder
2. In `styles.css`, uncomment the `background-image` lines inside `.background`

## 🎮 Usage

- Click **Learn More** to open the features modal
- Enter your email and click **Notify Me** to join the launch list
- Close the modal with `×`, clicking outside it, or pressing `Esc`

## 🔮 Future Improvements

- [ ] Countdown timer to launch day
- [ ] Typing animation for the tagline
- [ ] Animated particle / starfield background
- [ ] Real waitlist backend instead of localStorage
- [ ] Dark / light theme toggle

## 📄 License

MIT License.

## 🙏 Acknowledgments

- Font Awesome for the social media icons
- Google Fonts for the Montserrat font

## 👨‍💻 Author

V. Karthik — Built as part of the 100 Days 100 Websites challenge.
© 2026 V.Karthik. All Rights Reserved.
