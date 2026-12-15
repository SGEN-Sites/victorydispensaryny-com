// Pull the live site's own copy out of audit/raw/*.html (the crawl evidence) as clean, platform-free HTML.
// Every word is kept; only the WordPress/Elementor wrappers, scripts, images and the ":chatgpt-content-reference{}"
// artifacts the source leaked into its copy are dropped.
import fs from 'fs';
const RAW = new URL('../../audit/raw/', import.meta.url).pathname;

const ENT = { '&amp;': '&', '&#8217;': '’', '&rsquo;': '’', '&#8216;': '‘', '&#8220;': '“', '&#8221;': '”', '&#8211;': '–', '&#8212;': ' \u2014 ', '&nbsp;': ' ', '&#039;': '’', '&#39;': '’', '&quot;': '"' };
// em dashes (entity or literal) become a spaced en dash: same words, house punctuation
const decode = (s) => s.replace(/&(amp|#8217|rsquo|#8216|#8220|#8221|#8211|#8212|nbsp|#039|#39|quot);/g, (m) => ENT[m] ?? m).replace(/\s*\u2014\s*/g, ' \u2013 ');

const ROUTE = { '/': '', '/about-us/': 'about-us/', '/daily-deals/': 'daily-deals/', '/education/': 'education/', '/events/': 'events/', '/privacy-policy/': 'privacy-policy/', '/terms-of-service/': 'terms-of-service/', '/cbd-for-stress/': 'cbd-for-stress/', '/terpene-profile/': 'terpene-profile/', '/understanding-cannabinoids/': 'understanding-cannabinoids/' };

export function meta(file) {
  const h = fs.readFileSync(RAW + file, 'utf8');
  return {
    title: decode((h.match(/<title>([^<]*)/) || [])[1] || '').trim(),
    description: decode((h.match(/name="description" content="([^"]*)/) || [])[1] || '').trim(),
  };
}

// returns { h1, html, sections:[{h2, html}] }  — html is sanitized; links are tokens {{L:path}} resolved by the caller
export function body(file, { endMarkers = [] } = {}) {
  let h = fs.readFileSync(RAW + file, 'utf8');
  const start = h.search(/<h1[\s>]/i);
  h = h.slice(start);
  const ends = ['Shop By Category', 'data-elementor-type="footer"', '<footer', 'elementor-location-footer', ...endMarkers]
    .map((m) => h.indexOf(m)).filter((i) => i > 0);
  if (ends.length) h = h.slice(0, Math.min(...ends));
  h = h.replace(/<(script|style|svg|noscript|form|button|iframe|select|textarea)[\s\S]*?<\/\1>/gi, '')
    .replace(/<img[^>]*>/gi, '')
    .replace(/:chatgpt-content-reference\{[^}]*\}/g, '');
  // keep a whitelist; a keeps href only
  h = h.replace(/<(\/?)([a-z0-9]+)([^>]*)>/gi, (m, close, tag, attrs) => {
    tag = tag.toLowerCase();
    if (['h1', 'h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'strong', 'em', 'b', 'i', 'br'].includes(tag)) return `<${close}${tag === 'b' ? 'strong' : tag === 'i' ? 'em' : tag}>`;
    if (tag === 'a') {
      if (close) return '</a>';
      const href = (attrs.match(/href="([^"]*)"/) || [])[1] || '';
      return `<a href="${linkTok(href)}">`;
    }
    return ' ';
  });
  h = decode(h).replace(/\s+/g, ' ')
    .replace(/<(p|li|h[1-4]|strong|em|a[^>]*)>\s*<\/(p|li|h[1-4]|strong|em|a)>/g, '')
    .replace(/<a href="[^"]*">\s*<\/a>/g, '')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/<p>\s*<\/p>/g, '');
  // loose text that is not in a block: wrap it
  const h1m = h.match(/<h1>([\s\S]*?)<\/h1>/);
  const h1 = h1m ? h1m[1].replace(/<[^>]+>/g, '').trim() : '';
  h = h.replace(/<h1>[\s\S]*?<\/h1>/, '').trim();
  h = h.replace(/(^|<\/(?:h[2-4]|p|ul|ol)>)\s*([^<\s][^<]*?)\s*(?=<(?:h[2-4]|p|ul|ol)>|$)/g, (m, a, t) => `${a}<p>${t.trim()}</p>`);
  // sections split by h2
  const parts = h.split(/(?=<h2>)/);
  const intro = parts[0].startsWith('<h2>') ? '' : parts.shift();
  const sections = parts.map((p) => {
    const m = p.match(/^<h2>([\s\S]*?)<\/h2>/);
    return { h2: m ? m[1].replace(/<[^>]+>/g, '').trim() : '', html: m ? p.slice(m[0].length).trim() : p };
  });
  return { h1, intro: intro.trim(), sections };
}

function linkTok(href) {
  if (!href) return '#';
  try {
    const u = new URL(href, 'https://victorydispensaryny.com/');
    if (u.hostname === 'victorydispensaryny.com') {
      const p = u.pathname.endsWith('/') ? u.pathname : u.pathname + '/';
      if (p in ROUTE) return `{{L:${ROUTE[p]}}}`;
      return `{{L:}}`;
    }
    return u.href;
  } catch { return '#'; }
}
