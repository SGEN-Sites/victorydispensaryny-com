/* Victory Dispensary redesign v2. No dependencies. Every URL used here is read from the page's own HTML. */
(() => {
  'use strict';
  const d = document, root = d.documentElement, body = d.body;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };

  /* ---- store clock (America/New_York, open 10:00 to 23:00 every day) */
  const OPEN = 10 * 60, CLOSE = 23 * 60;
  function nyNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const get = (t) => (parts.find((p) => p.type === t) || {}).value;
    let h = +get('hour'); if (h === 24) h = 0;
    return { wd: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(get('weekday')) + 1, h, m: +get('minute'), y: +get('year'), mo: +get('month'), day: +get('day') };
  }
  function status() {
    const t = nyNow(); const mins = t.h * 60 + t.m;
    const open = mins >= OPEN && mins < CLOSE;
    const left = CLOSE - mins;
    const text = open ? (left <= 60 ? `Open now · closes in ${left} min` : 'Open now · until 11 PM') : (mins < OPEN ? 'Closed · opens at 10 AM' : 'Closed · opens 10 AM tomorrow');
    $$('[data-status]').forEach((el) => {
      el.classList.toggle('is-open', open); el.classList.toggle('is-closed', !open);
      const s = $('[data-status-text]', el); if (s) s.textContent = text;
    });
    $$('[data-status-board]').forEach((el) => { el.textContent = open ? 'Open now' : 'Closed'; el.parentElement.classList.toggle('is-closed', !open); });
    $$('.hours tr[data-day]').forEach((tr) => tr.classList.toggle('is-today', +tr.dataset.day === t.wd));
  }
  status();
  setInterval(status, 30000);

  /* ---- focus trap for dialogs */
  function trap(e, box) {
    const f = $$('a[href], button:not([disabled]), input, select, textarea, summary, [tabindex]:not([tabindex="-1"])', box).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---- hero entrance (plays once the gate is passed) */
  const hero = $('[data-hero]');
  function heroGo() { if (!hero || reduce) return; hero.classList.remove('is-anim'); void hero.offsetWidth; hero.classList.add('is-anim'); }

  /* ---- 21+ gate, once per session */
  const gate = $('[data-gate]');
  if (gate && store.get('vd21') !== '1') {
    gate.hidden = false; body.classList.add('is-locked');
    const yes = $('[data-gate-yes]', gate), no = $('[data-gate-no]', gate), msg = $('[data-gate-msg]', gate);
    setTimeout(() => yes.focus({ preventScroll: true }), reduce ? 0 : 900);
    yes.addEventListener('click', () => {
      store.set('vd21', '1');
      gate.classList.add('is-out'); body.classList.remove('is-locked');
      setTimeout(() => { gate.hidden = true; if (pick) pick.update(); }, reduce ? 0 : 600);
      heroGo();
    });
    no.addEventListener('click', () => { msg.hidden = false; });
    gate.addEventListener('keydown', (e) => { if (e.key === 'Tab') trap(e, gate); });
  } else heroGo();

  /* ---- header */
  const hdr = $('[data-hdr]');
  const megaBtns = $$('[data-mega]');
  const panelOf = (b) => d.getElementById(b.getAttribute('aria-controls'));
  function closeMegas(except) { megaBtns.forEach((b) => { if (b !== except) { b.setAttribute('aria-expanded', 'false'); panelOf(b).hidden = true; } }); }
  megaBtns.forEach((b) => {
    const open = () => { closeMegas(b); b.setAttribute('aria-expanded', 'true'); panelOf(b).hidden = false; };
    const close = () => { b.setAttribute('aria-expanded', 'false'); panelOf(b).hidden = true; };
    b.addEventListener('click', () => (b.getAttribute('aria-expanded') === 'true' ? close() : open()));
    if (fine) {
      let t; const li = b.parentElement;
      li.addEventListener('mouseenter', () => { clearTimeout(t); t = setTimeout(open, 90); });
      li.addEventListener('mouseleave', () => { clearTimeout(t); t = setTimeout(close, 180); });
    }
  });
  d.addEventListener('click', (e) => { if (!e.target.closest('.nav__item')) closeMegas(); });

  /* ---- drawer */
  const drawer = $('[data-drawer]'), opener = $('[data-drawer-open]');
  function setDrawer(on) {
    if (!drawer) return;
    drawer.hidden = !on;
    opener.setAttribute('aria-expanded', String(on));
    body.classList.toggle('is-locked', on); body.classList.toggle('drawer-open', on);
    (on ? $('[data-drawer-close]', drawer) : opener).focus();
    if (pick) pick.update();
  }
  if (drawer && opener) {
    opener.addEventListener('click', () => setDrawer(true));
    drawer.addEventListener('click', (e) => { if (e.target === drawer || e.target.closest('[data-drawer-close]')) setDrawer(false); });
    drawer.addEventListener('keydown', (e) => { if (e.key === 'Tab') trap(e, drawer); });
    matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (e.matches && !drawer.hidden) setDrawer(false); });
  }
  d.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (drawer && !drawer.hidden) { setDrawer(false); return; }
    const openBtn = megaBtns.find((b) => b.getAttribute('aria-expanded') === 'true');
    if (openBtn) { closeMegas(); openBtn.focus(); }
  });

  /* ---- sticky pickup bar: past the hero, hidden at the footer, while typing, with the drawer or gate open */
  const pick = (() => {
    const bar = $('[data-pickbar]');
    if (!bar || store.get('vd-pick-x') === '1') return null;
    bar.hidden = false;
    let footerIn = false, typing = false;
    const update = () => {
      const on = scrollY > innerHeight * 0.72 && !footerIn && !typing && !body.classList.contains('drawer-open') && !(gate && !gate.hidden);
      bar.classList.toggle('is-on', on);
      root.style.setProperty('--bottom-stack', on ? bar.offsetHeight + 'px' : '0px');
    };
    const ftr = $('.ftr');
    if (ftr && 'IntersectionObserver' in window) new IntersectionObserver(([en]) => { footerIn = en.isIntersecting; update(); }, { rootMargin: '0px 0px -30% 0px' }).observe(ftr);
    d.addEventListener('focusin', (e) => { if (e.target.matches('input, textarea, select')) { typing = true; update(); } });
    d.addEventListener('focusout', (e) => { if (e.target.matches('input, textarea, select')) { typing = false; update(); } });
    $('[data-pickbar-close]', bar).addEventListener('click', () => {
      store.set('vd-pick-x', '1'); bar.classList.remove('is-on'); root.style.setProperty('--bottom-stack', '0px');
      setTimeout(() => { bar.hidden = true; }, 500);
    });
    return { update };
  })();

  /* ---- parallax depth (desktop pointers only) */
  const depths = !reduce && fine ? $$('[data-depth]') : [];
  function parallax() {
    depths.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const off = (r.top + r.height / 2 - innerHeight / 2) * +el.dataset.depth;
      el.style.translate = `0 ${(-off).toFixed(1)}px`;
    });
  }
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { ticking = false; if (hdr) hdr.classList.toggle('is-scrolled', scrollY > 24); if (pick) pick.update(); parallax(); });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---- reveals (with a fail-safe) */
  const rvs = $$('.rv');
  if (!reduce && 'IntersectionObserver' in window && rvs.length) {
    root.classList.add('rv-ready');
    const io = new IntersectionObserver((ens) => {
      let k = 0;
      ens.forEach((en) => { if (en.isIntersecting) { en.target.style.setProperty('--d', String(Math.min(k++, 5))); en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    rvs.forEach((el) => io.observe(el));
    setTimeout(() => rvs.forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add('is-in'); }), 2200);
  }

  /* ---- scoreboard count-ups */
  const counts = $$('[data-count]');
  if (!reduce && 'IntersectionObserver' in window) {
    const run = (el) => {
      const to = +el.dataset.count; if (!to) return;
      const t0 = performance.now(), dur = 1300;
      const step = (t) => { const p = Math.min(1, (t - t0) / dur); el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    const io2 = new IntersectionObserver((ens) => ens.forEach((en) => { if (en.isIntersecting) { run(en.target); io2.unobserve(en.target); } }), { threshold: 0.6 });
    counts.forEach((el) => io2.observe(el));
  }

  /* ---- pointer tilt + card lighting */
  if (fine && !reduce) {
    let cur = null;
    const reset = (el) => { el.classList.remove('is-tilting'); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); };
    d.addEventListener('pointermove', (e) => {
      const el = e.target.closest ? e.target.closest('[data-tilt]') : null;
      if (cur && cur !== el) reset(cur);
      cur = el; if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.classList.add('is-tilting');
      el.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`); el.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`);
      el.style.setProperty('--px', `${((x + 0.5) * 100).toFixed(1)}%`); el.style.setProperty('--py', `${((y + 0.5) * 100).toFixed(1)}%`);
    }, { passive: true });
    d.addEventListener('pointerleave', () => { if (cur) reset(cur); cur = null; });
    if (hero) hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); hero.style.setProperty('--mx', `${e.clientX - r.left}px`); hero.style.setProperty('--my', `${e.clientY - r.top}px`); }, { passive: true });
  }

  /* ---- hero video: no autoplay under reduced motion or Save-Data; pausable; pauses off screen */
  const vid = $('[data-hero-video]'), vbtn = $('[data-video-toggle]');
  if (vid) {
    const saveData = navigator.connection && navigator.connection.saveData;
    if (!reduce && !saveData) {
      let userPaused = false;
      vid.src = innerWidth < 768 ? vid.dataset.srcSm : vid.dataset.srcLg;
      const p = vid.play(); if (p && p.then) p.then(() => { if (vbtn) vbtn.hidden = false; }).catch(() => {});
      if (vbtn) vbtn.addEventListener('click', () => {
        const label = $('.sr', vbtn);
        if (vid.paused) { userPaused = false; vid.play(); vbtn.setAttribute('aria-pressed', 'false'); label.textContent = 'Pause background video'; }
        else { userPaused = true; vid.pause(); vbtn.setAttribute('aria-pressed', 'true'); label.textContent = 'Play background video'; }
        const hero = vbtn.closest('[data-hero]'); if (hero) hero.classList.toggle('is-still', userPaused);
      });
      if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { if (userPaused) return; if (en.isIntersecting) { const q = vid.play(); if (q && q.catch) q.catch(() => {}); } else vid.pause(); }).observe(vid);
    }
  }

  /* ---- home menu tabs */
  $$('[data-tabs]').forEach((box) => {
    const tabs = $$('[role="tab"]', box);
    const select = (t, focus) => {
      tabs.forEach((x) => {
        const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
        const p = d.getElementById(x.getAttribute('aria-controls'));
        p.classList.toggle('is-on', on);
        if (on) $$('.card', p).forEach((c, i) => c.style.setProperty('--n', String(i)));
      });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const map = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 };
        if (e.key in map) { e.preventDefault(); select(tabs[map[e.key]], true); }
      });
    });
    box.classList.add('is-ready');
  });

  /* ---- menu filters: type or category chips, brand, search, sort */
  $$('[data-fbar]').forEach((bar) => {
    const key = bar.dataset.fKey, wrap = bar.parentElement;
    const grid = $('[data-f-grid]', wrap), empty = $('[data-f-empty]', wrap);
    if (!grid) return;
    const cards = $$('[data-card]', grid);
    const chips = $$('[data-f-chip]', bar), q = $('[data-f-q]', bar), brand = $('[data-f-brand]', bar), sort = $('[data-f-sort]', bar), count = $('[data-f-count]', bar);
    let chip = '';
    const params = new URLSearchParams(location.search);
    if (params.get(key) && chips.some((c) => c.dataset.fChip === params.get(key))) chip = params.get(key);
    if (brand && params.get('brand')) brand.value = params.get('brand');
    const apply = () => {
      const term = q ? q.value.trim().toLowerCase() : '', b = brand ? brand.value : '', s = sort ? sort.value : 'order';
      let n = 0;
      cards.forEach((c) => { const ok = (!chip || c.dataset[key] === chip) && (!b || c.dataset.brand === b) && (!term || c.dataset.name.indexOf(term) > -1); c.hidden = !ok; if (ok) n++; });
      const val = (c) => (s === 'price-asc' || s === 'price-desc' ? +c.dataset.price : s === 'thc-desc' ? +c.dataset.thc : s === 'name' ? c.dataset.name : +c.dataset.order);
      cards.slice().sort((a, z) => (s === 'name' ? val(a).localeCompare(val(z)) : (s === 'price-desc' || s === 'thc-desc') ? val(z) - val(a) : val(a) - val(z))).forEach((c) => grid.appendChild(c));
      chips.forEach((c) => { const on = c.dataset.fChip === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
      if (count) count.innerHTML = `<b>${n}</b> product${n === 1 ? '' : 's'}`;
      if (empty) empty.hidden = n > 0;
      try {
        const u = new URL(location.href);
        if (chip) u.searchParams.set(key, chip); else u.searchParams.delete(key);
        if (b) u.searchParams.set('brand', b); else u.searchParams.delete('brand');
        history.replaceState(null, '', u);
      } catch (e) { /* file:// or sandboxed */ }
    };
    chips.forEach((c) => c.addEventListener('click', () => { chip = c.dataset.fChip; apply(); }));
    if (q) q.addEventListener('input', apply);
    if (brand) brand.addEventListener('change', apply);
    if (sort) sort.addEventListener('change', apply);
    const reset = empty && $('[data-f-reset]', empty);
    if (reset) reset.addEventListener('click', () => { chip = ''; if (q) q.value = ''; if (brand) brand.value = ''; apply(); });
    apply();
  });

  /* ---- list search (strain guide, FAQ) */
  const lq = $('[data-list-q]');
  if (lq) {
    const grps = $$('[data-list-grp]'), empty = $('[data-list-empty]');
    lq.addEventListener('input', () => {
      const t = lq.value.trim().toLowerCase(); let any = 0;
      grps.forEach((g) => {
        let n = 0;
        $$('[data-name]', g).forEach((it) => { const ok = !t || it.dataset.name.indexOf(t) > -1; it.hidden = !ok; if (ok) n++; if (ok && t.length > 2 && it.tagName === 'DETAILS') it.open = true; });
        g.hidden = !n; any += n;
      });
      if (empty) empty.hidden = any > 0;
    });
  }

  /* ---- table of contents: collapsed on small screens, follows the reader */
  const toc = $('[data-toc]');
  if (toc) {
    const small = matchMedia('(max-width: 1023px)');
    if (small.matches) toc.open = false;
    const links = $$('a', toc);
    const byId = new Map(links.map((a) => [decodeURIComponent(a.getAttribute('href').slice(1)), a]));
    if ('IntersectionObserver' in window) {
      const io3 = new IntersectionObserver((ens) => ens.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.classList.remove('is-on'));
        const a = byId.get(en.target.id); if (a) a.classList.add('is-on');
      }), { rootMargin: '-18% 0px -72% 0px' });
      $$('.ed__sec').forEach((s) => io3.observe(s));
    }
    links.forEach((a) => a.addEventListener('click', () => { if (small.matches) toc.open = false; }));
  }

  /* ---- long-form pages: a long passage folds to a few lines behind "Keep reading" (without this script it all shows) */
  $$('[data-clamp]').forEach((txt) => {
    const btn = txt.nextElementSibling; if (!btn || !btn.hasAttribute('data-clamp-btn')) return;
    const lh = parseFloat(getComputedStyle(txt).lineHeight) || 27, max = Math.round(lh * (+txt.dataset.clamp || 6));
    if (txt.scrollHeight < max * 1.45) return;
    const lab = btn.querySelector('span');
    txt.classList.add('is-clamp'); txt.style.maxHeight = max + 'px'; btn.hidden = false;
    const set = (on) => {
      btn.setAttribute('aria-expanded', String(on)); lab.textContent = on ? 'Show less' : 'Keep reading';
      if (on) {
        txt.classList.add('is-open'); txt.style.maxHeight = txt.scrollHeight + 'px';
        const done = () => { if (txt.classList.contains('is-open')) txt.style.maxHeight = 'none'; };
        if (reduce) done(); else setTimeout(done, 600);
      } else {
        txt.style.maxHeight = txt.scrollHeight + 'px'; void txt.offsetHeight;
        txt.classList.remove('is-open'); txt.style.maxHeight = max + 'px';
        const card = txt.closest('.ed__sec, .ed__intro');
        if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
      }
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    // a link reached with Tab inside the folded part opens the passage, so focus never lands out of sight
    txt.addEventListener('focusin', () => { if (!txt.classList.contains('is-open')) set(true); });
  });

  /* ---- strain-type picker: the panel under the mouse or keyboard focus opens and stays open */
  $$('[data-tacc]').forEach((row) => {
    const ps = $$('.tacc__p', row), open = (p) => ps.forEach((x) => x.classList.toggle('is-open', x === p));
    ps.forEach((p) => { p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(p); }); p.addEventListener('focus', () => open(p)); });
  });

  /* ---- events calendar (the live site's calendar has no events posted) */
  const cal = $('[data-cal]');
  if (cal) {
    const now = nyNow(); let y = now.y, m = now.mo;
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const grid = $('[data-cal-grid]', cal), title = $('[data-cal-title]', cal), emptyMsg = $('[data-cal-empty]');
    const render = () => {
      title.textContent = `${MONTHS[m - 1]} ${y}`;
      const off = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
      const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
      let h = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((x) => `<span class="cal__dow">${x}</span>`).join('');
      for (let i = 0; i < off; i++) h += '<span class="cal__day is-blank" aria-hidden="true"></span>';
      for (let dd = 1; dd <= days; dd++) {
        const today = y === now.y && m === now.mo && dd === now.day;
        h += `<span class="cal__day${today ? ' is-today' : ''}"${today ? ' aria-current="date"' : ''}>${dd}</span>`;
      }
      grid.innerHTML = h;
      if (emptyMsg && emptyMsg.firstChild && emptyMsg.firstChild.nodeType === 3) emptyMsg.firstChild.textContent = `No events are posted for ${MONTHS[m - 1]} yet. Follow `;
    };
    $('[data-cal-prev]', cal).addEventListener('click', () => { m -= 1; if (m < 1) { m = 12; y -= 1; } render(); });
    $('[data-cal-next]', cal).addEventListener('click', () => { m += 1; if (m > 12) { m = 1; y += 1; } render(); });
    render();
  }

  /* ---- rewards points estimate (published terms only) */
  const calc = $('[data-calc]');
  if (calc) {
    const sp = $('[data-calc-spend]', calc), dbl = $('[data-calc-double]', calc);
    const out = () => {
      const s = +sp.value, pts = s * (dbl.checked ? 2 : 1);
      $('[data-calc-spend-out]', calc).textContent = `$${s}`;
      $('[data-calc-pts]', calc).textContent = String(pts);
      $('[data-calc-rw]', calc).textContent = `$${Math.floor(pts / 100) * 10}`;
    };
    sp.addEventListener('input', out); dbl.addEventListener('change', out); out();
  }

  /* ---- contact form composes an email (no backend on a preview) */
  $$('form[data-mailto]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const fd = new FormData(f);
    const subject = `${fd.get('topic')} · from ${fd.get('name')}`;
    location.href = `mailto:${f.dataset.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${fd.get('message')}\n\n${fd.get('name')}`)}`;
  }));
})();
