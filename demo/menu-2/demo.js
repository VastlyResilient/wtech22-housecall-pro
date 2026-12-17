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

/* Variation 2: the guide (computer) and the "you are here" bar (phone) follow the scroll. */
(() => {
  const d = document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  const guide = $('.guide'), here = $('.here'), hdr = $('#hdr'), hero = $('.hero'), end = $('#cta');
  if (!guide || !here) return;
  const ids = $$('.guide a').map(a => a.getAttribute('href').slice(1)), secs = ids.map(i => d.getElementById(i));
  const labels = $$('.guide a span').map(s => s.textContent);
  const hb = $('.hb'), cur = $('.hb b'), hl = $$('.hl a');
  const setH = () => { if (hdr) d.documentElement.style.setProperty('--hh', Math.round(hdr.getBoundingClientRect().height) + 'px'); };
  setH(); addEventListener('resize', setH);
  const openList = on => { here.classList.toggle('open', on); hb.setAttribute('aria-expanded', on); };
  hb.addEventListener('click', e => { e.stopPropagation(); openList(!here.classList.contains('open')); });
  hl.forEach(a => a.addEventListener('click', () => openList(false)));
  d.addEventListener('click', e => { if (!here.contains(e.target)) openList(false); });
  let k0 = -2, ticking = false;
  const upd = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    const show = y > (hero ? hero.offsetHeight - 120 : 400) && !(end && end.getBoundingClientRect().top < vh * .5);
    guide.classList.toggle('show', show); here.classList.toggle('show', show); if (!show) openList(false);
    let k = -1; const probe = y + vh * .35;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top + y <= probe) k = i; });
    if (k !== k0) {
      k0 = k;
      $$('.guide a').forEach((a, i) => a.classList.toggle('on', i === k)); hl.forEach((a, i) => a.classList.toggle('on', i === k));
      cur.textContent = labels[Math.max(k, 0)];
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
  addEventListener('load', upd); upd();
})();
