# CRUNCH RIOT

Landing page for an invented chips brand: warped display type, three
flavors that recolor the whole page, and a catch-the-chips game that
pays out a scratch-card discount code.

## Run locally

Open `index.html` in a browser. Everything is local — fonts and the
GSAP libraries are vendored, so it works offline and from `file://`.

## Structure

- `index.html` — the whole page: hero, flavor lineup, game, story, drop signup
- `css/style.css` — one stylesheet, sectioned in page order; flavor colors
  are CSS variables swapped by `body[data-flavor]`
- `js/main.js` — hero warp + flavor switching, GSAP motion, the game,
  and the scratch card
- `assets/` — the three bag cutouts
- `fonts/`, `libs/` — Archivo Black, Inter, GSAP + ScrollTrigger (vendored)

## Notes

- The hero is sized against viewport height, so the flavor picker is
  always visible without scrolling.
- All animation is fail-visible and skipped for reduced-motion users.
- The drop form and discount code are front-end only (no backend).
