
# 🛒 Amazon Clone

An Amazon-style product listing page with category filtering, search, deals, star ratings, add-to-cart, and paginated loading via both a Load More button and infinite scroll. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- Amazon-style Header - Dark navy top bar, orange search button, cart icon with live count
- Category Nav - Home, Deals (discounted items only), Electronics, Books, Home & Kitchen
- Search - Filter products by name with button click or Enter key
- 24-Product Catalog - Loaded 8 at a time with simulated API delay
- Load More + Infinite Scroll - Both work, guarded against duplicate fetches
- Deal Badges - Auto-calculated discount percentage and strikethrough MRP
- Star Ratings - Rating and review count on every card
- Add to Cart - Button confirms and cart badge increments
- Loading Spinner - Shows only while data is actually loading
- End State - "You've seen all products" when the catalog is exhausted
- Project Navigation - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5
- CSS3 (Grid, Flexbox, Keyframe Spinner)
- JavaScript (Vanilla JS, Promises, async/await, Event Delegation)
- Font Awesome 6.2.1 (CDN)

## 📁 Project Structure

amazon-clone/
├── index.html    # Header, search, nav, products grid, loader
├── styles.css    # Amazon theme, product cards, spinner
├── script.js     # Catalog data, pagination, filter, search, cart
└── README.md     # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 How to Run

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder
2. Open `index.html` in your browser, or use VS Code Live Server
3. Scroll down or click Load More to load the next 8 products

## ⚙️ How Pagination Works

```javascript
let isLoading = false; // guard: blocks duplicate fetches while loading

async function loadNextPage() {
    if (isLoading) return;
    isLoading = true;
    const { items, hasMore } = await fetchProducts(page);
    // render items, toggle Load More / end message
    isLoading = false;
}
````

`fetchProducts()` currently slices a local array after a 600ms delay to simulate a network call. To use a real API, replace its body with:

```javascript
const res = await fetch(`https://your-api.com/products?page=${page}`);
return res.json(); // { items, total, hasMore }
```

## ⚠️ Disclaimer

Built for learning purposes only. Not affiliated with Amazon.

## 👨‍💻 Author

V. Karthik — Built as part of the 100 Days 100 Websites challenge.

## 📄 License

MIT License
