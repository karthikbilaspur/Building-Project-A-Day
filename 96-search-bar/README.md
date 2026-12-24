# 🔍 Search Bar

A search app built with HTML, Bootstrap 4, CSS, and Vanilla JavaScript. Search and filter restaurants by name, cuisine, location, and minimum rating, with a details popup for each place.

## ✨ Features

24 lines hidden
restaurant-finder/
├── index.html # Navbar, search form, results grid, modal, footer
├── styles.css # Search box, cards, stars, modal, responsive styles
├── script.js # Restaurant data, search/filter logic, modal
└── README.md # Project documentation

Code

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 How to Run

10 lines hidden
A restaurant is shown only if it passes all four checks. Empty search / "All" options pass everything.

🔌 Connecting a Real API
Replace the local restaurants array in script.js with:

JavaScript
const res = await fetch("https://your-api.com/restaurants");
const restaurants = await res.json();
displayResults(restaurants);
Each restaurant object needs: id, name, cuisine, location, rating, description, address, phone.

👨‍💻 Author
V. Karthik — Built as part of the 100 Days 100 Websites challenge.

📄 License
MIT License
