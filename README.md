# Lucky Loops PH — simple catalogue website

Plain HTML, CSS and JavaScript. No build step, no npm install, no database.
Open `index.html` in a browser and it works.

**Products:** macramé bracelets with natural crystal beads — 27 crystals, 18 rope colours.
**Material:** 0.8 mm Chinese knotting cord.
**Prices:** wrist size in 1 cm steps, 13–20 cm — 13–16 cm ₱149, 17–18 cm ₱159, 19–20 cm ₱169.
**Look:** taken from the shop logo — wine `#4e020b`, gold `#c9a44c`, ivory `#fbf7f0`.

## Files

```
index.html         page structure and copy
css/styles.css     all styling and colour tokens
js/products.js     shop details + bracelets + rope colours  ← edit this
js/app.js          catalogue, size + colour picker, basket, order image
images/logo.png            full logo, original size (master)
images/logo_720.png        full logo used in the hero
images/knot_emblem.png     knot only, original size (master)
images/knot_emblem_96.png  knot used for the header + footer mark
images/knot_emblem_256.png knot, spare size
images/favicon.png         64 px favicon from the knot
images/hero.jpg            optional hero photo (add it yourself)
```

The `_720` / `_96` / `_256` files are resized copies made from the masters.
Keep the masters so you can regenerate if the logo changes.

## Where the logo appears

- **Header + footer mark** — `SHOP.logo` = `images/knot_emblem_96.png`
- **Hero plate** — `images/logo_720.png`, set in `index.html` (`figure.hero-logo`).
  Hidden below 900 px wide so the hero stays readable on phones.
- **Browser tab icon** — `images/favicon.png`

To swap in a new logo, replace the files and keep the same names.

## Hero photo

The hero currently uses `images/hero.jpg` (1600 × 900, 147 KB, converted from
the original `images/heroImage.png`). Set in `js/products.js`:

```js
heroImage: "images/hero.jpg",
heroImagePosition: "center",   // try "left", "right", "62% center"
```

The photo fills the hero and fades into the wine background from the left, so
the headline stays readable. The logo plate on the right is replaced
automatically. Leave `heroImage: ""` to show the logo plate instead.

To change the photo: save the new one as `images/hero.jpg` (landscape,
1600 px wide or more) and reload. Keep the subject on the right two-thirds.

## Rope colour swatches

Each circle shows a real crop of the cord, taken from the spool photo.

- `images/ropes.png` — master flat-lay (18 spools, 6 × 3)
- `images/swatches.jpg` — 6 × 3 sprite (128 px cells) cut from the master,
  used by the site

`ROPE_COLORS` in `js/products.js` is ordered row by row to match the sprite:
Champagne, Antique Gold, Marigold, Coral Blush, Crimson, Oxblood / Sea Glass,
Deep Forest, Moss, Mint, Azure, Indigo / Petal, Mauve, Fuchsia, Lavender,
Violet, Black.

If you add or reorder colours, the sprite must be rebuilt to match. Send the
new flat-lay and the order will be re-cut. Set `swatchSprite: ""` to fall back
to plain colour circles (the `hex` values are sampled from the same photo).

## Editing the catalogue

Open `js/products.js`.

1. **Shop details** — `SHOP` holds the name, location, lead time, payment
   methods, logo, and your Facebook / Instagram / email links.
   Leave a link as `""` and it is hidden or falls back to the order steps.
2. **Rope colours** — `ROPE_COLORS` is the swatch list. Each entry needs the
   visible `name` and a `hex` colour for the dot. Add or remove freely.
3. **Bracelets** — each entry looks like this:

```js
{
  id: "amethyst",              // unique, no spaces
  name: "Amethyst",
  badge: "Bestseller",          // "" for no badge
  hue: 270,                     // 0–360, colour of the placeholder tile
  image: "",                    // or "images/amethyst.jpg"
  crystal: "Amethyst",          // used in search
  blurb: "Short description.",
  specs: {
    Crystal: "Amethyst",
    Rope: "Choose any rope colour",
    Closure: "Adjustable slider",
    Size: "13–20 cm",
  },
}
```

4. **Wrist sizes and prices** — edit the `SIZES` list. Each entry is
   `{ id, label, price }`. The chosen size sets the price on every card and in
   the product popup, so products do not store a price.
5. **Sold out / restocking** — add `soldOut: true` to a product and it moves to
   the "Restocking soon" group at the bottom of the catalog, gets a "Sold out"
   badge and its order button is disabled. Delete the line when the stone is
   back in stock.
6. **Photos** — drop a square or 4:3 photo into `images/`, then set
   `image: "images/your-file.jpg"`. Keep each photo under ~300 KB. If `image`
   is empty, a coloured tile with initials shows instead.

## Basket and order summary

There is no checkout. Each popup asks for **wrist size** and **rope colour**, then
adds the piece to a basket.

- The basket is stored in `localStorage` (key `luckyloops-basket-v1`), so it
  survives a refresh. "Clear basket" empties it.
- **Save image** builds a 1080 × 1200 PNG receipt with the logo, items, total and
  the shop handles. It downloads as `lucky-loops-order.png`.
- **Copy order** copies the same summary as plain text for Messenger or
  Instagram. If the browser blocks clipboard access (common on `file://`), a
  text box opens so the order can be copied manually.
- The basket also works as a screenshot: logo, items, total and handles are all
  inside the panel.

## Viewing it

- Double-click `index.html`, or
- From this folder: `python -m http.server 8000` then open
  `http://localhost:8000`

## Publishing

Any static host works:

- **Netlify** — drag this folder onto app.netlify.com/drop
- **GitHub Pages** — push the folder to a repo, then Settings → Pages →
  deploy from the `main` branch root
- **Vercel** — import the folder as a static project

No environment variables or server required.

## Updating the live site

There is no database. The catalog is one file (`js/products.js`), so the
whole site is a static upload:

1. Edit `js/products.js` (add a crystal, mark one `soldOut: true`, change a
   size price).
2. Re-upload the folder to your host (Netlify Drop again, or `git push` for
   GitHub Pages / Vercel).
3. The live site updates in seconds.

If later you want to edit from your phone without touching code, the usual
upgrade is a git-based CMS (Decap, Pages CMS) or a headless CMS (Sanity) on top
of this same site. A database is only needed once you take orders or payments
online.

## Notes

- The 27 crystals are the real stock list. Their photos are still placeholder
  tiles — add each stone photo and set `image` to show the real bead.
- Ordering is "build a basket, then message us" style, so the site collects no
  payment details or customer data.
- Natural stones vary in colour and pattern; the copy already says so.
- Prices live in `SIZES` only — changing a size price updates the cards, the
  popup and the basket total automatically.
