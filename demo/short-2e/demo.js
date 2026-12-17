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

/* E: Thermometer - cards slide in once; the thermometer follows the row's sideways position */
(() => {
  const sec = document.querySelector('.xv-e'), row = document.querySelector('.xe-row'); if (!sec || !row) return;
  const fill = sec.querySelector('.xe-fill');
  new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { sec.classList.add('on'); ob.disconnect(); } }, { threshold: .25 }).observe(row);
  let t = false;
  const upd = () => { t = false; const max = row.scrollWidth - row.clientWidth; const p = max > 0 ? row.scrollLeft / max : 1;
    fill.style.clipPath = `inset(0 ${(88 * (1 - p)).toFixed(2)}% 0 0 round 0 8px 8px 0)`; };
  row.addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(upd); } }, { passive: true });
  sec.querySelectorAll('.xe-b').forEach(b => b.addEventListener('click', () => { const c = row.querySelector('.xe-c'); row.scrollBy({ left: (+b.dataset.d) * (c.offsetWidth + 16), behavior: 'smooth' }); }));
  upd();
})();
