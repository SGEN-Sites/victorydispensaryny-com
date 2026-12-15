// Victory Dispensary redesign v2, "Under the Lights". Static and zero-dependency: node src/build.mjs -> dist/
// Plan: docs/DESIGN.md. Copy on kept URLs comes word for word from audit/raw via lib/source.mjs; menu data from
// lib/data.mjs (shop.victorydispensaryny.com, rendered 2026-12-15). New words are navigation and glue only.
import fs from 'fs';
import { meta as meta0, body as body0 } from './lib/source.mjs';
import { F, REWARDS, WARNING, SOURCE_HOODS, AREAS, CATS, PRODUCTS, BRANDS, STRAINS, TYPES, catOf, productsIn, slugify } from './lib/data.mjs';

const ROOT = new URL('../', import.meta.url).pathname;
const SRC = ROOT + 'src/';
const DIST = ROOT + 'dist/';
const PAGES_BASE = '/victorydispensaryny-com/';

// ---------------------------------------------------------------- utilities
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = (n) => String(n).padStart(2, '0');
let R = '';
const L = (p = '') => (R + p) || './';
const A = (p) => R + 'assets/' + p;
const I = (f) => A('img/' + f);
const fill = (h) => h.replace(/\{\{L:([^}]*)\}\}/g, (_, p) => L(p));
const ROUTES = [];
const MEMO = new Map();
const body = (f) => { const k = 'b:' + f; if (!MEMO.has(k)) MEMO.set(k, body0(f)); return MEMO.get(k); };
const meta = (f) => { const k = 'm:' + f; if (!MEMO.has(k)) MEMO.set(k, meta0(f)); return MEMO.get(k); };
const at = (route) => { R = '../'.repeat(route.split('/').filter(Boolean).length); };
const eduAnchor = (prefix) => { const x = body('education.html').sections.find((s) => s.h2.startsWith(prefix)); return x ? '#' + (slugify(x.h2).slice(0, 64) || 'section') : ''; };

const DIMS = new Map();
function dims(file) {
  if (DIMS.has(file)) return DIMS.get(file);
  let d = [800, 800];
  try {
    const b = fs.readFileSync(file);
    if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const f = b.toString('ascii', 12, 16);
      if (f === 'VP8X') d = [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
      else if (f === 'VP8 ') d = [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
      else if (f === 'VP8L') { const n = b.readUInt32LE(21); d = [(n & 0x3fff) + 1, ((n >>> 14) & 0x3fff) + 1]; }
    } else if (b.readUInt32BE(0) === 0x89504e47) d = [b.readUInt32BE(16), b.readUInt32BE(20)];
    else if (b[0] === 0xff && b[1] === 0xd8) {
      let i = 2;
      while (i < b.length - 9) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) { d = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; }
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
  } catch { /* unreadable: keep the default box */ }
  DIMS.set(file, d);
  return d;
}

// ---------------------------------------------------------------- icons (i-v is the brand device: a cannabis leaf from a licensed
// Magnific premium vector, fitted to the 24-unit box; the raw download stays in licensed/ and is never published)
const SPRITE = `<svg width="0" height="0" class="sprite" aria-hidden="true" focusable="false"><defs>
<symbol id="i-v" viewBox="0 0 24 24"><path d="M17.61 20.21c-.89-1.08-2.11-2.13-3.4-2.71-.51-.23-1.07-.4-1.62-.54 .24 0 .48.03.73.05 .63.04 1.26.09 1.9.06 2.5-.12 5.38-1.58 7.29-3.16-.59-.01-1.18-.05-1.77-.03-.13 0-.25.01-.37.01-.12.01-.25.02-.37.03s-.24.02-.37.04c-.12.01-.24.03-.36.04-.12.02-.24.04-.37.05-.12.02-.24.04-.36.07-.12.02-.24.04-.36.07-.12.02-.24.05-.36.08-.12.02-.24.05-.36.08s-.24.07-.35.1c-.12.03-.24.07-.36.11-.11.03-.23.07-.35.11-.11.04-.23.08-.34.12-.12.04-.24.09-.35.13-.11.04-.23.09-.34.14-.11.05-.23.09-.34.14-.28.13-.56.26-.83.4-.19.1-1 .59-1.14.62 .06-.06.18-.11.25-.16 .34-.22.69-.43 1.03-.65 .79-.51 1.56-1.04 2.31-1.61-.07 0-.15 0-.23 0 .11-.07.22-.12.33-.19 .23-.15.48-.35.66-.55-.07 0-.15.01-.23.01 .18-.1.35-.2.51-.33 .14-.1.28-.22.42-.33-.11.02-.22.02-.33.05 .14-.13.3-.24.45-.36 .18-.15.35-.31.53-.46-.11.02-.21.05-.32.06 .13-.18.28-.35.42-.54 .17-.23.34-.48.5-.72 .91-1.39 1.65-2.92 2.31-4.45-.63.38-1.26.77-1.87 1.18-.25.17-.51.33-.75.51-.25.18-.49.38-.73.58 .03-.09.05-.17.08-.26-.31.24-.59.58-.85.86 .01-.08.03-.15.06-.23-.37.3-.69.73-1.04 1.06 .04-.09.06-.19.08-.29-.26.24-.56.65-.8.92l.05-.23c-.29.4-.6.8-.88 1.21 .01-.11.02-.2.05-.3-.28.4-.55.78-.78 1.21-.01-.11 0-.2.01-.31-.89 1.36-1.57 2.84-2.16 4.35l-.01-.01 0 .02 0 0c0-.07.04-.15.06-.21 .14-.45.31-.88.48-1.32 .23-.62.45-1.25.66-1.88 .13-.39.26-.77.35-1.17-.07.07-.13.14-.21.2 .26-.48.42-1.04.52-1.57-.07.06-.14.12-.21.18 .15-.5.22-1 .26-1.52-.06.07-.12.14-.18.21 .12-.43.12-1.11.06-1.55-.05.08-.09.17-.14.25 0-.26.01-.52 0-.78-.02-.26-.05-.51-.08-.77-.05.09-.1.19-.14.28-.03-.25-.07-.49-.11-.74-.25-1.64-.73-3.25-1.26-4.82-.06-.18-.11-.37-.17-.55l-.01 0-.01.04c-.2.45-.33.95-.48 1.42-.37 1.21-.72 2.41-.91 3.66-.06.33-.12.67-.12 1-.06-.09-.12-.18-.19-.27-.06.51-.07.99-.01 1.51-.08-.09-.15-.18-.22-.27-.03.52-.07 1.05.08 1.56-.07-.07-.13-.14-.2-.21 .06.5.14 1.02.31 1.5l-.21-.19c.11.56.27 1.11.51 1.63-.07-.06-.15-.13-.23-.19 .1.27.17.54.25.81 .14.43.28.86.42 1.29 .17.49.34.97.5 1.46 .08.23.17.47.23.71-.15-.35-.28-.71-.43-1.06-.24-.55-.53-1.09-.82-1.62-.23-.43-.46-.85-.74-1.25l-.04.21c-.2-.42-.44-.85-.74-1.22 .01.1.01.2.02.31-.26-.42-.56-.81-.84-1.21l-.01.25c-.23-.32-.47-.66-.75-.94 .01.1.02.19.03.28-.28-.34-.57-.66-.89-.97l0 .18c-.18-.26-.54-.64-.78-.86l.07.25c-.35-.26-.71-.53-1.07-.79-.26-.18-.53-.35-.79-.52-.53-.35-1.07-.69-1.62-1 .25.53.48 1.06.73 1.58 .21.44.43.87.66 1.29 .24.43.48.84.74 1.25 .36.55.75 1.11 1.21 1.58-.11-.01-.23-.02-.35-.03 .28.26.6.48.88.73-.09.01-.18.01-.27.02 .18.16.37.31.56.45 .14.1.29.19.42.3l-.27 0c.16.19.87.52.91.6-.04.03-.09.01-.13.05 .01.03.02.05.05.08 .11.1.27.2.39.29 .35.25.69.49 1.04.72 .22.14 2.13 1.32 2.16 1.41-.68-.36-1.35-.76-2.05-1.08-.11-.05-.22-.1-.34-.15-.11-.05-.22-.1-.33-.14-.12-.05-.23-.1-.35-.14-.11-.04-.23-.08-.34-.13-.12-.04-.23-.08-.35-.11-.12-.04-.24-.08-.35-.11-.12-.04-.24-.07-.36-.1-.12-.03-.23-.06-.35-.09-.12-.03-.24-.06-.36-.08-.12-.03-.24-.05-.36-.08-.12-.02-.24-.04-.37-.06-.12-.02-.24-.04-.36-.05-.12-.02-.24-.03-.36-.05-.13-.01-.25-.02-.37-.03-.12-.01-.25-.02-.37-.03-.12-.01-.24-.01-.37-.02-.61-.02-1.22.01-1.83.05 .51.44 1.07.81 1.65 1.16 1.74 1.05 3.74 1.85 5.79 2 .56.04 1.13.05 1.69.02 .12 0 .25-.01.37-.03 .12-.01.24-.04.36-.04 .01 0 .01 0 .02 0-.12.03-.24.05-.36.08-.21.06-.42.13-.62.2-.06.03-.11.05-.16.07-.06.02-.11.04-.17.07-.05.02-.11.04-.16.07-.06.02-.11.05-.16.07-.06.02-.11.05-.16.08-.06.02-.11.05-.16.08-.05.02-.11.05-.16.08-.05.03-.1.05-.15.08-.05.03-.11.06-.16.09-.05.03-.1.06-.15.09-.05.03-.1.06-.15.09s-.1.07-.15.1c-.05.03-.1.06-.15.1-.05.03-.09.06-.14.1-.05.03-.1.07-.15.1-.04.04-.09.07-.14.11-.04.03-.09.07-.14.11-.04.03-.09.07-.13.11-.05.04-.1.07-.14.11-.05.04-.09.08-.13.12-.05.04-.09.08-.14.12-.04.04-.08.08-.13.12-.04.04-.08.08-.12.12-.04.04-.09.09-.13.13s-.08.08-.12.13c-.04.04-.08.08-.12.13-.04.04-.08.08-.12.13-.04.04-.08.09-.11.13-.04.05-.08.09-.12.14-.03.04-.07.09-.11.14-.03.04-.07.09-.11.14-.03.04-.07.09-.1.14-.19.26-.36.54-.53.81 1.73-.51 3.21-1.19 4.59-2.37 .2-.17.4-.35.59-.54 .41-.41.77-.87 1.14-1.31 .01.72 0 1.43 0 2.15l0 4.05 .52-.01c.02-1.28.01-2.57.01-3.85l-.01-1.47c0-.3 0-.61-.01-.91 0 0 0 0 0 .01 .21.39.55.75.84 1.08 1.16 1.26 2.68 2.21 4.28 2.81 .41.16.84.28 1.26.41-.13-.16-.25-.34-.37-.51-.2-.29-.42-.57-.65-.85z"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-right" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-phone" viewBox="0 0 24 24"><path d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
<symbol id="i-bag" viewBox="0 0 24 24"><path d="M5.5 8h13l-1 13h-11zM9 8a3 3 0 0 1 6 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></symbol>
<symbol id="i-ig" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.3"/></symbol>
<symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
<symbol id="i-chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></symbol>
<symbol id="i-pause" viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></symbol>
<symbol id="i-id" viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.5" cy="11" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5.5 16c.6-1.6 1.6-2.4 3-2.4s2.4.8 3 2.4M14 10h4.5M14 13.5h3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
</defs></svg>`;
const ic = (n, cls = '') => `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;

// ---------------------------------------------------------------- small components
const btn = (href, label, { v = 'primary', ext = false, icon, cls = '', attrs = '' } = {}) => {
  const i = icon === undefined ? (ext ? 'arrow' : 'right') : icon;
  return `<a class="btn btn--${v}${cls ? ' ' + cls : ''}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}${attrs}><span>${label}</span>${i ? ic(i) : ''}</a>`;
};
const kick = (t, sec) => `<p class="kicker">${ic('v', 'kicker__v')}${sec ? `<span class="kicker__sec">Sec ${pad(sec)}</span><span class="kicker__dot" aria-hidden="true">·</span>` : ''}<span>${t}</span></p>`;
// lit: the heading is a statement that lights word by word as it scrolls past (js/fx.js, block 4)
const shead = ({ sec, k, t, lede = '', center = false, id = '', lit = false }) => `<div class="shead${center ? ' shead--c' : ''} rv">${sec ? `<span class="shead__num" aria-hidden="true">${pad(sec)}</span>` : ''}<div class="shead__txt">${kick(k, sec)}<h2 class="shead__t"${id ? ` id="${id}"` : ''}${lit ? ' data-lit' : ''}>${t}</h2>${lede ? `<p class="shead__lede">${lede}</p>` : ''}</div></div>`;
const crumbs = (trail) => `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${L('')}">Home</a></li>${trail.map(([t, h], i) => (i === trail.length - 1 || !h) ? `<li><span aria-current="page">${esc(t)}</span></li>` : `<li><a href="${L(h)}">${esc(t)}</a></li>`).join('')}</ol></nav>`;
const statusChip = (cls = '') => `<span class="status${cls ? ' ' + cls : ''}" data-status><i class="status__dot" aria-hidden="true"></i><span data-status-text>Open 7 days · 10 AM to 11 PM</span></span>`;
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const hoursTable = () => `<table class="hours"><caption class="sr">Store hours, every day</caption><tbody>${DAYS.map((d, i) => `<tr data-day="${i + 1}"><th scope="row">${d}</th><td>10:00 AM – 11:00 PM</td></tr>`).join('')}</tbody></table>`;
const mapFrame = (title = 'Map: Victory Dispensary, 3655 E Tremont Ave, Bronx, NY') => `<iframe class="map" src="${F.embed}" title="${esc(title)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;

const GRAD = {
  court: 'An empty basketball court at night, the hoop lit by a single floodlight',
  crew: 'Three friends take a selfie on a city street at night',
  dribble: 'A player drives to the hoop on an outdoor court at dusk, the skyline behind',
  floodlights: 'Stadium floodlights glowing over an empty field at night',
  friends: 'Three friends laughing together on a city street at night',
  nightout: 'Two friends smiling on a lit-up street at night',
  sparklers: 'Friends gathered under string lights at night, sparklers in hand',
  wetcourt: 'AI-generated image: an empty outdoor basketball court after rain, lit by park lamps',
  bundle: 'AI-generated image: one product from each category set out together on a wooden table at night, under string lights',
  'type-indica': 'AI-generated image: a dense purple and green cannabis flower bud on a wooden table at night',
  'type-sativa': 'AI-generated image: a tall, light green cannabis flower bud with orange pistils on a wooden table at night',
  'type-hybrid': 'AI-generated image: a green and violet cannabis flower bud with orange pistils on a wooden table at night',
  'type-cbd': 'AI-generated image: a light green hemp flower bud beside a small dropper bottle on a wooden table at night',
  'learn-hub': 'AI-generated image: an open notebook with blank pages, a magnifying glass and three small jars of cannabis flower on a wooden table at night',
  'learn-cbd': 'AI-generated image: a dropper bottle with a blank label beside a hemp leaf, a cup of tea and a lit candle on a wooden table at night',
  'learn-terp': 'AI-generated image: a cannabis flower bud among sliced lemon and orange, pine sprigs, lavender and black peppercorns on a wooden table at night',
  'learn-cann': 'AI-generated image: a macro close-up of a cannabis flower covered in glistening trichomes',
  'learn-strains': 'AI-generated image: five different cannabis flower buds in small dishes, in a row on a wooden table at night',
  'learn-rules': 'AI-generated image: a judge’s gavel beside cannabis buds and a sealed pouch with a blank label on a wooden table at night',
  'learn-visit': 'AI-generated image: a wallet with a blank card, a paper pickup bag and a set of keys on a wooden counter at night',
};
// the AI-generated images (labelled in their alt text, data-ai and the footer); the rest are graded stock photos
const GEN = new Set(['wetcourt', 'bundle', 'type-indica', 'type-sativa', 'type-hybrid', 'type-cbd', 'learn-hub', 'learn-cbd', 'learn-terp', 'learn-cann', 'learn-strains', 'learn-rules', 'learn-visit']);
function photo(n, { cls = '', sizes = '100vw', eager = false, alt } = {}) {
  const [w, h] = dims(SRC + `assets/img/g-${n}-1920.webp`);
  const a = alt === undefined ? GRAD[n] : alt;
  return `<img${cls ? ` class="${cls}"` : ''} src="${I(`g-${n}-1200.webp`)}" srcset="${[720, 1200, 1920].map((x) => `${I(`g-${n}-${x}.webp`)} ${x}w`).join(', ')}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(a)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" data-ai="${GEN.has(n) ? 'generated' : 'graded'}">`;
}
function med(c) {
  if (c.med) { const [w, h] = dims(SRC + 'assets/img/' + c.med); return `<img src="${I(c.med)}" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">`; }
  if (c.medProd) { const [w, h] = dims(SRC + 'assets/prod/' + c.medProd); return `<img class="is-prod" src="${A('prod/' + c.medProd)}" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">`; }
  return ic('v');
}
function pimg(p, { eager = false, cls = '' } = {}) {
  const [w, h] = dims(SRC + 'assets/prod/' + p.img);
  return `<img${cls ? ` class="${cls}"` : ''} src="${A('prod/' + p.img)}" width="${w}" height="${h}" alt="${esc(p.name)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}
const typeLabel = (t) => (t === 'cbd' ? 'CBD' : t.charAt(0).toUpperCase() + t.slice(1));
const tag = (t) => (t ? `<span class="tag tag--${t}">${typeLabel(t)}</span>` : '');
const pct = (x) => `${Math.round(x * 10) / 10}%`;
const catLabelOf = (p) => (p.topical ? 'Topicals' : catOf(p.cat).label);
const brandHref = (p) => (p.brandSlug && p.brandSlug !== 'other' ? L(`brands/${p.brandSlug}/`) : '');

function card(p) {
  const stat = p.thc ? `<span class="card__stat"><b>${pct(p.thc)}</b> THC</span>` : (p.kind ? `<span class="card__stat card__stat--kind">${esc(p.kind.toLowerCase())}</span>` : '');
  return `<article class="card" data-card data-tilt data-type="${p.type || ''}" data-cat="${p.cat}" data-brand="${p.brandSlug}" data-price="${p.price || 0}" data-thc="${p.thc || 0}" data-name="${esc((p.name + ' ' + p.brand).toLowerCase())}" data-order="${p.order}">
<div class="card__ph">${pimg(p)}<i class="card__glint" aria-hidden="true"></i></div>${tag(p.type)}
<div class="card__body"><p class="card__brand">${esc(p.brand)}</p><h3 class="card__name"><a href="${L(`shop/product/${p.slug}/`)}">${esc(p.strain)}</a></h3>
<p class="card__meta"><span>${esc(p.size)}</span>${stat}</p>
<div class="card__foot"><span class="card__price">${p.priceText}</span><a class="card__add" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="Add ${esc(p.name)} to cart on the live menu">${ic('bag')}<span>Add</span></a></div></div></article>`;
}

function filters(items, { key = 'type', label = 'products' } = {}) {
  const chips = key === 'none' ? [] : key === 'type'
    ? TYPES.map((t) => [t.slug, t.label, items.filter((p) => p.type === t.slug).length]).filter((x) => x[2])
    : CATS.filter((c) => !c.topical).map((c) => [c.slug, c.short || c.label, items.filter((p) => p.cat === c.slug).length]).filter((x) => x[2]);
  const brands = [...new Map(items.map((p) => [p.brandSlug, p.brand])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const hasThc = items.some((p) => p.thc);
  return `<div class="fbar" data-fbar data-f-key="${key}">
${chips.length > 1 ? `<div class="fbar__chips" role="group" aria-label="${key === 'type' ? 'Strain type' : 'Category'}"><button type="button" class="chip is-on" data-f-chip="" aria-pressed="true">All <small>${items.length}</small></button>${chips.map(([v, l, n]) => `<button type="button" class="chip chip--${v}" data-f-chip="${v}" aria-pressed="false">${l} <small>${n}</small></button>`).join('')}</div>` : ''}
<div class="fbar__row"><label class="field field--q">${ic('search')}<span class="sr">Search ${label}</span><input type="search" data-f-q placeholder="Search ${label}" autocomplete="off"></label>
${brands.length > 1 ? `<label class="field"><span class="sr">Brand</span><select data-f-brand><option value="">All brands</option>${brands.map(([s, n]) => `<option value="${s}">${esc(n)}</option>`).join('')}</select>${ic('chev')}</label>` : ''}
<label class="field"><span class="sr">Sort</span><select data-f-sort><option value="order">Sort: featured</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option>${hasThc ? '<option value="thc-desc">THC: high to low</option>' : ''}<option value="name">Name: A to Z</option></select>${ic('chev')}</label>
<p class="fbar__count" data-f-count aria-live="polite"><b>${items.length}</b> products</p></div></div>
<div class="grid${items.length <= 4 ? ' grid--few' : ''}" data-f-grid>${items.map(card).join('')}</div>
<div class="empty" data-f-empty hidden><p>No products match these filters.</p><button type="button" class="btn btn--ghost" data-f-reset><span>Clear filters</span></button></div>`;
}

const asOfNote = () => `<p class="asof">${ic('clock')}<span>Products, prices and potency as listed on Victory’s live menu on ${F.asOf}. Stock moves fast: the <a href="${F.shop}" target="_blank" rel="noopener">live menu</a> is always current.</span></p>`;

// ---------------------------------------------------------------- chrome
const NAV_LEARN = [
  ['education/', 'Education hub', 'Guides and blogs from Victory'],
  ['strain-guide/', 'Strain guide', 'Every strain on the menu, by type'],
  ['product-guide/', 'Product guide', 'Formats, sizes and price ranges'],
  ['ny-cannabis-rules/', 'NY cannabis rules', 'Age, limits and where to consume'],
  ['first-visit/', 'Your first visit', 'What to bring and what to expect'],
  ['faq/', 'FAQ', 'Answers from across the site'],
];
const ARTICLES = [
  ['cbd-for-stress/', 'cbd-for-stress.html', 'learn-cbd'],
  ['terpene-profile/', 'terpene-profile.html', 'learn-terp'],
  ['understanding-cannabinoids/', 'understanding-cannabinoids.html', 'learn-cann'],
];
const TICKER = ['Open 7 days · 10 AM to 11 PM', 'This is what winning feels like.', 'Licensed adult-use dispensary · OCM-CAURD-25-000324', '3655 E Tremont Ave · Bronx, NY 10465', 'Premium cannabis for champions', '21+ · bring a valid ID', `${PRODUCTS.length} products on the menu`];

function header() {
  const typeLinks = TYPES.map((t) => `<a class="mega__type mega__type--${t.slug}" href="${L(`shop/${t.slug}/`)}">${typeLabel(t.slug)}</a>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<div class="ribbon" role="region" aria-label="Store notes"><div class="ribbon__track">${[0, 1].map((k) => `<p class="ribbon__set"${k ? ' aria-hidden="true"' : ''}>${TICKER.map((t) => `<span>${t}</span>${ic('v')}`).join('')}</p>`).join('')}</div></div>
<header class="hdr" data-hdr>
<div class="hdr__in">
<a class="hdr__logo" href="${L('')}"><img src="${I('logo.png')}" width="306" height="318" alt="Victory Dispensary home"></a>
<nav class="nav" aria-label="Main"><ul class="nav__list">
<li class="nav__item"><button type="button" class="nav__btn" aria-expanded="false" aria-controls="mega-shop" data-mega>Shop${ic('chev')}</button>
<div class="mega" id="mega-shop" hidden><div class="mega__in">
<div class="mega__cats">${CATS.map((c) => `<a class="mega__cat" href="${L(`shop/${c.slug}/`)}"><span class="mega__med">${med(c)}</span><span><b>${c.label}</b><small>${c.count} items</small></span></a>`).join('')}</div>
<div class="mega__side"><p class="mega__h">Shop by type</p><div class="mega__types">${typeLinks}</div>
<p class="mega__h">More ways to shop</p><a class="mega__link" href="${L('shop/')}">Shop all ${PRODUCTS.length} products${ic('right')}</a><a class="mega__link" href="${L('brands/')}">Brands A to Z${ic('right')}</a><a class="mega__link" href="${L('daily-deals/')}">Our deals${ic('right')}</a>
${btn(F.shop, 'Open the live menu', { ext: true, cls: 'btn--sm' })}</div></div></div></li>
<li class="nav__item"><a class="nav__a" href="${L('daily-deals/')}">Deals</a></li>
<li class="nav__item"><a class="nav__a" href="${L('rewards/')}">Rewards</a></li>
<li class="nav__item"><a class="nav__a" href="${L('events/')}">Events</a></li>
<li class="nav__item"><button type="button" class="nav__btn" aria-expanded="false" aria-controls="mega-learn" data-mega>Learn${ic('chev')}</button>
<div class="mega mega--learn" id="mega-learn" hidden><div class="mega__in">
<div class="mega__guides">${NAV_LEARN.map(([h, t, s]) => `<a class="mega__guide" href="${L(h)}"><b>${t}</b><small>${s}</small></a>`).join('')}</div>
<div class="mega__side"><p class="mega__h">From the blog</p>${ARTICLES.map(([h, f]) => `<a class="mega__link" href="${L(h)}">${esc(body(f).h1.split(':')[0])}${ic('right')}</a>`).join('')}</div></div></div></li>
<li class="nav__item"><a class="nav__a" href="${L('visit/')}">Visit</a></li>
<li class="nav__item"><a class="nav__a" href="${L('about-us/')}">About</a></li>
</ul></nav>
<div class="hdr__end">${statusChip('hdr__status')}${btn(F.shop, 'Order pickup', { ext: true, cls: 'btn--sm hdr__cta' })}
<button type="button" class="burger" aria-expanded="false" aria-controls="drawer" data-drawer-open><span class="sr">Open menu</span><i></i><i></i><i></i></button></div>
</div></header>
<div class="drawer" id="drawer" hidden data-drawer role="dialog" aria-modal="true" aria-label="Menu"><div class="drawer__panel">
<div class="drawer__top"><a href="${L('')}" class="drawer__logo"><img src="${I('logo.png')}" width="306" height="318" alt="Victory Dispensary home"></a><button type="button" class="drawer__x" data-drawer-close>${ic('x')}<span class="sr">Close menu</span></button></div>
<nav aria-label="Mobile">
<details class="drawer__grp" open><summary>Shop${ic('chev')}</summary><div class="drawer__cats">${CATS.map((c) => `<a href="${L(`shop/${c.slug}/`)}"><span class="mega__med">${med(c)}</span>${c.short || c.label}</a>`).join('')}</div><div class="drawer__types">${typeLinks}</div><a class="drawer__more" href="${L('shop/')}">Shop all ${PRODUCTS.length} products</a><a class="drawer__more" href="${L('brands/')}">Brands A to Z</a></details>
<a class="drawer__a" href="${L('daily-deals/')}">Deals</a><a class="drawer__a" href="${L('rewards/')}">Rewards</a><a class="drawer__a" href="${L('events/')}">Events</a>
<details class="drawer__grp"><summary>Learn${ic('chev')}</summary>${NAV_LEARN.map(([h, t]) => `<a class="drawer__more" href="${L(h)}">${t}</a>`).join('')}</details>
<a class="drawer__a" href="${L('visit/')}">Visit</a><a class="drawer__a" href="${L('about-us/')}">About</a><a class="drawer__a" href="${L('contact/')}">Contact</a>
</nav>
<div class="drawer__ctas">${btn(F.shop, 'Order pickup', { ext: true })}${btn('tel:' + F.phone, 'Call ' + F.phoneDisplay, { v: 'ghost', icon: 'phone' })}${btn(F.dir, 'Directions', { v: 'ghost', ext: true, icon: 'pin' })}</div>
<p class="drawer__meta">${statusChip()}<span>${F.addr}</span></p>
</div></div>`;
}

function gate() {
  return `<div class="gate" data-gate hidden role="dialog" aria-modal="true" aria-labelledby="gate-q" aria-describedby="gate-sub">
<div class="gate__lights" aria-hidden="true"><i></i><i></i><i></i></div>
<div class="gate__box">
<div class="gate__logo"><svg class="gate__ring" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="gate-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3FCB4A"/><stop offset=".55" stop-color="#9DC236"/><stop offset="1" stop-color="#FDD420"/></linearGradient></defs><circle cx="60" cy="60" r="56"/></svg><img src="${I('logo.png')}" width="306" height="318" alt="Victory Dispensary"></div>
<p class="kicker kicker--c">${ic('v', 'kicker__v')}<span>Victory Dispensary</span><span class="kicker__dot" aria-hidden="true">·</span><span>Bronx, NY</span></p>
<h2 class="gate__q" id="gate-q">Are you 21 or older?</h2>
<p class="gate__sub" id="gate-sub">Victory serves adults 21+ with a valid government-issued ID.</p>
<div class="gate__btns"><button type="button" class="btn btn--primary" data-gate-yes><span>Yes, I’m 21+</span></button><button type="button" class="btn btn--ghost" data-gate-no><span>Not yet</span></button></div>
<p class="gate__msg" data-gate-msg hidden>Come back on your 21st. This site and store are for adults 21 and older.</p>
</div></div>`;
}

function pickbar() {
  return `<aside class="pickbar" data-pickbar aria-label="Your pickup store" hidden><div class="pickbar__in glass">
<a class="pickbar__store" href="${L('visit/')}"><span class="pickbar__mark">${ic('v')}</span><span class="pickbar__txt"><small>Pickup at</small><b>Victory<span class="pickbar__loc"> · E Tremont Ave</span></b></span></a>
${statusChip('pickbar__status')}
<div class="pickbar__acts">${btn(F.shop, 'Shop now', { ext: true, cls: 'btn--sm' })}
<a class="pickbar__ic" href="tel:${F.phone}" aria-label="Call Victory, ${F.phoneDisplay}">${ic('phone')}<span>Call</span></a>
<a class="pickbar__ic" href="${F.dir}" target="_blank" rel="noopener" aria-label="Directions to Victory">${ic('pin')}<span>Directions</span></a></div>
<button type="button" class="pickbar__x" data-pickbar-close aria-label="Hide the pickup bar">${ic('x')}</button>
</div></aside>`;
}

function footer() {
  const col = (t, links) => `<nav class="ftr__col" aria-label="${t}"><h2 class="ftr__h">${t}</h2><ul>${links.map(([h, l, ext]) => `<li><a href="${ext ? h : L(h)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${l}</a></li>`).join('')}</ul></nav>`;
  return `<footer class="ftr">
<div class="ftr__glow" aria-hidden="true"></div>
<div class="wrap ftr__top">
<div class="ftr__brand"><a href="${L('')}" class="ftr__logo"><img src="${I('logo.png')}" width="306" height="318" alt="Victory Dispensary home" loading="lazy"></a>
<p class="ftr__tag">This is what winning feels like.</p>
<address class="ftr__addr"><a href="${F.maps}" target="_blank" rel="noopener">${ic('pin')}<span>${F.street}<br>${F.city}, ${F.region} ${F.zip}</span></a><a href="tel:${F.phone}">${ic('phone')}<span>${F.phoneDisplay}</span></a><a href="mailto:${F.email}">${ic('mail')}<span>${F.email}</span></a><a href="${F.ig}" target="_blank" rel="noopener">${ic('ig')}<span>${F.igHandle}</span></a></address>
<p class="ftr__hours">${ic('clock')}<span>${F.hoursCaptured}</span></p>${statusChip()}</div>
${col('Shop', [...CATS.map((c) => [`shop/${c.slug}/`, c.label]), ['brands/', 'Brands A to Z'], [F.shop, 'Live menu', true]])}
${col('Learn', [...NAV_LEARN.map(([h, t]) => [h, t]), ...ARTICLES.map(([h, f]) => [h, esc(body(f).h1.split(':')[0])])])}
${col('Victory', [['about-us/', 'About us'], ['daily-deals/', 'Our deals'], ['rewards/', 'Rewards'], ['events/', 'Events'], ['visit/', 'Visit the store'], ['pickup-delivery/', 'Pickup and delivery'], ['community/', 'Community'], ['partner-with-us/', 'Partner with us'], ['contact/', 'Contact'], ['areas/', 'Areas we serve']])}
</div>
<div class="wrap ftr__areas"><h2 class="ftr__h">Areas we serve</h2><p>${AREAS.map((a) => `<a href="${L(`areas/${a.slug}/`)}">${a.name}</a>`).join('')}<a href="${L('areas/')}">All areas</a></p></div>
<div class="wrap ftr__legal">
<p class="ftr__lic">${F.legal} · Conditional Adult-Use Retail Dispensary (${F.program}) · NYS license ${F.license}</p>
<p class="ftr__warn">${esc(WARNING)}</p>
<p class="ftr__note">Design preview prepared for Victory Dispensary; not the live site. Products, prices and potency come from the live menu as listed on ${F.asOf}; order on <a href="${F.shop}" target="_blank" rel="noopener">shop.victorydispensaryny.com</a>. Atmosphere photos are stock images color-graded with AI; the empty rain-soaked court, the product bundle on the table, the strain-type flower close-ups and the pictures on the education cards and articles are AI-generated.</p>
<p class="ftr__links"><span>© 2026 Victory Dispensary</span><a href="${L('privacy-policy/')}">Privacy policy</a><a href="${L('terms-of-service/')}">Terms of service</a><a href="${L('sitemap/')}">Site map</a></p>
</div>
<div class="ftr__fin" data-finale aria-hidden="true"><span class="ftr__word" data-word="Victory">Victory</span></div></footer>`;
}

function layout({ route, title, desc, main, cls = '', canonical = '', jsonld = '' }) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="noindex, nofollow">
${canonical ? `<link rel="canonical" href="${canonical}">` : ''}<meta name="theme-color" content="#050E08">
<meta property="og:type" content="website"><meta property="og:site_name" content="Victory Dispensary"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<link rel="icon" type="image/png" href="${I('logo.png')}"><link rel="preload" href="${A('fonts/sofia-xc-italic.woff2')}" as="font" type="font/woff2" crossorigin><link rel="preload" href="${A('fonts/sofia-c.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${A('css/site.css')}">
<script src="${A('js/site.js')}" defer></script>${jsonld ? `\n<script type="application/ld+json">${jsonld}</script>` : ''}
</head><body class="${cls}${/^\s*<section class="p?hero/.test(main) ? ' has-hero' : ''}">${SPRITE}
${gate()}${header()}
<main id="main" tabindex="-1">${main}</main>
${footer()}${pickbar()}
</body></html>`;
}

function write(route, page) {
  const dir = DIST + route;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + 'index.html', page);
  ROUTES.push(route);
}

const STORE_LD = () => JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Store', name: F.name, url: F.site, telephone: F.phone, email: F.email,
  address: { '@type': 'PostalAddress', streetAddress: F.street, addressLocality: F.city, addressRegion: F.region, postalCode: F.zip, addressCountry: 'US' },
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: DAYS, opens: '10:00', closes: '23:00' }],
  sameAs: [F.ig],
});

// ---------------------------------------------------------------- page parts
function phero({ k, h1, line = '', sub = '', img = 'floodlights', ctas = '', trail = [], small = false }) {
  const h = h1.includes(' | ') ? h1.split(' | ').map((s, i) => `<span class="h1__${i ? 'b' : 'a'}">${esc(s)}</span>`).join('<span class="h1__pipe"> | </span>') : esc(h1);
  return `<section class="phero lit${small ? ' phero--sm' : ''}">
<div class="phero__bg" data-depth="0.18">${photo(img, { alt: '', eager: true })}</div><div class="phero__shade" aria-hidden="true"></div>
<div class="wrap phero__in">${trail.length ? crumbs(trail) : ''}${kick(k)}<h1 class="phero__h1">${h}</h1>${line ? `<p class="phero__line">${line}</p>` : ''}${sub ? `<p class="phero__sub">${sub}</p>` : ''}${ctas ? `<div class="ctas">${ctas}</div>` : ''}</div></section>`;
}
function shopHead({ k, h1, lede, trail, art = '' }) {
  return `<section class="shophead lit"><div class="wrap shophead__in">${crumbs(trail)}<div class="shophead__row"><div>${kick(k)}<h1 class="shophead__h1">${esc(h1)}</h1>${lede ? `<p class="shophead__lede">${lede}</p>` : ''}</div>${art ? `<div class="shophead__art" aria-hidden="true">${art}</div>` : ''}</div></div></section>`;
}
// long-form pages: every section is a numbered chapter card. A long passage folds to a few lines behind "Keep reading"
// (site.js; without the script everything shows). A section with two or more h3 sub-sections lists them as an accordion
// under its opening text, and a list of short items becomes a two-column checklist. Every word stays in the page.
function edText(html) {
  return fill(html).replace(/<ul>([\s\S]*?)<\/ul>/g, (m, inner) => {
    if (/<[uo]l[\s>]/.test(inner)) return m;
    const items = [...inner.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').trim());
    return items.length >= 3 && items.every((t) => t.length <= 90) ? `<ul class="ticks">${inner}</ul>` : m;
  });
}
const more = (id) => `<button class="ed__more" type="button" aria-expanded="false" aria-controls="${id}" data-clamp-btn hidden><span>Keep reading</span>${ic('chev')}</button>`;
function edSection(s, i, numbered) {
  const h = edText(s.html), parts = h.split(/(?=<h3[\s>])/);
  const subs = parts.length > 2 ? parts.slice(1).map((x) => x.match(/^<h3[^>]*>([\s\S]*?)<\/h3>([\s\S]*)$/)) : [];
  const fold = subs.length > 0 && subs.every((m) => m && m[2].trim());
  const lead = fold ? parts[0] : h, tid = `${s.id}-txt`;
  return `<section class="ed__sec" id="${s.id}"><div class="ed__hd">${numbered ? `<span class="ed__num" aria-hidden="true">${pad(i + 1)}</span>` : ''}<h2>${esc(s.h2)}</h2></div>`
    + (lead.trim() ? (numbered ? `<div class="ed__txt" id="${tid}" data-clamp="6">${lead}</div>${more(tid)}` : `<div class="ed__txt">${lead}</div>`) : '')
    + (fold ? `<div class="ed__subs">${subs.map((m) => `<details class="ed__sub"><summary><h3 class="ed__subh">${m[1]}</h3>${ic('chev', 'ed__chev')}</summary><div class="ed__subb">${m[2]}</div></details>`).join('')}</div>` : '')
    + '</section>';
}
let edN = 0;
function editorial(b, { toc = true } = {}) {
  const ids = new Set();
  const secs = b.sections.map((s) => { let id = slugify(s.h2).slice(0, 64) || 'section'; while (ids.has(id)) id += '-2'; ids.add(id); return { ...s, id }; });
  const withToc = toc && secs.length > 2, iid = `ed-intro-${++edN}`;
  return `<div class="wrap ed${withToc ? '' : ' ed--solo'}">
${withToc ? `<aside class="ed__toc"><details class="toc" open data-toc><summary>On this page <small>${secs.length} sections</small>${ic('chev')}</summary><ol>${secs.map((s, i) => `<li><a href="#${s.id}"><span>${pad(i + 1)}</span>${esc(s.h2)}</a></li>`).join('')}</ol></details></aside>` : ''}
<div class="ed__body prose">${b.intro ? `<div class="ed__intro">${secs.length > 1 ? `<div class="ed__txt" id="${iid}" data-clamp="7">${fill(b.intro)}</div>${more(iid)}` : `<div class="ed__txt">${fill(b.intro)}</div>`}</div>` : ''}${secs.map((s, i) => edSection(s, i, secs.length > 1)).join('')}</div></div>`;
}
// the article and guide cards. Each picture shows what its page covers; an AI-generated one keeps its label in the alt
// text, and the link is named by its title. FOCUS lowers the crop for pictures whose subject sits low in the frame
const FOCUS = { 'learn-hub': '50% 70%', 'learn-cbd': '50% 90%', 'learn-terp': '50% 80%', 'learn-strains': '50% 92%', 'learn-rules': '50% 80%', 'learn-visit': '50% 100%' };
const learnCard = (h, t, s, img, cls = '') => `<a class="lcard${cls ? ' ' + cls : ''} rv" href="${L(h)}" aria-label="${esc(s ? `${t}, ${s}` : t)}"><span class="lcard__ph"${FOCUS[img] ? ` style="--pos: ${FOCUS[img]}"` : ''}>${photo(img, { ...(GEN.has(img) ? {} : { alt: '' }), sizes: '(max-width: 700px) 100vw, 33vw' })}</span><span class="lcard__txt"><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span>${ic('arrow', 'lcard__go')}</a>`;

function rewardsBand(sec) {
  const tile = (t) => { const m = t.big.match(/^(\d+)(.*)$/); return `<li class="tile rv"><b class="tile__big">${m ? `<span data-count="${m[1]}">${m[1]}</span>${m[2]}` : t.big}</b><span class="tile__unit">${t.unit}</span><span class="tile__text">${t.text}</span></li>`; };
  return `<section class="band band--green" aria-labelledby="rw-t"><div class="band__rim" aria-hidden="true"></div><div class="band__bg" aria-hidden="true"></div>
<div class="wrap band__in"><div class="band__copy rv">${kick('Rewards', sec)}<h2 class="band__t" id="rw-t">Join our rewards program.</h2><p class="band__lede">Earn points on every purchase, unlock perks.</p>
<p class="band__small">Already shopping with us? Sign in to check your balance, view history, and redeem rewards.</p>
<div class="ctas">${btn(F.shopAccount, 'Sign in / create account', { v: 'ink', ext: true })}${btn(L('rewards/'), 'How rewards work', { v: 'ink-ghost' })}</div></div>
<ul class="tiles">${REWARDS.tiles.map(tile).join('')}</ul></div></section>`;
}
function dealsBand(sec) {
  return `<section class="band band--gold" aria-labelledby="dl-t"><div class="band__rim" aria-hidden="true"></div><div class="band__bg" aria-hidden="true"></div>
<div class="wrap band__in"><div class="band__copy rv">${kick('Deal day', sec)}<h2 class="band__t" id="dl-t">Every Day Is Deal&nbsp;Day.</h2><p class="band__lede">Discover limited-time savings across every category.</p>
<div class="ctas">${btn(L('daily-deals/'), 'See our deals', { v: 'ink' })}${btn(F.shopDeals, 'Deals on the live menu', { v: 'ink-ghost', ext: true })}</div></div>
<div class="band__art rv"><div class="band__photo">${photo('bundle', { sizes: '(max-width: 900px) 100vw, 42vw' })}</div>
<svg class="seal" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="seal-p" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0"/></defs><circle cx="100" cy="100" r="96"/><text><textPath href="#seal-p">EVERY DAY IS DEAL DAY · EVERY DAY IS DEAL DAY ·</textPath></text><use href="#i-v" x="70" y="70" width="60" height="60"/></svg></div></div></section>`;
}
function storeBlock(sec, { title = '3655 E Tremont Ave', k = 'Home field' } = {}) {
  return `<section class="sec store"><div class="wrap store__grid">
<div class="store__card glass rv">${kick(k, sec)}<h2 class="store__t">${title}</h2><p class="store__addr">${F.hood}, ${F.city}, ${F.region} ${F.zip}</p>
<div class="store__live">${statusChip('status--lg')}</div>${hoursTable()}
<div class="ctas ctas--stack">${btn(F.dir, 'Get directions', { ext: true, icon: 'pin' })}${btn('tel:' + F.phone, 'Call ' + F.phoneDisplay, { v: 'ghost', icon: 'phone' })}</div></div>
<div class="store__map rv">${mapFrame()}</div></div></section>`;
}
function catStrip(current = '') {
  return `<ul class="catstrip">${CATS.map((c) => `<li><a href="${L(`shop/${c.slug}/`)}"${c.slug === current ? ' aria-current="page"' : ''}><span class="catstrip__med">${med(c)}</span><span>${c.short || c.label}</span><small>${c.count}</small></a></li>`).join('')}</ul>`;
}

// ---------------------------------------------------------------- pages
// The live pages end in widgets (category list, product cards with old prices, rewards box, contact box) that the
// crawl caught as text. They are cut from the prose and rebuilt as real modules; the home page's "why choose victory"
// block is carried word for word into its own section.
function cutLast(b, re) {
  const last = b.sections[b.sections.length - 1];
  const at = last.html.search(re);
  if (at < 0) return { b, tail: '' };
  return { b: { ...b, sections: [...b.sections.slice(0, -1), { ...last, html: last.html.slice(0, at) }] }, tail: last.html.slice(at) };
}
function homeSource() {
  const { b, tail } = cutLast(body('index.html'), /<(h[2-4]|p)>\s*Shop By Category/);
  const blocks = [...tail.matchAll(/<(h[2-4]|p|li)>([\s\S]*?)<\/\1>/g)].map((m) => m[2].replace(/<[^>]+>/g, '').trim()).filter(Boolean);
  const a = blocks.findIndex((x) => /^why choose victory$/i.test(x)), z = blocks.findIndex((x) => /^Events Happening/i.test(x));
  const why = a > -1 ? blocks.slice(a + 1, z > a ? z : undefined) : [];
  if (why.length < 9) throw new Error('home "why choose victory" block not found in the capture');
  return { ...b, why: { line: why[0], items: [0, 1, 2, 3].map((i) => [why[1 + i * 2], why[2 + i * 2]]) } };
}

// the strain-type picker: a row of photo panels where the open one follows the pointer and keyboard focus (site.js),
// and compact photo bands on phones. Panel photos are AI-generated and labelled.
function teams() {
  return `<div class="tacc" data-tacc>${TYPES.map((t, i) => { const n = PRODUCTS.filter((p) => p.type === t.slug).length, lab = typeLabel(t.slug);
    return `<a class="tacc__p tacc__p--${t.slug}${i ? '' : ' is-open'}" href="${L(`shop/${t.slug}/`)}" aria-label="${lab}: ${n} items on the menu"><span class="tacc__ph">${photo(`type-${t.slug}`, { sizes: '(max-width: 760px) 100vw, 52vw' })}</span><span class="tacc__body"><span class="tacc__n"><b>${n}</b> items on the menu</span><span class="tacc__label">${lab}</span><span class="tacc__go">Shop ${lab}${ic('arrow')}</span></span>${ic('arrow', 'tacc__arr')}</a>`; }).join('')}</div>`;
}
// the category lineup (js/fx.js block 6 runs it). The home page uses c, the curve the owner picked: a wall of pictures that
// bends around the visitor right across the window. The script still knows h (a horizontal ring), v (a vertical reel)
// and rail (a sideways shelf that snaps). Without the script it is a plain grid of cards.
function lineup(mode = 'c') {
  const c0 = CATS[0];
  return `<div class="reel reel--${mode} rv" data-reel="${mode}">
<div class="reel__stage" data-reel-stage><ol class="reel__list" aria-label="Categories">${CATS.map((c) => `<li class="reel__item" data-blurb="${esc(c.blurb)}"><a class="reel__card" href="${L(`shop/${c.slug}/`)}"><span class="reel__ph">${med(c)}</span><span class="reel__txt"><span class="reel__name">${c.label}</span><span class="reel__count"><b>${c.count}</b> items</span></span></a></li>`).join('')}</ol></div>
<div class="reel__cap" data-reel-cap hidden><div class="reel__info" data-reel-info><p class="reel__num" aria-hidden="true"><b data-reel-n>01</b> / ${String(CATS.length).padStart(2, '0')}</p><span class="reel__prog" aria-hidden="true"><i></i></span><p class="reel__title" data-reel-title>${c0.label}</p><p class="reel__meta"><b data-reel-count>${c0.count}</b> items on the menu</p><p class="reel__blurb" data-reel-blurb>${esc(c0.blurb)}</p></div>
<div class="ctas reel__ctas"><a class="btn btn--primary" href="${L(`shop/${c0.slug}/`)}" data-reel-go><span data-reel-go-t>Shop ${c0.label}</span>${ic('arrow')}</a></div>
<div class="reel__ctrl"><button class="reel__btn reel__btn--prev" type="button" data-reel-prev aria-label="Previous category">${ic('chev')}</button><button class="reel__btn reel__btn--next" type="button" data-reel-next aria-label="Next category">${ic('chev')}</button><button class="reel__btn" type="button" data-reel-play aria-pressed="false" aria-label="Pause the category reel">${ic('pause', 'is-pause')}${ic('play', 'is-play')}</button></div></div>
</div>`;
}

function home() {
  R = '';
  const src = homeSource(); const m = meta('index.html');
  const tabs = ['flower', 'pre-rolls', 'vapes', 'edibles', 'concentrates', 'beverages'].map(catOf);
  const marq = CATS.map((c) => `<a href="${L(`shop/${c.slug}/`)}">${c.label}</a>${ic('v')}`).join('');
  const main = `
<section class="hero lit" data-hero>
<div class="hero__shade" aria-hidden="true"></div><div class="hero__beams" aria-hidden="true"><i></i><i></i><i></i></div><div class="hero__spot" aria-hidden="true"></div>
<div class="hero__trophy" data-depth="0.14" aria-hidden="true"><div class="hero__trophy-float"><img src="${I('trophy-623.webp')}" srcset="${I('trophy-320.webp')} 320w, ${I('trophy-623.webp')} 623w" sizes="(max-width: 760px) 110px, (max-width: 1023px) 240px, 340px" width="623" height="1266" alt="" decoding="async"></div></div>
<div class="wrap hero__grid">
<div class="hero__screen"><div class="hero__media" data-depth="0.1"><video class="hero__video" muted playsinline loop preload="none" poster="${I('hero-poster.jpg')}" data-hero-video data-src-lg="${A('video/hero.mp4')}" data-src-sm="${A('video/hero-m.mp4')}" aria-hidden="true"></video></div><button type="button" class="hero__pause" data-video-toggle aria-pressed="false" hidden>${ic('pause', 'is-pause')}${ic('play', 'is-play')}<span class="sr">Pause background video</span></button></div>
<div class="hero__in">
<h1 class="hero__h1"><span class="hero__kick">${ic('v', 'kicker__v')}${esc(src.h1)}</span><span class="hero__display">This is what <em>winning</em> feels&nbsp;like.</span></h1>
<p class="hero__line">Premium cannabis for champions. Open 7&nbsp;days, 10&nbsp;AM to 11&nbsp;PM on East Tremont Avenue.</p>
<div class="ctas">${btn(L('shop/'), 'Shop the menu')}${btn(F.shop, 'Order pickup', { v: 'ghost', ext: true })}</div></div>
<div class="board-wrap"><dl class="board">
<div class="board__cell board__cell--live"><dt>Status</dt><dd data-status-board>Open daily</dd></div>
<div class="board__cell"><dt>Hours</dt><dd>10 AM to 11 PM</dd></div>
<div class="board__cell"><dt>Open</dt><dd>7 days</dd></div>
<div class="board__cell"><dt>On the menu</dt><dd><span data-odo>${PRODUCTS.length}</span> items</dd></div>
<div class="board__cell"><dt>Age</dt><dd>21+</dd></div></dl></div>
</div>
</section>
<div class="marq" aria-label="Shop by category"><div class="marq__track">${[0, 1].map((k) => `<p class="marq__set"${k ? ' aria-hidden="true"' : ''}>${k ? marq.replace(/<a /g, '<a tabindex="-1" ') : marq}</p>`).join('')}</div></div>

<section class="sec" id="lineup"><div class="wrap">
${shead({ sec: 1, k: 'The lineup', t: 'Pick your category.', lede: `${PRODUCTS.length} products from Victory’s live menu, sorted the way you shop. Every tile opens a full menu with filters.` })}
${lineup()}
</div></section>

<section class="sec sec--menu"><div class="wrap">
${shead({ sec: 2, k: 'The menu', t: 'Straight from the menu.', lede: 'Real products and prices from Victory’s live menu. Open a card for the details, or add it to your cart on the live menu for pickup.' })}
<div class="tabs" data-tabs><div class="tabs__list" role="tablist" aria-label="Menu categories">${tabs.map((c, i) => `<button type="button" role="tab" class="tabs__tab" id="tab-${c.slug}" aria-controls="panel-${c.slug}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${c.short || c.label}<small>${c.count}</small></button>`).join('')}</div>
${tabs.map((c, i) => `<div class="tabs__panel${i === 0 ? ' is-on' : ''}" role="tabpanel" id="panel-${c.slug}" aria-labelledby="tab-${c.slug}" tabindex="0"><div class="grid grid--4">${productsIn(c).slice(0, 8).map(card).join('')}</div><div class="tabs__more">${btn(L(`shop/${c.slug}/`), `See all ${c.count} ${c.label.toLowerCase()}`, { v: 'ghost' })}</div></div>`).join('')}
</div>${asOfNote()}</div></section>

${dealsBand(3)}

<section class="sec sec--teams lit lit--r"><div class="sec__bg" aria-hidden="true" data-depth="0.12">${photo('floodlights', { alt: '' })}</div><div class="wrap">
${shead({ sec: 4, k: 'Pick your team', t: 'Indica, sativa, hybrid or CBD.', lede: 'The menu labels products by type. A label describes the plant’s lineage, not a promised effect: how a product feels depends on the person, the dose and the format.' })}
${teams()}
<p class="center-cta">${btn(L('strain-guide/'), 'Open the strain guide', { v: 'ghost' })}</p>
</div></section>

${rewardsBand(5)}

<section class="sec why"><div class="wrap">
${shead({ sec: 6, k: 'Why choose Victory', t: esc(src.why.line), lit: true })}
<ol class="why__list">${src.why.items.map(([t, x], i) => `<li class="why__item rv"><span class="why__n" aria-hidden="true">${pad(i + 1)}</span><h3 class="why__t">${esc(t)}</h3><p>${esc(x)}</p></li>`).join('')}</ol>
</div></section>
${storeBlock(7)}

<section class="sec"><div class="wrap">
${shead({ sec: 8, k: 'Film room', t: 'Learn before you buy.', lede: 'Guides and articles from Victory, plus quick references built from the menu.' })}
<div class="learn">${learnCard('education/', 'Education hub', body('education.html').h1.split(' | ')[0], 'learn-hub', 'lcard--xl')}
${ARTICLES.map(([h, f, img]) => learnCard(h, body(f).h1, 'Article', img)).join('')}
${learnCard('strain-guide/', 'Strain guide', 'Every strain on the menu, by type', 'learn-strains')}
${learnCard('ny-cannabis-rules/', 'NY cannabis rules', 'Age, limits and where to consume', 'learn-rules')}</div>
</div></section>

<section class="sec playbook" id="playbook"><div class="wrap playbook__grid">
<div class="playbook__aside rv">${kick('The playbook', 9)}<h2 class="shead__t">Your Bronx dispensary, explained.</h2><div class="prose">${fill(src.intro)}</div>${btn(L('about-us/'), 'More about Victory', { v: 'ghost' })}</div>
<div class="acc">${src.sections.map((s, i) => `<details class="acc__item"${i === 0 ? ' open' : ''}><summary><span class="acc__n">${pad(i + 1)}</span><h2 class="acc__h">${esc(s.h2)}</h2>${ic('chev', 'acc__chev')}</summary><div class="prose acc__body">${fill(s.html)}</div></details>`).join('')}</div>
</div></section>`;
  fs.writeFileSync(DIST + 'index.html', layout({ route: '', title: m.title, desc: m.description, main, cls: 'pg-home', canonical: F.site, jsonld: STORE_LD() }));
  ROUTES.push('');
}

function sourcePage(route, file, hero, modules = '', after = '', cut = null) {
  R = '../';
  const b = cut ? cutLast(body(file), cut).b : body(file); const m = meta(file);
  const main = phero({ ...hero, h1: b.h1, trail: [[hero.crumb || b.h1]] }) + modules + `<section class="sec sec--ed">${editorial(b)}</section>` + after;
  write(route, layout({ route, title: m.title, desc: m.description, main, cls: 'pg-src', canonical: F.site + route }));
}

function aboutPage() {
  at('about-us/');
  const roster = `<section class="sec"><div class="wrap">
${shead({ k: 'The roster', t: 'Who runs Victory.', lede: 'The facts behind the counter.' })}
<ul class="roster">
<li class="roster__item rv"><small>Owners</small><b>${F.owners.join(' & ')}</b></li>
<li class="roster__item rv"><small>License</small><b>${F.license}</b><span>Conditional Adult-Use Retail Dispensary (${F.program})</span></li>
<li class="roster__item rv"><small>Community</small><b>Bronx Community Board 10</b><span>${F.cb10}.</span></li>
<li class="roster__item rv"><small>Open</small><b>7 days · 10 AM to 11 PM</b><span>${F.addr}</span></li>
</ul></div></section>`;
  sourcePage('about-us/', 'about-us.html', { k: 'About Victory', crumb: 'About us', line: 'Built On Hustle. Inspired By Victory.', sub: 'Where passion meets premium cannabis.', img: 'crew', ctas: btn(L('shop/'), 'Shop the menu') + btn(L('visit/'), 'Plan your visit', { v: 'ghost' }) }, roster);
}

function dealsPage() {
  at('daily-deals/');
  const mod = `<section class="sec"><div class="wrap">
${shead({ k: 'Deal day', t: 'Smart savings, backed by knowledge – quality cannabis at a better value every day.', lede: 'Deals live on the menu and change often. Pick a category, then check the live menu for today’s prices.' })}
${catStrip()}
<p class="center-cta">${btn(F.shopDeals, 'Today’s deals on the live menu', { ext: true })}</p></div></section>${rewardsBand()}`;
  sourcePage('daily-deals/', 'daily-deals.html', { k: 'Our deals', crumb: 'Our deals', line: 'Every Day Is Deal&nbsp;Day.', sub: 'Discover limited-time savings across every category.', img: 'sparklers', ctas: btn(F.shopDeals, 'Shop today’s deals', { ext: true }) + btn(L('shop/'), 'Browse the menu', { v: 'ghost' }) }, mod, '', /<(h[2-4]|p)>\s*View Our Latest Deals/);
}

function eventsPage() {
  at('events/');
  const mod = `<section class="sec"><div class="wrap cal-wrap">
<div class="cal-side rv">${kick('Event calendar')}<h2 class="shead__t">What’s on at Victory.</h2>
<p class="shead__lede" data-cal-empty>No events are posted for this month yet. Follow <a href="${F.ig}" target="_blank" rel="noopener">${F.igHandle}</a> on Instagram for event announcements, or ask the team in store.</p>
<div class="ctas">${btn(F.ig, 'Follow on Instagram', { ext: true, icon: 'ig' })}${btn(L('contact/'), 'Pitch an event', { v: 'ghost' })}</div></div>
<div class="cal glass rv" data-cal aria-live="polite"><div class="cal__head"><button type="button" class="cal__nav" data-cal-prev aria-label="Previous month">${ic('chev')}</button><p class="cal__month" data-cal-title>Event calendar</p><button type="button" class="cal__nav cal__nav--next" data-cal-next aria-label="Next month">${ic('chev')}</button></div>
<div class="cal__grid" data-cal-grid><p class="cal__fallback">The calendar loads in your browser. No events are posted yet.</p></div></div>
</div></section>`;
  sourcePage('events/', 'events.html', { k: 'Events', crumb: 'Events', line: 'Celebrate Every Victory Together.', sub: 'Where Community Comes Together.', img: 'friends', ctas: btn(F.ig, 'Event news on Instagram', { ext: true, icon: 'ig' }) + btn(L('visit/'), 'Visit the store', { v: 'ghost' }) }, mod);
}

function educationPage() {
  at('education/');
  const mod = `<section class="sec"><div class="wrap">
${shead({ k: 'Study hall', t: 'Start here.', lede: 'Articles from Victory and quick references built from the live menu.' })}
<div class="learn learn--4">${ARTICLES.map(([h, f, img]) => learnCard(h, body(f).h1, 'Article', img)).join('')}
${learnCard('strain-guide/', 'Strain guide', 'Every strain on the menu, by type', 'learn-strains')}${learnCard('product-guide/', 'Product guide', 'Formats, sizes and price ranges', 'bundle')}${learnCard('ny-cannabis-rules/', 'NY cannabis rules', 'Age, limits and where to consume', 'learn-rules')}${learnCard('first-visit/', 'Your first visit', 'What to bring and what to expect', 'learn-visit')}${learnCard('faq/', 'FAQ', 'Answers from across the site', 'floodlights')}</div></div></section>`;
  sourcePage('education/', 'education.html', { k: 'Education', crumb: 'Education', line: 'Learn. Explore. Enjoy Responsibly.', sub: 'Where passion meets premium cannabis.', img: 'floodlights', ctas: btn(L('strain-guide/'), 'Strain guide') + btn(L('ny-cannabis-rules/'), 'NY cannabis rules', { v: 'ghost' }) }, mod);
}

function articlePages() {
  const next = { 'cbd-for-stress/': ['shop/cbd/', 'Shop CBD products', 'type-cbd'], 'terpene-profile/': ['strain-guide/', 'Open the strain guide', 'learn-strains'], 'understanding-cannabinoids/': ['product-guide/', 'Open the product guide', 'bundle'] };
  for (const [route, file, img] of ARTICLES) {
    R = '../';
    const b = body(file); const m = meta(file);
    const others = ARTICLES.filter((a) => a[0] !== route);
    const main = phero({ k: 'Article · Victory education', h1: b.h1, img, trail: [['Education', 'education/'], [b.h1.split(':')[0]]], small: true })
      + `<section class="sec sec--ed">${editorial(b, { toc: false })}</section>
<section class="sec"><div class="wrap">${shead({ k: 'Keep learning', t: 'Next up.' })}<div class="learn learn--3">${others.map(([h, f, im]) => learnCard(h, body(f).h1, 'Article', im)).join('')}${learnCard(next[route][0], next[route][1], 'From the menu', next[route][2])}</div></div></section>`;
    write(route, layout({ route, title: m.title, desc: m.description, main, cls: 'pg-article', canonical: F.site + route }));
  }
}

function legalPages() {
  for (const [route, file] of [['privacy-policy/', 'privacy-policy.html'], ['terms-of-service/', 'terms-of-service.html']]) {
    R = '../';
    const b = body(file); const m = meta(file);
    const main = `<section class="shophead lit"><div class="wrap shophead__in">${crumbs([[b.h1.charAt(0) + b.h1.slice(1).toLowerCase()]])}${kick('Legal')}<h1 class="shophead__h1">${esc(b.h1)}</h1></div></section><section class="sec sec--ed">${editorial(b)}</section>`;
    write(route, layout({ route, title: m.title, desc: m.description, main, cls: 'pg-legal', canonical: F.site + route }));
  }
}

// ---- shop
function shopHub() {
  R = '../';
  const priceFrom = (c) => { const v = Math.min(...productsIn(c).map((p) => p.price || Infinity)); return Number.isInteger(v) ? String(v) : v.toFixed(2); };
  const topBrands = [...BRANDS].filter((b) => b.slug !== 'other').sort((a, b) => b.items.length - a.items.length).slice(0, 12);
  const main = shopHead({ k: 'Shop', h1: 'Shop the Victory menu', lede: `${PRODUCTS.length} products from the live menu, sorted by category. Open any product for the details, then add it to your cart on the live menu for in-store pickup.`, trail: [['Shop']] })
    + `<section class="sec sec--tight"><div class="wrap"><ul class="cats">${CATS.map((c) => `<li class="rv"><a class="catcard" href="${L(`shop/${c.slug}/`)}" data-tilt><span class="catcard__med">${med(c)}</span><span class="catcard__txt"><b>${c.label}</b><small>${c.count} items · from $${priceFrom(c)}</small><span>${c.blurb}</span></span>${ic('arrow', 'catcard__go')}</a></li>`).join('')}</ul></div></section>
<section class="sec"><div class="wrap">${shead({ k: 'Shop by type', t: 'Pick your team.' })}${teams()}</div></section>
<section class="sec"><div class="wrap">${shead({ k: 'Brands', t: 'On the roster.', lede: `${BRANDS.filter((b) => b.slug !== 'other').length} brands on the menu. The most stocked:` })}
<ul class="brandgrid">${topBrands.map((b) => `<li class="rv"><a class="brandtile" href="${L(`brands/${b.slug}/`)}"><span class="brandtile__ph">${pimg(b.items[0])}</span><b>${esc(b.name)}</b><small>${b.items.length} items</small></a></li>`).join('')}</ul>
<p class="center-cta">${btn(L('brands/'), 'All brands A to Z', { v: 'ghost' })}${btn(F.shop, 'Open the live menu', { ext: true })}</p>${asOfNote()}</div></section>`;
  write('shop/', layout({ route: 'shop/', title: 'Shop the Menu | Victory Dispensary Bronx NY', desc: `Browse ${PRODUCTS.length} products from Victory Dispensary’s live menu: flower, pre-rolls, vapes, edibles, concentrates, tinctures, beverages, topicals, CBD and gear.`, main, cls: 'pg-shop' }));
}

function listingPage(route, { k, h1, lede, trail, items, key, label, art = '', extra = '', title, desc }) {
  const main = shopHead({ k, h1, lede, trail, art })
    + `<section class="sec sec--tight sec--list"><div class="wrap">${filters(items, { key, label })}${asOfNote()}</div></section>${extra}`;
  write(route, layout({ route, title, desc, main, cls: 'pg-list' }));
}

function categoryPages() {
  for (const c of CATS) {
    R = '../../';
    const items = productsIn(c);
    const liveLink = c.topical ? `${F.shop}collection/cbd` : F.shop + c.live;
    const extra = `<section class="sec"><div class="wrap split">
<div class="rv">${kick('Good to know')}<h2 class="shead__t">${c.label}, explained.</h2><p class="shead__lede">${c.blurb}</p>
<div class="ctas">${btn(L('product-guide/') + '#' + c.slug, 'Read the product guide', { v: 'ghost' })}${btn(liveLink, `${c.short || c.label} on the live menu`, { ext: true })}</div></div>
<div class="rv">${kick('Keep shopping')}${catStrip(c.slug)}</div></div></section>`;
    listingPage(`shop/${c.slug}/`, {
      k: `Shop · ${c.label}`, h1: c.label, lede: `${items.length} ${c.label.toLowerCase()} products from Victory’s live menu. Filter by type, brand or price, then add to your cart on the live menu.`,
      trail: [['Shop', 'shop/'], [c.label]], items, key: c.slug === 'merch' ? 'none' : 'type', label: c.label.toLowerCase(), art: `<span class="shophead__med">${med(c)}</span>`, extra,
      title: `${c.label} | Shop Victory Dispensary Bronx NY`, desc: `Shop ${items.length} ${c.label.toLowerCase()} products at Victory Dispensary, 3655 E Tremont Ave, Bronx. Prices and potency from the live menu.`,
    });
  }
  for (const t of TYPES.filter((x) => x.slug !== 'cbd')) {
    R = '../../';
    const items = PRODUCTS.filter((p) => p.type === t.slug);
    listingPage(`shop/${t.slug}/`, {
      k: 'Shop by type', h1: typeLabel(t.slug), lede: `Every product the live menu labels ${typeLabel(t.slug).toLowerCase()}, across flower, pre-rolls, vapes and edibles. A type label describes lineage, not a promised effect.`,
      trail: [['Shop', 'shop/'], [typeLabel(t.slug)]], items, key: 'cat', label: `${t.slug} products`, art: `<span class="shophead__type tag tag--${t.slug}">${typeLabel(t.slug)}</span>`,
      extra: `<section class="sec"><div class="wrap center-cta">${btn(L('strain-guide/'), 'Open the strain guide', { v: 'ghost' })}${TYPES.filter((x) => x.slug !== t.slug).map((x) => btn(L(`shop/${x.slug}/`), `Shop ${typeLabel(x.slug)}`, { v: 'ghost' })).join('')}</div></section>`,
      title: `${typeLabel(t.slug)} Products | Victory Dispensary Bronx NY`, desc: `Shop ${items.length} ${t.slug} products at Victory Dispensary in the Bronx: flower, pre-rolls, vapes and more from the live menu.`,
    });
  }
}

function productPages() {
  const DISCLAIMER = '*This % may represent an aggregate of THC/CBD, THCa/CBDa, THCb/CBDb within the product. Consumers should review the actual product label for exact % of THC/CBD.';
  for (const p of PRODUCTS) {
    R = '../../../';
    const catSlug = p.topical ? 'topicals' : p.cat;
    const c = catOf(catSlug);
    const same = productsIn(c).filter((x) => x.slug !== p.slug);
    const pool = [...same.filter((x) => x.type && x.type === p.type), ...same.filter((x) => !(x.type && x.type === p.type))];
    if (pool.length < 8) pool.push(...PRODUCTS.filter((x) => x.slug !== p.slug && !pool.includes(x) && x.cat !== 'merch' && (p.type ? x.type === p.type : true)));
    if (pool.length < 8) pool.push(...PRODUCTS.filter((x) => x.slug !== p.slug && !pool.includes(x) && x.cat === p.cat));
    const related = pool.slice(0, 8);
    const bh = brandHref(p);
    const meter = p.thc ? `<div class="meter" role="img" aria-label="THC ${p.thc}% on a 0 to 100% scale">${Array.from({ length: 10 }, (_, i) => `<i style="--f:${Math.max(0, Math.min(1, p.thc / 10 - i)).toFixed(2)}"></i>`).join('')}</div>` : '';
    const stats = [p.thc && ['THC', p.thc], p.cbd && ['CBD', p.cbd], p.tac && ['TAC', p.tac]].filter(Boolean);
    const main = `<section class="pdp lit"><div class="wrap">${crumbs([['Shop', 'shop/'], [c.label, `shop/${catSlug}/`], [p.strain]])}
<div class="pdp__grid">
<div class="pdp__media"><div class="pdp__ph" data-tilt>${pimg(p, { eager: true })}<i class="card__glint" aria-hidden="true"></i></div>${p.stock ? '<p class="pdp__stock">The live menu shows a stock photo for this item; the packaging may differ.</p>' : ''}</div>
<div class="pdp__info">
<p class="pdp__brand">${bh ? `<a href="${bh}">${esc(p.brand)}</a>` : esc(p.brand)}</p>
<h1 class="pdp__h1">${esc(p.strain)}</h1>
<p class="pdp__meta">${tag(p.type)}<span>${esc(p.size)}</span><span>${c.label}</span>${p.kind ? `<span>${esc(p.kind.toLowerCase())}</span>` : ''}</p>
${stats.length ? `<dl class="pdp__stats">${stats.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}%</dd></div>`).join('')}</dl>${meter}<p class="pdp__note">${DISCLAIMER}</p>` : ''}
<div class="pdp__buy"><p class="pdp__price"><span class="sr">Price </span>${p.priceText}</p>
<div class="ctas ctas--stack">${btn(p.url, 'Add to cart on the live menu', { ext: true, icon: 'bag', cls: 'btn--lg' })}${btn('tel:' + F.phone, 'Ask the team · ' + F.phoneDisplay, { v: 'ghost', icon: 'phone' })}</div></div>
<ul class="pdp__facts"><li>${ic('pin')}<span>Pickup at ${F.street}, ${F.city}</span></li><li>${ic('clock')}<span>Open 7 days, 10 AM to 11 PM</span></li><li>${ic('id')}<span>21+ with a valid government-issued ID</span></li></ul>
<p class="asof asof--sm">Price and potency as listed on the live menu on ${F.asOf}. Check the live menu and the product label for current details.</p>
</div></div></div></section>
<section class="sec"><div class="wrap">${shead({ k: 'More like this', t: `More ${c.label.toLowerCase()}.` })}<div class="grid grid--4">${related.map(card).join('')}</div>
<p class="center-cta">${btn(L(`shop/${catSlug}/`), `All ${c.label.toLowerCase()}`, { v: 'ghost' })}${bh ? btn(bh, `More from ${esc(p.brand)}`, { v: 'ghost' }) : ''}</p></div></section>`;
    write(`shop/product/${p.slug}/`, layout({ route: `shop/product/${p.slug}/`, title: `${p.name} | ${p.brand} | Victory Dispensary Bronx`, desc: `${p.name} by ${p.brand}${p.type ? `, ${typeLabel(p.type).toLowerCase()}` : ''}${p.thc ? `, THC ${p.thc}%` : ''}. ${p.priceText} on Victory Dispensary’s live menu. Pickup at 3655 E Tremont Ave, Bronx.`, main, cls: 'pg-pdp' }));
  }
}

function brandPages() {
  const list = BRANDS.filter((b) => b.slug !== 'other');
  R = '../';
  const letters = [...new Set(list.map((b) => (/[a-z]/i.test(b.name[0]) ? b.name[0].toUpperCase() : '#')))];
  const main = shopHead({ k: 'Brands', h1: 'Brands A to Z', lede: `${list.length} brands on Victory’s menu, from flower growers to rolling papers. Pick one to see everything it has on the menu.`, trail: [['Shop', 'shop/'], ['Brands']] })
    + `<section class="sec sec--tight"><div class="wrap"><nav class="az" aria-label="Jump to letter">${letters.map((l) => `<a href="#az-${l === '#' ? 'num' : l}">${l}</a>`).join('')}</nav>
${letters.map((l) => `<div class="azgrp" id="az-${l === '#' ? 'num' : l}"><h2 class="azgrp__h">${l}</h2><ul class="brandgrid">${list.filter((b) => (/[a-z]/i.test(b.name[0]) ? b.name[0].toUpperCase() : '#') === l).map((b) => `<li><a class="brandtile" href="${L(`brands/${b.slug}/`)}"><span class="brandtile__ph">${pimg(b.items[0])}</span><b>${esc(b.name)}</b><small>${b.items.length} item${b.items.length > 1 ? 's' : ''} · ${[...new Set(b.items.map(catLabelOf))].join(', ')}</small></a></li>`).join('')}</ul></div>`).join('')}
${asOfNote()}</div></section>`;
  write('brands/', layout({ route: 'brands/', title: 'Cannabis Brands A to Z | Victory Dispensary Bronx NY', desc: `${list.length} brands on Victory Dispensary’s menu in the Bronx. Browse each brand’s flower, pre-rolls, vapes, edibles and more.`, main, cls: 'pg-list' }));
  for (const b of list) {
    R = '../../';
    const cats = new Set(b.items.map((p) => p.cat));
    listingPage(`brands/${b.slug}/`, {
      k: 'Brand', h1: b.name, lede: `${b.items.length} ${b.name} item${b.items.length > 1 ? 's' : ''} on Victory’s menu.`, trail: [['Brands', 'brands/'], [b.name]], items: b.items,
      key: cats.size > 1 ? 'cat' : 'type', label: `${b.name} products`,
      extra: `<section class="sec"><div class="wrap center-cta">${btn(L('brands/'), 'All brands', { v: 'ghost' })}${btn(L('shop/'), 'Shop by category', { v: 'ghost' })}</div></section>`,
      title: `${b.name} | Brands at Victory Dispensary Bronx NY`, desc: `Shop ${b.name} at Victory Dispensary in the Bronx: ${b.items.length} item${b.items.length > 1 ? 's' : ''} from the live menu.`,
    });
  }
}

// ---- guides and service pages (new pages: facts from client-facts.json, the live menu, or the client's own copy, quoted)
function simplePage(route, { k, h1, line = '', img = 'floodlights', trail, main, title, desc, cls = 'pg-new', jsonld = '' }) {
  at(route);
  const top = phero({ k, h1, line, img, trail, small: true });
  write(route, layout({ route, title, desc, main: top + main, cls, jsonld }));
}
const quote = (text, from, href) => `<blockquote class="quote rv"><p>${text}</p><footer>From Victory’s <a href="${L(href)}">${from}</a> page</footer></blockquote>`;

function strainGuide() {
  at('strain-guide/');
  const groups = [['indica', 'Indica'], ['sativa', 'Sativa'], ['hybrid', 'Hybrid'], ['mixed', 'Listed as more than one type'], [null, 'Type not listed']];
  const row = (s) => `<li class="strain" data-name="${esc(s.name.toLowerCase())}"><span class="strain__name">${esc(s.name)}</span>${s.type && s.type !== 'mixed' ? tag(s.type) : ''}<span class="strain__forms">${s.items.map((p) => `<a href="${L(`shop/product/${p.slug}/`)}">${esc(catLabelOf(p))} · ${esc(p.size)}${p.thc ? ` · ${pct(p.thc)} THC` : ''}</a>`).join('')}</span></li>`;
  const main = `<section class="sec sec--tight"><div class="wrap">
<div class="guide-intro rv"><p class="shead__lede">Every strain name on Victory’s menu, grouped by the type the menu lists. Type labels describe lineage, not a promised effect: how a product feels depends on the person, the dose and the format. Tap a format to open the product.</p>
<label class="field field--q">${ic('search')}<span class="sr">Find a strain</span><input type="search" placeholder="Find a strain" data-list-q autocomplete="off"></label></div>
${groups.map(([t, l]) => { const ss = STRAINS.filter((s) => s.type === t); if (!ss.length) return ''; return `<div class="sgrp" id="${t || 'unlisted'}" data-list-grp><h2 class="sgrp__h">${t && t !== 'mixed' ? tag(t) : ''}${l} <small>${ss.length} strains</small></h2><ul class="strains">${ss.map(row).join('')}</ul></div>`; }).join('')}
<p class="empty" data-list-empty hidden>No strain matches that name.</p>${asOfNote()}
<p class="center-cta">${btn(L('education/') + eduAnchor('Cannabis Flower Bronx'), 'Indica, sativa and hybrid on the Education page', { v: 'ghost' })}</p></div></section>`;
  simplePage('strain-guide/', { k: 'Strain guide', h1: 'Strain guide', line: `${STRAINS.length} strains on the menu, by type.`, img: 'dribble', trail: [['Education', 'education/'], ['Strain guide']], main, title: 'Strain Guide | Indica, Sativa & Hybrid Strains | Victory Dispensary Bronx', desc: `Every strain on Victory Dispensary’s menu grouped by indica, sativa and hybrid, with formats, sizes and THC from the live menu.` });
}

function productGuide() {
  at('product-guide/');
  const eduPre = { flower: 'Cannabis Flower Bronx', 'pre-rolls': 'Buy Cannabis Flower Bronx, Pre Rolls', vapes: 'Buy Cannabis Concentrates Bronx', edibles: 'Cannabis Edibles Bronx', beverages: 'Cannabis Edibles Bronx', concentrates: 'Buy Cannabis Concentrates Bronx', tinctures: 'Cannabis Tinctures Bronx', cbd: 'Cannabis Tinctures Bronx', topicals: 'Cannabis Tinctures Bronx' };
  const main = `<section class="sec sec--tight"><div class="wrap">
<p class="shead__lede guide-intro rv">What each category on Victory’s menu is, how it is sold, and what it costs today. Numbers come from the live menu on ${F.asOf}.</p>
<div class="pguide">${CATS.map((c) => {
    const items = productsIn(c); const prices = items.map((p) => p.price).filter(Boolean);
    const sizes = [...new Set(items.map((p) => p.size).filter(Boolean))].slice(0, 6);
    const brands = new Set(items.map((p) => p.brandSlug)).size;
    const thc = items.map((p) => p.thc).filter(Boolean);
    const e = eduPre[c.slug] ? eduAnchor(eduPre[c.slug]) : '';
    return `<article class="pg-cat rv" id="${c.slug}"><div class="pg-cat__head"><span class="pg-cat__med">${med(c)}</span><div><h2>${c.label}</h2><p>${c.blurb}</p></div></div>
<dl class="pg-cat__stats"><div><dt>On the menu</dt><dd>${items.length}</dd></div><div><dt>Price range</dt><dd>$${Math.min(...prices)} to $${Math.max(...prices)}</dd></div><div><dt>Brands</dt><dd>${brands}</dd></div>${thc.length ? `<div><dt>THC listed</dt><dd>${pct(Math.min(...thc))} to ${pct(Math.max(...thc))}</dd></div>` : ''}</dl>
${sizes.length ? `<p class="pg-cat__sizes"><b>Sizes:</b> ${sizes.map(esc).join(' · ')}</p>` : ''}
<div class="ctas">${btn(L(`shop/${c.slug}/`), `Shop ${c.label.toLowerCase()}`)}${e ? btn(L('education/') + e, 'Read more on the Education page', { v: 'ghost' }) : ''}</div></article>`;
  }).join('')}</div></div></section>`;
  simplePage('product-guide/', { k: 'Product guide', h1: 'Product guide', line: 'Formats, sizes and price ranges, straight from the menu.', img: 'court', trail: [['Education', 'education/'], ['Product guide']], main, title: 'Cannabis Product Guide | Victory Dispensary Bronx NY', desc: 'Flower, pre-rolls, vapes, edibles, concentrates, tinctures, beverages, topicals and CBD at Victory Dispensary: what each is, sizes and price ranges from the live menu.' });
}

function rulesPage() {
  at('ny-cannabis-rules/');
  const rules = [
    ['Age', 'Adults 21 and older can purchase adult-use cannabis products.', '“New York’s Office of Cannabis Management states that adults 21 and older can purchase adult-use cannabis products.”', 'Our deals', 'daily-deals/'],
    ['Possession', 'Up to three ounces of cannabis and up to 24 grams of concentrated cannabis.', '“New York law permits adults 21 and older to possess up to three ounces of cannabis and up to 24 grams of concentrated cannabis, subject to applicable laws and regulations.”', 'Education', 'education/'],
    ['Where to consume', 'Not in vehicles, on federal property, or where smoking or vaping tobacco is prohibited.', '“…restrictions apply to places such as vehicles, federal property, and locations where smoking or vaping tobacco is prohibited. Cannabis should never be used while driving or operating a vehicle.”', 'Education', 'education/'],
    ['Delivery', 'Delivery requires the customer to be 21+, with ID and age verification.', '“For delivery, state guidance states that customers must be 21 or older and that identification and age verification are required when cannabis is delivered.”', 'Our deals', 'daily-deals/'],
    ['Check the package', 'Look for the universal symbol and the lab-testing QR code or URL.', '“New York’s Office of Cannabis Management advises consumers to look for the required universal symbol on cannabis packaging and use the available product information and QR code or URL to verify laboratory testing information when applicable.”', 'Our deals', 'daily-deals/'],
    ['Store it safely', 'Lock it up, away from children and pets.', '“Store cannabis products securely and keep them away from children and anyone who should not have access to them.”', 'Our deals', 'daily-deals/'],
  ];
  const main = `<section class="sec sec--tight"><div class="wrap">
<p class="shead__lede guide-intro rv">The basics of legal adult-use cannabis in New York, in Victory’s own words. Laws change: the state’s <a href="https://cannabis.ny.gov/" target="_blank" rel="noopener">Office of Cannabis Management</a> is the source of truth.</p>
<ol class="rules">${rules.map(([h, s, q, from, href], i) => `<li class="rule rv"><span class="rule__n" aria-hidden="true">${pad(i + 1)}</span><div><h2 class="rule__h">${h}</h2><p class="rule__s">${s}</p>${quote(q, from, href)}</div></li>`).join('')}</ol>
<div class="help glass rv"><h2 class="shead__t">Need help?</h2><p>Accidental ingestion or overconsumption: call <a href="tel:18002221222">1-800-222-1222</a> or <a href="tel:911">9-1-1</a>. For 24/7 support, call <a href="tel:18778467369">1-877-8-HOPENY</a>, text HOPENY (467369), or visit <a href="https://oasas.ny.gov/hopeline" target="_blank" rel="noopener">oasas.ny.gov/hopeline</a>.</p>
<div class="ctas">${btn('https://cannabis.ny.gov/', 'NY Office of Cannabis Management', { ext: true })}${btn(L('first-visit/'), 'Plan your first visit', { v: 'ghost' })}</div></div></div></section>`;
  simplePage('ny-cannabis-rules/', { k: 'New York rules', h1: 'New York cannabis rules', line: 'Six things to know before you buy.', img: 'wetcourt', trail: [['Education', 'education/'], ['NY cannabis rules']], main, title: 'New York Cannabis Rules | Bronx Guide | Victory Dispensary', desc: 'Adult-use cannabis in New York: age, possession limits, where you can consume, delivery, packaging and storage, as explained by Victory Dispensary in the Bronx.' });
}

function firstVisit() {
  at('first-visit/');
  const steps = [
    ['Bring your ID', 'You must be 21 or older.', `“Customers should bring valid government-issued identification when visiting an adult-use cannabis retailer or attending an event where age verification is required.”`, ['Events', 'events/']],
    ['Look at the menu first', `Browse ${PRODUCTS.length} products by category, type or brand, or order ahead on the live menu.`, '', null, btn(L('shop/'), 'Browse the menu', { v: 'ghost' }) + btn(F.shop, 'Order ahead', { ext: true })],
    ['Come by the store', `${F.addr}. Open 7 days, 10 AM to 11 PM.`, '“Parking conditions can depend on the time of day, local traffic, and surrounding street availability. If parking is important to your visit, check the current location information before arriving.”', ['About us', 'about-us/'], btn(F.dir, 'Get directions', { ext: true, icon: 'pin' })],
    ['Ask the team', 'Not sure about a format or a dose? Ask before you buy.', '', null, btn('tel:' + F.phone, 'Call ' + F.phoneDisplay, { v: 'ghost', icon: 'phone' })],
    ['Start low, go slow', 'Read the label, follow the serving size, and wait before taking more, especially with edibles and beverages.', '“Never drive or operate machinery while impaired. Keep cannabis products away from children and pets.”', ['About us', 'about-us/'], btn(L('ny-cannabis-rules/'), 'NY cannabis rules', { v: 'ghost' })],
  ];
  const main = `<section class="sec sec--tight"><div class="wrap"><ol class="steps">${steps.map(([h, s, q, src, ctas], i) => `<li class="step rv"><span class="step__n" aria-hidden="true">${pad(i + 1)}</span><div class="step__body"><h2 class="rule__h">${h}</h2><p class="rule__s">${s}</p>${q ? quote(q, src[0], src[1]) : ''}${ctas ? `<div class="ctas">${ctas}</div>` : ''}</div></li>`).join('')}</ol></div></section>${storeBlock(0, { k: 'Find us' })}`;
  simplePage('first-visit/', { k: 'First visit', h1: 'Your first visit', line: 'The game plan, in five steps.', img: 'crew', trail: [['Education', 'education/'], ['Your first visit']], main, title: 'Your First Visit | Victory Dispensary Bronx NY', desc: 'First time at a Bronx dispensary? What to bring, how to order ahead, and how to visit Victory Dispensary at 3655 E Tremont Ave.' });
}

function faqPage() {
  at('faq/');
  const src = [['about-us.html', 'Visiting Victory', 'About us', 'about-us/'], ['daily-deals.html', 'Deals and shopping', 'Our deals', 'daily-deals/'], ['events.html', 'Events', 'Events', 'events/'], ['education.html', 'New York cannabis basics', 'Education', 'education/'], ['index.html', 'About Victory', 'Home', '']];
  const groups = src.map(([f, t, from, href]) => {
    const s = body(f).sections.find((x) => /FAQ|Frequently/i.test(x.h2));
    const qa = s ? s.html.split(/<h3>/).slice(1).map((chunk) => { const [q, ...rest] = chunk.split('</h3>'); return { q: q.replace(/<[^>]+>/g, '').trim(), a: rest.join('</h3>').trim() }; }) : [];
    return { t, from, href, qa };
  }).filter((g) => g.qa.length);
  const total = groups.reduce((n, g) => n + g.qa.length, 0);
  const main = `<section class="sec sec--tight"><div class="wrap faq">
<div class="faq__side rv"><p class="shead__lede">${total} answers, collected from across Victory’s site.</p><label class="field field--q">${ic('search')}<span class="sr">Search questions</span><input type="search" placeholder="Search questions" data-list-q autocomplete="off"></label>
<nav class="faq__nav" aria-label="FAQ topics">${groups.map((g) => `<a href="#${slugify(g.t)}">${g.t} <small>${g.qa.length}</small></a>`).join('')}</nav></div>
<div class="faq__main">${groups.map((g) => `<div class="faq__grp" id="${slugify(g.t)}" data-list-grp><h2 class="sgrp__h">${g.t}</h2>${g.qa.map((x) => `<details class="acc__item" data-name="${esc(`${x.q} ${x.a.replace(/<[^>]+>/g, ' ')}`.toLowerCase().replace(/\s+/g, ' '))}"><summary><h3 class="acc__h">${esc(x.q)}</h3>${ic('chev', 'acc__chev')}</summary><div class="prose acc__body">${fill(x.a)}</div></details>`).join('')}<p class="faq__src">From Victory’s <a href="${L(g.href)}">${g.from}</a> page.</p></div>`).join('')}
<p class="empty" data-list-empty hidden>No question matches. Try another word, or <a href="${L('contact/')}">ask the team</a>.</p></div></div></section>`;
  simplePage('faq/', { k: 'FAQ', h1: 'Frequently asked questions', line: 'Straight answers before you visit.', img: 'floodlights', trail: [['Education', 'education/'], ['FAQ']], main, title: 'FAQ | Victory Dispensary Bronx NY', desc: `${total} answers about Victory Dispensary in the Bronx: visiting, deals, events and New York cannabis basics.` });
}

function visitPage() {
  at('visit/');
  const main = `${storeBlock(0, { k: 'Home field' })}
<section class="sec"><div class="wrap split">
<div class="rv">${kick('Getting here')}<h2 class="shead__t">Coming from around the Bronx.</h2><p class="shead__lede">Victory sits on East Tremont Avenue in Throgs Neck. Pick your starting point for directions.</p>
<ul class="arealinks">${AREAS.map((a) => `<li><a href="${L(`areas/${a.slug}/`)}">${a.name}${ic('right')}</a></li>`).join('')}<li><a href="${L('areas/')}">All areas${ic('right')}</a></li></ul></div>
<div class="rv">${kick('Before you go')}<ul class="checks"><li>${ic('id')}<span><b>Bring a valid ID.</b> Victory serves adults 21+.</span></li><li>${ic('bag')}<span><b>Order ahead.</b> Add products to your cart on the <a href="${F.shop}" target="_blank" rel="noopener">live menu</a> and pick up in store.</span></li><li>${ic('pin')}<span><b>Parking.</b> “Parking conditions can depend on the time of day, local traffic, and surrounding street availability. If parking is important to your visit, check the current location information before arriving.”</span></li></ul></div>
</div></section>`;
  simplePage('visit/', { k: 'Visit', h1: 'Visit Victory', line: `${F.addr} · open 7 days, 10 AM to 11 PM.`, img: 'wetcourt', trail: [['Visit']], main, title: 'Visit Victory Dispensary | 3655 E Tremont Ave, Bronx NY', desc: 'Hours, directions and map for Victory Dispensary, 3655 E Tremont Ave, Bronx, NY 10465. Open 7 days, 10 AM to 11 PM.', jsonld: STORE_LD() });
}

function pickupPage() {
  at('pickup-delivery/');
  const sec = body('about-us.html').sections.find((s) => s.h2 === 'Online Ordering, Pickup and Delivery Information');
  const main = `<section class="sec sec--tight"><div class="wrap">
<ol class="steps steps--row">${[['Pick', `Browse the menu here or on the live menu.`], ['Add to cart', 'Every product page links to the same item on the live menu.'], ['Check out', 'Follow the instructions shown on the live menu.'], ['Pick up', `Bring a valid ID to ${F.street}.`]].map(([h, s], i) => `<li class="step rv"><span class="step__n" aria-hidden="true">${pad(i + 1)}</span><div class="step__body"><h2 class="rule__h">${h}</h2><p class="rule__s">${s}</p></div></li>`).join('')}</ol>
<p class="center-cta">${btn(F.shop, 'Order pickup on the live menu', { ext: true })}${btn(L('shop/'), 'Browse the menu', { v: 'ghost' })}</p>
<div class="split split--top">
<div class="glass help rv"><h2 class="shead__t">Delivery</h2><p>Victory’s site does not list a delivery service today. Call <a href="tel:${F.phone}">${F.phoneDisplay}</a> to ask about current options.</p></div>
<div class="rv">${kick('From Victory’s About page')}<h2 class="shead__t">${esc(sec.h2)}</h2><div class="prose">${fill(sec.html)}</div></div></div></div></section>`;
  simplePage('pickup-delivery/', { k: 'Pickup and delivery', h1: 'Pickup and delivery', line: 'Order on the live menu, pick up on East Tremont.', img: 'nightout', trail: [['Pickup and delivery']], main, title: 'Cannabis Pickup in the Bronx | Victory Dispensary', desc: 'How to order cannabis online for pickup at Victory Dispensary, 3655 E Tremont Ave, Bronx, NY, and what to bring.' });
}

function rewardsPage() {
  at('rewards/');
  const main = `${rewardsBand()}
<section class="sec"><div class="wrap split">
<div class="rv">${kick('Points math')}<h2 class="shead__t">See what your spend earns.</h2><p class="shead__lede">An estimate from the published terms: 1 pt per $1, 100 pts for a $10 reward, 2x pts on member appreciation days. Your real balance lives in your menu account.</p></div>
<div class="calc glass rv" data-calc><label class="calc__lbl" for="calc-spend">Spend <output data-calc-spend-out>$50</output></label><input id="calc-spend" type="range" min="10" max="500" step="5" value="50" data-calc-spend>
<label class="calc__chk"><input type="checkbox" data-calc-double> Member appreciation day (2x pts)</label>
<dl class="calc__out"><div><dt>Points earned</dt><dd data-calc-pts>50</dd></div><div><dt>Rewards unlocked</dt><dd data-calc-rw>$0</dd></div></dl>
<p class="calc__note">Rewards unlock at every 100 pts. Program details and dates are set by Victory.</p></div></div></section>`;
  simplePage('rewards/', { k: 'Rewards', h1: 'Rewards at Victory', line: 'Earn points on every purchase, unlock perks.', img: 'nightout', trail: [['Rewards']], main, title: 'Rewards Program | Victory Dispensary Bronx NY', desc: 'Victory Dispensary rewards: 1 pt per $1 spent on all purchases, 100 pts for a $10 reward, 2x pts on member appreciation days. Sign in to check your balance.' });
}

function communityPage() {
  at('community/');
  const s1 = body('index.html').sections.find((s) => s.h2 === 'Victory Cannabis Dispensary and the Bronx Community');
  const s2 = body('about-us.html').sections.find((s) => s.h2 === 'Victory Weed Dispensary and the Local Cannabis Community');
  const main = `<section class="sec sec--tight"><div class="wrap">
<ul class="roster"><li class="roster__item rv"><small>Owners</small><b>${F.owners.join(' & ')}</b></li><li class="roster__item rv"><small>Community Board</small><b>Bronx CB10</b><span>${F.cb10}.</span></li><li class="roster__item rv"><small>License</small><b>${F.license}</b><span>Conditional Adult-Use Retail Dispensary (${F.program})</span></li></ul></div></section>
<section class="sec"><div class="wrap"><div class="split split--top">
<div class="prose rv">${kick('From the home page')}<h2>${esc(s1.h2)}</h2>${fill(s1.html)}</div>
<div class="prose rv">${kick('From the About page')}<h2>${esc(s2.h2)}</h2>${fill(s2.html)}</div></div>
<p class="center-cta">${btn(L('events/'), 'See events')}${btn(L('partner-with-us/'), 'Partner with Victory', { v: 'ghost' })}</p></div></section>`;
  simplePage('community/', { k: 'Community', h1: 'Community', line: 'Bronx owned. Bronx proud.', img: 'friends', trail: [['Community']], main, title: 'Community | Victory Dispensary Bronx NY', desc: `Victory Dispensary in the Bronx: owned by ${F.owners.join(' and ')}, presented to Bronx Community Board 10 as a source of local jobs.` });
}

function partnerPage() {
  at('partner-with-us/');
  const mail = (s) => `mailto:${F.email}?subject=${encodeURIComponent(s)}`;
  const cards = [['Brands and distributors', 'Licensed New York brands and distributors: tell the team about your products and your license.', 'Brand partnership: Victory Dispensary'], ['Events and activations', 'Pop-ups, education sessions and brand days for adults 21+.', 'Event idea: Victory Dispensary'], ['Community groups', 'Bronx organizations looking to work with a local, licensed dispensary.', 'Community partnership: Victory Dispensary']];
  const main = `<section class="sec sec--tight"><div class="wrap"><ul class="pcards">${cards.map(([t, s, sub]) => `<li class="pcard glass rv"><h2 class="rule__h">${t}</h2><p class="rule__s">${s}</p>${btn(mail(sub), 'Email the team', { v: 'ghost', icon: 'mail' })}</li>`).join('')}</ul>
<p class="center-cta">${btn('tel:' + F.phone, 'Call ' + F.phoneDisplay, { icon: 'phone' })}${btn(L('contact/'), 'Contact form', { v: 'ghost' })}</p></div></section>`;
  simplePage('partner-with-us/', { k: 'Partner with us', h1: 'Partner with Victory', line: `${BRANDS.filter((b) => b.slug !== 'other').length} brands are on the menu today. Yours could be next.`, img: 'dribble', trail: [['Partner with us']], main, title: 'Partner With Us | Brands & Events | Victory Dispensary Bronx', desc: 'Licensed brands, distributors, event partners and Bronx community groups: reach the Victory Dispensary team.' });
}

function contactPage() {
  at('contact/');
  const main = `<section class="sec sec--tight"><div class="wrap split split--top">
<div class="rv"><ul class="checks"><li>${ic('phone')}<span><b>Call</b> <a href="tel:${F.phone}">${F.phoneDisplay}</a></span></li><li>${ic('mail')}<span><b>Email</b> <a href="mailto:${F.email}">${F.email}</a></span></li><li>${ic('ig')}<span><b>Instagram</b> <a href="${F.ig}" target="_blank" rel="noopener">${F.igHandle}</a></span></li><li>${ic('pin')}<span><b>Visit</b> ${F.addr}</span></li><li>${ic('clock')}<span><b>Hours</b> ${F.hoursCaptured}</span></li></ul></div>
<form class="form glass rv" action="mailto:${F.email}" method="post" enctype="text/plain" data-mailto="${F.email}">
<p class="form__note">This form opens your email app with the message ready to send to ${F.email}.</p>
<label><span>Name</span><input name="name" autocomplete="name" required></label>
<label><span>Topic</span><select name="topic"><option>Question about the menu</option><option>Rewards</option><option>Events</option><option>Brand or partnership</option><option>Something else</option></select></label>
<label><span>Message</span><textarea name="message" rows="5" required></textarea></label>
<button class="btn btn--primary" type="submit"><span>Write the email</span>${ic('mail')}</button></form></div></section>`;
  simplePage('contact/', { k: 'Contact', h1: 'Contact Victory', line: 'Questions, orders, partnerships: reach the team.', img: 'crew', trail: [['Contact']], main, title: 'Contact | Victory Dispensary Bronx NY', desc: `Contact Victory Dispensary: call ${F.phoneDisplay}, email ${F.email}, or visit 3655 E Tremont Ave, Bronx, NY 10465.` });
}

function areaPages() {
  at('areas/');
  const hub = `<section class="sec sec--tight"><div class="wrap">
<ul class="areas">${AREAS.map((a) => `<li class="rv"><a class="areacard" href="${L(`areas/${a.slug}/`)}" data-tilt><b>${a.name}</b><small>${a.home ? 'Victory’s home neighborhood' : a.drive ? 'Visitors coming by car' : 'Bronx neighborhood'}</small>${ic('arrow')}</a></li>`).join('')}<li class="rv"><a class="areacard areacard--cta" href="${L('visit/')}" data-tilt><b>Visit the store</b><small>Hours, map and directions</small>${ic('arrow')}</a></li></ul>
<div class="hoods glass rv">${kick('From Victory’s About page')}<h2 class="shead__t">Bronx Neighborhoods We Are Conveniently Located Near</h2><p class="hoods__list">${SOURCE_HOODS.map((h) => `<span>${h}</span>`).join('')}</p></div></div></section>`;
  simplePage('areas/', { k: 'Areas we serve', h1: 'Areas we serve', line: 'One store on East Tremont, open to the whole borough and beyond.', img: 'dribble', trail: [['Areas we serve']], main: hub, title: 'Areas We Serve | Bronx Dispensary Near You | Victory', desc: 'Victory Dispensary at 3655 E Tremont Ave serves Throgs Neck, Castle Hill, Parkchester, Soundview, Pelham Parkway, City Island and Westchester visitors.' });
  for (const a of AREAS) {
    at(`areas/${a.slug}/`);
    const dirs = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(a.origin)}&destination=${encodeURIComponent('Victory Dispensary, 3655 E Tremont Ave, Bronx, NY 10465')}`;
    const lede = a.home ? `Victory is right here in Throgs Neck, at ${F.street}.` : `Coming from ${a.name}? Victory is at ${F.street} in Throgs Neck, open 7 days from 10 AM to 11 PM.`;
    const main = `<section class="sec sec--tight"><div class="wrap split split--top">
<div class="rv"><p class="shead__lede">${lede}</p><div class="ctas">${btn(dirs, a.home ? 'Directions' : `Directions from ${a.name}`, { ext: true, icon: 'pin' })}${btn(F.shop, 'Order pickup', { v: 'ghost', ext: true })}</div>
<ul class="checks"><li>${ic('id')}<span><b>Bring a valid ID.</b> Adults 21+ only.</span></li><li>${ic('bag')}<span><b>Order ahead</b> on the live menu, then pick up in store.</span></li><li>${ic('pin')}<span><b>${a.drive ? 'Driving in?' : 'Parking'}</b> “Parking conditions can depend on the time of day, local traffic, and surrounding street availability. If parking is important to your visit, check the current location information before arriving.”</span></li></ul></div>
<div class="store__map rv">${mapFrame()}</div></div></section>
<section class="sec"><div class="wrap">${shead({ k: 'The menu', t: 'Shop before you go.' })}${catStrip()}</div></section>
<section class="sec"><div class="wrap">${shead({ k: 'Nearby', t: 'Other areas we serve.' })}<ul class="arealinks arealinks--row">${AREAS.filter((x) => x.slug !== a.slug).map((x) => `<li><a href="${L(`areas/${x.slug}/`)}">${x.name}${ic('right')}</a></li>`).join('')}</ul></div></section>`;
    simplePage(`areas/${a.slug}/`, { k: `Areas · ${a.name}`, h1: a.home ? 'Your Throgs Neck dispensary' : `Dispensary near ${a.name}`, line: `${F.addr} · open 7 days, 10 AM to 11 PM.`, img: a.drive ? 'wetcourt' : 'dribble', trail: [['Areas', 'areas/'], [a.name]], main, title: `Cannabis Dispensary Near ${a.name} | Victory Dispensary Bronx`, desc: `Victory Dispensary, 3655 E Tremont Ave, Bronx: a licensed adult-use dispensary for ${a.name}. Open 7 days, 10 AM to 11 PM. Directions and menu.`, jsonld: STORE_LD() });
  }
}

function sitemapPage() {
  R = '../';
  const grp = (t, links) => `<div class="smap__grp"><h2 class="sgrp__h">${t}</h2><ul>${links.map(([h, l]) => `<li><a href="${L(h)}">${esc(l)}</a></li>`).join('')}</ul></div>`;
  const main = shopHead({ k: 'Site map', h1: 'Site map', lede: 'Every page on this preview.', trail: [['Site map']] }) + `<section class="sec sec--tight"><div class="wrap smap">
${grp('Victory', [['', 'Home'], ['about-us/', 'About us'], ['daily-deals/', 'Our deals'], ['rewards/', 'Rewards'], ['events/', 'Events'], ['visit/', 'Visit'], ['pickup-delivery/', 'Pickup and delivery'], ['community/', 'Community'], ['partner-with-us/', 'Partner with us'], ['contact/', 'Contact'], ['privacy-policy/', 'Privacy policy'], ['terms-of-service/', 'Terms of service']])}
${grp('Learn', [...NAV_LEARN.map(([h, t]) => [h, t]), ...ARTICLES.map(([h, f]) => [h, body(f).h1])])}
${grp('Shop', [['shop/', 'Shop all'], ...CATS.map((c) => [`shop/${c.slug}/`, c.label]), ...TYPES.filter((t) => t.slug !== 'cbd').map((t) => [`shop/${t.slug}/`, typeLabel(t.slug)]), ['brands/', 'Brands A to Z']])}
${grp('Areas', [['areas/', 'All areas'], ...AREAS.map((a) => [`areas/${a.slug}/`, a.name])])}
${grp('Brands', BRANDS.filter((b) => b.slug !== 'other').map((b) => [`brands/${b.slug}/`, b.name]))}
${CATS.map((c) => grp(`Products · ${c.label}`, productsIn(c).map((p) => [`shop/product/${p.slug}/`, p.name]))).join('')}
</div></section>`;
  write('sitemap/', layout({ route: 'sitemap/', title: 'Site Map | Victory Dispensary', desc: 'Every page on the Victory Dispensary site preview.', main, cls: 'pg-list' }));
}

function notFound() {
  R = PAGES_BASE;
  const main = `<section class="phero lit phero--404"><div class="phero__bg">${photo('court', { alt: '', eager: true })}</div><div class="phero__shade" aria-hidden="true"></div>
<div class="wrap phero__in">${kick('404 · Out of bounds')}<h1 class="phero__h1">That play went out of bounds.</h1><p class="phero__line">The page you’re looking for isn’t here. Try the menu, today’s deals or directions to the store.</p>
<div class="ctas">${btn(L('shop/'), 'Shop the menu')}${btn(L('daily-deals/'), 'Our deals', { v: 'ghost' })}${btn(L('visit/'), 'Visit', { v: 'ghost' })}</div></div></section>`;
  fs.writeFileSync(DIST + '404.html', layout({ route: '404', title: 'Page Not Found | Victory Dispensary', desc: 'This page is out of bounds.', main, cls: 'pg-404' }));
}

// ---------------------------------------------------------------- assets + run
function copy(from, to) { fs.mkdirSync(to.slice(0, to.lastIndexOf('/')), { recursive: true }); fs.copyFileSync(from, to); }
// the effects layer (styles/fx.css, js/fx.js) ships inside site.css and site.js, after the base, so one request each;
// it lives in its own files so it can be reviewed or taken out on its own
function bundle(base, extra, to) {
  fs.mkdirSync(to.slice(0, to.lastIndexOf('/')), { recursive: true });
  fs.writeFileSync(to, fs.readFileSync(base, 'utf8') + (fs.existsSync(extra) ? '\n' + fs.readFileSync(extra, 'utf8') : ''));
}
function assets() {
  bundle(SRC + 'styles/site.css', SRC + 'styles/fx.css', DIST + 'assets/css/site.css');
  bundle(SRC + 'js/site.js', SRC + 'js/fx.js', DIST + 'assets/js/site.js');
  for (const f of ['sofia-xc-italic.woff2', 'sofia-c.woff2', 'sofia.woff2']) copy(SRC + 'assets/fonts/' + f, DIST + 'assets/fonts/' + f);
  for (const f of fs.readdirSync(SRC + 'assets/img')) if (/^(g-.*\.webp|c-.*|trophy-\d+\.webp|logo\.png|hero-poster\.jpg)$/.test(f)) copy(SRC + 'assets/img/' + f, DIST + 'assets/img/' + f);
  for (const f of new Set(PRODUCTS.map((p) => p.img))) copy(SRC + 'assets/prod/' + f, DIST + 'assets/prod/' + f);
  for (const f of ['hero.mp4', 'hero-m.mp4']) copy(SRC + 'assets/video/' + f, DIST + 'assets/video/' + f);
  fs.writeFileSync(DIST + 'robots.txt', 'User-agent: *\nDisallow: /\n');
  fs.writeFileSync(DIST + '.nojekyll', '');
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
assets();
home();
aboutPage(); dealsPage(); eventsPage(); educationPage(); articlePages(); legalPages();
shopHub(); categoryPages(); productPages(); brandPages();
strainGuide(); productGuide(); rulesPage(); firstVisit(); faqPage();
visitPage(); pickupPage(); rewardsPage(); communityPage(); partnerPage(); contactPage(); areaPages();
sitemapPage(); notFound();
// an earlier preview used /loyalty/; forward it to /rewards/ (not listed in the sitemap)
fs.mkdirSync(DIST + 'loyalty', { recursive: true });
fs.writeFileSync(DIST + 'loyalty/index.html', '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Rewards | Victory Dispensary</title><meta http-equiv="refresh" content="0; url=../rewards/"><link rel="canonical" href="../rewards/"></head><body><p><a href="../rewards/">Victory Rewards has moved here.</a></p></body></html>');
// the type comparison page used to choose the font; forward it home
fs.mkdirSync(DIST + 'type-options', { recursive: true });
fs.writeFileSync(DIST + 'type-options/index.html', '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Victory Dispensary</title><meta http-equiv="refresh" content="0; url=../"><link rel="canonical" href="../"></head><body><p><a href="../">Go to the Victory Dispensary home page.</a></p></body></html>');
// the carousel comparison page used to choose the lineup format; forward it to the lineup on the home page
fs.mkdirSync(DIST + 'lineup-options', { recursive: true });
fs.writeFileSync(DIST + 'lineup-options/index.html', '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Victory Dispensary</title><meta http-equiv="refresh" content="0; url=../#lineup"><link rel="canonical" href="../"></head><body><p><a href="../#lineup">See the category lineup on the home page.</a></p></body></html>');
console.log(`built ${ROUTES.length} pages + 404 -> dist/`);
