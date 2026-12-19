// Blog video: card on the page + Vimeo-style theater with transcript and chapters (demo, 2026-12-19).
(() => {
  const data = JSON.parse(document.getElementById('vx-data').textContent);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const I = {
    play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg>',
    vol: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4zM16 8.5a5 5 0 0 1 0 7l-1.2-1.2a3.3 3.3 0 0 0 0-4.6zM18.4 6a8.5 8.5 0 0 1 0 12l-1.2-1.2a6.8 6.8 0 0 0 0-9.6z"/></svg>',
    mute: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4zM16.3 9.2l1.2-1.2 2 2 2-2 1.2 1.2-2 2 2 2-1.2 1.2-2-2-2 2-1.2-1.2 2-2z"/></svg>',
    full: '<svg viewBox="0 0 24 24"><path d="M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    find: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  };
  const chapters = data.chapters;
  const chapterAt = t => { let c = chapters[0]; for (const x of chapters) if (t >= x.start) c = x; return c; };

  let vt, video, opener, built = false, userScrollAt = 0, idleT = 0;
  function build() {
    built = true;
    vt = document.createElement('div'); vt.className = 'vt'; vt.setAttribute('role', 'dialog'); vt.setAttribute('aria-modal', 'true'); vt.setAttribute('aria-label', data.title); vt.hidden = true;
    vt.innerHTML = `<div class="vt-top"><img src="${data.logo}" alt="wtech22"><span class="sp"></span><button class="vt-x" type="button" aria-label="Close video">${I.x}</button></div>
      <div class="vt-main"><div class="vt-stage">
        <video playsinline preload="metadata" poster="${data.poster}"><source src="${data.src}" type="video/mp4"><track kind="captions" srclang="en" label="English" src="${data.vtt}"></video>
        <button class="vt-big" type="button" aria-label="Play"><span>${I.play}</span></button>
        <div class="vt-bar">
          <button class="vt-b" data-play type="button" aria-label="Play">${I.play}</button>
          <span class="vt-time"><span data-cur>0:00</span> / ${fmt(data.duration)}</span>
          <div class="vt-prog" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="${Math.round(data.duration)}" aria-valuenow="0">
            <div class="vt-rail"><div class="vt-fill"></div></div>${chapters.slice(1).map(c => `<i class="vt-mark" style="left:${c.start / data.duration * 100}%"></i>`).join('')}<div class="vt-tip"></div></div>
          <button class="vt-b" data-cc type="button" aria-label="Captions" aria-pressed="false">CC</button>
          <button class="vt-b" data-speed type="button" aria-label="Playback speed">1×</button>
          <button class="vt-b vt-hide-s" data-mute type="button" aria-label="Mute">${I.vol}</button>
          <button class="vt-b" data-full type="button" aria-label="Full screen">${I.full}</button>
        </div></div>
        <div class="vt-info"><h2>${esc(data.title)}</h2><p class="vt-meta">${fmt(data.duration)} · wtech22 Heating and Cooling</p><p class="vt-desc">${esc(data.description)}</p>
          <div class="vt-acts"><a class="p" href="${data.book}">Book a tune-up</a><a class="s" href="tel:+14754224628">Call (475) 422-4628</a></div></div></div>
      <aside class="vt-side"><div class="vt-tabs" role="tablist"><button class="vt-tab" role="tab" type="button" aria-selected="true" data-tab="tr">Transcript</button><button class="vt-tab" role="tab" type="button" aria-selected="false" data-tab="ch">Chapters</button></div>
        <label class="vt-find">${I.find}<input type="search" placeholder="Search the transcript" aria-label="Search the transcript"></label>
        <div class="vt-pane" data-pane="tr">${data.cues.map((c, i) => `<button class="vt-line" type="button" data-i="${i}" data-t="${c.start}"><span class="ts">${fmt(c.start)}</span><span class="tx">${esc(c.text)}</span></button>`).join('')}<p class="vt-empty" hidden>No line has those words.</p></div>
        <div class="vt-pane" data-pane="ch" hidden>${chapters.map((c, i) => `<button class="vt-chap" type="button" data-i="${i}" data-t="${c.start}"><img src="${c.thumb}" alt="" loading="lazy"><span>${esc(c.title)}<small>${fmt(c.start)}</small></span></button>`).join('')}</div></aside>`;
    document.body.append(vt);
    video = $('video', vt);
    const stage = $('.vt-stage', vt), fill = $('.vt-fill', vt), cur = $('[data-cur]', vt), prog = $('.vt-prog', vt), tip = $('.vt-tip', vt);
    const playB = $('[data-play]', vt), lines = $$('.vt-line', vt), chaps = $$('.vt-chap', vt), trPane = $('[data-pane=tr]', vt);
    const toggle = () => video.paused ? video.play() : video.pause();
    $('.vt-big', vt).onclick = toggle; playB.onclick = toggle;
    video.addEventListener('click', toggle);
    video.addEventListener('play', () => { stage.classList.add('playing'); playB.innerHTML = I.pause; playB.setAttribute('aria-label', 'Pause'); poke(); });
    video.addEventListener('pause', () => { stage.classList.remove('playing', 'idle'); playB.innerHTML = I.play; playB.setAttribute('aria-label', 'Play'); });
    let lastLine = -1, lastChap = -1;
    const sync = () => {
      const t = video.currentTime; fill.style.transform = `scaleX(${Math.min(1, t / data.duration)})`; cur.textContent = fmt(t); prog.setAttribute('aria-valuenow', Math.round(t));
      let li = -1; data.cues.forEach((c, i) => { if (t >= c.start - .05) li = i; });
      if (li !== lastLine) { lines[lastLine]?.classList.remove('now'); lines[li]?.classList.add('now'); lastLine = li;
        if (li >= 0 && Date.now() - userScrollAt > 3000 && !trPane.hidden) { const el = lines[li], top = el.offsetTop - trPane.clientHeight * .3; trPane.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } }
      const ci = chapters.indexOf(chapterAt(t)); if (ci !== lastChap) { chaps[lastChap]?.classList.remove('now'); chaps[ci]?.classList.add('now'); lastChap = ci; }
    };
    video.addEventListener('timeupdate', sync); video.addEventListener('seeked', sync);
    const tick = () => { if (!video.paused) sync(); if (!vt.hidden) requestAnimationFrame(tick); };
    video.addEventListener('play', () => requestAnimationFrame(tick));
    ['wheel', 'touchmove'].forEach(e => trPane.addEventListener(e, () => { userScrollAt = Date.now(); }, { passive: true }));
    // seek bar
    const at = e => { const r = prog.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * data.duration; };
    let drag = false;
    prog.addEventListener('pointerdown', e => { drag = true; prog.setPointerCapture(e.pointerId); seek(at(e)); });
    prog.addEventListener('pointermove', e => { const t = at(e), r = prog.getBoundingClientRect(); tip.textContent = fmt(t) + ' · ' + chapterAt(t).title; tip.style.left = (e.clientX - r.left) + 'px'; if (drag) seek(t); });
    prog.addEventListener('pointerup', () => { drag = false; });
    prog.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { seek(video.currentTime + 5); e.preventDefault(); } if (e.key === 'ArrowLeft') { seek(video.currentTime - 5); e.preventDefault(); } });
    // buttons
    const cc = $('[data-cc]', vt); cc.onclick = () => { const tr = video.textTracks[0], on = tr.mode !== 'showing'; tr.mode = on ? 'showing' : 'hidden'; cc.setAttribute('aria-pressed', on); };
    const speeds = [1, 1.25, 1.5, 2], sp = $('[data-speed]', vt); sp.onclick = () => { const n = speeds[(speeds.indexOf(video.playbackRate) + 1) % speeds.length]; video.playbackRate = n; sp.textContent = n + '×'; };
    const mu = $('[data-mute]', vt); mu.onclick = () => { video.muted = !video.muted; mu.innerHTML = video.muted ? I.mute : I.vol; mu.setAttribute('aria-label', video.muted ? 'Unmute' : 'Mute'); };
    $('[data-full]', vt).onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (stage.requestFullscreen) stage.requestFullscreen(); else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen(); };
    // transcript, chapters, tabs, search
    vt.addEventListener('click', e => { const b = e.target.closest('.vt-line,.vt-chap'); if (b) { seek(+b.dataset.t); video.play(); userScrollAt = 0; } });
    $$('.vt-tab', vt).forEach(tb => tb.onclick = () => { $$('.vt-tab', vt).forEach(x => x.setAttribute('aria-selected', x === tb)); $$('.vt-pane', vt).forEach(p => p.hidden = p.dataset.pane !== tb.dataset.tab); $('.vt-find', vt).hidden = tb.dataset.tab !== 'tr'; });
    const find = $('.vt-find input', vt);
    find.addEventListener('input', () => { const q = find.value.trim().toLowerCase(); let shown = 0;
      lines.forEach((l, i) => { const txt = data.cues[i].text, k = txt.toLowerCase().indexOf(q); const ok = !q || k >= 0; l.classList.toggle('hide', !ok); if (ok) shown++;
        $('.tx', l).innerHTML = q && k >= 0 ? esc(txt.slice(0, k)) + '<mark>' + esc(txt.slice(k, k + q.length)) + '</mark>' + esc(txt.slice(k + q.length)) : esc(txt); });
      $('.vt-empty', vt).hidden = shown > 0; userScrollAt = Date.now(); });
    $('.vt-desc', vt).onclick = e => e.currentTarget.classList.toggle('full');
    // close, keys, idle controls
    $('.vt-x', vt).onclick = () => history.state?.vt ? history.back() : close();
    vt.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); $('.vt-x', vt).click(); return; }
      if (e.key === 'Tab') { const f = $$('button:not([hidden]),input,[tabindex="0"]', vt).filter(x => x.offsetParent); const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); } }
      if (e.target.matches('input')) return;
      if (e.key === ' ' || e.key === 'k') { if (!e.target.matches('button')) { toggle(); e.preventDefault(); } }
      if (e.key === 'c') cc.click(); if (e.key === 'm') mu.click(); if (e.key === 'f') $('[data-full]', vt).click();
    });
    const poke = () => { stage.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => { if (!video.paused) stage.classList.add('idle'); }, 2500); };
    stage.addEventListener('pointermove', poke); stage.addEventListener('pointerdown', poke);
    window.addEventListener('popstate', () => { if (!vt.hidden) close(true); });
  }
  const seek = t => { video.currentTime = Math.min(data.duration - .1, Math.max(0, t)); };
  function open(t = 0, from) {
    if (!built) build();
    opener = from || document.activeElement;
    vt.hidden = false; document.documentElement.classList.add('vt-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => vt.classList.add('on')));
    history.pushState({ vt: 1 }, '');
    if (t) seek(t);
    video.play().catch(() => {}); // a browser that blocks sound until a tap shows the big play button instead
    $('.vt-x', vt).focus({ preventScroll: true });
  }
  function close() {
    video.pause(); vt.classList.remove('on'); document.documentElement.classList.remove('vt-lock');
    setTimeout(() => { vt.hidden = true; }, 300);
    opener?.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-vx-open]'); if (!b) return;
    e.preventDefault(); open(+b.dataset.vxOpen || 0, b);
  });
})();
