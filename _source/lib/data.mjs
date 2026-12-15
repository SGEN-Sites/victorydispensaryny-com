// Store facts and the live menu, merged from the evidence on disk. Nothing here is typed from memory:
// facts/client-facts.json (operator brief + live site), data/*.json (shop.victorydispensaryny.com, rendered 2026-12-15).
import fs from 'fs';
const ROOT = new URL('../../', import.meta.url).pathname;
const J = (p) => JSON.parse(fs.readFileSync(ROOT + p, 'utf8'));
const facts = J('facts/client-facts.json');

export const F = {
  name: facts.name,
  legal: facts.legalName,
  owners: facts.owners,
  license: facts.license,
  program: facts.program,
  street: facts.address.street,
  hood: facts.address.neighborhood,
  city: facts.address.city,
  region: facts.address.region,
  zip: facts.address.postal,
  addr: `${facts.address.street}, ${facts.address.city}, ${facts.address.region} ${facts.address.postal}`,
  phone: facts.phone,
  phoneDisplay: facts.phoneDisplay,
  email: facts.email,
  hoursCaptured: 'Monday – Sunday : 10:00 AM – 11:00 PM, 7 days a week.',
  open: 10,
  close: 23,
  ig: facts.instagram,
  igHandle: '@victory_dispensary_',
  maps: facts.maps,
  dir: 'https://www.google.com/maps/dir/?api=1&destination=Victory+Dispensary%2C+3655+E+Tremont+Ave%2C+Bronx%2C+NY+10465',
  embed: 'https://www.google.com/maps?q=Victory+Dispensary,+3655+E+Tremont+Ave,+Bronx,+NY+10465&output=embed',
  shop: 'https://shop.victorydispensaryny.com/',
  shopDeals: 'https://shop.victorydispensaryny.com/deals',
  shopAccount: 'https://shop.victorydispensaryny.com/account',
  shopBrands: 'https://shop.victorydispensaryny.com/brands',
  site: 'https://victorydispensaryny.com/',
  cb10: facts.communityBoard,
  taglines: facts.taglines,
  asOf: 'December 15, 2026',
};

// The rewards program exactly as the live Our Deals page words it.
export const REWARDS = {
  join: 'join our rewards program',
  lead: 'earn points on every purchase, unlock perks',
  tiles: [
    { big: '1 pt', unit: 'per $1', text: 'spent on all purchases' },
    { big: '100 pts', unit: '$10 reward', text: 'redeem anytime' },
    { big: '2x', unit: 'pts', text: 'on member appreciation days · exclusive dates' },
  ],
  signin: 'already shopping with us? sign in to check your balance, view history, and redeem rewards',
};

// The NY health warning as the live footer prints it.
export const WARNING = 'For use only by adults 21+. Keep out of reach of children and pets. Contains cannabis – consume responsibly. WARNING: Cannabis may impair concentration and coordination. Do not drive or operate machinery while under the influence. Use during pregnancy or while breastfeeding may cause harm. In case of accidental ingestion or overconsumption, call 1-800-222-1222 or 9-1-1. For 24/7 support, call 1-877-8-HOPENY, text HOPENY (467369), or visit oasas.ny.gov/hopeline.';

// Neighbourhoods the live About page lists ("Bronx Neighborhoods We Are Conveniently Located Near").
export const SOURCE_HOODS = ['Belmont', 'Castle Hill', 'Concourse', 'Fordham', 'Highbridge', 'Hunts Point', 'Kingsbridge', 'Melrose', 'Morrisania', 'Mott Haven', 'Parkchester', 'Pelham Parkway', 'Riverdale', 'Soundview', 'South Bronx', 'Throgs Neck', 'Tremont'];

// Area landing pages: the store's own neighbourhood, four the live site lists, plus the two the brief names
// (City Island and Westchester visitors who come in by car).
export const AREAS = [
  { slug: 'throgs-neck', name: 'Throgs Neck', origin: 'Throgs Neck, Bronx, NY', src: 'site', home: true },
  { slug: 'castle-hill', name: 'Castle Hill', origin: 'Castle Hill, Bronx, NY', src: 'site' },
  { slug: 'parkchester', name: 'Parkchester', origin: 'Parkchester, Bronx, NY', src: 'site' },
  { slug: 'soundview', name: 'Soundview', origin: 'Soundview, Bronx, NY', src: 'site' },
  { slug: 'pelham-parkway', name: 'Pelham Parkway', origin: 'Pelham Parkway, Bronx, NY', src: 'site' },
  { slug: 'city-island', name: 'City Island', origin: 'City Island, Bronx, NY', src: 'brief', drive: true },
  { slug: 'westchester', name: 'Westchester', origin: 'Westchester County, NY', src: 'brief', drive: true },
];

export const CATS = [
  { slug: 'flower', label: 'Flower', col: 'flower', med: 'c-flower.png', live: 'collection/flower', blurb: 'Eighths to ounces, each labeled by strain type with THC as the menu lists it.' },
  { slug: 'pre-rolls', label: 'Pre-Rolls', col: 'preroll', med: 'c-preroll.png', live: 'collection/preroll', blurb: 'Singles and packs, ready to go. Infused options run stronger, so read the label.' },
  { slug: 'vapes', label: 'Vapes & Carts', short: 'Vapes', col: 'cartridge', med: 'c-vape.webp', live: 'collection/cartridge', blurb: 'Carts and all-in-ones. Compare the extract type and the hardware before you buy.' },
  { slug: 'edibles', label: 'Edibles', col: 'edible', med: 'c-edible.webp', live: 'collection/edible', blurb: 'Gummies, chews and more. Effects arrive later and last longer: start low, go slow.' },
  { slug: 'concentrates', label: 'Concentrates', col: 'extract', med: 'c-extract.webp', live: 'collection/extract', blurb: 'Small amounts, big potency. Ask the team before your first one.' },
  { slug: 'tinctures', label: 'Tinctures', col: 'tincture', med: 'c-tincture.webp', live: 'collection/tincture', blurb: 'Measured drops. Check the label for the serving size and the cannabinoid ratio.' },
  { slug: 'beverages', label: 'Beverages', col: 'beverage', med: null, medPick: 'Pineapple Mango', live: 'collection/beverage', blurb: 'Infused drinks, dosed like edibles. Pace yourself.' },
  { slug: 'topicals', label: 'Topicals', col: 'cbd', topical: true, med: 'c-topical.webp', live: 'collection/cbd', blurb: 'Balms and body care, applied to the skin.' },
  { slug: 'cbd', label: 'CBD', col: 'cbd', med: 'c-cbd.webp', live: 'collection/cbd', blurb: 'Cannabidiol products for a CBD-forward routine.' },
  { slug: 'merch', label: 'Merch & Gear', short: 'Merch', col: 'merch', med: null, live: 'collection/merch', blurb: 'Papers, lighters, batteries, apparel and more.' },
];
const COL2CAT = { flower: 'flower', preroll: 'pre-rolls', cartridge: 'vapes', edible: 'edibles', extract: 'concentrates', tincture: 'tinctures', beverage: 'beverages', cbd: 'cbd', merch: 'merch' };
const isTopicalName = (n) => /\b(body|balm|lotion|cream|salve|lip)\b/i.test(n);

export const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const RAW = J('data/products.json');
const byUrl = new Map(RAW.map((p) => [p.url, p]));
const CARDS = J('data/shop-cards.json');
const MEDIA = J('data/prod-media.json');
const TXT = J('data/shop-cardtext.json');
const SKIP = /^(PRE PACK|PRE-PACK|STOCK PHOTO|NEW|SALE|STAFF PICK|ADD TO CART|\/)$/i;

export const PRODUCTS = Object.entries(TXT).map(([url, t], order) => {
  const base = byUrl.get(url) || {};
  const toks = t.text.split(' | ').map((s) => s.trim()).filter(Boolean);
  const name = (CARDS[url] && CARDS[url].name) || toks.find((x) => / - /.test(x)) || [base.name, base.size].filter(Boolean).join(' - ');
  const typeTok = toks.find((x) => /^(INDICA|SATIVA|HYBRID|CBD)$/.test(x));
  const type = typeTok ? typeTok.toLowerCase() : null;
  const pcts = toks.filter((x) => /^\d+(\.\d+)?%$/.test(x)).map(parseFloat);
  let thc = null, cbd = null, tac = null;
  if (pcts.length && type !== 'cbd') {
    thc = pcts[0];
    if (pcts.length === 2) { if (pcts[1] < thc) cbd = pcts[1]; else tac = pcts[1]; }
    else if (pcts.length >= 3) { cbd = pcts[1]; tac = pcts[2]; }
    if (thc < 1) { thc = null; }
  }
  // the card prints: [type] [percentages] BRAND [KIND] Name $price. The brand is the shop sitemap's brand,
  // matched to the card's own spelling; KIND (510 THREAD, GUMMY, BADDER...) is the token right before the name.
  const ni = toks.indexOf(name);
  const plain = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
  let brand = '';
  if (base.brand) brand = toks.slice(0, ni > 0 ? ni : toks.length).find((x) => plain(x) === plain(base.brand)) || base.brand.toUpperCase();
  const cands = toks.slice(0, ni > 0 ? ni : toks.length).filter((x) => !SKIP.test(x) && !/^(INDICA|SATIVA|HYBRID|CBD)$/.test(x) && !/%$/.test(x) && !/^\$/.test(x));
  if (!brand) brand = cands.length > 1 ? cands[cands.length - 2] : (cands[0] || '');
  let kindTok = cands.length && plain(cands[cands.length - 1]) !== plain(brand) ? cands[cands.length - 1] : '';
  if (!/^(FLOWER|INFUSED|510 THREAD|ALL IN ONE|GUMMY|CHOCOLATE|LIVE RESIN|BADDER|LIVE RESIN BADDER|DROPPER|JUICE|OIL|TOPICAL|APPAREL|ROLLING PAPERS|T SHIRT|ACCESSORY|BATTERY|BONG|LIGHTER|GRINDER|PIPE|HAT)$/.test(kindTok)) kindTok = '';
  const priceTok = (MEDIA[url] && MEDIA[url].price) || (CARDS[url] && CARDS[url].price) || toks.find((x) => /^\$\d/.test(x)) || '';
  const price = parseFloat(String(priceTok).replace(/[^0-9.]/g, '')) || null;
  const [strain, sizeFromName] = name.split(' - ');
  const size = sizeFromName || base.size || '';
  let cat = COL2CAT[t.col] || 'merch';
  const topical = t.col === 'cbd' && (isTopicalName(name) || kindTok === 'TOPICAL');
  const slug = url.split('/product/')[1];
  return {
    url, slug, order, name, strain: strain.trim(), size, brand, brandSlug: slugify(brand), kind: kindTok, type, thc, cbd, tac,
    price, priceText: price ? '$' + (Number.isInteger(price) ? price : price.toFixed(2)) : '',
    img: MEDIA[url] ? MEDIA[url].file : null, stock: toks.includes('Stock photo'), cat, topical,
  };
}).filter((p) => p.slug && p.name);

export const catOf = (slug) => CATS.find((c) => c.slug === slug);
export const productsIn = (c) => (c.topical ? PRODUCTS.filter((p) => p.topical) : PRODUCTS.filter((p) => p.cat === c.slug));

// a medallion for categories without their own art: a named product photo that has no background (medPick),
// else the first real product photo in that category. c-cbd.webp is Hepworth CBD Body Oil, cut out of its menu photo.
for (const c of CATS) {
  if (!c.med) {
    const p = c.medPick ? productsIn(c).find((x) => x.img && x.name.startsWith(c.medPick)) : productsIn(c).find((x) => x.img && !x.stock);
    if (c.medPick && !p) throw new Error(`medallion product not found: ${c.slug} / ${c.medPick}`);
    c.medProd = p ? p.img : null;
  }
  c.count = productsIn(c).length;
}

export const BRANDS = (() => {
  const m = new Map();
  for (const p of PRODUCTS) {
    if (!p.brand) continue;
    if (!m.has(p.brandSlug)) m.set(p.brandSlug, { slug: p.brandSlug, name: p.brand, items: [] });
    m.get(p.brandSlug).items.push(p);
  }
  return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
})();

// strain names as the menu prints them, minus pack, format and size words
export const cleanStrain = (s) => String(s).replace(/\([^)]*\)/g, ' ')
  .replace(/\b\d+(\.\d+)?\s?(g|mg|pk|pack|ct)\b/gi, ' ')
  .replace(/\b(king size|pre-?rolls?|prerolls?|infused|live resin|live rosin|badder|cart(ridge)?s?|all[- ]in[- ]one|aio|disposable|vape|pod|blunt|joints?)\b/gi, ' ')
  .replace(/\s+/g, ' ').replace(/^[\s\-|,.:]+|[\s\-|,.:]+$/g, '').trim();

export const STRAINS = (() => {
  const m = new Map();
  for (const p of PRODUCTS.filter((x) => ['flower', 'pre-rolls', 'vapes', 'concentrates'].includes(x.cat))) {
    const name = cleanStrain(p.strain);
    const key = slugify(name);
    if (!key || key.length < 2) continue;
    if (!m.has(key)) m.set(key, { key, name, types: new Set(), items: [] });
    const s = m.get(key); s.items.push(p); if (p.type) s.types.add(p.type);
    if (s.name === s.name.toUpperCase() && name !== name.toUpperCase()) s.name = name;
  }
  return [...m.values()].map((s) => ({ ...s, type: s.types.size === 1 ? [...s.types][0] : (s.types.size ? 'mixed' : null) })).sort((a, b) => a.name.localeCompare(b.name));
})();

export const TYPES = [
  { slug: 'indica', label: 'Indica' },
  { slug: 'sativa', label: 'Sativa' },
  { slug: 'hybrid', label: 'Hybrid' },
  { slug: 'cbd', label: 'CBD' },
];
