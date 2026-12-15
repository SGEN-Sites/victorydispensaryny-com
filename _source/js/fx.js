/* fx.js: the "lights on" layer of the Victory preview, bundled after site.js by the build (still one request).
   It dresses markup that already works and plays only when motion is allowed: without this script, and under reduced
   motion, every heading, figure and word shows lit and still (the dim starting states in fx.css need html.fx).
   Each block is either ported from one of our own earlier previews (the exact sources are kept in the project's design
   notes) or built by hand from a pattern studied on public component galleries (no code taken from them), and
   re-skinned for Victory's night game: a stadium switching its lights on.
   Rules: transform, opacity and filter only; pointer effects for fine pointers only; one passive scroll listener feeding
   one animation frame; split text keeps the real words for screen readers; an entrance plays once. */
(() => {
  'use strict';
  const d = document, root = d.documentElement, W = window;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in W) || !W.requestAnimationFrame || !Element.prototype.animate) return;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // a stable pseudo-random number for (a, b): the same heading always switches on the same way
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const srCopy = (text) => { const s = d.createElement('span'); s.className = 'sr'; s.textContent = text; return s; };
  // split on ordinary spaces only, so a no-break space keeps its two words together
  const WS = /([ \t\n\r\f]+)/, SEP = /^[ \t\n\r\f]+$/;
  // a block that fails shows its text lit (fx.css: .fx-off-*) and puts back what it changed
  const run = (name, fn, undo) => { try { fn(); } catch (e) { root.classList.add(`fx-off-${name}`); if (undo) { try { undo(); } catch (e2) { /* nothing left to put back */ } } } };
  root.classList.add('fx');

  /* ---- 1. floodlight headings. Section titles switch on letter by letter like banks of stadium lights, each word flares
     gold, and the section's jersey numeral lights with them. Ported from an earlier preview's neon switch-on: the
     same split, with one visually hidden copy of each text run and the letters aria-hidden; new timing (one short stutter per letter, no idle buzz) and Victory's gold. A heading painted with a
     gradient switches on whole. The statement in [data-lit] keeps its words for block 4 and only lights its numeral. */
  run('fl', () => {
    const heads = $$('.shead__t, .band__t');
    const clipsText = (el) => [el, ...$$('*', el)].some((n) => { const cs = getComputedStyle(n); return cs.webkitBackgroundClip === 'text' || cs.backgroundClip === 'text'; });
    const split = (el) => {
      if (clipsText(el)) { el.dataset.fl = 'whole'; return; }
      const step = Math.max(45, Math.min(120, 600 / (el.textContent.trim().split(/\s+/).length || 1)));
      let wi = 0;
      const walk = (node) => {
        for (const n of Array.from(node.childNodes)) {
          if (n.nodeType === 3) {
            if (!/\S/.test(n.nodeValue)) continue;
            const frag = d.createDocumentFragment();
            frag.appendChild(srCopy(n.nodeValue));
            for (const part of n.nodeValue.split(WS)) {
              if (!part) continue;
              if (SEP.test(part)) { frag.appendChild(d.createTextNode(part)); continue; }
              const w = d.createElement('span'); w.className = 'fl-w'; w.setAttribute('aria-hidden', 'true');
              w.style.setProperty('--wd', `${Math.round(wi * step)}ms`);
              Array.from(part).forEach((ch, k) => {
                const l = d.createElement('span'); l.className = 'fl-l'; l.textContent = ch;
                const r = hash(wi + 3, k + 5), late = k > 0 && r > 0.9;
                if (late) l.classList.add('fl-l--late');
                l.style.setProperty('--d', `${Math.round(wi * step + r * 110 + (late ? 260 : 0))}ms`);
                w.appendChild(l);
              });
              frag.appendChild(w); wi++;
            }
            node.replaceChild(frag, n);
          } else if (n.nodeType === 1 && !/^(svg|img|br|picture|video)$/i.test(n.tagName) && !n.classList.contains('sr')) walk(n);
        }
      };
      walk(el);
      el.dataset.fl = 'letters';
    };
    let io = null;
    const on = (el, instant) => {
      if (el.classList.contains('is-on')) return;
      if (instant) el.classList.add('is-instant');
      el.classList.add('is-on');
      const sh = el.closest('.shead'); if (sh) sh.classList.add(instant ? 'is-lit-now' : 'is-lit');
    };
    // the section header fades in first (site.js reveals, .7s): the lights switch on once it is mostly there
    const later = (el) => { if (el.dataset.flWait) return; el.dataset.flWait = '1'; io.unobserve(el); setTimeout(() => on(el), 380); };
    io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) later(e.target); }), { rootMargin: '0px 0px -16% 0px' });
    heads.forEach((el) => { if (!el.hasAttribute('data-lit')) split(el); io.observe(el); });
    // a heading passed in one jump (a fast scroll, a link to a lower section) is shown lit at once
    let t = 0;
    const settle = () => { const vh = innerHeight; heads.forEach((el) => { if (el.classList.contains('is-on')) return; const r = el.getBoundingClientRect(); if (r.bottom < 0) on(el, true); else if (r.top < vh * 0.84) later(el); }); };
    addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(settle, 140); }, { passive: true });
    addEventListener('load', () => setTimeout(settle, 250));
  });

  /* ---- 2. the hero headline tracks in: its words arrive spread apart and out of focus, then close up, line by line
     (pushed out from the start of their line, or from its middle when the headline is centred on phones). Built by hand
     from a pattern studied on public text-motion galleries; transforms and filter only, so no line rewraps while it
     plays. The words sit in plain spans and still read as one heading; the gradient word moves as one piece. */
  run('hd', () => {
    const disp = $('[data-hero] .hero__display'); if (!disp) return;
    const words = [];
    const walk = (node) => {
      for (const n of Array.from(node.childNodes)) {
        if (n.nodeType === 3) {
          if (!/\S/.test(n.nodeValue)) continue;
          const frag = d.createDocumentFragment();
          for (const part of n.nodeValue.split(WS)) {
            if (!part) continue;
            if (SEP.test(part)) { frag.appendChild(d.createTextNode(part)); continue; }
            const w = d.createElement('span'); w.className = 'hd-w'; w.textContent = part; frag.appendChild(w); words.push(w);
          }
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          if (n.tagName === 'EM') { n.classList.add('hd-w'); words.push(n); } else if (!/^(br|svg|img)$/i.test(n.tagName)) walk(n);
        }
      }
    };
    walk(disp);
    disp.classList.add('is-split');
    const centred = getComputedStyle(disp).textAlign === 'center';
    const lines = [];
    words.forEach((w) => { const t = Math.round(w.getBoundingClientRect().top); const ln = lines.find((l) => Math.abs(l.t - t) < 6); if (ln) ln.w.push(w); else lines.push({ t, w: [w] }); });
    lines.forEach((ln, li) => ln.w.forEach((w, k) => {
      w.style.setProperty('--ln', li); w.style.setProperty('--k', k);
      w.style.setProperty('--o', (centred ? k - (ln.w.length - 1) / 2 : k + 0.6).toFixed(2));
    }));
  });

  /* ---- 3. the scoreboard flips in. Each value rolls through the drum and lands on its real text character by character,
     left to right, with the seam showing while it turns. The flip timing comes from an earlier preview's split-flap
     board; here it runs without tiles so the board keeps its own type, and every character slot
     is locked to its final width so nothing reflows. The menu count rolls in on odometer reels instead of counting up.
     It starts with the hero's entrance (which waits for the 21+ check) once the board is on screen. The store clock may
     rewrite the status at any moment; a value it rewrites is left as the clock wrote it. */
  const board = $('[data-hero] .board');
  const boardWas = board ? $$('dd', board).map((dd) => [dd, dd.innerHTML]) : [];
  run('board', () => {
    if (!board) return;
    const hero = board.closest('[data-hero]');
    const DRUM = { n: '0123456789', u: 'ABCDEFGHIJKLMNOPRSTUVWXYZ', l: 'abcdefghijklmnoprstuvwxyz' };
    const drumOf = (ch) => (/[0-9]/.test(ch) ? DRUM.n : /[A-Z]/.test(ch) ? DRUM.u : /[a-z]/.test(ch) ? DRUM.l : '');
    const pick = (drum) => drum[Math.floor(Math.random() * drum.length)];
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    const flip = (el, ch, ms) => {
      el.textContent = ch;
      return el.animate([{ transform: 'rotateX(82deg)', filter: 'brightness(1.9)' }, { transform: 'rotateX(0deg)', filter: 'brightness(1)' }], { duration: ms, easing: 'cubic-bezier(.3, .6, .4, 1)' }).finished.catch(() => {});
    };
    const flaps = (dd) => {
      const text = dd.textContent; if (!text.trim()) return null;
      const chars = Array.from(text);
      const wrap = d.createElement('span'); wrap.className = 'flp'; wrap.setAttribute('aria-hidden', 'true');
      const slots = chars.map((ch) => { const s = d.createElement('span'); s.className = 'flp__c'; s.textContent = ch; wrap.appendChild(s); return s; });
      dd.textContent = ''; dd.append(srCopy(text), wrap);
      // measured while the board may still be scaled by its entrance: k turns on-screen widths back into layout widths
      const seen = dd.getBoundingClientRect().width, k = seen ? dd.offsetWidth / seen : 1;
      slots.forEach((s) => { s.style.width = `${(s.getBoundingClientRect().width * k).toFixed(2)}px`; });
      slots.forEach((s, i) => { const dr = drumOf(chars[i]); if (dr) s.textContent = pick(dr); });
      return async (delay) => {
        wrap.classList.add('is-rolling');
        await Promise.all(slots.map(async (s, i) => {
          const dr = drumOf(chars[i]); if (!dr) return;
          await wait(delay + i * 38);
          for (let k = 2 + Math.floor(Math.random() * 4); k > 0; k--) await flip(s, pick(dr), 64);
          await flip(s, chars[i], 150);
        }));
        if (wrap.isConnected) dd.textContent = text; // hand the cell back as plain text
      };
    };
    const reels = (el) => {
      const text = el.textContent.trim(); if (!/^\d+$/.test(text)) return null;
      const wrap = d.createElement('span'); wrap.className = 'odo'; wrap.setAttribute('aria-hidden', 'true');
      const strips = Array.from(text).map((ch) => {
        const r = d.createElement('span'); r.className = 'odo__r';
        const s = d.createElement('span'); s.className = 'odo__s';
        for (let i = 0; i < 21; i++) { const g = d.createElement('span'); g.textContent = String(i % 10); s.appendChild(g); }
        r.appendChild(s); wrap.appendChild(r); return [s, +ch];
      });
      el.textContent = ''; el.append(srCopy(text), wrap);
      // the window is one digit tall: the computed height is in layout pixels, unrounded and untouched by the entrance's
      // scale (a rect is scaled, and offsetHeight is rounded to a whole pixel: over 18 digits that left the 8 0.4px low)
      wrap.style.setProperty('--h', getComputedStyle(strips[0][0].firstChild).height);
      // one full turn of each reel, then on to its digit, with a little blur at speed and a small overshoot. The move is a
      // share of the strip's own height (21 equal digits), so every reel lands exactly on its digit at any size
      return (delay) => strips.forEach(([s, n], i) => s.animate(
        [{ transform: 'translateY(0)', filter: 'blur(0)' }, { filter: 'blur(1.4px)', offset: 0.35 }, { transform: `translateY(${(-(10 + n) / 21 * 100).toFixed(4)}%)`, filter: 'blur(0)' }],
        { duration: 1500 + i * 200, delay: delay + i * 90, easing: 'cubic-bezier(.34, 1.25, .64, 1)', fill: 'both' }));
    };
    const starts = $$('dd', board).map((dd) => { const o = $('[data-odo]', dd); return o ? reels(o) : flaps(dd); });
    let fired = false, entered = !hero || hero.classList.contains('is-anim'), seen = false;
    const fire = () => { if (fired || !entered || !seen) return; fired = true; starts.forEach((go, i) => { if (go) go(650 + i * 110); }); };
    if (!entered) {
      const mo = new MutationObserver(() => { if (hero.classList.contains('is-anim')) { entered = true; mo.disconnect(); fire(); } });
      mo.observe(hero, { attributes: true, attributeFilter: ['class'] });
    }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { seen = true; io.disconnect(); fire(); } }, { threshold: 0.5 });
    io.observe(board);
    // whatever happens, the board settles on its real values within a few seconds
    setTimeout(() => { entered = true; seen = true; fire(); }, 6000);
  }, () => boardWas.forEach(([dd, html]) => { dd.innerHTML = html; }));

  /* ---- 4. light that follows the scroll. The statement in [data-lit] switches on word by word as it passes through the
     screen (ported from an earlier preview's lit statement: plain word spans, no copy and no aria-hidden, so it still
     reads as one sentence); the giant wordmark at the foot of every page lights over the last stretch (ported from an
     earlier preview's footer finale); a gold reading line fills along the header's
     bottom edge. One passive scroll listener and one frame, which reads every element first and then writes. */
  run('scroll', () => {
    const lits = $$('[data-lit]').map((el) => {
      let n = 0; const nodes = []; const tw = d.createTreeWalker(el, NodeFilter.SHOW_TEXT); let tn;
      while ((tn = tw.nextNode())) nodes.push(tn);
      nodes.forEach((node) => {
        if (node.parentNode.closest('.sr, [aria-hidden="true"]')) return;
        const frag = d.createDocumentFragment(); let any = false;
        for (const part of node.nodeValue.split(WS)) {
          if (!part) continue;
          if (SEP.test(part)) { frag.appendChild(d.createTextNode(part)); continue; }
          const w = d.createElement('span'); w.className = 'lit-w'; w.style.setProperty('--i', n++); w.textContent = part; frag.appendChild(w); any = true;
        }
        if (any) node.parentNode.replaceChild(frag, node);
      });
      el.style.setProperty('--n', n); el.classList.add('is-lit-on');
      return { el, vis: true, last: -1 };
    });
    const fin = $('[data-finale]'), finO = fin ? { el: fin, vis: true, last: -1 } : null;
    const watched = finO ? [...lits, finO] : lits;
    const hdr = $('[data-hdr]'); let bar = null, lastBar = -1;
    if (hdr) { bar = d.createElement('i'); bar.className = 'fx-prog'; bar.setAttribute('aria-hidden', 'true'); hdr.appendChild(bar); }
    let raf = 0;
    const frame = () => {
      raf = 0;
      const vh = innerHeight, sy = scrollY, max = Math.max(1, root.scrollHeight - vh);
      const rects = watched.map((o) => (o.vis || o.last < 0 ? o.el.getBoundingClientRect() : null));
      lits.forEach((o, i) => {
        const r = rects[i]; if (!r) return;
        // dim while the statement's top is below 82% of the screen, fully lit once its last line has passed 42%
        const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.4), 0, 1);
        if (Math.abs(p - o.last) > 0.002) { o.last = p; o.el.style.setProperty('--lp', p.toFixed(3)); }
      });
      const fr = finO ? rects[lits.length] : null;
      if (fr) {
        // from the moment the wordmark rises into view to the end of the page
        const a = vh - fr.top, p = a <= 0 ? 0 : clamp(a / Math.max(a, a + max - sy), 0, 1);
        if (Math.abs(p - finO.last) > 0.002) { finO.last = p; fin.style.setProperty('--fin', p.toFixed(3)); if (p > 0.96) fin.classList.add('is-full'); }
      }
      if (bar) { const p = clamp(sy / max, 0, 1); if (Math.abs(p - lastBar) > 0.0005) { lastBar = p; bar.style.transform = `scaleX(${p.toFixed(4)})`; } }
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
    // an element coming into view gets a frame of its own: the scroll that brought it in may have been drawn already
    const vio = new IntersectionObserver((es) => es.forEach((e) => { const o = watched.find((x) => x.el === e.target); if (o) { o.vis = e.isIntersecting; if (o.vis) ask(); } }));
    watched.forEach((o) => vio.observe(o.el));
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    addEventListener('load', ask);
    frame();
  });

  /* ---- 5. magnetic buttons. On a fine pointer the page's buttons lean toward it, and outline buttons fill with gold (ink
     on the gold band) from the side the pointer came in. Ported from an earlier preview's magnetic buttons.
     Keyboard focus shows the fill from the middle. The header, the pickup bar and the
     21+ check keep their buttons still. */
  if (fine) run('mag', () => {
    $$('main .btn, .ftr .btn').forEach((btn) => {
      btn.classList.add('mag');
      let fill = null;
      if (btn.matches('.btn--ghost, .btn--ink-ghost')) {
        fill = d.createElement('span'); fill.className = 'mag__fill'; fill.setAttribute('aria-hidden', 'true');
        btn.insertBefore(fill, btn.firstChild); btn.classList.add('mag--fill');
      }
      let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0;
      const size = () => { const r = btn.getBoundingClientRect(); btn.style.setProperty('--fd', `${Math.ceil(2.1 * Math.hypot(r.width, r.height))}px`); return r; };
      const at = (e, r) => { btn.style.setProperty('--fx', `${Math.round(e.clientX - r.left)}px`); btn.style.setProperty('--fy', `${Math.round(e.clientY - r.top)}px`); };
      const step = () => {
        cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
        const done = Math.abs(tx - cx) < 0.05 && Math.abs(ty - cy) < 0.05;
        if (done) { cx = tx; cy = ty; }
        btn.style.translate = cx || cy ? `${cx.toFixed(2)}px ${cy.toFixed(2)}px` : '';
        raf = done ? 0 : requestAnimationFrame(step);
      };
      const mouse = (e) => !e.pointerType || e.pointerType === 'mouse';
      btn.addEventListener('pointerenter', (e) => { if (!mouse(e)) return; const r = size(); if (fill) { at(e, r); btn.classList.add('is-fill'); } });
      btn.addEventListener('pointermove', (e) => {
        if (!mouse(e)) return;
        const r = btn.getBoundingClientRect();
        tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1) * 6;
        ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1) * 4;
        if (!raf) raf = requestAnimationFrame(step);
      }, { passive: true });
      btn.addEventListener('pointerleave', (e) => { if (fill) { at(e, btn.getBoundingClientRect()); btn.classList.remove('is-fill'); } tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(step); });
      if (fill) btn.addEventListener('focus', () => { size(); btn.style.setProperty('--fx', '50%'); btn.style.setProperty('--fy', '50%'); });
    });
  });
  /* ---- 6. the lineup reel: ten category cards in one of four formats, picked by data-reel.
       c     the curve (home page): the cards stand on the inside of a ring around the visitor, right across the window,
             fading out at both sides. The card in front is the smallest; toward the sides the cards come closer. A drag
             moves the wall with the pointer and lets go into the nearest card. The caption under it names the front card.
       v     the cards turn on a drum from top to bottom, like a slot-machine reel. The card in front faces the visitor
             at full light with its caption beside it; the cards above and below lean away into the dark.
       h     the same drum on its side: the cards turn left to right, the caption under the card in front. A sideways
             swipe or drag turns it.
       rail  a flat shelf that scrolls sideways and snaps each card to the middle; the cards off the middle step back.
             It is a real scroller, so phones swipe it natively, and a mouse drags it.
     Every few seconds the reel steps on (the drums blur along the spin and click into place). It waits while the pointer
     or focus is on it (so the Shop link never changes under a click), while it is off screen and while the tab is
     hidden; the pause button stops it, and so does taking a control. Built by hand from the pattern of a reel carousel
     studied on a public component gallery (no code taken from it). Without this script, or under reduced motion, the
     cards stay a plain grid. Keyboard: the card in front is the reel's one tab stop, the arrow keys turn the reel and
     focus follows. Every card stays a real link in the list, so a screen reader still has all ten. */
  const unreel = (box) => {
    box.classList.remove('is-reel', 'is-spinning'); box.removeAttribute('style');
    const cap = box.querySelector('[data-reel-cap]'); if (cap) cap.hidden = true;
    const st = box.querySelector('[data-reel-stage]'); if (st) { st.removeAttribute('style'); st.classList.remove('is-drag'); }
    box.querySelectorAll('.reel__item').forEach((li) => { li.removeAttribute('style'); li.classList.remove('is-front'); });
    box.querySelectorAll('.reel__card').forEach((a) => a.removeAttribute('tabindex'));
  };
  const reel = (box, n) => {
    const mode = ['c', 'h', 'rail'].includes(box.dataset.reel) ? box.dataset.reel : 'v', H = mode === 'h';
    const stage = box.querySelector('[data-reel-stage]'), cap = box.querySelector('[data-reel-cap]');
    const items = Array.from(box.querySelectorAll('.reel__item')), N = items.length;
    if (!stage || !cap || N < 3) return;
    const q = (s) => cap.querySelector(s);
    const info = q('[data-reel-info]'), capN = q('[data-reel-n]'), capT = q('[data-reel-title]'), capC = q('[data-reel-count]'), capB = q('[data-reel-blurb]');
    const go = q('[data-reel-go]'), goT = q('[data-reel-go-t]'), prev = q('[data-reel-prev]'), next = q('[data-reel-next]'), play = q('[data-reel-play]');
    const links = items.map((li) => li.querySelector('a'));
    const live = () => box.classList.contains('is-reel');
    const wrap = (x) => ((x % N) + N) % N;
    box.classList.add('is-reel'); cap.hidden = false;

    // the card in front: lit, the reel's one tab stop, and the subject of the caption
    let front = -1;
    const setFront = (i) => {
      if (i === front) return;
      if (front >= 0) { items[front].classList.remove('is-front'); links[front].tabIndex = -1; }
      front = i; items[i].classList.add('is-front'); links[i].tabIndex = 0;
      capN.textContent = String(i + 1).padStart(2, '0');
      capT.textContent = items[i].querySelector('.reel__name').textContent;
      capC.textContent = items[i].querySelector('.reel__count b').textContent;
      capB.textContent = items[i].dataset.blurb || '';
      go.href = links[i].href; goT.textContent = `Shop ${capT.textContent}`;
      if (mode !== 'rail') info.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2, .7, .2, 1)' });
    };

    // autoplay: one step every 3.6s unless something holds it; taking a control stops it for good
    let auto = true, suppress = false, pressed = false; const holds = new Set();
    const hold = (why, on) => { if (on) holds.add(why); else holds.delete(why); };
    const setAuto = (on) => { auto = on; play.setAttribute('aria-pressed', String(!on)); info.setAttribute('aria-live', on ? 'off' : 'polite'); };
    const takeOver = () => { if (auto) setAuto(false); };

    let engine;
    if (mode === 'rail') {
      // a real scroller: the script reads where it stands, steps back the cards off the middle and moves it on
      let aim = 0, until = 0, rafR = 0;
      const mid = (li) => li.offsetLeft + li.offsetWidth / 2;
      const unit = () => (items[1].offsetLeft - items[0].offsetLeft) || (items[0].offsetWidth + 22);
      const draw = () => {
        rafR = 0; if (!live()) return;
        const c = stage.scrollLeft + stage.clientWidth / 2, u = unit();
        let best = 0, bd = Infinity;
        items.forEach((li, i) => {
          const k = (mid(li) - c) / u, ak = Math.min(1, Math.abs(k));
          li.style.transform = `scale(${(1 - ak * 0.09).toFixed(4)})`;
          li.style.setProperty('--dim', (ak * 0.5).toFixed(3));
          if (Math.abs(k) < bd) { bd = Math.abs(k); best = i; }
        });
        box.style.setProperty('--p', Math.min(1, Math.max(1 / N, ((c - mid(items[0])) / u + 1) / N)).toFixed(4));
        setFront(best);
      };
      stage.addEventListener('scroll', () => { if (!rafR) rafR = requestAnimationFrame(draw); }, { passive: true });
      const goTo = (i) => { aim = i; until = performance.now() + 900; stage.scrollTo({ left: mid(items[i]) - stage.clientWidth / 2, behavior: 'smooth' }); };
      const at = () => (performance.now() < until ? aim : front);
      engine = { step: (k) => goTo(wrap(at() + k)), show: (i) => { if (i !== at()) goTo(i); }, target: at, busy: () => performance.now() < until, setup: draw, resize: draw };
      // a mouse drags the shelf, and the snap waits until the button is let go
      let drag = null;
      stage.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, left: stage.scrollLeft, id: e.pointerId, moved: false }; });
      stage.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x;
        if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; takeOver(); stage.classList.add('is-drag'); try { stage.setPointerCapture(e.pointerId); } catch (err) { /* the press already ended */ } }
        if (drag.moved) stage.scrollLeft = drag.left - dx;
      });
      const drop = () => { if (!drag) return; if (drag.moved) { suppress = true; stage.classList.remove('is-drag'); goTo(front); } drag = null; };
      stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', drop);
      stage.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) takeOver(); }, { passive: true });
      stage.addEventListener('touchstart', takeOver, { passive: true });
    } else if (mode === 'c') {
      // the curve: one camera at the middle of the stage and the cards on a circle around it, each turned to face it.
      // The card in front is the farthest and so the smallest; toward the sides the cards come closer, their outer edges
      // nearest, like a wall of pictures that bends around the visitor
      let P = 900, A = 18, LIM = 50, pos = 0, from = 0, to = 0, t0 = 0, dur = 800, raf = 0, dr = null, acc = 0, accT = 0;
      const off = (i, p) => { let k = (((i - p) % N) + N) % N; if (k > N / 2) k -= N; return k; };   // a card's place from the front, in cards
      const unit = () => P * Math.tan((A * Math.PI) / 180);   // px on screen from the front card to the next one
      const measure = () => {
        const vw = root.clientWidth; box.style.setProperty('--bleed', `${vw}px`);   // the stage spans the window
        const w = items[0].offsetWidth || 260, h = items[0].offsetHeight || w, sw = stage.clientWidth || vw;
        P = Math.round(sw * (sw < 761 ? 1.05 : 0.62));   // the camera distance follows the stage width, so the curve reads the same at any size
        A = (2 * Math.atan((w * 0.54) / P) * 180) / Math.PI;   // one card and a gap, as seen from the camera
        LIM = (Math.atan(sw / 2 / P) * 180) / Math.PI + A / 2 + 1;   // past this angle a card is off the stage
        stage.style.setProperty('--reel-h', `${Math.round(h * 1.6)}px`);
      };
      const draw = () => {
        if (!live()) return;
        items.forEach((li, i) => {
          const k = off(i, pos), out = Math.abs(k * A) > LIM;
          const a = out ? Math.sign(k) * Math.min(Math.abs(k * A), 75) : k * A, r = (a * Math.PI) / 180;   // a card off the stage never reaches the camera
          li.style.transform = `translate(-50%, -50%) perspective(${P}px) translate3d(${(P * Math.sin(r)).toFixed(1)}px, 0, ${(P - P * Math.cos(r)).toFixed(1)}px) rotateY(${(-a).toFixed(2)}deg)`;
          li.style.opacity = out ? '0' : '1';
          li.style.setProperty('--dim', Math.min(0.26, Math.abs(k) * 0.09).toFixed(3));
          li.style.zIndex = String(50 - Math.round(Math.abs(k) * 4));
          li.style.pointerEvents = out ? 'none' : '';
        });
      };
      // ease out with a small overshoot: the wall settles into place
      const ease = (t) => { const c = 1.1; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
      const tick = (now) => {
        if (!live()) { raf = 0; return; }
        const t = Math.min(1, (now - t0) / dur);
        pos = from + (to - from) * ease(t); draw(); setFront(wrap(Math.round(pos)));
        if (t < 1) { raf = requestAnimationFrame(tick); return; }
        raf = 0; pos = to; draw();
      };
      const turn = (target) => { from = pos; to = target; t0 = performance.now(); dur = 700 + Math.min(4, Math.abs(to - from)) * 130; if (!raf) raf = requestAnimationFrame(tick); };
      engine = {
        step: (k) => turn(Math.round(to) + k),
        show: (i) => { const k = Math.round(off(i, Math.round(to))); if (k) turn(Math.round(to) + k); },
        target: () => wrap(Math.round(to)),
        busy: () => !!raf || !!(dr && dr.moved),
        setup: () => { measure(); draw(); }, resize: () => { measure(); draw(); },
      };
      // a drag (mouse) or a sideways swipe (touch) moves the wall with the pointer, then lets go into the nearest card;
      // a quick flick carries on one card. The stage hands vertical panning to the page
      stage.addEventListener('pointerdown', (e) => { if (e.button === 0) dr = { x: e.clientX, y: e.clientY, id: e.pointerId, p: pos, hist: [], moved: false }; });
      stage.addEventListener('pointermove', (e) => {
        if (!dr || e.pointerId !== dr.id) return;
        if (!dr.moved) {
          const dx = e.clientX - dr.x, dy = e.clientY - dr.y;
          if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
          dr.moved = true; takeOver(); if (raf) { cancelAnimationFrame(raf); raf = 0; }
          dr.p = pos; dr.x = e.clientX; stage.classList.add('is-drag');
          try { stage.setPointerCapture(e.pointerId); } catch (err) { /* the press already ended */ }
        }
        dr.hist.push([e.timeStamp, e.clientX]); if (dr.hist.length > 8) dr.hist.shift();   // the last moves, for the speed at letting go
        pos = to = dr.p - (e.clientX - dr.x) / unit();
        draw(); setFront(wrap(Math.round(pos)));
      });
      const drop = (e) => {
        if (!dr || e.pointerId !== dr.id) return;
        const g = dr; dr = null; if (!g.moved) return;
        suppress = true; stage.classList.remove('is-drag');
        // the speed over the last tenth of a second, in cards per second; held still before letting go, there is no flick
        const last = g.hist[g.hist.length - 1], first = last && g.hist.find((h) => last[0] - h[0] <= 100);
        const v = last && e.timeStamp - last[0] < 120 && last[0] > first[0] ? ((first[1] - last[1]) / unit()) * 1000 / (last[0] - first[0]) : 0;
        turn(Math.round(pos + Math.max(-1, Math.min(1, v * 0.15))));
      };
      stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', drop);
      // a sideways trackpad swipe turns it one card; an up-and-down scroll stays with the page
      stage.addEventListener('wheel', (e) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        e.preventDefault(); const now = performance.now(); if (now - accT > 300) acc = 0; accT = now;
        acc += e.deltaX; if (Math.abs(acc) < 50 || raf) return;
        takeOver(); engine.step(acc > 0 ? 1 : -1); acc = 0;
      }, { passive: false });
    } else {
      // the drums. The motion blur is one SVG filter per reel that blurs along the spin only, as strong as the reel is fast
      const STEP = H ? 34 : 30, PERSP = H ? 1800 : 1600, GAP = H ? 18 : 14;   // degrees between cards, camera distance, px between neighbours
      const NS = 'http://www.w3.org/2000/svg', svg = d.createElementNS(NS, 'svg'), flt = d.createElementNS(NS, 'filter'), fe = d.createElementNS(NS, 'feGaussianBlur'), fid = `reel-blur-${n}`;
      svg.setAttribute('class', 'reel__fx'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
      flt.id = fid; (H ? [['x', '-25%'], ['y', '-5%'], ['width', '150%'], ['height', '110%']] : [['x', '-5%'], ['y', '-25%'], ['width', '110%'], ['height', '150%']]).forEach(([k, v]) => flt.setAttribute(k, v));
      fe.setAttribute('stdDeviation', '0 0'); flt.appendChild(fe); svg.appendChild(flt); box.appendChild(svg);
      let R = 600, pos = 0, from = 0, to = 0, t0 = 0, dur = 900, raf = 0, lastP = 0, lastT = 0;
      const off = (i, p) => { let k = wrap(i - p); if (k > N / 2) k -= N; return k; };   // a card's place from the front
      const measure = () => {
        const w = items[0].offsetWidth || 300, h = items[0].offsetHeight || 400;   // one card's layout size
        R = ((H ? w : h) / 2 + GAP) / Math.tan((STEP / 2) * Math.PI / 180);
        stage.style.setProperty('--reel-h', `${Math.round(H ? h + 70 : h * 1.72)}px`);
      };
      const draw = () => {
        if (!live()) return;
        items.forEach((li, i) => {
          const k = off(i, pos), a = k * STEP, r = (a * Math.PI) / 180, ak = Math.abs(k);
          const along = (R * Math.sin(r)).toFixed(1), depth = (R * (Math.cos(r) - 1)).toFixed(1);
          li.style.transform = H
            ? `translate(-50%, -50%) perspective(${PERSP}px) translate3d(${along}px, 0, ${depth}px) rotateY(${a.toFixed(2)}deg)`
            : `translate(-50%, -50%) perspective(${PERSP}px) translate3d(0, ${along}px, ${depth}px) rotateX(${(-a).toFixed(2)}deg)`;
          li.style.opacity = Math.max(0, Math.min(1, (H ? 2.7 : 2) - ak)).toFixed(3);
          li.style.setProperty('--dim', Math.min(0.6, ak * (H ? 0.42 : 0.6)).toFixed(3));
          li.style.zIndex = String(50 - Math.round(ak * 10));
          li.style.pointerEvents = ak < 1.6 ? '' : 'none';
        });
      };
      // ease out with a small overshoot: the reel clicks into place
      const ease = (t) => { const c = 1.3; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
      const tick = (now) => {
        if (!live()) { raf = 0; return; }
        const t = Math.min(1, (now - t0) / dur);
        pos = from + (to - from) * ease(t);
        const v = lastT ? (Math.abs(pos - lastP) * 1000) / Math.max(1, now - lastT) : 0;   // cards per second
        lastP = pos; lastT = now;
        const b = Math.min(6, v * 2.4).toFixed(2);
        fe.setAttribute('stdDeviation', H ? `${b} 0` : `0 ${b}`);
        draw(); setFront(wrap(Math.round(pos)));
        if (t < 1) { raf = requestAnimationFrame(tick); return; }
        raf = 0; pos = to; fe.setAttribute('stdDeviation', '0 0'); box.classList.remove('is-spinning');
        items.forEach((li) => { li.style.filter = ''; }); draw();
      };
      const turn = (target) => {
        from = pos; to = target; t0 = performance.now(); lastT = 0;
        dur = 760 + Math.min(4, Math.abs(to - from)) * 140;
        box.classList.add('is-spinning'); items.forEach((li) => { li.style.filter = `url(#${fid})`; });
        if (!raf) raf = requestAnimationFrame(tick);
      };
      engine = {
        step: (k) => turn(Math.round(to) + k),
        show: (i) => { const k = off(i, Math.round(to)); if (k) turn(Math.round(to) + k); },
        target: () => wrap(Math.round(to)),
        busy: () => !!raf,
        setup: () => { measure(); draw(); }, resize: () => { measure(); draw(); },
      };
      if (H) {
        // a sideways swipe (touch) or drag (mouse) turns the ring one card
        let sw = null;
        stage.addEventListener('pointerdown', (e) => { if (e.button === 0) sw = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
        stage.addEventListener('pointerup', (e) => {
          if (!sw || e.pointerId !== sw.id) return;
          const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { suppress = true; takeOver(); engine.step(dx < 0 ? 1 : -1); }
        });
        stage.addEventListener('pointercancel', () => { sw = null; });
      }
    }

    setInterval(() => { if (live() && auto && !holds.size && !d.hidden && !engine.busy()) engine.step(1); }, 3600);
    prev.addEventListener('click', () => { takeOver(); engine.step(-1); });
    next.addEventListener('click', () => { takeOver(); engine.step(1); });
    play.addEventListener('click', () => { setAuto(!auto); if (auto) engine.step(1); });
    // a press is not a focus move: pressing the mouse focuses the card before the click, and turning the reel then
    // would put the pressed card in front before its click lands (the click would open its menu instead of turning)
    stage.addEventListener('pointerdown', () => { pressed = true; suppress = false; }, true);
    addEventListener('pointerup', () => setTimeout(() => { pressed = false; }), true);
    stage.addEventListener('dragstart', (e) => e.preventDefault());
    stage.addEventListener('click', (e) => {
      if (suppress) { suppress = false; e.preventDefault(); return; }   // the end of a swipe or a drag is not a click
      const li = e.target.closest('.reel__item'); if (!li) return;
      // the card in front opens its menu, and so does Enter on a focused card (detail 0)
      const i = items.indexOf(li); if (i === front || e.detail === 0) return;
      e.preventDefault(); takeOver(); engine.show(i);
    });
    stage.addEventListener('keydown', (e) => {
      const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!dir) return;
      e.preventDefault(); takeOver(); engine.step(dir);
      links[engine.target()].focus({ preventScroll: true });
    });
    // a card reached another way (Tab, a screen reader's list of links) turns to the front when it takes focus
    stage.addEventListener('focusin', (e) => { if (pressed) return; const li = e.target.closest('.reel__item'); if (li) engine.show(items.indexOf(li)); });
    // the controls never hold the reel: pressing play while the pointer or focus is on it must start it
    const held = (el) => !!el && !el.closest('.reel__ctrl');
    box.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') hold('hover', held(e.target)); });
    box.addEventListener('pointerleave', () => hold('hover', false));
    box.addEventListener('focusin', (e) => hold('focus', held(e.target)));
    box.addEventListener('focusout', (e) => { if (!box.contains(e.relatedTarget)) hold('focus', false); });
    new IntersectionObserver((es) => es.forEach((e) => hold('away', !e.isIntersecting)), { threshold: 0.3 }).observe(box);
    links.forEach((a) => { a.tabIndex = -1; });
    setFront(0); engine.setup();
    const again = () => { if (live()) engine.resize(); };
    addEventListener('resize', again); addEventListener('load', again);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(again);
  };
  run('reel', () => d.querySelectorAll('[data-reel]').forEach((box, n) => reel(box, n)), () => d.querySelectorAll('[data-reel]').forEach(unreel));
})();
