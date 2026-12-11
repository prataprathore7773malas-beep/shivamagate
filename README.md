# Shivam Crystal Agate

Crystal and gemstone store website — Shivam Crystal Agate, Khambhat, Gujarat.

**Live:** deployed on Cloudflare Pages (see repo Settings → Pages, or the Cloudflare dashboard).

## How it works

Static site, no framework. Source data and templates live here; `dist/` is the built site.

```
data/products.json     106 products (name, price, specs, images, category)
data/categories.json   12 collections
assets/products/       product photos, WebP, 900px max  -> served at /products/
assets/hero/           hero background images            -> served at /hero/
public/                styles.css, app.js, favicon — copied to dist as-is
build.mjs              the build: reads data + public, writes dist/
dist/                  built output — this is what gets deployed
```

## Build

```sh
node build.mjs
```

Then serve `dist/` with any static server.

## Editing products

Products live in `data/products.json`. Each entry:

```json
{
  "id": "2859177271148",
  "name": "Pyrite Zibu Coins",
  "cat": "gemstone",
  "price": "₹140",
  "priceValue": 140,
  "unit": "Piece",
  "desc": "...",
  "specs": { "Stone Form": "Tumble Stone", "Colour": "Golden" },
  "images": ["assets/products/pyrite-zibu-coins-1.webp"]
}
```

Add a photo to `assets/products/`, point `images` at it, run the build.

## Ordering

No payment gateway. The cart is kept in the browser (`localStorage`) and
"Send cart on WhatsApp" opens `wa.me/919712377693` with the order written out.
The shop confirms stock, price and shipping there.

## Deploy

Cloudflare Pages, connected to this repo:

- Build command: `node build.mjs`
- Build output directory: `dist`
- Environment variable: `NODE_VERSION` = `20`

Pages serves `dist/` as-is: clean URLs (`/about` -> `/about.html`), a `404.html`
fallback, and image paths relative to the site root (`/products/...`, `/hero/...`).
`dist/` is committed, so the site also works with no build step at all — the build
command only needs to run when `data/` or `public/` changes.
