/* Menu demo (test copy only): header dropdowns and phone menu. */
(() => {
  const d = document, $$ = s => [...d.querySelectorAll(s)];
  const dds = $$('.pill .dd');
  const close = except => dds.forEach(x => { if (x !== except) { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); } });
  dds.forEach(dd => {
    const b = dd.firstElementChild; let t, hovAt = 0;
    const open = () => { clearTimeout(t); close(dd); dd.classList.add('open'); b.setAttribute('aria-expanded', 'true'); dd.dispatchEvent(new Event('ddopen')); };
    // a click just after the pointer opened it keeps it open (otherwise hover-then-click would close it)
    b.addEventListener('click', e => { e.stopPropagation(); dd.classList.contains('open') && performance.now() - hovAt > 600 ? close() : open(); });
    dd.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches && !dd.classList.contains('open')) { hovAt = performance.now(); open(); } });
    dd.addEventListener('mouseleave', () => { t = setTimeout(() => close(), 180); });
    dd.querySelector('.ddp').addEventListener('click', e => e.stopPropagation());
    dd.querySelectorAll('a').forEach(a => a.addEventListener('click', () => close()));
  });
  d.addEventListener('click', () => close());
  d.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  // phone menu: tapping a part of this page closes the menu first
  $$('.mlist a[href^="#"]').forEach(a => a.addEventListener('click', () => { const k = d.querySelector('.kebab'); if (d.body.classList.contains('mopen') && k) k.click(); }));
  // photos in the menus load only when a menu is first opened
  const load = () => $$('img[data-src]').forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
  dds.forEach(dd => dd.addEventListener('ddopen', load, { once: true }));
  const k = d.querySelector('.kebab'); if (k) k.addEventListener('click', load, { once: true });
})();

/* D: Blueprint - photos are fetched and decoded about a screen early, so a card only opens once its photo is ready (no decode during the reveal) */
(() => {
  const cs = [...document.querySelectorAll('.xd-c')]; if (!cs.length) return;
  const ready = new WeakMap();
  const prep = c => { if (ready.has(c)) return ready.get(c); const i = c.querySelector('img'); if (!i) return Promise.resolve();
    i.loading = 'eager'; const p = (i.complete ? Promise.resolve() : new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }))
      .then(() => i.decode ? i.decode().catch(() => {}) : 0); ready.set(c, p); return p; };
  const pre = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { prep(e.target); pre.unobserve(e.target); } }), { rootMargin: '120% 0px' });
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target);
    Promise.race([prep(e.target), new Promise(r => setTimeout(r, 1200))]).then(() => requestAnimationFrame(() => e.target.classList.add('on'))); }), { threshold: .45 });
  cs.forEach(c => { pre.observe(c); io.observe(c); });
})();

/* menu 2: Grouped list - start at the top each time it opens */
(() => {
  const sc = document.querySelector('.n2-scroll'), kb = document.querySelector('.kebab'); if (!sc || !kb) return;
  kb.addEventListener('click', () => { sc.scrollTop = 0; });
})();
