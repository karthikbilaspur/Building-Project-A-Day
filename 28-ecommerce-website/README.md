# E-commerce Website

Upgraded demo store: hash routing, search + sort, product modal (Esc to close),
cart with quantities / remove / clear, checkout summary, saved dark theme, toast notifications.

## Structure

```text

ecommerce-website/
  index.html
  styles.css
  script.js
  README.md
  product-images/
    product1.jpeg   <- Cozy Knit Sweater
    product2.jpeg   <- Adventure Backpack
    product3.jpeg   <- Ergonomic Office Chair
```

Keep your existing images inside `product-images/` with those exact names
(or edit the `image:` paths at the top of `script.js`).

## Project navigation

`index.html` includes, like the other projects:

- `<link rel="stylesheet" href="../nav.css">`
- `<body data-project="ecommerce-website">`
- `<script src="../nav.js"></script>` before `script.js`

Change `data-project` to your exact folder name in nav.js PROJECTS
(e.g. `12-ecommerce-website`) if it differs, otherwise prev/next will not match.

## Run

Open `index.html` in a browser, or serve the repo root so `../nav.js` resolves.
