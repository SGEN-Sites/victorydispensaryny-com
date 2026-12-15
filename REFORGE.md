# Victory Dispensary: website redesign preview

A redesign concept for **victorydispensaryny.com** (Victory Dispensary LLC, 3655 E Tremont Ave, Throgs Neck, Bronx, NY 10465, CAURD licence OCM-CAURD-25-000324).
This is a **preview**, not the live site. Every page is `noindex` and `robots.txt` disallows crawling.

## The concept: Under the Lights
Bronx championship culture meets a premium after-hours lounge. The site reads like a night game: a dark pitch with turf stripes, gold floodlight beams, a stadium-program grid with jersey numerals ("SEC 02 · THE MENU"), a live scoreboard in the hero, a ribbon ticker, a category reel, trading-card product cards, and full-bleed team-banner bands (gold for deals, green for rewards) with curved edges. A cannabis leaf, echoing the leaf in Victory's logo, is the brand device: page-hero outlines, team-card watermark, potency meter, bullet marks and seal.

## What the reforge changed
- **Platform:** WordPress/Elementor removed. Static HTML, one CSS file and one JS file with zero dependencies (`assets/css/site.css`, `assets/js/site.js`). The motion layer is written in its own two files (`src/styles/fx.css`, `src/js/fx.js`) and bundled into those two, so it can be reviewed or taken out on its own.
- **Logo:** Victory's own logo file, unaltered, in the header, age gate, drawer and footer.
- **Palette (measured):** sampled from the logo (greens #49B72F, #56B032, deep #1F8C29, lime #9DC236, gold #FDD420, orange #FB830F) and the live Elementor kit (#1CA022, #FFCC00, #875921, #3F3B3C, #222222). Roles: primary green #1CA022 (lit #3FCB4A), secondary gold #FFCC00, dark base #050E08, light #FCFAF6. Orange #FB830F is the single extra accent, used only for deals.
- **Type:** Sofia Sans ("Fast Break"), picked from three type options tried on this preview.
  - Black italic extra-condensed headlines and numerals lean forward like a broadcast graphic.
  - Sofia Sans Condensed carries labels and buttons; Sofia Sans is for reading.
  - It is a free Google Font (SIL Open Font License), self-hosted, and size-matched to the earlier Roboto design, so headlines keep the same size and line breaks.
  - Victory's current site uses Roboto and Roboto Slab; that pairing was option A.
- **Brand device:** a cannabis leaf replaced the V mark everywhere it appeared: section-label marks, ribbon and marquee separators, the deals seal, the pickup-bar badge, the potency meter and the card watermarks. The large leaf outlines behind the hero headlines were taken out, first from the home hero and then from every page hero. The leaf is a licensed premium stock vector from Magnific (item 392273133), redrawn into the site's icon set. The downloaded file itself is not in this repo.
- **Hero video:** Victory's existing hero video, re-encoded to 10.2 MB (desktop) and 4.4 MB (mobile). It has a pause control, does not play under reduced motion or Data Saver, and pauses off screen.
- **Home hero:** the full-bleed layout, picked from three hero layouts tried on this preview. The video fills the hero, with the headline over it and the scoreboard along the bottom.
  - A dark scrim sits behind the headline. It is heaviest at the left edge, stays strong past the end of the headline, and clears by 86% across.
  - The right side is kept light so the video stays visible behind the trophy. The green grade on the video eases off toward the right, and the only other shading is a strip under the header and the fade into the page at the bottom.
  - A gold cannabis-bud trophy floats slowly on the right of the hero. It rises in as the lights come on, then drifts and tilts on a 7.5 second loop over a pulsing glow and a pool of light. It holds still under reduced motion and when the video is paused. On phones it sits centred above the headline. The trophy art was supplied for this pitch and cut out of its background in Magnific. It is decoration and claims no award.
  - On phones the headline is centred, so the scrim darkens evenly behind the text instead.
- **Imagery:** 7 Freepik stock photos (night courts, floodlights, friends out at night) color-graded in Magnific to one look: warm, high contrast, deep shadows, glowing highlights, light grain. Thirteen images are AI-generated, and each is labelled in its alt text, a `data-ai` attribute and the footer. One is the empty rain-soaked court. Another is the product bundle in the home deals band: one product from each category, made in Magnific from the ten category product photos, set on a wooden table at night and graded to the same look as the photos. Its can and bottle labels match the real packaging. The logo, category medallions and every product photo are Victory's own. The Beverages and CBD medallions show a product on white rather than a photo with a background: the Ayrloom Pineapple Mango can, and the Hepworth CBD body oil bottle, cut out of its menu photo with Magnific's background removal. One product photo, High Falls Canna Garlic Breath, had a thin black line down its right edge; that one-pixel column was made white. Four are the flower close-ups on the strain-type picker, one for each type. The other seven are the pictures on the education cards and articles, each showing what its page covers: a notebook and jars of flower for the education hub, a CBD dropper with tea and a candle, a bud among citrus, pine and lavender for terpenes, a close-up of trichomes for cannabinoids, five different buds for the strain guide, a gavel and a sealed pouch for the cannabis rules, and a wallet, keys and a pickup bag for the first visit. The product guide card uses the product bundle. All of them were made in Magnific and graded to the same look.
- **Shopping flow:** every category and "shop now" button opens a page on this site that lists real products. There are 10 category menus, indica/sativa/hybrid menus, 71 brand pages and 280 product pages, each with its photo, price, size and potency as listed on Victory's live menu. The type chips, brand filter, search and sort all run on the page and keep their state in the URL. "Add" and "Add to cart on the live menu" open that exact product on `shop.victorydispensaryny.com`, where the cart and checkout live. Topicals, which the live site linked to an empty collection, now lists the topical products the menu actually carries.
- **Copy:** all source copy is carried over word for word. The live pages end in widgets (category list, product cards with old prices, rewards box) that were part of the captured text. Those are rebuilt as real modules, and the home page's "why choose Victory" block has its own section. Em dashes in captured copy (including one in the footer health warning) became spaced en dashes. Only the punctuation changed.
- **Kept URLs:** `/`, `/about-us/`, `/daily-deals/`, `/events/`, `/education/`, `/cbd-for-stress/`, `/terpene-profile/`, `/understanding-cannabinoids/`, `/privacy-policy/`, `/terms-of-service/`.
- **Sticky pickup bar:** appears after the hero, showing the store, live open/closed status, Shop now, Call and Directions. It hides over the footer, while typing, and while the menu or age gate is open. The visitor can dismiss it for the session.
- **Section transitions:**
  - The gold deals band and the green rewards band have smooth curved edges with a thin light rim, and their colour spills softly onto the dark background above and below.
  - The edges settle into their curve as they scroll into view. This happens in browsers that support scroll-driven animation, and not under reduced motion.
  - Hairline dividers fade out at their ends.
  - The footer and the page heroes blend into the background with no hard line.
- **UX and motion:** a 21+ splash gate with a drawn logo ring, live open/closed status in New York time, mega menus, a mobile drawer, scroll reveals, a pointer spotlight and card tilt, count-ups, parallax depth and marquee rails. Moving items pause on hover and focus, and everything settles under `prefers-reduced-motion`. On phones text is centred, every CTA is full width, and two or more CTAs stack.
- **"Lights on" motion layer:** the site switches its lights on like a stadium at night.
  - **Hero headline:** its words track in, arriving spread apart and out of focus, then closing up line by line.
  - **Scoreboard:** the values flip in character by character like a split-flap board, and the menu count rolls in on odometer reels. Every value lands on the real text.
  - **Section headings:** they switch on letter by letter like banks of floodlights, each word flares gold, and the section's jersey numeral lights with them.
  - **"Why choose Victory" line:** it lights word by word as it scrolls past.
  - **Category curve:** the ten categories stand on the inside of a curve that bends around the visitor, right across the window.
    - The card in front is the smallest, and the cards toward the sides come closer, their outer edges nearest. Both sides fade smoothly into the page, and the cards stand over a faint reflection that fades out below them.
    - Each card is a square product photo. Its name stays in the link for screen readers, and the caption under the curve names the card in front: its number, name, item count, a short line and a Shop button.
    - Every few seconds it steps on to the next card. It waits while the pointer or keyboard focus is on it, while it is off screen and while the tab is hidden.
    - A drag or a swipe moves the curve with the pointer or finger and settles on the nearest card; a quick flick carries on one card. Previous, next and pause buttons, the arrow keys, a sideways trackpad swipe or a click on a side card turn it too, and that stops the autoplay. An up-and-down swipe still scrolls the page.
    - Clicking a card beside the front one turns the curve to it and stays on the page, however slowly the click is made. Only the front card opens its menu.
    - Under reduced motion, or without JavaScript, the same cards sit in a plain grid with their names.
    - The owner first picked a horizontal ring from three formats tried on a preview page (`/lineup-options/`, which now forwards to the lineup on the home page), then asked for this curve in its place.
  - **Trading cards:** a hovered card's edge turns into a slow green-to-gold refractor foil, and a foil band drifts across the photo.
  - **Buttons:** they lean toward the pointer, and outline buttons fill with gold from the side the pointer entered.
  - **Reading line:** a gold hairline under the header fills as the page is read.
  - **Footer:** every page ends on a giant VICTORY, cut by the footer's edge over a field of floodlight bulbs. It lights up as the visitor reaches it.
  - **Rules:**
    - Pointer effects run only with a mouse.
    - Split text keeps the real words for screen readers.
    - Nothing that can be clicked moves with the scroll.
    - Under reduced motion, or without JavaScript, everything shows lit and still.
- **Layout fixes from a site-wide check:** every page was checked at 320, 390, 768, 1024 and 1440 px for boxes closer than 8 px, rows that stop short and sideways scrolling.
  - The category strip on the area pages no longer scrolls sideways at tablet widths: between 761 and 900 px each tile stacks its picture over its label.
  - On the smallest phones (320 to 359 px), the category pills and the product-guide cards no longer push the page sideways.
  - On those phones the pickup bar shows one full-width Shop now button instead of a store name cut down to "Vict…". Call, Directions and Hide stay.
  - Brands with four products or fewer show one centred row instead of a row that stops short.
  - The events calendar's day cells sit 8 px apart.
- **Strain-type picker ("Pick your team"):** Indica, Sativa, Hybrid and CBD are a row of photo panels, on the home page and on the Shop page.
  - The panel under the pointer or the keyboard focus opens wide and shows its Shop button. The others narrow but keep their name and item count, so all four can be read at once.
  - Each panel carries its type colour along its top edge and in its item count. The old cards drew the counts in a colour that never showed; they are now readable.
  - On touch tablets the four panels sit side by side at equal width. On phones they stack as slim photo bands with the name on the left and an arrow on the right.
  - The row is shorter than the old cards: 274 px against 300 px at desktop width, and 344 px against 350 px on a phone.
- **Long-form pages (About us, Our deals, Events, Education, Privacy policy and Terms of service):** the text-heavy sections are now compact.
  - Each section is a numbered chapter card, and the contents list carries the same numbers.
  - A long passage folds to six lines behind a "Keep reading" button, which opens it in place and turns into "Show less". A link reached with the Tab key inside a folded passage opens it.
  - A section with two or more sub-headings shows its opening text, then lists the sub-headings as an accordion.
  - A list of short items shows as a two-column checklist.
  - Every word of the source copy stays in the page; the text was compared word for word against the previous build. Without JavaScript nothing is folded.
  - The pages are 24 to 45 percent shorter on desktop and 36 to 59 percent shorter on phones.
- **Deals heading:** "Every Day Is Deal Day." keeps "Deal Day." together. It breaks as "Every Day Is / Deal Day." and never leaves "Day." alone on the second line. This applies to the home deals band and the Our deals page.

## Information architecture
The new structure follows patterns common to leading cannabis retail and lifestyle sites: a shop-first nav with a category mega menu, type and brand entry points, a learn hub, a store hub, rewards and neighbourhood pages. Each new page is Victory-specific and built from Victory's own facts.

| Area | Pages |
|---|---|
| Shop | `/shop/`, `/shop/<category>/` (10), `/shop/indica/`, `/shop/sativa/`, `/shop/hybrid/`, `/shop/product/<slug>/` (280), `/brands/` and `/brands/<brand>/` (71) |
| Deals and rewards | `/daily-deals/` (kept), `/rewards/` (the points terms Victory publishes on its deals page, plus a points calculator) |
| Learn | `/education/` (kept) and its three articles (kept), `/strain-guide/`, `/product-guide/`, `/ny-cannabis-rules/`, `/first-visit/`, `/faq/` (36 answers collected from Victory's own FAQ sections) |
| Visit | `/visit/`, `/pickup-delivery/`, `/areas/` with Throgs Neck, Castle Hill, Parkchester, Soundview, Pelham Parkway, City Island and Westchester |
| Victory | `/about-us/` (kept), `/events/` (kept), `/community/`, `/partner-with-us/`, `/contact/`, `/sitemap/` |

`/loyalty/`, from an earlier preview, now forwards to `/rewards/`. `/type-options/`, the page used to choose the type, now forwards to the home page.

## Not invented
- No deal amounts, event dates, reviews, ratings, awards, staff names or delivery service are claimed.
- The live site does not list a delivery service, so `/pickup-delivery/` says so.
- The live events calendar has no events, so the calendar shows the month with an honest empty state.
- Quotes on the rules, first-visit and pickup pages were checked word for word against Victory's own pages.
- The map is Google's own embed.

## Flags for the client
- **Hero video licensing:** the video contains broadcast sports footage. Confirm the rights before using it on the live site.
- **Menu data:** prices, potency and stock are as listed on the live menu on December 15, 2026. The live menu stays the source of truth, and every product page says so.
- **Name change:** the rewards program is called "Rewards". An earlier preview used an invented name ("Victory League"), which was dropped.
- **Leaf vector licence:** the leaf is a premium stock vector licensed through a Magnific Premium subscription. Confirm the licence covers Victory's live site before launch.
- **Menu photos that don't match their product:** Hepworth's CBD Body Oil with Lemongrass uses the same photo as the Lavender body oil, and Hepworth's CBD Lip Balm with Lavender shows a THC lip balm. Both are shown as the live menu lists them.
- **Missing source page:** `/terms-conditions/` could not be captured from the live site, so it was not rebuilt. `/terms-of-service/` was.

## Not built
These need content only Victory holds: careers, press, customer reviews, an accessibility statement and delivery ordering.

## Build
`node src/build.mjs` writes `dist/`: 397 pages including the 404, plus three forwarding pages. It bundles `styles/fx.css` after `styles/site.css` and `js/fx.js` after `js/site.js`. `node tools/check-dist.mjs` checks every internal link, image, srcset and #fragment. The build source is in `_source/`.
