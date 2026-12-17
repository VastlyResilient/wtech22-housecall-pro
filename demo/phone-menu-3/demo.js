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

/* menu 3: Bottom sheet - drag the handle (or the list when it is at the top) down to close */
(() => {
  const s = document.querySelector('.nm3'), kb = document.querySelector('.kebab'); if (!s || !kb) return;
  const sc = s.querySelector('.n3-scroll');
  s.querySelectorAll('.n3-svc a').forEach((a, k) => a.style.setProperty('--k', k));
  kb.addEventListener('click', () => { sc.scrollTop = 0; s.querySelector('.n3-svc').scrollLeft = 0; });
  let y0 = null, x0 = 0, dy = 0, on = false;
  s.addEventListener('touchstart', e => { if (!e.target.closest('.n3-grab') && sc.scrollTop > 0) { y0 = null; return; }
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0; on = false; }, { passive: true });
  s.addEventListener('touchmove', e => { if (y0 === null) return; const t = e.touches[0]; dy = t.clientY - y0;
    if (!on) { if (dy > 8 && dy > Math.abs(t.clientX - x0)) on = true; else if (Math.abs(t.clientX - x0) > 8 || dy < -8) { y0 = null; return; } else return; }
    e.preventDefault(); s.style.transition = 'none'; s.style.transform = `translateY(${Math.max(0, dy)}px)`; }, { passive: false });
  s.addEventListener('touchend', () => { if (!on) { y0 = null; return; }
    const close = dy > 90; s.style.transition = ''; s.style.transform = ''; if (close) kb.click(); y0 = null; on = false; });
})();
