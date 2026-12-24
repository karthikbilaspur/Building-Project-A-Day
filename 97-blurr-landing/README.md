
# 🦙 Soko

A launch landing page for Soko — revolutionizing the way you experience AI.

## ✨ Features

- Full-screen blurred gradient background (pure CSS, no image file needed)
- Centered hero overlay with logo, heading, tagline, and call-to-action button
- Learn More modal with 4 feature cards and an email notify form
- Email signup saved to `localStorage`
- Social media links with Font Awesome icons and hover animations
- Fade-up entrance animation and responsive text with `clamp()`
- Footer with copyright information
- Previous / Next project navigation via shared `../nav.js` and `../nav.css`

## 🛠️ Technologies Used

- HTML5
- CSS3 (Gradients, Blur Filter, Keyframe Animations, Grid)
- JavaScript (Vanilla JS, Event Listeners, localStorage)
- Google Fonts (Montserrat)
- Font Awesome 6.2.1

## 📁 Project Structure

soko-launch/
├── index.html    # Hero overlay, modal, footer
├── styles.css    # Background, overlay, modal, animations
├── script.js     # Modal open/close, notify form, social clicks
└── README.md     # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 Installation

1. Clone the repository to your local machine
2. Open `index.html` in a web browser, or use VS Code Live Server

## 🖼️ Using Your Own Background Image

The background is a CSS gradient by default so the page works without any image files. To use a photo:

1. Add `llama5-background.jpg` to this folder
2. In `styles.css`, uncomment the `background-image` lines inside `.background`

## 🎮 Usage

- Click Learn More to open the features modal
- Enter your email and click Notify Me to join the launch list
- Close the modal with the `×`, clicking outside it, or pressing `Esc`
- Hover the social icons to see the lift animation

## 🔮 Future Improvements

- [ ] Countdown timer to launch day
- [ ] Typing animation for the tagline
- [ ] Animated particle / starfield background
- [ ] Real waitlist backend instead of localStorage
- [ ] Dark / light theme toggle

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Font Awesome for the social media icons
- Google Fonts for the Montserrat font

## 👨‍💻 Author

V. Karthik — Built as part of the 100 Days 100 Websites challenge.
