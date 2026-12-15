/* Victory Dispensary — interactions. No dependencies. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  /* ---------- age gate + splash ---------- */
  const gate = $('[data-gate]');
  if (gate && store.get('vd21') !== '1') {
    gate.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    $('[data-gate-yes]', gate).addEventListener('click', () => {
      store.set('vd21', '1');
      gate.classList.add('is-out');
      document.documentElement.style.overflow = '';
      setTimeout(() => (gate.hidden = true), reduce ? 0 : 900);
    });
    setTimeout(() => $('[data-gate-yes]', gate).focus({ preventScroll: true }), 50);
  }

  /* ---------- live store status (America/New_York, 10:00–23:00 daily) ---------- */
  function nyNow() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', weekday: 'short', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { h: +p.hour, m: +p.minute, wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) };
  }
  function status() {
    const { h, m, wd } = nyNow();
    const open = h >= 10 && h < 23;
    let txt;
    if (open) { const left = (23 - h) * 60 - m; txt = left <= 60 ? `Open now · closes in ${left} min` : 'Open now · until 11 PM'; }
    else txt = h < 10 ? 'Closed · opens 10 AM today' : 'Closed · opens 10 AM tomorrow';
    $$('[data-status]').forEach((el) => { el.textContent = txt; el.classList.add('status'); el.classList.toggle('is-open', open); el.classList.toggle('is-closed', !open); });
    $$('[data-status-short]').forEach((el) => { el.textContent = open ? 'Open now' : 'Closed'; el.parentElement.classList.toggle('is-closed', !open); });
    const hh = h % 12 || 12;
    $$('[data-clock]').forEach((el) => (el.textContent = `${hh}:${String(m).padStart(2, '0')}${h < 12 ? 'a' : 'p'}`));
    $$('.hours__row').forEach((r) => r.classList.toggle('is-today', +r.dataset.day === wd));
  }
  status(); setInterval(status, 30000);
  $$('[data-year]').forEach((e) => (e.textContent = new Date().getFullYear()));

  /* ---------- hero video: right-size source, respect reduced motion / data saver, pause control ---------- */
  const hv = $('[data-hero-video]');
  if (hv) {
    const saver = navigator.connection && navigator.connection.saveData;
    const ctl = $('[data-vctl]');
    const setCtl = () => { ctl.classList.toggle('is-paused', hv.paused); ctl.setAttribute('aria-label', hv.paused ? 'Play background video' : 'Pause background video'); };
    if (!saver) {
      hv.src = matchMedia('(max-width: 760px)').matches ? hv.dataset.srcSm : hv.dataset.srcLg;
      if (!reduce) hv.play().catch(() => {});
    }
    hv.addEventListener('play', setCtl); hv.addEventListener('pause', setCtl); setCtl();
    ctl.addEventListener('click', () => { if (hv.paused) { ctl.dataset.user = ''; hv.play().catch(() => {}); } else { ctl.dataset.user = '1'; hv.pause(); } });
    new IntersectionObserver(([e]) => { if (!e.isIntersecting) hv.pause(); else if (!reduce && !saver && !ctl.dataset.user) hv.play().catch(() => {}); }).observe(hv.parentElement);
  }

  /* ---------- header: solid on scroll, hide on scroll down ---------- */
  const hdr = $('[data-hdr]');
  const bar = $('[data-pickbar]');
  let lastY = scrollY, barDismissed = sessionStorage.getItem('vdbar') === '0';
  function onScroll() {
    const y = scrollY;
    hdr && hdr.classList.toggle('is-solid', y > 40);
    hdr && hdr.classList.toggle('is-hidden', y > 500 && y > lastY + 4 && !document.querySelector('.drawer:not([hidden])'));
    if (y < lastY - 4) hdr && hdr.classList.remove('is-hidden');
    lastY = y;
    if (bar && !barDismissed) bar.classList.toggle('is-on', y > innerHeight * 0.6);
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('[data-pickbar-close]')?.addEventListener('click', () => { barDismissed = true; sessionStorage.setItem('vdbar', '0'); bar.classList.remove('is-on'); });

  /* ---------- drawer ---------- */
  const drawer = $('[data-drawer]'), burger = $('[data-burger]');
  const setDrawer = (on) => { drawer.hidden = !on; burger.setAttribute('aria-expanded', on); document.documentElement.style.overflow = on ? 'hidden' : ''; if (on) $('[data-burger-close]').focus(); else burger.focus(); };
  burger?.addEventListener('click', () => setDrawer(true));
  $('[data-burger-close]')?.addEventListener('click', () => setDrawer(false));
  drawer?.addEventListener('click', (e) => { if (e.target === drawer) setDrawer(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer && !drawer.hidden) setDrawer(false); });

  /* ---------- split text ---------- */
  $$('[data-split]').forEach((el) => {
    let w = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.append(t); return; }
            const o = document.createElement('span'); o.className = 'word';
            const i = document.createElement('span'); i.textContent = t; i.style.setProperty('--w', w++);
            o.append(i); frag.append(o);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el); el.classList.add('is-split');
    el.setAttribute('data-reveal-split', '');
  });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('[data-reveal], .is-split').forEach((el) => io.observe(el));

  /* ---------- parallax (rAF, transform only) ---------- */
  const px = $$('[data-parallax]');
  if (!reduce && px.length) {
    let ticking = false;
    const run = () => {
      ticking = false;
      const vh = innerHeight;
      px.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const k = parseFloat(el.dataset.parallax);
        const off = (r.top + r.height / 2 - vh / 2) * k;
        el.style.transform = el.classList.contains('hero__ghost') ? `translate(-50%, ${off}px)` : `translate3d(0, ${off}px, 0) scale(1.08)`;
      });
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  /* ---------- cursor light + reactive floodlights ---------- */
  const spot = $('[data-spot]'), beams = $$('[data-beams] i');
  if (fine && !reduce) {
    addEventListener('pointermove', (e) => {
      spot && (spot.style.setProperty('--mx', e.clientX + 'px'), spot.style.setProperty('--my', e.clientY + 'px'));
      if (beams.length) {
        const nx = e.clientX / innerWidth - 0.5;
        beams.forEach((b, i) => b.style.setProperty('--r', `${[18, -4, -20][i] + nx * [-18, -10, -18][i]}deg`));
      }
    }, { passive: true });
  }

  /* ---------- 3D tilt + local light ---------- */
  if (fine && !reduce) {
    $$('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 9}deg) translateZ(0)`;
        el.style.setProperty('--px', x * 100 + '%'); el.style.setProperty('--py', y * 100 + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.transition = 'transform .7s cubic-bezier(.34,1.56,.64,1)'; el.style.transform = ''; setTimeout(() => (el.style.transition = ''), 700); });
    });
    $$('[data-magnet]').forEach((el) => {
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`; });
      el.addEventListener('pointerleave', () => (el.style.transform = ''));
    });
  }

  /* ---------- lineup rail ---------- */
  const rail = $('[data-rail]');
  if (rail) {
    const prog = $('[data-rail-prog]');
    const upd = () => { const max = rail.scrollWidth - rail.clientWidth; const vis = rail.clientWidth / rail.scrollWidth; prog.style.width = Math.max(vis, max ? rail.scrollLeft / max : 1) * 100 + '%'; };
    rail.addEventListener('scroll', upd, { passive: true }); upd();
    const step = () => (rail.querySelector('.pick')?.offsetWidth || 300) + 18;
    $('[data-rail-next]').addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
    $('[data-rail-prev]').addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
  }

  /* ---------- menu filter / search / sort ---------- */
  $$('[data-menu]').forEach((menu) => {
    const grid = $('[data-grid]', menu), cards = $$('.pcard', grid), q = $('[data-q]', menu), brandSel = $('[data-brand-sel]', menu), sort = $('[data-sort]', menu), count = $('[data-count]', menu), empty = $('[data-empty]', menu);
    let cat = 'all';
    const orig = cards.slice();
    const apply = () => {
      const term = q.value.trim().toLowerCase(), br = brandSel.value;
      let n = 0;
      cards.forEach((c) => {
        const ok = (cat === 'all' || c.dataset.cat.split(' ').includes(cat)) && (!br || c.dataset.brand === br) && (!term || c.dataset.name.includes(term));
        c.classList.toggle('is-out', !ok); if (ok) n++;
      });
      count.textContent = n; empty.hidden = n > 0;
    };
    const resort = () => {
      const v = sort.value;
      const list = v === 'feat' ? orig : cards.slice().sort((a, b) => v === 'az' ? $('.pcard__name', a).textContent.localeCompare($('.pcard__name', b).textContent) : (a.dataset.brand || '~').localeCompare(b.dataset.brand || '~'));
      list.forEach((c) => grid.append(c));
    };
    q.addEventListener('input', apply); brandSel.addEventListener('change', apply); sort.addEventListener('change', resort);
    $$('[data-filter]', menu).forEach((b) => b.addEventListener('click', () => {
      $$('[data-filter]', menu).forEach((x) => x.classList.toggle('is-on', x === b));
      cat = b.dataset.filter; apply();
      if (!reduce) cards.filter((c) => !c.classList.contains('is-out')).slice(0, 12).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(18px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: i * 30, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' }));
    }));
    const pre = new URLSearchParams(location.search).get('q'); if (pre) { q.value = pre; apply(); }
  });

  /* ---------- TOC scroll-spy ---------- */
  const toc = $$('.read__toc a');
  if (toc.length) {
    const map = new Map(toc.map((a) => [document.getElementById(a.hash.slice(1)), a]));
    const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { toc.forEach((a) => a.classList.remove('is-on')); map.get(e.target)?.classList.add('is-on'); } }), { rootMargin: '-20% 0px -70% 0px' });
    map.forEach((a, h) => h && so.observe(h));
  }

  /* ---------- events calendar ---------- */
  const cal = $('[data-cal]');
  if (cal) {
    const grid = $('[data-cal-grid]', cal), title = $('[data-cal-title]', cal);
    const now = new Date(); let y = now.getFullYear(), m = now.getMonth();
    const draw = () => {
      const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
      title.textContent = new Date(y, m, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
      let h = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => `<div class="cal__dow">${d}</div>`).join('');
      for (let i = 0; i < first; i++) h += '<div class="cal__d is-empty"></div>';
      for (let d = 1; d <= days; d++) { const t = y === now.getFullYear() && m === now.getMonth() && d === now.getDate(); h += `<div class="cal__d${t ? ' is-today' : ''}">${d}</div>`; }
      grid.innerHTML = h;
    };
    $('[data-cal-prev]', cal).addEventListener('click', () => { m--; if (m < 0) { m = 11; y--; } draw(); });
    $('[data-cal-next]', cal).addEventListener('click', () => { m++; if (m > 11) { m = 0; y++; } draw(); });
    draw();
  }

  /* ---------- loyalty calculator ---------- */
  const calc = $('[data-calc]');
  if (calc) {
    const r = $('[data-calc-r]', calc);
    const upd = () => { const v = +r.value; $('[data-calc-v]', calc).textContent = '$' + v; $('[data-calc-pts]', calc).textContent = v; $('[data-calc-yr]', calc).textContent = '$' + Math.floor((v * 12) / 100) * 10; };
    r.addEventListener('input', upd); upd();
  }
})();
