// Static checks over dist/: every internal href/src/srcset resolves to a file, every #fragment exists,
// no template residue, em dashes counted. node tools/check-dist.mjs
import fs from 'fs';
import path from 'path';
const DIST = new URL('../dist/', import.meta.url).pathname;
const BASE = '/victorydispensaryny-com/';
const pages = [];
(function walk(dir) { for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) pages.push(p); } })(DIST);

const idCache = new Map();
const idsOf = (file) => { if (!idCache.has(file)) idCache.set(file, new Set([...fs.readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))); return idCache.get(file); };
const bad = [], badFrag = [], residue = [];
let refs = 0, emPages = 0;
for (const page of pages) {
  const html = fs.readFileSync(page, 'utf8');
  for (const r of ['undefined', 'NaN', '[object Object]', '{{L:', '${']) if (html.includes(r)) residue.push(`${path.relative(DIST, page)}: ${r}`);
  const body = html.replace(/<p class="ftr__warn">[\s\S]*?<\/p>/, '');
  if (body.includes('—')) emPages++;
  const urls = [];
  for (const m of html.matchAll(/\s(?:href|src|poster|data-src-lg|data-src-sm)="([^"]*)"/g)) urls.push(m[1]);
  for (const m of html.matchAll(/\ssrcset="([^"]*)"/g)) for (const c of m[1].split(',')) urls.push(c.trim().split(/\s+/)[0]);
  for (const m of html.matchAll(/url\(([^)]+)\)/g)) urls.push(m[1].replace(/['"]/g, ''));
  for (let u of urls) {
    if (!u || /^(https?:|mailto:|tel:|data:)/.test(u)) continue;
    refs++;
    const [p0, frag] = u.split('#');
    let target;
    if (!p0) target = page;
    else {
      let abs = p0.startsWith(BASE) ? path.join(DIST, p0.slice(BASE.length)) : p0.startsWith('/') ? null : path.resolve(path.dirname(page), p0.split('?')[0]);
      if (!abs) { bad.push(`${path.relative(DIST, page)} -> ${u} (root-absolute)`); continue; }
      if (fs.existsSync(abs) && fs.statSync(abs).isDirectory()) abs = path.join(abs, 'index.html');
      if (!fs.existsSync(abs)) { bad.push(`${path.relative(DIST, page)} -> ${u}`); continue; }
      target = abs;
    }
    if (frag && target.endsWith('.html') && !idsOf(target).has(decodeURIComponent(frag))) badFrag.push(`${path.relative(DIST, page)} -> ${u}`);
  }
}
const css = fs.readFileSync(DIST + 'assets/css/site.css', 'utf8');
for (const m of css.matchAll(/url\((?!["']?(?:data:|#|%23))([^)]+)\)/g)) { const p = path.resolve(DIST + 'assets/css', m[1].replace(/['"]/g, '')); refs++; if (!fs.existsSync(p)) bad.push(`site.css -> ${m[1]}`); }
console.log(JSON.stringify({ pages: pages.length, refs, broken: bad.length, brokenFragments: badFrag.length, residue: residue.length, pagesWithEmDashOutsideWarning: emPages }, null, 1));
for (const x of [...bad, ...badFrag, ...residue].slice(0, 40)) console.log('  ' + x);
process.exit(bad.length || badFrag.length || residue.length ? 1 : 0);
