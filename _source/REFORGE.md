# Victory Dispensary: website redesign preview

A redesign concept for **victorydispensaryny.com** (Victory Dispensary, 3655 E Tremont Ave, Throgs Neck, Bronx, NY 10465, license OCM-CAURD-25-000324).
This is a **preview**, not the live site. Every page is `noindex`.

## What the reforge changed
- **Platform:** WordPress/Elementor removed. Static HTML, one CSS file and one JS file with zero dependencies.
- **Identity:** Victory's own brand. Their logo is in the header, age gate, pickup bar and favicon, and the palette is limited to the colors the live site uses: black, charcoal (#1A1A1A / #2E2E2E / #3F3B3C), white, yellow #FFCC00 with the #F7D23E to #D4A41C gold gradient, leaf green #1CA022 / #7DC31B, brown #875921 and accent orange #F96D1C. Fonts are Big Shoulders Display, Graduate (varsity numerals) and Manrope. A small V chevron is used only as an accent (bullets, arrows, section markers).
- **Hero video:** their existing hero video (Victory-video.mp4) is back, re-encoded from 32.7 MB to 10.2 MB (desktop) and 4.4 MB (mobile). It has a pause control, does not autoplay when reduced motion or data saver is on, and pauses when scrolled off screen. NOTE: it contains broadcast NBA/MLB footage; confirm licensing before using it on the live site.
- **Imagery:** 8 licensed Freepik stock photos, each color-graded in Magnific to one cinematic look (warm, high-contrast stadium light, inky shadows, golden highlights, grain). The site's own logo, category and product photos are kept.
- **Shop wiring:** every category and product button opens a real page on the live Leafly menu (`shop.victorydispensaryny.com`): 10 category menus built from the shop's 323 product URLs, with size variants grouped. Search, brand filter and sort all run on the page. "Topicals", which the old site linked to an empty collection, now lists the actual topical products.
- **Kept URLs:** `/`, `/about-us/`, `/daily-deals/`, `/events/`, `/education/`, `/cbd-for-stress/`, `/terpene-profile/`, `/understanding-cannabinoids/`, `/privacy-policy/`, `/terms-of-service/`. All source copy is carried over word for word (one source defect was removed: leaked `:chatgpt-content-reference{}` tokens).
- **New pages:** `/shop/` + 10 category menus, `/visit/`, `/pickup-delivery/`, `/loyalty/` (Victory League, using the rewards terms already published on the deals page), `/faq/`, `/ny-cannabis-rules/`, `/strain-guide/`, `/product-guide/`, `/brands/` (69 brands from the shop).
- **UX:** age gate with splash, live open/closed status (America/New_York), sticky glass pickup bar (store, status, Shop / Call / Directions, dismissible), mega-menu, mobile drawer, centered mobile layout with full-width CTAs (stacked when there are 3 or more), and `prefers-reduced-motion` support.

## Not invented
Prices appear only where the live site showed them. No deal amounts, event dates, reviews or delivery service are claimed. The events calendar shows the month with no fabricated events.

## Build
`node src/build.mjs` writes `dist/`.
