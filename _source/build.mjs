// Victory Dispensary — static site generator (Node builtins only).  node src/build.mjs  ->  dist/
import fs from 'fs';
import path from 'path';
import { body, meta } from './lib/source.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = ROOT + 'dist/';
const F = JSON.parse(fs.readFileSync(ROOT + 'facts/client-facts.json', 'utf8'));
const PRODUCTS = JSON.parse(fs.readFileSync(ROOT + 'data/products.json', 'utf8'));
const SHOP = 'https://shop.victorydispensaryny.com';
const SITE = 'https://victorydispensaryny.com';
const DIRECTIONS = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent('Victory Dispensary, 3655 E Tremont Ave, Bronx, NY 10465');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- categories (our URL -> the live shop collection) ----------
const CATS = [
  { slug: 'flower', label: 'Flower', cat: 'flower', col: 'flower', img: 'c-flower.png', color: 'gold', blurb: 'Jars, eighths and ounces. Compare cannabinoids, terpenes and cultivation details.' },
  { slug: 'pre-rolls', label: 'Pre-Rolls', cat: 'preroll', col: 'preroll', img: 'c-preroll.png', color: 'bone', blurb: 'Singles and packs, ready to light. Infused options hit harder: read the label.' },
  { slug: 'vapes', label: 'Vapes & Carts', cat: 'cartridge', col: 'cartridge', img: 'c-vape.webp', color: 'uv', blurb: 'Live resin, distillate and all-in-ones. Compare extract type and hardware.' },
  { slug: 'edibles', label: 'Edibles', cat: 'edible', col: 'edible', img: 'c-edible.webp', color: 'brick', blurb: 'Gummies and chews. Start low, go slow: effects take longer and last longer.' },
  { slug: 'concentrates', label: 'Concentrates', cat: 'extract', col: 'extract', img: 'c-extract.webp', color: 'gold', blurb: 'Rosin, resin and badder. Much stronger than flower: ask the team first.' },
  { slug: 'tinctures', label: 'Tinctures', cat: 'tincture', col: 'tincture', img: 'c-tincture.webp', color: 'bone', blurb: 'Measured drops with set cannabinoid ratios. Check the label for serving size.' },
  { slug: 'beverages', label: 'Beverages', cat: 'beverage', col: 'beverage', img: null, color: 'brick', blurb: 'Infused sodas and seltzers. Dosed like edibles: pace yourself.' },
  { slug: 'topicals', label: 'Topicals', cat: 'topical', col: 'cbd', img: 'c-topical.webp', color: 'uv', blurb: 'Body oils and balms, applied to the skin.' },
  { slug: 'cbd', label: 'CBD', cat: 'cbd', col: 'cbd', img: null, color: 'gold', blurb: 'Cannabidiol oils, balms and more, for a non-THC-focused routine.' },
  { slug: 'merch', label: 'Merch & Gear', cat: 'merch', col: 'merch', img: null, color: 'bone', blurb: 'Victory tees, papers, batteries and lighters.' },
];
const isTopical = (p) => p.cat === 'cbd' && /body|balm|lotion|cream|salve|lip/i.test(p.name);
// only products that are live on the shop right now (scraped from its collections); the home picks always count
const isLive = (p) => !Object.keys(MEDIA).length || !!MEDIA[p.url] || PICKS.some((k) => k.url === p.url);
const productsFor = (c) => (c.cat === 'topical' ? PRODUCTS.filter(isTopical) : PRODUCTS.filter((p) => p.cat === c.cat)).filter(isLive);

// group size variants into one card
function group(list) {
  const m = new Map();
  for (const p of list) {
    const k = p.cat + '|' + p.brand + '|' + p.name;
    if (!m.has(k)) m.set(k, { ...p, variants: [] });
    m.get(k).variants.push({ size: p.size, url: p.url });
  }
  return [...m.values()];
}
// the live home page's staff picks + featured products, with the prices it showed
const PICKS = [
  { name: 'Wedding Cake', brand: 'Hashtag Honey', size: '1 g', cat: 'Cartridge', price: '$40', img: 'p-weddingcake.webp', url: SHOP + '/product/hashtag-honey-wedding-cake-1-g-cartridge-1-grams' },
  { name: 'Northern Lights', brand: 'Doobie Labs', size: '3.5 g', cat: 'Flower', price: '$52.21', img: 'p-northern.webp', url: SHOP + '/product/doobie-labs-northern-lights-3-5-g-flower-3-5-grams' },
  { name: 'Sour Diesel 10pk Preroll', brand: 'KOA Cannabis Co', size: '3.5 g · 10 pack', cat: 'Preroll', price: '$55.75', img: 'p-sourdiesel.webp', url: SHOP + '/product/koa-cannabis-co-sour-diesel-10pk-preroll-3-5-g-10-pack-preroll-3-5-grams' },
  { name: 'Vanilla Cola', brand: 'Ayrloom', size: '10 mg', cat: 'Beverage', price: '$5.31', img: 'p-vanillacola.jpg', url: SHOP + '/product/ayrloom-vanilla-cola-10-mg-beverage-10-milligrams' },
  { name: 'Zen (With Reishi Mushroom and Borneolum Extracts)', brand: 'Love Oui D', size: '300 mg', cat: 'Tincture', price: '$62.83', img: 'p-zen.jpg', url: SHOP + '/product/love-oui-d-zen-with-reishi-mushroom-and-borneolum-extracts-300-mg-tincture-300-milligrams' },
  { name: 'Nimbus Snacks | Live Resin', brand: 'Jaunty', size: '1 g', cat: 'Cartridge', price: '$60.18', img: 'p-nimbus.webp', url: SHOP + '/product/jaunty-nimbus-snacks-live-resin-cartridge-1-g-cartridge-1-grams' },
  { name: 'Gas Lit', brand: 'Find', size: '28 g', cat: 'Flower', price: '$160', img: 'p-gaslit.jpg', url: SHOP + '/product/find-gas-lit-28-g-flower-28-grams' },
  { name: 'Lemon Cane', brand: 'MFNY', size: '1 g', cat: 'Extract', price: '$55.75', img: 'p-lemoncane.avif', url: SHOP + '/product/mfny-lemon-cane-1-g-extract-1-grams' },
  { name: 'Orchard Sunrise', brand: 'Ayrloom', size: '100 mg · 10 pack', cat: 'Edible', price: '$18.58 / $25.66', img: 'p-orchard.png', url: SHOP + '/product/ayrloom-orchard-sunrise-100-mg-10-pack-edible-100-milligrams' },
];
const IMG_BY_URL = Object.fromEntries(PICKS.map((p) => [p.url, p.img]));
const PRICE_BY_URL = Object.fromEntries(PICKS.map((p) => [p.url, p.price]));
// live shop media scraped from the rendered Leafly collections (tools/leafly-scrape.mjs + fetch-product-images.mjs)
const MEDIA = fs.existsSync(ROOT + 'data/prod-media.json') ? JSON.parse(fs.readFileSync(ROOT + 'data/prod-media.json', 'utf8')) : {};
const mediaFor = (g) => { for (const v of [g, ...g.variants]) { const m = MEDIA[v.url]; if (m && m.file) return m; } return null; };
const LIVE = PRODUCTS.filter((p) => !Object.keys(MEDIA).length || !!MEDIA[p.url] || PICKS.some((k) => k.url === p.url));
const priceFor = (g) => { for (const v of [g, ...g.variants]) { const m = MEDIA[v.url]; if (m && m.price) return m.price; } return ''; };

// ---------- icons ----------
const I = {
  v: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M4 8h17l11 29L43 8h17L39 58H25z"/><path d="M26 58h12l-6-15z" opacity=".35"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg>',
  ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" fill="currentColor"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" fill="currentColor"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3z M3 6l9 7 9-7" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M9 17h12" stroke="currentColor" stroke-width="2.2"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m16 16 5 5" stroke="currentColor" stroke-width="2"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2"/></svg>',
  car: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11l2-5h10l2 5M4 11h16v6H4zM6 17v2M18 17v2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8" cy="14" r="1" fill="currentColor"/><circle cx="16" cy="14" r="1" fill="currentColor"/></svg>',
  id: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="11" r="2" fill="currentColor"/><path d="M6 16c.6-1.6 1.7-2.3 3-2.3s2.4.7 3 2.3M14 10h4M14 13h3" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>',
};
const vmark = (cls = '') => `<span class="vmark ${cls}">${I.v}</span>`;

// ---------- page plumbing ----------
let P = ''; // prefix to the site root for the page being rendered
const L = (p) => P + p; // link to a site path ('' = home)
const img = (f) => P + 'assets/img/' + f;
const resolve = (html) => html.replace(/\{\{L:([^}]*)\}\}/g, (m, p) => L(p));

const NAV = [
  { label: 'Shop', href: 'shop/', mega: true },
  { label: 'Deals', href: 'daily-deals/' },
  { label: 'Events', href: 'events/' },
  { label: 'Learn', href: 'education/', sub: [['Education hub', 'education/'], ['Strain guide', 'strain-guide/'], ['Product guide', 'product-guide/'], ['New York cannabis rules', 'ny-cannabis-rules/'], ['FAQ', 'faq/']] },
  { label: 'League', href: 'loyalty/' },
  { label: 'About', href: 'about-us/', sub: [['Our story', 'about-us/'], ['Brands we carry', 'brands/'], ['Pickup & delivery', 'pickup-delivery/'], ['Visit the store', 'visit/']] },
];

function header(cur) {
  const items = NAV.map((n) => {
    const on = cur.startsWith(n.href) ? ' aria-current="page"' : '';
    if (n.mega) {
      return `<li class="nav__item has-mega"><a class="nav__link" href="${L(n.href)}"${on}>${n.label}</a>
      <div class="mega" role="group" aria-label="Shop categories"><div class="mega__in">
        <div class="mega__grid">${CATS.map((c, i) => `<a class="mega__cat" href="${L('shop/' + c.slug + '/')}" style="--i:${i}"><span class="mega__num">${String(i + 1).padStart(2, '0')}</span><span>${c.label}</span>${I.arrow}</a>`).join('')}</div>
        <a class="mega__feature" href="${L('shop/')}"><img src="${img('ph-crew.jpg')}" alt="" loading="lazy" width="1920" height="1086"><span class="mega__feature-t"><small>Full menu · ${LIVE.filter(p=>p.cat!=='merch').length}+ products</small><b>Menu to cart in under a minute</b></span></a>
      </div></div></li>`;
    }
    if (n.sub) {
      return `<li class="nav__item has-sub"><a class="nav__link" href="${L(n.href)}"${on}>${n.label}</a><ul class="sub">${n.sub.map(([t, h]) => `<li><a href="${L(h)}">${vmark('vmark--xs')}${t}</a></li>`).join('')}</ul></li>`;
    }
    return `<li class="nav__item"><a class="nav__link" href="${L(n.href)}"${on}>${n.label}</a></li>`;
  }).join('');
  const drawer = NAV.map((n) => {
    const subs = n.mega ? CATS.map((c) => [c.label, 'shop/' + c.slug + '/']) : n.sub || [];
    return subs.length
      ? `<details class="dr__grp"><summary>${n.label}${I.plus}</summary><ul>${[[n.mega ? 'Full menu' : n.label + ' home', n.href], ...subs].map(([t, h]) => `<li><a href="${L(h)}">${t}</a></li>`).join('')}</ul></details>`
      : `<a class="dr__link" href="${L(n.href)}">${n.label}</a>`;
  }).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<div class="ticker" role="note"><div class="ticker__in"><span class="ticker__status" data-status>Open daily 10 AM – 11 PM</span><span class="ticker__sep">${vmark('vmark--xs')}</span><span>Thanks for visiting our new website!</span><span class="ticker__sep">${vmark('vmark--xs')}</span><a href="${L('loyalty/')}">Join the Victory League: 1 pt per $1</a><span class="ticker__sep">${vmark('vmark--xs')}</span><span>21+ with valid ID</span></div></div>
<header class="hdr" data-hdr>
  <div class="hdr__in wrap">
    <a class="brand" href="${L('')}" aria-label="Victory Dispensary home"><img class="brand__logo" src="${img('logo.png')}" alt="Victory Dispensary New York" width="306" height="318"><span class="brand__word">Victory<small>Dispensary · Bronx NY</small></span></a>
    <nav class="nav" aria-label="Main"><ul class="nav__list">${items}</ul></nav>
    <div class="hdr__acts">
      <a class="hdr__call" href="tel:${F.phone}" aria-label="Call ${F.phoneDisplay}">${I.phone}</a>
      <a class="btn btn--gold btn--sm hdr__cta" href="${L('shop/')}" data-magnet>${I.bag}<span>Order pickup</span></a>
      <button class="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="drawer" data-burger>${I.menu}</button>
    </div>
  </div>
</header>
<div class="drawer" id="drawer" hidden data-drawer>
  <div class="drawer__in">
    <div class="drawer__top"><span class="eyebrow">Menu</span><button class="burger" type="button" aria-label="Close menu" data-burger-close>${I.close}</button></div>
    <nav aria-label="Mobile">${drawer}</nav>
    <div class="drawer__foot"><a class="btn btn--gold btn--block" href="${L('shop/')}">${I.bag}Order pickup</a><a class="btn btn--ghost btn--block" href="tel:${F.phone}">${I.phone}Call ${F.phoneDisplay}</a><p class="drawer__addr">${F.address.street}, ${F.address.city}, ${F.address.region} ${F.address.postal}<br>Open daily 10 AM – 11 PM</p></div>
  </div>
</div>`;
}

function footer() {
  const col = (t, links) => `<div class="ftr__col"><h2 class="ftr__h">${t}</h2><ul>${links.map(([a, h, ext]) => `<li><a href="${ext ? h : L(h)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${a}</a></li>`).join('')}</ul></div>`;
  return `<footer class="ftr">
  <div class="ftr__finale">
    <img class="ftr__bg" src="${img('ph-floodlights.jpg')}" alt="" loading="lazy" width="1920" height="1086" data-parallax="0.12">
    <div class="wrap ftr__finale-in">
      <p class="ftr__big" aria-hidden="true"><span>Every win</span><span>deserves a</span><span class="gold">celebration.</span></p>
      <div class="ftr__visit glass">
        <p class="eyebrow">${vmark('vmark--xs')} Home field</p>
        <p class="ftr__addr">${F.address.street}<br>${F.address.city}, ${F.address.region} ${F.address.postal}</p>
        <p class="ftr__hours"><span class="status" data-status>Open daily 10 AM – 11 PM</span></p>
        <div class="cta-row"><a class="btn btn--gold" href="${L('shop/')}">${I.bag}Shop the menu</a><a class="btn btn--ghost" href="${DIRECTIONS}" target="_blank" rel="noopener">${I.pin}Directions</a></div>
      </div>
    </div>
  </div>
  <div class="wrap ftr__main">
    <div class="ftr__brand">
      <img src="${img('logo.png')}" alt="Victory Dispensary New York logo" width="306" height="318" loading="lazy">
      <p>Premium cannabis for champions. A licensed adult-use dispensary in Throgs Neck, the Bronx.</p>
      <ul class="ftr__social"><li><a href="${F.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${I.ig}</a></li><li><a href="mailto:${F.email}" aria-label="Email">${I.mail}</a></li><li><a href="tel:${F.phone}" aria-label="Call">${I.phone}</a></li></ul>
    </div>
    ${col('Shop', [['Full menu', 'shop/'], ...CATS.slice(0, 6).map((c) => [c.label, 'shop/' + c.slug + '/']), ['Deals', 'daily-deals/']])}
    ${col('Learn', [['Education hub', 'education/'], ['Strain guide', 'strain-guide/'], ['Product guide', 'product-guide/'], ['NY cannabis rules', 'ny-cannabis-rules/'], ['Understanding cannabinoids', 'understanding-cannabinoids/'], ['Terpene profiles', 'terpene-profile/'], ['CBD for stress', 'cbd-for-stress/'], ['FAQ', 'faq/']])}
    ${col('Victory', [['About us', 'about-us/'], ['Victory League', 'loyalty/'], ['Events', 'events/'], ['Brands', 'brands/'], ['Pickup & delivery', 'pickup-delivery/'], ['Visit', 'visit/']])}
    <div class="ftr__col"><h2 class="ftr__h">Contact</h2><ul><li><a href="tel:${F.phone}">${F.phoneDisplay}</a></li><li><a href="mailto:${F.email}">${F.email}</a></li><li>${F.address.street}<br>Bronx, NY 10465</li><li>Mon – Sun · 10 AM – 11 PM</li></ul></div>
  </div>
  <div class="wrap ftr__legal">
    <p><strong>For use only by adults 21+.</strong> Keep out of reach of children and pets. Contains cannabis, consume responsibly.</p>
    <p>WARNING: Cannabis may impair concentration and coordination. Do not drive or operate machinery while under the influence. Use during pregnancy or while breastfeeding may cause harm. In case of accidental ingestion or overconsumption, contact the National Poison Control Center hotline 1-800-222-1222 or call 9-1-1.</p>
    <div class="ftr__base"><span>© <span data-year>2026</span> Victory Dispensary LLC · License no. ${F.license}</span><span><a href="${L('privacy-policy/')}">Privacy policy</a> · <a href="${L('terms-of-service/')}">Terms of service</a></span></div>
  </div>
</footer>`;
}

function pickbar() {
  return `<aside class="pickbar" data-pickbar aria-label="Pickup store">
  <div class="pickbar__in glass">
    <a class="pickbar__store" href="${L('visit/')}"><img class="pickbar__logo" src="${img('logo.png')}" alt="" width="44" height="44"><span><small>Pickup at</small><b>Victory · Throgs Neck</b></span></a>
    <span class="pickbar__status"><span class="status" data-status>Open daily 10 AM – 11 PM</span></span>
    <div class="pickbar__acts">
      <a class="btn btn--gold btn--sm" href="${L('shop/')}">${I.bag}<span>Shop now</span></a>
      <a class="pickbar__ic" href="tel:${F.phone}" aria-label="Call the store">${I.phone}<span>Call</span></a>
      <a class="pickbar__ic" href="${DIRECTIONS}" target="_blank" rel="noopener" aria-label="Directions">${I.pin}<span>Directions</span></a>
    </div>
    <button class="pickbar__x" type="button" data-pickbar-close aria-label="Hide the pickup bar">${I.close}</button>
  </div>
</aside>`;
}

function agegate() {
  return `<div class="gate" data-gate hidden>
  <div class="gate__beams" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="gate__card" role="dialog" aria-modal="true" aria-labelledby="gate-t">
    <div class="gate__mark"><img src="${img('logo.png')}" alt="Victory Dispensary New York" width="306" height="318"></div>
    <p class="gate__kick">Victory Dispensary · Bronx NY</p>
    <h2 id="gate-t" class="gate__t"><span>This is what</span><span>winning feels like.</span></h2>
    <p class="gate__q">Please confirm you are at least 21 years of age. Your age will be verified at checkout. By proceeding, you agree to our <a href="${L('terms-of-service/')}">Terms</a>.</p>
    <div class="cta-row cta-row--stack-m"><button class="btn btn--gold" type="button" data-gate-yes>I'm 21 or older</button><a class="btn btn--ghost" href="https://www.google.com/" data-gate-no>Exit the site</a></div>
  </div>
</div>`;
}

const STORE_LD = {
  '@context': 'https://schema.org', '@type': 'Store', '@id': SITE + '/#store', name: F.name, url: SITE + '/', telephone: F.phone, email: F.email,
  image: SITE + '/wp-content/uploads/2026/07/Victory-Logo.png',
  address: { '@type': 'PostalAddress', streetAddress: F.address.street, addressLocality: F.address.city, addressRegion: F.address.region, postalCode: F.address.postal, addressCountry: 'US' },
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '10:00', closes: '23:00' }],
  sameAs: [F.instagram], hasMap: F.maps,
};

function page({ path: p, title, description, bodyClass = '', main, ld = [] }) {
  const depth = p ? p.split('/').filter(Boolean).length : 0;
  P = '../'.repeat(depth);
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="noindex, nofollow">
<link rel="canonical" href="${SITE}/${p}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website"><meta property="og:url" content="${SITE}/${p}"><meta property="og:image" content="${SITE}/wp-content/uploads/2026/07/Victory-Logo.png">
<meta name="theme-color" content="#000000">
<link rel="icon" href="${img('logo.png')}" type="image/png"><link rel="apple-touch-icon" href="${img('logo.png')}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600;800;900&family=Graduate&family=Manrope:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="${P}assets/site.css">
${[STORE_LD, ...ld].map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body class="${bodyClass}">
<div class="grain" aria-hidden="true"></div>
<div class="spot" aria-hidden="true" data-spot></div>
${header(p)}
<main id="main">
${resolve(main())}
</main>
${footer()}
${pickbar()}
${agegate()}
<script src="${P}assets/site.js" defer></script>
</body>
</html>`;
  const out = DIST + p + 'index.html';
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  PAGES.push(p);
}
const PAGES = [];

// ---------- shared blocks ----------
function hero({ eyebrow, h1, display, lede, photo, ctas = [], align = '', extra = '' }) {
  return `<section class="phero ${align}" data-hero>
  <div class="phero__media"><img src="${img(photo)}" alt="" width="1920" height="1086" fetchpriority="high" data-parallax="0.18"></div>
  <div class="phero__beam" aria-hidden="true"></div>
  <div class="wrap phero__in">
    <p class="eyebrow" data-reveal>${vmark('vmark--xs')} ${eyebrow}</p>
    ${display ? `<p class="phero__display" aria-hidden="true" data-split>${display}</p><h1 class="phero__h1" data-reveal>${h1}</h1>` : `<h1 class="phero__display" data-split>${h1}</h1>`}
    ${lede ? `<p class="phero__lede" data-reveal>${lede}</p>` : ''}
    ${ctas.length ? `<div class="cta-row ${ctas.length > 2 ? 'cta-row--stack-m' : ''}" data-reveal>${ctas.join('')}</div>` : ''}
    ${extra}
  </div>
  <div class="steps-divider" aria-hidden="true"></div>
</section>`;
}
const btn = (label, href, kind = 'gold', icon = I.arrow, ext = false) => `<a class="btn btn--${kind}" href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''} data-magnet>${kind === 'gold' && icon === I.arrow ? label + icon : icon + label}</a>`;

function article(src, { cut, aside = '' } = {}) {
  let secs = src.sections;
  if (cut) {
    const i = secs.findIndex((s) => s.html.includes(cut));
    if (i >= 0) { secs = secs.slice(0, i + 1); secs[i] = { ...secs[i], html: secs[i].html.slice(0, secs[i].html.indexOf(cut)).replace(/<[^>]*$/, '') }; }
  }
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  const toc = secs.filter((s) => s.h2).map((s, i) => `<li><a href="#${slug(s.h2)}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(s.h2)}</a></li>`).join('');
  return `<section class="read wrap">
  <aside class="read__aside"><div class="read__toc"><p class="eyebrow">${vmark('vmark--xs')} On this page</p><ol>${toc}</ol></div>${aside}</aside>
  <div class="read__body prose">
    ${src.intro ? `<div class="read__intro">${src.intro}</div>` : ''}
    ${secs.map((s) => `${s.h2 ? `<h2 id="${slug(s.h2)}">${s.h2}</h2>` : ''}${s.html}`).join('\n')}
  </div>
</section>`;
}

function guide(src, { keep = 2, title = 'The Bronx field guide', cut } = {}) {
  let secs = src.sections;
  if (cut) {
    const i = secs.findIndex((s) => s.html.includes(cut));
    if (i >= 0) { secs = secs.slice(0, i + 1); secs[i] = { ...secs[i], html: secs[i].html.slice(0, secs[i].html.indexOf(cut)).replace(/<[^>]*$/, '') }; }
  }
  const head = secs.slice(0, keep), rest = secs.slice(keep);
  return `<section class="fieldguide" id="guide">
  <div class="wrap fieldguide__in">
    <header class="fieldguide__head" data-reveal><p class="eyebrow">${vmark('vmark--xs')} ${title}</p><p class="h2">Everything worth knowing before you shop.</p></header>
    <div class="fieldguide__body prose">
      ${src.intro ? `<div class="read__intro">${src.intro}</div>` : ''}
      ${head.map((s) => `<h2>${s.h2}</h2>${s.html}`).join('\n')}
      <details class="more"><summary><span>Keep reading the full guide</span>${I.plus}</summary><div class="more__in">${rest.map((s) => `<h2>${s.h2}</h2>${s.html}`).join('\n')}</div></details>
    </div>
  </div>
</section>`;
}

function card(g, i) {
  const mm = mediaFor(g);
  const im = IMG_BY_URL[g.url] ? img(IMG_BY_URL[g.url]) : mm ? P + 'assets/prod/' + mm.file : null;
  const price = PRICE_BY_URL[g.url] || priceFor(g);
  const cat = CATS.find((c) => c.cat === g.cat) || CATS.find((c) => c.slug === 'cbd');
  const sizes = g.variants.length > 1 ? `<span class="pcard__sizes">${g.variants.map((v) => `<a href="${v.url}" target="_blank" rel="noopener">${esc(v.size || '—')}</a>`).join('')}</span>` : '';
  return `<article class="pcard pcard--${cat.color}" data-cat="${g.cat}${isTopical(g) ? ' topical' : ''}" data-brand="${esc(g.brand)}" data-name="${esc((g.brand + ' ' + g.name).toLowerCase())}" data-tilt>
  <a class="pcard__hit" href="${g.url}" target="_blank" rel="noopener" aria-label="${esc(g.name)} by ${esc(g.brand || 'Victory')}, ${esc(g.variants[0].size)}: open product page"></a>
  <div class="pcard__top"><span class="pcard__cat">${cat.label.replace(' & Carts', '').replace(' & Gear', '')}</span><span class="pcard__num">${String(i + 1).padStart(2, '0')}</span></div>
  ${im ? ` <div class="pcard__img"><img src="${im}" alt="${esc(g.name)}" loading="lazy" width="400" height="400"></div>` : `<div class="pcard__jersey" aria-hidden="true"><span>${esc(((g.variants[0].size || '').match(/^[\d.]+\s*(mg|g|oz|ml)\b/i) || [g.variants[0].size || 'V'])[0].toUpperCase().slice(0, 8))}</span></div>`}
  <div class="pcard__meta"><p class="pcard__brand">${esc(g.brand || 'Victory Dispensary')}</p><h3 class="pcard__name">${esc(g.name)}</h3>${sizes || `<p class="pcard__size">${esc(g.variants[0].size)}</p>`}</div>
  <div class="pcard__foot">${price ? `<span class="pcard__price">${price}</span>` : '<span class="pcard__price pcard__price--live">Live price on menu</span>'}<span class="pcard__go">Add to cart ${I.arrow}</span></div>
</article>`;
}

function menuApp(list, { fixedCat = null } = {}) {
  const groups = group(list).sort((a, b) => (mediaFor(b) || IMG_BY_URL[b.url] ? 1 : 0) - (mediaFor(a) || IMG_BY_URL[a.url] ? 1 : 0));
  const brands = [...new Set(groups.map((g) => g.brand).filter(Boolean))].sort();
  const chips = fixedCat ? '' : `<div class="chips" role="group" aria-label="Category"><button class="chip is-on" type="button" data-filter="all">All <span>${groups.length}</span></button>${CATS.map((c) => { const n = group(productsFor(c)).length; return n ? `<button class="chip" type="button" data-filter="${c.cat}">${c.label} <span>${n}</span></button>` : ''; }).join('')}</div>`;
  return `<section class="menu wrap" data-menu>
  <div class="menu__bar glass">
    <label class="menu__search">${I.search}<span class="sr">Search the menu</span><input type="search" placeholder="Search strain, brand or product" data-q autocomplete="off"></label>
    <label class="menu__brand"><span class="sr">Brand</span><select data-brand-sel><option value="">All brands</option>${brands.map((b) => `<option>${esc(b)}</option>`).join('')}</select></label>
    <label class="menu__sort"><span class="sr">Sort</span><select data-sort><option value="feat">Featured</option><option value="az">Name A–Z</option><option value="brand">Brand A–Z</option></select></label>
  </div>
  ${chips}
  <p class="menu__count" aria-live="polite"><b data-count>${groups.length}</b> products · tap any card to open it on our live menu and add it to your cart</p>
  <div class="grid" data-grid>${groups.map(card).join('')}</div>
  <p class="menu__empty" hidden data-empty>No match on the board. Try another search, or <a href="${SHOP}/" target="_blank" rel="noopener">browse the full live menu</a>.</p>
</section>`;
}

// ---------- pages ----------
const M = (f) => meta(f);
const S = (f) => body(f);

const HOME_FAQ = [
  ['What is Victory Dispensary?', '<p>Victory is a cannabis retail destination located at 3655 E Tremont Ave, Bronx, NY 10465, United States. Customers can visit the location to explore available adult-use cannabis products and learn more about different product categories.</p>'],
  ['Where is Victory Dispensary located?', '<p>Victory is located at 3655 E Tremont Ave, Bronx, NY 10465. Customers should use the official website or current business information to confirm hours and services before visiting.</p>'],
  ['Who can purchase adult-use cannabis?', '<p>New York adult-use cannabis is intended for adults who meet the state\'s age and identification requirements. New York\'s adult-use licensing materials identify 21 as the minimum age associated with adult-use cannabis.</p>'],
  ['Can I order cannabis online?', '<p>Online ordering depends on the services currently offered by the retailer. Customers searching for dispensary with online ordering Bronx or order cannabis online Bronx should check the current Victory website and menu for available ordering options.</p>'],
  ['Does Victory offer cannabis pickup?', '<p>Customers searching for dispensary pickup Bronx or cannabis pickup Bronx should check the current ordering system for pickup availability and instructions. Services can change, so current information should always be confirmed before placing an order.</p>'],
  ['Does Victory offer cannabis delivery?', '<p>Delivery availability should be confirmed through the current Victory ordering information. Searches for weed delivery Bronx, marijuana delivery Bronx, and same day weed delivery Bronx do not necessarily mean that delivery is currently available, because service areas and operating rules can change.</p>'],
  ['Can I find the Victory cannabis menu online?', '<p>Customers should use the official Victory website to view the most current menu and product availability. Product inventory can change, so the online menu is the appropriate place to check what is currently offered.</p>'],
];

// HOME
{
  const src = S('index.html');
  const m = M('index.html');
  const counts = Object.fromEntries(CATS.map((c) => [c.slug, group(productsFor(c)).length]));
  page({
    path: '', title: m.title, description: m.description, bodyClass: 'is-home',
    main: () => `
<section class="hero" data-hero>
  <div class="hero__media"><video data-hero-video data-src-lg="${P}assets/video/hero.mp4" data-src-sm="${P}assets/video/hero-m.mp4" poster="${img('hero-poster.jpg')}" muted loop playsinline preload="none" aria-hidden="true" data-parallax="0.25"></video></div>
  <div class="hero__beams" aria-hidden="true" data-beams><i></i><i></i><i></i></div>
  <p class="hero__ghost" aria-hidden="true" data-parallax="-0.08">VICTORY</p>
  <div class="wrap hero__in">
    <div class="hero__copy">
      <p class="eyebrow" data-reveal>${vmark('vmark--xs')} Premium cannabis for champions · Throgs Neck, Bronx</p>
      <p class="hero__display" aria-hidden="true" data-split>This is what <em>winning</em> feels like.</p>
      <h1 class="hero__h1" data-reveal>${esc(src.h1)}</h1>
      <div class="cta-row" data-reveal>${btn('Shop now', L('shop/'))}${btn('View best sellers', '#lineup', 'ghost', I.v)}</div>
    </div>
    <aside class="board glass" data-reveal data-tilt aria-label="Store status">
      <div class="board__row"><span class="board__label">Today</span><span class="board__live"><i></i><span data-status-short>Open</span></span></div>
      <p class="board__time"><span data-clock>10:00</span><small>Bronx time</small></p>
      <div class="board__score"><div><b>10</b><small>AM open</small></div><div class="board__vs">${I.v}</div><div><b>11</b><small>PM close</small></div></div>
      <p class="board__addr">${I.pin}${F.address.street}, Bronx</p>
      <a class="btn btn--gold btn--block" href="${L('pickup-delivery/')}">Order ahead for pickup${I.arrow}</a>
    </aside>
  </div>
  <a class="hero__scroll" href="#plays" aria-label="Scroll to categories"><span></span></a>
  <button class="hero__vctl" type="button" data-vctl aria-label="Pause background video"><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg><svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg></button>
</section>

<div class="led" aria-hidden="true"><div class="led__track">${Array(2).fill(CATS.map((c) => `<span>${c.label}</span><i>${I.v}</i>`).join('')).join('')}</div></div>

<section class="plays" id="plays">
  <div class="wrap">
    <header class="sec-head" data-reveal><p class="eyebrow">${vmark('vmark--xs')} Shop by category</p><h2 class="h2">Pick your play.</h2><p class="sec-head__lede">Every category opens a menu of what's actually on our shelves, and every product goes straight to its cart.</p></header>
    <div class="podium">
      ${CATS.map((c, i) => `<a class="tile tile--${c.color} ${i < 3 ? 'tile--lg' : ''}" href="${L('shop/' + c.slug + '/')}" data-tilt data-reveal style="--d:${i * 50}ms">
        <span class="tile__num">${String(i + 1).padStart(2, '0')}</span>
        ${(() => { const src = c.img ? img(c.img) : c.slug === 'beverages' ? img('p-vanillacola.jpg') : (() => { const m = productsFor(c).map((p) => MEDIA[p.url]).find((m) => m && m.file); return m ? P + 'assets/prod/' + m.file : ''; })(); return src ? `<span class="tile__medal"><img src="${src}" alt="" loading="lazy" width="300" height="300"></span>` : `<span class="tile__medal tile__medal--v">${I.v}</span>`; })()}
        <span class="tile__t">${c.label}</span>
        <span class="tile__n">${counts[c.slug]} on the menu ${I.arrow}</span>
      </a>`).join('')}
    </div>
  </div>
</section>

<section class="lineup" id="lineup">
  <div class="wrap">
    <header class="sec-head sec-head--split" data-reveal><div><p class="eyebrow">${vmark('vmark--xs')} Staff picks & featured</p><h2 class="h2">The starting lineup.</h2></div><div class="cta-row">${btn('See the full menu', L('shop/'))}</div></header>
  </div>
  <div class="rail" data-rail tabindex="0" aria-label="Staff picks">
    ${PICKS.map((p, i) => `<a class="pick" href="${p.url}" target="_blank" rel="noopener" data-tilt>
      <span class="pick__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      <span class="pick__img"><img src="${img(p.img)}" alt="${esc(p.name)}" loading="lazy" width="400" height="400"></span>
      <span class="pick__cat">${p.cat} · ${p.size}</span>
      <span class="pick__name">${esc(p.name)}</span>
      <span class="pick__brand">${esc(p.brand)}</span>
      <span class="pick__foot"><b>${p.price}</b><span class="pick__add">Add to cart ${I.arrow}</span></span>
    </a>`).join('')}
  </div>
  <div class="wrap rail__ctrl"><button class="rail__btn" type="button" data-rail-prev aria-label="Previous">${I.arrow}</button><div class="rail__prog"><i data-rail-prog></i></div><button class="rail__btn" type="button" data-rail-next aria-label="Next">${I.arrow}</button></div>
</section>

<section class="dealband" data-reveal>
  <div class="dealband__bg" aria-hidden="true"></div>
  <div class="wrap dealband__in">
    <p class="dealband__big" data-split>Every day is deal day.</p>
    <div class="dealband__side"><p>Discover limited-time savings across every category: flower, pre-rolls, vapes, edibles, concentrates and more. Offers change often, so the live board is always current.</p>
    <div class="cta-row">${btn('Today\'s deals', SHOP + '/deals', 'bone', I.ext, true)}${btn('How deals work', L('daily-deals/'), 'ghost', I.arrow)}</div></div>
  </div>
</section>

<section class="why">
  <div class="wrap why__grid">
    <figure class="why__photo why__photo--a" data-reveal><img src="${img('ph-friends.jpg')}" alt="Friends laughing together on a city street at night" loading="lazy" width="1920" height="1086" data-parallax="0.06"></figure>
    <header class="why__head" data-reveal><p class="eyebrow">${vmark('vmark--xs')} Why choose Victory</p><h2 class="h2">We're more than a dispensary. We're a celebration of victory.</h2></header>
    ${[['Premium Quality', 'Carefully curated selection of the finest cannabis products available in New York.'], ['Community First', 'Supporting local growers and celebrating the cannabis community together.'], ['Expert Staff', 'Knowledgeable team ready to guide you to the perfect products for your needs.'], ['Victory Spirit', 'Every visit is a celebration of choice, freedom, and the victory over limitation.']].map(([t, d], i) => `<div class="stat stat--${i}" data-reveal style="--d:${i * 80}ms"><span class="stat__n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}
    <figure class="why__photo why__photo--b" data-reveal><img src="${img('ph-court.jpg')}" alt="An outdoor basketball court lit up at night" loading="lazy" width="1920" height="1086" data-parallax="0.08"></figure>
  </div>
</section>

<section class="league">
  <div class="wrap league__in">
    <div class="league__copy" data-reveal>
      <p class="eyebrow">${vmark('vmark--xs')} Join our rewards program</p>
      <h2 class="h2">The Victory League.</h2>
      <p>Earn points on every purchase and unlock perks. Already shopping with us? Sign in to check your balance, view history, and redeem rewards.</p>
      <div class="cta-row">${btn('Create account', SHOP + '/signup', 'gold', I.ext, true)}${btn('Sign in', SHOP + '/signin', 'ghost', I.ext, true)}</div>
    </div>
    <div class="steps3" aria-label="How points work">
      <div class="step step--1" data-reveal style="--d:0ms"><b>1 pt</b><span>per $1 spent</span><small>on all purchases</small></div>
      <div class="step step--2" data-reveal style="--d:120ms"><b>100 pts</b><span>= $10 reward</span><small>redeem anytime</small></div>
      <div class="step step--3" data-reveal style="--d:240ms"><b>2× pts</b><span>member appreciation days</span><small>exclusive dates</small></div>
    </div>
  </div>
</section>

<section class="split">
  <a class="split__card" href="${L('events/')}" data-reveal data-tilt>
    <img src="${img('ph-sparklers.jpg')}" alt="Friends holding sparklers on a rooftop at night" loading="lazy" width="1920" height="1086">
    <span class="split__t"><small>${vmark('vmark--xs')} Events at our store</small><b>Celebrate every victory together.</b><span class="split__go">Events calendar ${I.arrow}</span></span>
  </a>
  <a class="split__card" href="${L('education/')}" data-reveal data-tilt style="--d:100ms">
    <img src="${img('ph-nightout.jpg')}" alt="Two friends walking through the city at night" loading="lazy" width="1920" height="1086">
    <span class="split__t"><small>${vmark('vmark--xs')} Education hub</small><b>Learn. Explore. Enjoy responsibly.</b><span class="split__go">Read the guides ${I.arrow}</span></span>
  </a>
</section>

<section class="learn">
  <div class="wrap">
    <header class="sec-head sec-head--split" data-reveal><div><p class="eyebrow">${vmark('vmark--xs')} Rookie to all-star</p><h2 class="h2">Know the game.</h2></div><div class="cta-row">${btn('All guides', L('education/'))}</div></header>
    <div class="learn__grid">
      ${[['ny-cannabis-rules/', 'New York rules', 'Who can buy, how much you can carry, where you can consume.'], ['strain-guide/', 'Strain guide', 'Indica, sativa, hybrid, and why terpenes matter more.'], ['product-guide/', 'Product guide', 'Flower to tinctures: how every format works.'], ['understanding-cannabinoids/', 'Cannabinoids', 'THC, CBD and the endocannabinoid system.'], ['terpene-profile/', 'Terpenes', 'Aroma, flavor, and reading a terpene profile.'], ['cbd-for-stress/', 'CBD & everyday calm', 'What to know about cannabidiol.']].map(([h, t, d], i) => `<a class="lcard" href="${L(h)}" data-reveal style="--d:${i * 60}ms"><span class="lcard__lvl" aria-hidden="true">${'<i></i>'.repeat(Math.min(3, i % 3 + 1))}</span><b>${t}</b><span>${d}</span>${I.arrow}</a>`).join('')}
    </div>
  </div>
</section>

${guide(src, { keep: 2, cut: 'Shop By Category' })}

<section class="faq wrap" id="faq">
  <header class="sec-head" data-reveal><p class="eyebrow">${vmark('vmark--xs')} Victory Dispensary Bronx FAQs</p><h2 class="h2">Quick answers.</h2></header>
  ${faqList(HOME_FAQ)}
  <div class="cta-row">${btn('All FAQs', L('faq/'))}</div>
</section>

${visitBlock()}
`,
  });
}

function faqList(items) {
  return `<div class="faq__list">${items.map(([q, a], i) => `<details class="qa" ${i === 0 ? 'open' : ''}><summary><span class="qa__n">${String(i + 1).padStart(2, '0')}</span><span class="qa__q">${q}</span>${I.plus}</summary><div class="qa__a">${a}</div></details>`).join('')}</div>`;
}
function visitBlock() {
  return `<section class="visit" id="visit">
  <div class="wrap visit__in">
    <div class="visit__copy" data-reveal>
      <p class="eyebrow">${vmark('vmark--xs')} Give us a visit</p>
      <h2 class="h2">Home field: East Tremont Ave.</h2>
      <dl class="visit__dl">
        <div><dt>${I.pin}Our location</dt><dd>${F.address.street}, Bronx, NY 10465, United States</dd></div>
        <div><dt>${I.clock}Business hours</dt><dd>Monday – Sunday: 10:00 AM – 11:00 PM, 7 days a week. <span class="status" data-status></span></dd></div>
        <div><dt>${I.phone}Phone</dt><dd><a href="tel:${F.phone}">${F.phoneDisplay}</a></dd></div>
        <div><dt>${I.mail}Email</dt><dd><a href="mailto:${F.email}">${F.email}</a></dd></div>
      </dl>
      <div class="cta-row">${btn('Get directions', DIRECTIONS, 'gold', I.pin, true)}${btn('Visit info', L('visit/'), 'ghost', I.arrow)}</div>
    </div>
    <div class="visit__map" data-reveal><iframe title="Map to Victory Dispensary" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent('Victory Dispensary, 3655 E Tremont Ave, Bronx, NY 10465')}&output=embed"></iframe><span class="visit__pin" aria-hidden="true">${I.v}</span></div>
  </div>
</section>`;
}


// SHOP HUB
page({
  path: 'shop/', title: 'Bronx Cannabis Menu | Shop Flower, Vapes, Edibles & More | Victory Dispensary',
  description: 'Browse the Victory Dispensary Bronx cannabis menu: flower, pre-rolls, vapes, edibles, concentrates, tinctures, beverages, topicals, CBD and merch. Tap any product to add it to your cart for pickup.',
  main: () => `${hero({ eyebrow: 'The Bronx cannabis menu', h1: 'Shop the menu.', lede: 'Filter, search, tap. Every product opens on our live menu, where you add it to your cart and check out for pickup at 3655 E Tremont Ave.', photo: 'ph-crew.jpg', ctas: [btn('Open the live cart', SHOP + '/', 'gold', I.bag, true), btn('Today\'s deals', SHOP + '/deals', 'ghost', I.ext, true)] })}
  ${menuApp(LIVE.filter((p) => p.cat !== 'merch'))}
  <section class="wrap catstrip">${CATS.map((c) => `<a href="${L('shop/' + c.slug + '/')}">${c.label}${I.arrow}</a>`).join('')}</section>`,
});

// CATEGORY PAGES
const CAT_COPY = (() => {
  const src = S('index.html');
  const menuSec = src.sections.find((s) => /Explore the Bronx Cannabis Menu/.test(s.h2));
  const out = {};
  if (menuSec) for (const part of menuSec.html.split(/(?=<h3>)/)) {
    const m = part.match(/^<h3>([^<]*)<\/h3>/); if (!m) continue;
    const k = m[1].toLowerCase();
    const key = /flower/.test(k) ? 'flower' : /pre-roll|pre roll/.test(k) ? 'pre-rolls' : /edible/.test(k) ? 'edibles' : /vape/.test(k) ? 'vapes' : /concentrate/.test(k) ? 'concentrates' : /tincture/.test(k) ? 'tinctures' : /beverage/.test(k) ? 'beverages' : /cbd/.test(k) ? 'cbd' : null;
    if (key) out[key] = part;
  }
  return out;
})();
for (const c of CATS) {
  const list = productsFor(c);
  const photo = { flower: 'ph-court.jpg', 'pre-rolls': 'ph-friends.jpg', vapes: 'ph-crew.jpg', edibles: 'ph-sparklers.jpg', concentrates: 'ph-dribble.jpg', tinctures: 'ph-nightout.jpg', beverages: 'ph-sparklers.jpg', topicals: 'ph-nightout.jpg', cbd: 'ph-friends.jpg', merch: 'ph-dribble.jpg' }[c.slug];
  page({
    path: `shop/${c.slug}/`, title: `${c.label} in the Bronx | Shop ${c.label} | Victory Dispensary`,
    description: `Shop ${c.label.toLowerCase()} at Victory Dispensary, 3655 E Tremont Ave, Bronx NY. ${c.blurb}`,
    main: () => `${hero({ eyebrow: `Bronx menu · ${c.label}`, h1: `${c.label}.`, lede: c.blurb + ' Tap a product to open it on our live menu and add it to your cart.', photo, ctas: [btn(`Shop all ${c.label.toLowerCase()} on the live menu`, `${SHOP}/collection/${c.col}`, 'gold', I.bag, true), btn('Back to full menu', L('shop/'), 'ghost', I.arrow)] })}
    ${menuApp(list, { fixedCat: c.cat })}
    ${CAT_COPY[c.slug] ? `<section class="wrap catcopy prose" data-reveal>${CAT_COPY[c.slug].replace('<h3>', '<h2>').replace('</h3>', '</h2>').replace(/<h4>/g, '<h3>').replace(/<\/h4>/g, '</h3>')}<p><a href="${L('product-guide/')}">Read the full product guide</a></p></section>` : ''}
    <section class="wrap catstrip">${CATS.filter((x) => x !== c).map((x) => `<a href="${L('shop/' + x.slug + '/')}">${x.label}${I.arrow}</a>`).join('')}</section>`,
  });
}

// DEALS
{
  const src = S('daily-deals.html'); const m = M('daily-deals.html');
  page({
    path: 'daily-deals/', title: m.title, description: m.description,
    main: () => `${hero({ eyebrow: 'Our deals', display: 'Every day<br>is deal day.', h1: esc(src.h1), lede: 'Discover limited-time savings across every category.', photo: 'ph-dribble.jpg', ctas: [btn('Explore deals', SHOP + '/deals', 'gold', I.ext, true), btn('Shop cannabis', L('shop/'), 'ghost', I.bag)] })}
    <section class="wrap dealgrid">
      ${['Daily cannabis specials', 'Discounted cannabis products', 'Featured flower deals', 'Pre roll promotions', 'Edible and gummy specials', 'Vape and cartridge offers', 'Concentrate promotions', 'Selected cannabis beverage offers', 'Featured cannabis brands', 'Seasonal promotions'].map((t, i) => `<a class="dtile ${i % 4 === 1 ? 'dtile--uv' : i % 4 === 3 ? 'dtile--brick' : ''}" href="${SHOP}/deals" target="_blank" rel="noopener" data-reveal style="--d:${i * 40}ms"><span class="dtile__n">${String(i + 1).padStart(2, '0')}</span><b>${t}</b>${I.ext}</a>`).join('')}
    </section>
    <section class="league league--inline"><div class="wrap league__in"><div class="league__copy" data-reveal><p class="eyebrow">${vmark('vmark--xs')} Join our rewards program</p><h2 class="h2">Earn points on every purchase, unlock perks.</h2><div class="cta-row">${btn('Create account', SHOP + '/signup', 'gold', I.ext, true)}${btn('Sign in', SHOP + '/signin', 'ghost', I.ext, true)}</div></div><div class="steps3"><div class="step step--1" data-reveal><b>1 pt</b><span>per $1 spent</span><small>on all purchases</small></div><div class="step step--2" data-reveal><b>100 pts</b><span>= $10 reward</span><small>redeem anytime</small></div><div class="step step--3" data-reveal><b>2× pts</b><span>member appreciation days</span><small>exclusive dates</small></div></div></div></section>
    ${article(src, { cut: 'View Our Latest Deals' })}`,
  });
}

// EVENTS
{
  const src = S('events.html'); const m = M('events.html');
  page({
    path: 'events/', title: m.title, description: m.description,
    main: () => `${hero({ eyebrow: 'Events', display: 'Celebrate every<br>victory together.', h1: esc(src.h1), lede: 'Where community comes together. Brand experiences, education and local activities for adults 21+.', photo: 'ph-sparklers.jpg', ctas: [btn('Upcoming events', '#calendar'), btn('Follow on Instagram', F.instagram, 'ghost', I.ig, true)] })}
    <section class="wrap cal" id="calendar" data-cal>
      <header class="sec-head sec-head--split" data-reveal><div><p class="eyebrow">${vmark('vmark--xs')} Events calendar</p><h2 class="h2" data-cal-title>This month</h2></div><div class="cal__nav"><button class="rail__btn rail__btn--prev" type="button" data-cal-prev aria-label="Previous month">${I.arrow}</button><button class="rail__btn" type="button" data-cal-next aria-label="Next month">${I.arrow}</button></div></header>
      <div class="cal__legend"><span><i class="dot dot--gold"></i>Special events</span><span><i class="dot dot--uv"></i>Community events</span></div>
      <div class="cal__grid" data-cal-grid aria-live="polite"></div>
      <p class="cal__note">No public events are posted for this month yet. Event dates, participating brands and activities are announced on our <a href="${F.instagram}" target="_blank" rel="noopener">Instagram</a> and in store. The store is open every day, 10 AM – 11 PM.</p>
    </section>
    <section class="wrap evtypes">${['Cannabis education and product information', 'Brand-focused experiences and introductions', 'Information about different cannabis product categories', 'Community-oriented activities', 'Opportunities to learn more about responsible cannabis use', 'Information about participating cannabis brands', 'Updates about special events and scheduled activities', 'Helpful conversations with knowledgeable cannabis retail staff'].map((t, i) => `<div class="evt" data-reveal style="--d:${i * 40}ms"><span>${String(i + 1).padStart(2, '0')}</span>${t}</div>`).join('')}</section>
    ${article(src)}`,
  });
}

// EDUCATION HUB
{
  const src = S('education.html'); const m = M('education.html');
  page({
    path: 'education/', title: m.title, description: m.description,
    main: () => `${hero({ eyebrow: 'Education hub', display: 'Learn. Explore.<br>Enjoy responsibly.', h1: esc(src.h1), lede: 'Where passion meets premium cannabis. Straight answers in plain language, no hype.', photo: 'ph-nightout.jpg', ctas: [btn('View blogs', '#blogs'), btn('Shop cannabis', L('shop/'), 'ghost', I.bag)] })}
    <section class="wrap blogs" id="blogs">
      ${[['understanding-cannabinoids/', 'Understanding Cannabinoids: THC, CBD and More', 'ph-crew.jpg', 'Science'], ['terpene-profile/', 'Terpene Profile Guide: Understanding Cannabis Terpenes', 'ph-court.jpg', 'Flavor'], ['cbd-for-stress/', 'CBD for Stress: Understanding Cannabidiol and Its Potential', 'ph-friends.jpg', 'Wellness'], ['ny-cannabis-rules/', 'New York Cannabis Rules: The Bronx Playbook', 'ph-dribble.jpg', 'Law'], ['strain-guide/', 'Strain Guide: Indica, Sativa, Hybrid', 'ph-sparklers.jpg', 'Flower'], ['product-guide/', 'Product Guide: Every Format Explained', 'ph-nightout.jpg', 'Products']].map(([h, t, ph, tag], i) => `<a class="bcard ${i === 0 ? 'bcard--lg' : ''}" href="${L(h)}" data-reveal data-tilt style="--d:${i * 60}ms"><img src="${img(ph)}" alt="" loading="lazy" width="1920" height="1086"><span class="bcard__t"><small>${tag}</small><b>${t}</b><span class="split__go">Read ${I.arrow}</span></span></a>`).join('')}
    </section>
    ${article(src)}`,
  });
}

// ARTICLES (existing URLs)
for (const [f, photo, tag] of [['cbd-for-stress.html', 'ph-friends.jpg', 'Wellness'], ['terpene-profile.html', 'ph-court.jpg', 'Flavor'], ['understanding-cannabinoids.html', 'ph-crew.jpg', 'Science']]) {
  const src = S(f); const m = M(f); const slug = f.replace('.html', '');
  page({
    path: slug + '/', title: m.title, description: m.description, bodyClass: 'is-article',
    ld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: src.h1, publisher: { '@id': SITE + '/#store' }, mainEntityOfPage: SITE + '/' + slug + '/' }],
    main: () => `${hero({ eyebrow: `Education · ${tag}`, h1: esc(src.h1), lede: m.description, photo, ctas: [btn('Back to the hub', L('education/'), 'ghost', I.arrow)] })}
    ${article(src, { aside: `<a class="aside-cta glass" href="${L('shop/')}"><b>Ready to shop?</b><span>Browse the menu and reserve for pickup.</span>${I.arrow}</a>` })}`,
  });
}

// ABOUT
{
  const src = S('about-us.html'); const m = M('about-us.html');
  page({
    path: 'about-us/', title: m.title, description: m.description,
    main: () => `${hero({ eyebrow: 'About us', display: 'Built on hustle.<br>Inspired by victory.', h1: esc(src.h1), lede: 'Where passion meets premium cannabis.', photo: 'ph-court.jpg', ctas: [btn('Visit Victory', L('visit/')), btn('Shop cannabis', L('shop/'), 'ghost', I.bag)] })}
    <section class="owners wrap">
      <div class="owners__card glass" data-reveal>
        <p class="eyebrow">${vmark('vmark--xs')} The team behind the counter</p>
        <h2 class="h2">Bronx-owned. State-licensed.</h2>
        <p>Victory Dispensary LLC is owned by Francisco Gomez and Ali Ali Zindani, who presented the business to Bronx Community Board 10 as a source of local jobs and a legal alternative to unlicensed smoke shops in the area. We operate under New York's CAURD (Conditional Adult-Use Retail Dispensary) program.</p>
        <div class="owners__lic"><span>License no.</span><b>${F.license}</b></div>
      </div>
      <div class="owners__trio">
        ${[['For the customers', 'At Victory Dispensary, the customer experience always comes first. We focus on transparency, comfort, and trust, creating a space where everyone feels welcome. Our goal is simple: deliver reliable products, clear education, and service you can count on.'], ['Order online, pickup with ease', 'At Victory Dispensary, we’re proud to be part of the local community, providing a welcoming space where premium cannabis products and exceptional customer service come together. Whether you’re visiting us for the first time or returning as a valued customer, our knowledgeable team is here to help you explore a carefully curated selection of high-quality cannabis products. From personalized recommendations to a seamless shopping experience, we’re committed to making every visit convenient, comfortable, and memorable.'], ['Your neighbourhood cannabis experience', 'At Victory Dispensary, we’re proud to be part of the local community, offering a welcoming space where quality cannabis products and exceptional service come together. Whether you’re a first-time visitor or a returning customer, our knowledgeable team is here to help you explore a carefully curated selection of premium cannabis products. From personalized recommendations to a seamless shopping experience, we’re committed to making every visit comfortable, convenient, and memorable.']].map(([t, d], i) => `<div class="stat stat--${i}" data-reveal style="--d:${i * 80}ms"><span class="stat__n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}
      </div>
      <p class="owners__tag" data-reveal>Trusted by Victory Dispensary: <b>Quality cannabis. Knowledgeable guidance. A better way to shop.</b></p>
    </section>
    ${article(src, { cut: 'For the customers' })}`,
  });
}

// LEGAL
for (const f of ['privacy-policy.html', 'terms-of-service.html']) {
  const src = S(f); const m = M(f); const slug = f.replace('.html', '');
  page({
    path: slug + '/', title: m.title, description: m.description, bodyClass: 'is-legal',
    main: () => `<section class="legalhead wrap"><p class="eyebrow">${vmark('vmark--xs')} Legal</p><h1 class="h1">${esc(src.h1.charAt(0) + src.h1.slice(1).toLowerCase())}</h1></section>${article(src)}`,
  });
}

// ---------- NEW PAGES (original, Victory-specific) ----------
const plain = (title, desc) => ({ title: `${title} | Victory Dispensary Bronx NY`, description: desc });

// VISIT
page({
  path: 'visit/', ...plain('Visit Victory Dispensary | 3655 E Tremont Ave, Throgs Neck, Bronx', 'Hours, directions and what to bring when you visit Victory Dispensary at 3655 E Tremont Ave in Throgs Neck, the Bronx. Open 7 days, 10 AM to 11 PM.'),
  main: () => `${hero({ eyebrow: 'Visit', h1: 'Home field.<br><span class="gold">3655 E Tremont.</span>', lede: 'In Throgs Neck, East Bronx. Open seven days a week, 10 AM to 11 PM, for adults 21+.', photo: 'ph-nightout.jpg', ctas: [btn('Get directions', DIRECTIONS, 'gold', I.pin, true), btn(`Call ${F.phoneDisplay}`, 'tel:' + F.phone, 'ghost', I.phone), btn('Order ahead', L('shop/'), 'ghost', I.bag)] })}
  <section class="wrap hours" data-reveal>
    <p class="eyebrow">${vmark('vmark--xs')} Opening hours</p>
    <div class="hours__board">${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d, i) => `<div class="hours__row" data-day="${(i + 1) % 7}"><span>${d}</span><b>10:00 AM – 11:00 PM</b></div>`).join('')}</div>
  </section>
  <section class="wrap prep">
    ${[[I.id, 'Bring a valid ID', 'Every customer must be 21+ with a valid, government-issued photo ID. No ID, no sale, every time.'], [I.bag, 'Skip the wait', 'Build your cart on the live menu before you leave and pick it up at the counter.'], [I.car, 'Coming by car', 'Driving in from Westchester, City Island or across the East Bronx? Tap Directions for the fastest route to East Tremont Ave.'], [I.phone, 'Questions first?', `Call the team at ${F.phoneDisplay} or email ${F.email}.`]].map(([ic, t, d], i) => `<div class="prep__c" data-reveal style="--d:${i * 70}ms"><span class="prep__ic">${ic}</span><h2 class="h3">${t}</h2><p>${d}</p></div>`).join('')}
  </section>
  ${visitBlock()}
  <section class="wrap hoods" data-reveal><p class="eyebrow">${vmark('vmark--xs')} Serving the Bronx</p><h2 class="h2">Neighbors from all over.</h2><p>Customers come from areas including ${['Belmont', 'Castle Hill', 'Concourse', 'Fordham', 'Highbridge', 'Hunts Point', 'Kingsbridge', 'Melrose', 'Morrisania', 'Mott Haven', 'Parkchester', 'Pelham Parkway', 'Riverdale', 'Soundview', 'South Bronx', 'Throgs Neck', 'Tremont'].map((n) => `<span class="pill">${n}</span>`).join(' ')}</p></section>`,
});

// PICKUP & DELIVERY
page({
  path: 'pickup-delivery/', ...plain('Cannabis Pickup & Delivery Bronx', 'Order cannabis online and pick it up at Victory Dispensary in the Bronx. How ordering ahead works, what to bring, and delivery availability.'),
  main: () => `${hero({ eyebrow: 'Order online, pickup with ease', h1: 'Menu to cart<br>in under a minute.', lede: 'Reserve online, walk in, show your ID, done. Here’s the play.', photo: 'ph-crew.jpg', ctas: [btn('Start your order', SHOP + '/', 'gold', I.bag, true), btn('Browse by category', L('shop/'), 'ghost', I.arrow)] })}
  <section class="wrap playbook">
    ${[['Pick', 'Browse the menu by category, brand or search. Tap a product to open it on our live menu.'], ['Cart', 'Choose your size, add it to your cart and check out for in-store pickup.'], ['Show up', 'Come to 3655 E Tremont Ave any day, 10 AM – 11 PM, with a valid 21+ photo ID.'], ['Win', 'Grab your order at the counter and earn League points on every dollar.']].map(([t, d], i) => `<div class="play" data-reveal style="--d:${i * 90}ms"><span class="play__n">${i + 1}</span><h2 class="h3">${t}</h2><p>${d}</p></div>`).join('')}
  </section>
  <section class="wrap note2 glass" data-reveal>
    <p class="eyebrow">${vmark('vmark--xs')} Cannabis delivery Bronx</p>
    <h2 class="h2">Delivery: ask us first.</h2>
    <p>Delivery availability, service areas, minimum orders, timing, and eligibility can vary. Customers should confirm whether delivery is currently offered by Victory before placing an order. Call <a href="tel:${F.phone}">${F.phoneDisplay}</a> and the team will tell you what’s running today.</p>
  </section>`,
});

// LOYALTY
page({
  path: 'loyalty/', ...plain('Victory League Rewards Program | Cannabis Loyalty Program Bronx', 'Join the Victory Dispensary rewards program: 1 point per $1 spent, 100 points for a $10 reward, and double points on member appreciation days.'),
  main: () => `${hero({ eyebrow: 'Join our rewards program', h1: 'The Victory<br>League.', lede: 'Earn points on every purchase, unlock perks. Every visit puts points on the board.', photo: 'ph-dribble.jpg', ctas: [btn('Create account', SHOP + '/signup', 'gold', I.ext, true), btn('Sign in', SHOP + '/signin', 'ghost', I.ext, true)] })}
  <section class="league league--page"><div class="wrap league__in">
    <div class="league__copy" data-reveal><p class="eyebrow">${vmark('vmark--xs')} How scoring works</p><h2 class="h2">Simple stats. Real rewards.</h2><p>Already shopping with us? Sign in to check your balance, view history, and redeem rewards.</p></div>
    <div class="steps3"><div class="step step--1" data-reveal><b>1 pt</b><span>per $1 spent</span><small>on all purchases</small></div><div class="step step--2" data-reveal style="--d:120ms"><b>100 pts</b><span>= $10 reward</span><small>redeem anytime</small></div><div class="step step--3" data-reveal style="--d:240ms"><b>2× pts</b><span>member appreciation days</span><small>exclusive dates</small></div></div>
  </div></section>
  <section class="wrap calc glass" data-reveal data-calc>
    <p class="eyebrow">${vmark('vmark--xs')} Points calculator</p>
    <h2 class="h2">What’s your monthly game?</h2>
    <label class="calc__l" for="calc-r">I spend about <b data-calc-v>$100</b> a month</label>
    <input id="calc-r" type="range" min="20" max="600" step="10" value="100" data-calc-r>
    <div class="calc__out"><div><b data-calc-pts>100</b><small>points / month</small></div><div><b data-calc-yr>$120</b><small>in rewards / year</small></div></div>
    <p class="calc__fine">Estimate at 1 pt per $1 and $10 per 100 pts, before double-point days. Program terms are set by Victory Dispensary and may change.</p>
  </section>
  <section class="faq wrap">${faqList([['How do I join?', `<p>Create an account on our <a href="${SHOP}/signup" target="_blank" rel="noopener">online menu</a>, or ask at the counter.</p>`], ['How do I check my points?', `<p>Sign in on the <a href="${SHOP}/signin" target="_blank" rel="noopener">online menu</a> to check your balance, view history, and redeem rewards.</p>`], ['When are double-point days?', '<p>Member appreciation days are exclusive dates. Follow us on Instagram and watch the in-store board for the next one.</p>']])}</section>`,
});

// FAQ
page({
  path: 'faq/', ...plain('Cannabis FAQ Bronx | Victory Dispensary Questions', 'Answers about Victory Dispensary in the Bronx: location, hours, ID requirements, online ordering, pickup, delivery, rewards and New York cannabis rules.'),
  ld: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: HOME_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) }],
  main: () => `${hero({ eyebrow: 'FAQ', h1: 'Questions?<br>We’ve got answers.', lede: 'The basics on visiting, ordering and staying legal.', photo: 'ph-friends.jpg', ctas: [btn(`Call ${F.phoneDisplay}`, 'tel:' + F.phone, 'gold', I.phone)] })}
  <section class="faq wrap">
    <h2 class="h3 faq__grp">The store</h2>${faqList([...HOME_FAQ.slice(0, 2), ['What are your hours?', '<p>Monday – Sunday: 10:00 AM – 11:00 PM, 7 days a week.</p>'], ['How do I contact Victory?', `<p>Call <a href="tel:${F.phone}">${F.phoneDisplay}</a> or email <a href="mailto:${F.email}">${F.email}</a>.</p>`]])}
    <h2 class="h3 faq__grp">Ordering</h2>${faqList(HOME_FAQ.slice(3))}
    <h2 class="h3 faq__grp">Rules & rewards</h2>${faqList([HOME_FAQ[2], ['Do I need ID?', '<p>Yes. Consumers should carry appropriate identification and comply with current New York requirements when visiting a dispensary. Your age will be verified at checkout.</p>'], ['Is there a loyalty program?', `<p>Yes: 1 pt per $1 spent, 100 pts for a $10 reward, and 2× points on member appreciation days. <a href="{{L:loyalty/}}">See the Victory League</a>.</p>`], ['Where can I learn about New York cannabis law?', `<p>Start with our <a href="{{L:ny-cannabis-rules/}}">New York cannabis rules guide</a>, and always confirm current rules with the New York Office of Cannabis Management.</p>`]])}
  </section>`,
});

// NY RULES
{
  const ed = S('education.html');
  const lawSec = ed.sections.find((s) => /Adult Use Cannabis Bronx: Understanding Legal/.test(s.h2));
  page({
    path: 'ny-cannabis-rules/', ...plain('New York Cannabis Rules | Bronx Legal Weed Guide', 'A plain-language guide to New York adult-use cannabis rules for Bronx shoppers: age and ID, possession limits, where you can consume, driving, and buying legal.'),
    main: () => `${hero({ eyebrow: 'New York cannabis rules', h1: 'The Bronx<br>playbook.', lede: 'Know the rules before game time. A quick read on New York’s adult-use cannabis law.', photo: 'ph-dribble.jpg', ctas: [btn('Shop legal', L('shop/'), 'gold', I.bag)] })}
    <section class="wrap rules">
      ${[['21+', 'Age & ID', 'Adult-use cannabis is for adults 21 and older. Bring a valid, government-issued photo ID every visit.'], ['3 oz', 'Possession', 'Adults 21+ may possess up to 3 ounces of cannabis and up to 24 grams of concentrated cannabis in public.'], ['Public', 'Where to consume', 'Generally, you may consume where smoking tobacco is allowed. Not in vehicles, on school grounds, or where local rules prohibit it.'], ['0', 'Driving', 'It is illegal to drive a motor vehicle while under the influence of cannabis. Plan your ride home.'], ['NY', 'Stay in state', 'Cannabis purchased in New York should stay in New York. Carrying it across state lines is not allowed.'], ['OCM', 'Buy legal', 'Licensed dispensaries display the state’s Dispensary Verification sticker. Victory holds license no. ' + F.license + '.']].map(([n, t, d], i) => `<div class="rule" data-reveal style="--d:${i * 60}ms"><span class="rule__n">${n}</span><h2 class="h3">${t}</h2><p>${d}</p></div>`).join('')}
    </section>
    <p class="wrap rules__src">Laws and regulations can change. Always verify current rules with the <a href="https://cannabis.ny.gov/" target="_blank" rel="noopener">New York Office of Cannabis Management</a>.</p>
    ${lawSec ? `<section class="wrap catcopy prose" data-reveal><h2>${lawSec.h2}</h2>${lawSec.html.replace(/<h3>/g, '<h3>')}</section>` : ''}`,
  });
}

// STRAIN GUIDE
{
  const ed = S('education.html');
  const sec = ed.sections.find((s) => /Indica, Sativa, Hybrid/.test(s.h2));
  const flowers = group(LIVE.filter((p) => p.cat === 'flower'));
  page({
    path: 'strain-guide/', ...plain('Strain Guide | Indica, Sativa & Hybrid Flower Bronx', 'Victory Dispensary’s strain guide: indica, sativa and hybrid explained, why terpenes matter, and the flower strains on our Bronx menu right now.'),
    main: () => `${hero({ eyebrow: 'Strain guide', h1: 'Know your<br>strains.', lede: 'Indica, sativa, hybrid, and the terpenes that actually shape aroma and flavor.', photo: 'ph-court.jpg', ctas: [btn('Shop flower', L('shop/flower/'), 'gold', I.bag), btn('Terpene guide', L('terpene-profile/'), 'ghost', I.arrow)] })}
    <section class="wrap rules rules--3">
      ${[['I', 'Indica', 'Traditionally associated with a heavier, body-forward experience. Often chosen for evenings.'], ['S', 'Sativa', 'Traditionally associated with a brighter, more head-forward experience. Often chosen for daytime.'], ['H', 'Hybrid', 'A cross of both lineages. Most modern flower is a hybrid of some kind.']].map(([n, t, d], i) => `<div class="rule" data-reveal style="--d:${i * 80}ms"><span class="rule__n">${n}</span><h2 class="h3">${t}</h2><p>${d}</p></div>`).join('')}
    </section>
    <p class="wrap rules__src">Labels like indica and sativa are a starting point, not a guarantee. Cannabinoid content and terpene profile tell you more. Effects vary from person to person.</p>
    ${sec ? `<section class="wrap catcopy prose" data-reveal><h2>${sec.h2}</h2>${sec.html}</section>` : ''}
    <section class="wrap strains"><header class="sec-head" data-reveal><p class="eyebrow">${vmark('vmark--xs')} On the menu now</p><h2 class="h2">Strains on the board.</h2></header>
      <div class="strains__list">${flowers.map((g) => `<a href="${g.url}" target="_blank" rel="noopener" class="strain"><b>${esc(g.name)}</b><span>${esc(g.brand)} · ${esc(g.variants.map((v) => v.size).join(' / '))}</span>${I.ext}</a>`).join('')}</div>
    </section>`,
  });
}

// PRODUCT GUIDE
{
  const src = S('index.html');
  const sec = src.sections.find((s) => /Explore the Bronx Cannabis Menu/.test(s.h2));
  page({
    path: 'product-guide/', ...plain('Cannabis Product Guide | Flower, Vapes, Edibles & More', 'How every cannabis format works, from flower and pre-rolls to vapes, edibles, concentrates, tinctures, beverages and CBD, with links to shop each on the Victory menu.'),
    main: () => `${hero({ eyebrow: 'Product guide', h1: 'Every format,<br>explained.', lede: 'Pick the right play for you. Then tap through to what’s on the shelf.', photo: 'ph-crew.jpg', ctas: [btn('Shop the menu', L('shop/'), 'gold', I.bag)] })}
    <section class="wrap pguide">
      ${CATS.filter((c) => c.slug !== 'merch').map((c, i) => `<a class="pg" href="${L('shop/' + c.slug + '/')}" data-reveal style="--d:${i * 40}ms">${(() => { const src = c.img ? img(c.img) : c.slug === 'beverages' ? img('p-vanillacola.jpg') : (() => { const m = productsFor(c).map((p) => MEDIA[p.url]).find((m) => m && m.file); return m ? P + 'assets/prod/' + m.file : ''; })(); return src ? `<span class="tile__medal"><img src="${src}" alt="" loading="lazy" width="300" height="300"></span>` : `<span class="tile__medal tile__medal--v">${I.v}</span>`; })()}<span><b>${c.label}</b><small>${c.blurb}</small></span>${I.arrow}</a>`).join('')}
    </section>
    ${sec ? `<section class="wrap catcopy prose" data-reveal><h2>${sec.h2}</h2>${sec.html}</section>` : ''}`,
  });
}

// BRANDS
{
  const brands = [...fs.readFileSync(ROOT + 'audit/shop/brand_sitemap.xml.html', 'utf8').matchAll(/<loc>[^<]*\/brand\/([^<]+)<\/loc>/g)].map((m) => m[1]);
  const name = (s) => s.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  const cnt = (s) => group(LIVE.filter((p) => p.brand.toLowerCase() === name(s).toLowerCase())).length;
  page({
    path: 'brands/', ...plain('Cannabis Brands Bronx | Brands We Carry', 'The New York cannabis brands on the Victory Dispensary menu in the Bronx. Tap a brand to shop its products.'),
    main: () => `${hero({ eyebrow: 'Premium cannabis brands', h1: 'The roster.', lede: `${brands.length} brands on the Victory menu. Tap one to shop everything they make that’s on our shelves.`, photo: 'ph-crew.jpg', ctas: [btn('Shop the menu', L('shop/'), 'gold', I.bag)] })}
    <section class="wrap roster">${brands.sort().map((b, i) => `<a class="roster__b" href="${SHOP}/brand/${b}" target="_blank" rel="noopener" data-reveal style="--d:${(i % 12) * 30}ms"><span class="roster__n">${String(i + 1).padStart(2, '0')}</span><b>${name(b)}</b>${cnt(b) ? `<small>${cnt(b)} products</small>` : '<small>Shop brand</small>'}${I.ext}</a>`).join('')}</section>`,
  });
}

// 404
page({ path: '404/', title: 'Page not found | Victory Dispensary', description: 'That page is out of bounds.', main: () => `${hero({ eyebrow: '404', h1: 'Out of bounds.', lede: 'That page isn’t on the field. Head back to the menu.', photo: 'ph-floodlights.jpg', ctas: [btn('Home', L(''), 'gold', I.arrow), btn('Shop the menu', L('shop/'), 'ghost', I.bag)] })}` });
fs.copyFileSync(DIST + '404/index.html', DIST + '404.html');
// 404.html is served from any depth on Pages: make its links absolute to the repo base at runtime
fs.writeFileSync(DIST + '404.html', fs.readFileSync(DIST + '404.html', 'utf8').replace('<head>', '<head>\n<base href="/victorydispensaryny-com/">').replace(/(href|src)="\.\.\//g, '$1="'));

// ---------- assets ----------
fs.mkdirSync(DIST + 'assets/img', { recursive: true });
for (const f of fs.readdirSync(ROOT + 'src/assets/img')) if (!/subway|laurel/.test(f) && !fs.statSync(ROOT + 'src/assets/img/' + f).isDirectory()) fs.copyFileSync(ROOT + 'src/assets/img/' + f, DIST + 'assets/img/' + f);
if (0) fs.writeFileSync(DIST + 'assets/img/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#000"/><path fill="#fc0" d="M8 12h14l10 26 10-26h14L38 54H26z"/></svg>`);
fs.mkdirSync(DIST + 'assets/video', { recursive: true });
for (const f of ['hero.mp4', 'hero-m.mp4']) fs.copyFileSync(ROOT + 'src/assets/video/' + f, DIST + 'assets/video/' + f);
if (fs.existsSync(ROOT + 'src/assets/prod')) { fs.mkdirSync(DIST + 'assets/prod', { recursive: true }); for (const f of fs.readdirSync(ROOT + 'src/assets/prod')) fs.copyFileSync(ROOT + 'src/assets/prod/' + f, DIST + 'assets/prod/' + f); }
fs.copyFileSync(ROOT + 'src/styles/site.css', DIST + 'assets/site.css');
fs.copyFileSync(ROOT + 'src/js/site.js', DIST + 'assets/site.js');
fs.writeFileSync(DIST + 'robots.txt', 'User-agent: *\nDisallow: /\n');
fs.writeFileSync(DIST + '.nojekyll', '');
console.log('built', PAGES.length, 'pages');
