# KICKLAB — The Sneaker Store

An **original rebuild** inspired by the SmartDuke Technologies Facebook
reel 13 "A Sneaker Store" (408 views) in
`~/workspace/smartduke-copies/CATALOG.md`: a sneaker store site.
No source code, assets, or branding from SmartDuke or any real shoe
brand were copied — all code, copy, brand names (VOLT / STRIDE /
KINETIC are fictional inventions for this demo) and visuals here are
original, and all visuals are CSS/SVG illustrations.

## Honest caveat

This reel was documented from its **grid thumbnail only** — Facebook's
login wall blocked watching it in full. So this is a faithful
interpretation of the *type* of site (a sneaker store) rather than a
frame-by-frame copy: the layout, shoe names, colourways and prices
are my own inventions in that spirit.

## What it is

Bold sporty demo store (near-black + volt-lime + orange): a hero with
a large SVG sneaker that recolors live, a limited-drop countdown
banner, and a grid of 8 original sneakers — running, basketball,
lifestyle and skate — $85–$220, demo prices.

## Key interactions (all working)

- **Hero** — large SVG side-profile sneaker (drawn in SVG, no photos);
  colourway swatches under it recolor the hero shoe live.
- **Product grid** — 8 sneakers, each with 2–3 colourways; clicking a
  colourway dot recolors that shoe's SVG on the card and in the
  detail modal.
- **Detail modal** — size selector EU 40–46 with some sizes out of
  stock and disabled, colourway selector, add to cart.
- **Filters** — brand (VOLT / STRIDE / KINETIC), price range, sort
  (featured / price low→high / high→low), live search.
- **Drop countdown** — live-ticking timer to a release ~7 days out;
  the target date is persisted in `localStorage`
  (`sneaker-store-drop-target`) so it does not reset on reload.
- **Cart drawer** — quantities, remove, clear, subtotal, free
  shipping over $120 else $8, validated demo checkout (name / email /
  address / city) with a demo order number and confirmation. No
  payment is taken. Cart persists in `localStorage`.
- **Header** — language switcher EN/عربي with a cart badge that pops
  when an item is added; language saved to `localStorage`
  (`sneaker-store-lang`).
- **Bilingual EN/AR** — full RTL for Arabic, 120 locale keys with
  exact EN/AR parity.
- **Newsletter** — email validation with success / error states.
- All visuals are CSS/SVG only — no external photos.

## Run

```sh
npm run build   # tsc + vite build
npm run dev     # local preview
```

Local build only — not pushed to GitHub, not deployed to Vercel.
