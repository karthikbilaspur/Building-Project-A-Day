
# 🍽️ Progress Steps

A modern and responsive restaurant website built using HTML, CSS, and JavaScript, with an interactive menu, cart, favorites, item detail modal, and a live ordering progress tracker.

## ✨ Features

- Responsive design for mobile, tablet, and desktop
- Sticky navigation with live cart item count
- Interactive menu cards with Add to Cart and View More
- Modal window for menu item details and ingredients
- Favorite (heart) button for menu items
- Cart with remove item, automatic total calculation, and checkout
- Live progress steps for the ordering process that advance as you order
- Smooth scrolling and hover animations
- Previous / Next project navigation via shared `../nav.js` and `../nav.css`

## 🛠️ Technologies Used

- HTML5 for structuring content
- CSS3 for styling, Flexbox layout, and animations
- JavaScript (Vanilla) for interactivity and cart logic
- Font Awesome 6.2.1 for icons

## 📁 File Structure

```text
restaurant-website/
├── index.html    # Main HTML file
├── styles.css    # Styling, layout, modal, progress steps
├── script.js     # Cart, modal, favorites, progress logic
└── README.md     # Project documentation
```

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🔄 Ordering Process

| Step | Action | Trigger |
| --- | --- | --- |
| 1. Choose Your Meal | Browse the menu | Page load |
| 2. Add to Cart | Add a dish from card or modal | Add to Cart click |
| 3. Checkout | Proceed to payment | Checkout click |
| 4. Order Confirmation | Order placed, cart clears | After checkout |

Removing all items from the cart resets the tracker back to Step 1.

## 🔧 Troubleshooting

- Website not displaying correctly? Clear the browser cache and reload (`Ctrl + Shift + R`)
- JavaScript not working? Open the browser console (F12) and check for errors
- Icons not showing? Check your internet connection, Font Awesome loads from CDN
- Previous/Next nav missing? Make sure `nav.css` and `nav.js` exist in the parent folder

## 🔮 Future Development

- [ ] Add more menu items and categories with food images
- [ ] Quantity selector (+ / -) in the cart
- [ ] Save cart and favorites in `localStorage`
- [ ] User authentication and real ordering system
- [ ] Reservation and Login/Register sections
- [ ] Improve accessibility and SEO

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

V. Karthik

Built as part of the 100 Days 100 Websites challenge.

## 🙏 Acknowledgments

- [Font Awesome](https://fontawesome.com) for the icons used in the project
