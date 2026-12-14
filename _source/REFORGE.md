# Victory Dispensary: website redesign preview

A redesign concept for **victorydispensaryny.com** (Victory Dispensary, 3655 E Tremont Ave, Throgs Neck, Bronx, NY 10465, license OCM-CAURD-25-000324).
This is a **preview**, not the live site. Every page is `noindex`.

## What the reforge changed
- **Platform:** WordPress/Elementor removed. Static HTML, one CSS file and one JS file with zero dependencies.
- **Identity:** a "night game" system: near-black base, trophy gold, bone and concrete neutrals, with Bronx-brick red and ultraviolet for deals. Big Shoulders Display + Graduate (varsity numerals) + Manrope. The **V chevron** is the brand device, used as the logo mark, bullets, section markers and the pickup-bar badge.
- **Imagery:** 8 licensed Freepik stock photos, each color-graded in Magnific to one cinematic look (warm, high-contrast stadium light, inky shadows, golden highlights, grain). The site's own logo, category and product photos are kept.
- **Shop wiring:** every category and product button opens a real page on the live Leafly menu (`shop.victorydispensaryny.com`): 10 category menus built from the shop's 323 product URLs, with size variants grouped. Search, brand filter and sort all run on the page. "Topicals", which the old site linked to an empty collection, now lists the actual topical products.
- **Kept URLs:** `/`, `/about-us/`, `/daily-deals/`, `/events/`, `/education/`, `/cbd-for-stress/`, `/terpene-profile/`, `/understanding-cannabinoids/`, `/privacy-policy/`, `/terms-of-service/`. All source copy is carried over word for word (one source defect was removed: leaked `:chatgpt-content-reference{}` tokens).
- **New pages:** `/shop/` + 10 category menus, `/visit/`, `/pickup-delivery/`, `/loyalty/` (Victory League, using the rewards terms already published on the deals page), `/faq/`, `/ny-cannabis-rules/`, `/strain-guide/`, `/product-guide/`, `/brands/` (69 brands from the shop).
- **UX:** age gate with splash, live open/closed status (America/New_York), sticky glass pickup bar (store, status, Shop / Call / Directions, dismissible), mega-menu, mobile drawer, centered mobile layout with full-width CTAs (stacked when there are 3 or more), and `prefers-reduced-motion` support.

## Not invented
Prices appear only where the live site showed them. No deal amounts, event dates, reviews or delivery service are claimed. The events calendar shows the month with no fabricated events.

## Build
`node src/build.mjs` writes `dist/`.
