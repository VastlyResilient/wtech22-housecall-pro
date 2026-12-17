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

/* menu 1: Tabs - tap a tab, or swipe the list sideways; arrow keys move between tabs */
(() => {
  const s = document.querySelector('.nm1'); if (!s) return;
  const tabs = [...s.querySelectorAll('[role="tab"]')], panes = [...s.querySelectorAll('.n1-pane')], bar = s.querySelector('.n1-tabs'), box = s.querySelector('.n1-panes');
  let cur = 0;
  const go = i => { i = Math.max(0, Math.min(tabs.length - 1, i)); if (i === cur) return; cur = i;
    tabs.forEach((t, k) => t.setAttribute('aria-selected', k === i));
    panes.forEach((p, k) => { p.classList.toggle('on', k === i); p.classList.toggle('lft', k < i); p.inert = k !== i; });
    bar.style.setProperty('--t', i); box.scrollTop = 0; };
  tabs.forEach((t, k) => t.addEventListener('click', () => go(k)));
  bar.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { go(cur + d); tabs[cur].focus(); } });
  let x0 = 0, y0 = 0;
  box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
})();
