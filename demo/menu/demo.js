/* Menu + shorter landing page demo (test copy only). */
(() => {
  const d = document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];

  // desktop dropdowns (Services, More): open on hover or click, close on outside click / Escape
  const dds = $$('.pill .dd');
  const close = except => dds.forEach(x => { if (x !== except) { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); } });
  dds.forEach(dd => {
    const b = dd.firstElementChild; let t, hovAt = 0;
    const open = () => { clearTimeout(t); close(dd); dd.classList.add('open'); b.setAttribute('aria-expanded', 'true'); };
    // a click just after the pointer opened it keeps it open (otherwise hover-then-click would close it)
    b.addEventListener('click', e => { e.stopPropagation(); dd.classList.contains('open') && performance.now() - hovAt > 600 ? close() : open(); });
    dd.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches && !dd.classList.contains('open')) { hovAt = performance.now(); open(); } });
    dd.addEventListener('mouseleave', () => { t = setTimeout(() => close(), 180); });
    dd.querySelectorAll('a').forEach(a => a.addEventListener('click', () => close()));
  });
  d.addEventListener('click', () => close());
  d.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  // phone menu: tapping a link to a section on this page closes the menu first
  $$('.mlist a[href^="#"]').forEach(a => a.addEventListener('click', () => { const k = $('.kebab'); if (d.body.classList.contains('mopen') && k) k.click(); }));

  // "On this page" bar
  const bar = $('.jump'), hero = $('.hero'), hdr = $('#hdr');
  if (!bar) return;
  const links = $$('.jin a'), secs = links.map(a => $(a.getAttribute('href')));
  const setH = () => { if (hdr) d.documentElement.style.setProperty('--hh', Math.round(hdr.getBoundingClientRect().height) + 'px'); };
  setH(); addEventListener('resize', setH);
  let cur = -1, ticking = false;
  const upd = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    const end = $('#cta'); bar.classList.toggle('show', y > (hero ? hero.offsetHeight - 120 : 400) && !(end && end.getBoundingClientRect().top < vh * .5));
    let k = -1; const probe = y + vh * .35;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top + y <= probe) k = i; });
    if (k !== cur) {
      cur = k; links.forEach((a, i) => a.classList.toggle('on', i === k));
      const a = links[k]; if (a && getComputedStyle(bar.firstElementChild).overflowX === 'auto') { const r = bar.firstElementChild; r.scrollTo({ left: a.offsetLeft - (r.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' }); }
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
  addEventListener('load', upd); upd();
})();
