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

/* A: Airflow - the duct fills with the scroll; a row lights when the air passes it. Runs only while the list is on screen. */
(() => {
  const list = document.querySelector('.xa-list'), sec = document.querySelector('.xplore.xv-a'); if (!list) return;
  const fill = list.querySelector('.xa-fill'), duct = list.querySelector('.xa-duct'), rows = [...list.querySelectorAll('.xa-row')];
  let on = false, tick = false, geo = null;
  const measure = () => { const y = scrollY, r = duct.getBoundingClientRect();
    geo = { top: r.top + y, h: r.height, rows: rows.map(x => { const b = x.getBoundingClientRect(); return b.top + y + b.height / 2; }) };
    duct.style.setProperty('--len', Math.round(r.height) + 'px'); };
  const upd = () => { tick = false; if (!geo) measure();
    // the air front sits at 62% of the screen height
    const front = scrollY + innerHeight * .62, p = Math.min(1, Math.max(0, (front - geo.top) / geo.h));
    fill.style.transform = `scaleY(${p.toFixed(4)})`;
    rows.forEach((x, i) => x.classList.toggle('on', front >= geo.rows[i])); };
  const req = () => { if (on && !tick) { tick = true; requestAnimationFrame(upd); } };
  new IntersectionObserver(es => { on = es[0].isIntersecting; sec.classList.toggle('run', on); if (on) req(); }, { rootMargin: '10% 0px' }).observe(list);
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { geo = null; req(); });
  addEventListener('load', () => { geo = null; req(); });
})();
