// Clickable demo of two new Website-menu features (2026-12-19): Page photos (furnace page first) and a video on a blog post.
// Nothing here is sent anywhere: a photo he picks stays in this browser tab, and "Publish" only plays the steps.
import { icon as baseIcon } from './js/icons.js';
const X = { video: '<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>', captions: '<rect width="18" height="14" x="3" y="5" rx="2"/><path d="M7 15h4M15 15h2M7 11h2M13 11h4"/>' };
const icon = (n, s = 18, c = '') => X[n] ? `<svg class="ic ${c}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${X[n]}</svg>` : baseIcon(n, s, c);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tick = () => `<svg class="w-tk" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const BASE = location.pathname.split('/demo/')[0], IMG = n => `${BASE}/img/m/${n}`;
const root = $('#root');

// ---------- the pages and their photo places (read from the furnace page as it is on the test copy) ----------
const PAGES = [
  { key: 'services', name: 'Services', n: 10, thumb: 'hp-pair-480.webp', note: 'Your current Service photos screen moves here' },
  { key: 'furnaces', name: 'Furnaces', n: 4, thumb: 'furnace-new-480.webp', live: true },
  { key: 'boilers', name: 'Boilers', n: 4, thumb: 'boiler-new-480.webp' },
  { key: 'heat-pumps', name: 'Heat Pumps', n: 5, thumb: 'hp-amstd-480.webp' },
  { key: 'water-heaters', name: 'Water Heaters', n: 3, thumb: 'water-heater-480.webp' },
  { key: 'ductwork-cleaning', name: 'Ductwork Cleaning', n: 3, thumb: 'ducts-newtown-480.webp' },
  { key: 'hvac-maintenance', name: 'HVAC Maintenance', n: 3, thumb: 'maint-480.webp' },
  { key: 'about-us', name: 'About', n: 3, thumb: 'van-front-480.webp' },
];
// i = which photo on the page (in reading order); ratio = the shape the page shows it in.
const SPOTS = [
  { i: 0, name: 'Top of the page', sub: 'Beside the title', ratio: 1, src: 'furnace-oil-hp-800.webp', cap: '' },
  { i: 1, name: 'Wide photo', sub: 'Under the title', ratio: 900 / 508, src: 'furnace-new-800.webp', cap: 'A new furnace with fresh duct connections' },
  { i: 2, name: 'Photo pair, left', sub: 'Beside the list of services', ratio: 1, src: 'furnace-oil-hp-800.webp', cap: 'An oil furnace paired with a heat pump' },
  { i: 3, name: 'Photo pair, right', sub: 'Beside the list of services', ratio: 3 / 4, src: 'handler-b-768.webp', cap: 'A vertical air handler with insulated duct connections' },
];
const mine = {}; // i -> { url, cap, published }

// ---------- a sheet (same markup as the dashboard's) ----------
function sheet(html) {
  const d = document.createElement('dialog'); d.className = 'w-sheet'; d.innerHTML = `<form method="dialog" class="w-sheet-in" novalidate>${html}</form>`; document.body.append(d);
  let res; const done = new Promise(z => res = z), close = v => { if (!d.open) return; d.classList.add('out'); setTimeout(() => { d.close(); d.remove(); res(v); }, 160); };
  d.addEventListener('cancel', e => { e.preventDefault(); close(null); });
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) { e.preventDefault(); close(null); } });
  $('form', d).onsubmit = e => e.preventDefault(); d.showModal(); return { el: d, close, done };
}
async function publishSteps(title, steps, doneText) {
  const s = sheet(`<h2>${title}</h2><ol class="pp-steps">${steps.map(t => `<li><i></i>${t}</li>`).join('')}</ol><p class="w-sh-p" data-end hidden></p><div class="w-sh-a" hidden data-a><button type="button" class="btn" data-x>Done</button></div>`);
  const li = $$('.pp-steps li', s.el);
  for (const l of li) { l.classList.add('on'); await wait(900); l.classList.remove('on'); l.classList.add('done'); }
  const e = $('[data-end]', s.el); e.innerHTML = doneText; e.hidden = false; $('[data-a]', s.el).hidden = false; $('[data-x]', s.el).focus();
  return s.done;
}

// ---------- screens ----------
function home() {
  const changed = Object.values(mine).filter(m => !m.published).length;
  root.innerHTML = `<div class="pg"><div class="pg-top"><div><h1 class="h">Your Website</h1><p class="sub">Post a guide, add a video, or change a photo. It shows on your website a minute or two after you publish.</p></div></div>
    <div class="w-acts"><a class="w-act" href="#/post">${icon('square-pen', 22)}<span><b>Write a blog post</b><small>Now with a video, a transcript and chapters</small></span>${icon('chevron-right', 18)}</a>
      <a class="w-act" href="#/photos">${icon('image', 22)}<span><b>Page photos<span class="px-new">NEW</span></b><small>${changed ? changed + ' waiting to be published' : 'The photos on Furnaces, Boilers, Services and your other pages'}</small></span>${icon('chevron-right', 18)}</a>
      <a class="w-act" href="#/photos" aria-disabled="true" onclick="return false" style="opacity:.6">${icon('image-plus', 22)}<span><b>Add gallery photos</b><small>Same as today</small></span>${icon('chevron-right', 18)}</a></div>
    <p class="say">${icon('info', 16)}<span><b>What is new in this demo:</b> Page photos (try the Furnaces page) and a video on a blog post (try "What a Seasonal HVAC Tune-Up Covers"). Everything else stays as it is today.</span></p></div>`;
}
function pages() {
  root.innerHTML = `<div class="pg"><a class="w-back" href="#/">${icon('arrow-left', 15)}Website</a><h1 class="h">Page photos</h1><p class="sub">Pick a page. You will see its photos, numbered in the order they appear on the page.</p>
    <div class="pp-list">${PAGES.map(p => `<a class="pp-row" ${p.live ? `href="#/photos/${p.key}"` : 'aria-disabled="true" title="In the demo only Furnaces opens"'}><img src="${IMG(p.thumb)}" alt=""><span><b>${p.name}</b><small>${p.note || p.n + ' photos'}${p.key === 'furnaces' && Object.keys(mine).length ? ' · changed' : ''}</small></span>${icon('chevron-right', 16)}</a>`).join('')}</div>
    <p class="say">${icon('info', 16)}<span>In the demo only <b>Furnaces</b> opens. The real version lists every page that has photos.</span></p></div>`;
}

let frameDoc = null;
function furnace() {
  const left = SPOTS.filter(s => mine[s.i] && !mine[s.i].published).length;
  const tile = s => { const m = mine[s.i]; return `<button type="button" class="pp-t" data-i="${s.i}" aria-label="Change photo ${s.i + 1}: ${esc(s.name)}">
      <span class="sv-im"><img src="${m ? m.url : IMG(s.src)}" alt="" draggable="false"><span class="pp-n">${s.i + 1}</span></span>${m && !m.published ? '<span class="w-chip warn">Not published yet</span>' : ''}
      <span class="sv-edit">${icon('pencil', 14)}Change</span><span class="sv-cap"><b>${esc(s.name)}</b><small>${esc(s.sub)}</small></span></button>`; };
  root.innerHTML = `<div class="pg"><a class="w-back" href="#/photos">${icon('arrow-left', 15)}Page photos</a>
    <div class="pg-top"><div><h1 class="h">Furnaces page photos</h1><p class="sub">Tap a photo to change it. The numbers match the page on the right.</p></div>
      <a class="btn quiet sm" href="${BASE}/furnaces/" target="_blank" rel="noopener">Open the Furnaces page${icon('external-link', 15)}</a></div>
    <div class="pp-tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-v="tiles">Photos</button><button type="button" role="tab" aria-selected="false" data-v="page">See them on the page</button></div>
    <div class="pp-wrap" data-view="tiles"><div class="pp-side"><div class="pp-tiles">${SPOTS.map(tile).join('')}</div>
      <p class="pp-shared">${icon('info', 16)}<span>The two cards at the bottom of the page ("Other ways we can help") show your Services page photos, so they change there. That keeps every service looking the same everywhere.</span></p></div>
      <div class="pp-phone"><div class="pp-phone-f"><iframe title="The Furnaces page, as a phone shows it" src="${BASE}/furnaces/" loading="lazy"></iframe></div><p>Your Furnaces page, the way a phone shows it</p></div></div>
    <div class="bv-bar" ${left ? '' : 'hidden'}><div><span><b>${left} photo${left > 1 ? 's' : ''} changed</b>, ready to publish</span><button type="button" class="btn" data-pub>Publish</button></div></div></div>`;
  $$('.pp-tabs button', root).forEach(b => b.onclick = () => { $$('.pp-tabs button', root).forEach(x => x.setAttribute('aria-selected', x === b)); $('.pp-wrap', root).dataset.view = b.dataset.v; });
  $('.pp-tiles', root).onclick = e => { const t = e.target.closest('.pp-t'); if (t) photoSheet(SPOTS[+t.dataset.i]); };
  const pub = $('[data-pub]', root); if (pub) pub.onclick = async () => {
    await publishSteps('Updating your Furnaces page', ['Checking each photo fits its place', 'Making phone and computer sizes', 'Putting them on the Furnaces page', 'Checking the page on a phone and a computer'],
      '<b>Done.</b> In the real dashboard your new photos would now be on wtech22.com/furnaces. <b>This is a demo, so nothing was published.</b>');
    Object.values(mine).forEach(m => m.published = true); furnace(); paintFrame(); };
  const f = $('iframe', root); f.addEventListener('load', () => { frameDoc = f.contentDocument; paintFrame(); });
}
/** Number the photos on the real page and show his changes in place (only in this tab). */
function paintFrame() {
  const d = frameDoc; if (!d) return; const main = d.querySelector('main'); if (!main) return;
  if (!d.getElementById('pp-style')) d.head.insertAdjacentHTML('beforeend', `<style id="pp-style">.pp-pin{position:absolute;left:10px;top:10px;z-index:30;width:30px;height:30px;border-radius:50%;background:#5143A6;color:#fff;display:grid;place-items:center;font:800 14px/1 Manrope,system-ui,sans-serif;box-shadow:0 0 0 3px #fff,0 4px 12px rgba(0,0,0,.3);cursor:pointer}.pp-ring{outline:3px solid #5143A6;outline-offset:-3px}</style>`);
  const pics = $$('picture', main);
  SPOTS.forEach(s => { const p = pics[s.i]; if (!p) return; const host = p.parentElement; if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    if (!host.querySelector('.pp-pin')) { const pin = d.createElement('span'); pin.className = 'pp-pin'; pin.textContent = s.i + 1; pin.title = 'Change this photo'; pin.onclick = e => { e.preventDefault(); e.stopPropagation(); photoSheet(s); }; host.append(pin); }
    const m = mine[s.i]; if (m) { p.querySelectorAll('source').forEach(x => x.remove()); const im = p.querySelector('img'); im.removeAttribute('srcset'); im.src = m.url; im.alt = m.cap; host.classList.toggle('pp-ring', !m.published); } });
}
function shape(s, url, label, ic, w) { return `<figure style="width:${w}"><span class="sv-im" style="aspect-ratio:${s.ratio}"><img src="${url}" alt="" draggable="false"></span><figcaption>${icon(ic, 14)}${label}</figcaption></figure>`; }
async function photoSheet(s) {
  const m = mine[s.i]; let url = m ? m.url : IMG(s.src);
  const sh = sheet(`<h2>Photo ${s.i + 1}: ${esc(s.name)}</h2><p class="w-sh-p">${esc(s.sub)} on your Furnaces page. A new photo is fitted to the same shape, so the page keeps its layout.</p>
    <div class="pp-prev">${shape(s, url, 'On a computer', 'monitor', '100%')}${shape(s, url, 'On a phone', 'smartphone', '78%')}</div>
    <p class="pp-fit" data-fit hidden>${tick()}<span>Fits. Checked on a small phone, a phone, a tablet and a computer.</span></p>
    <button type="button" class="btn quiet" data-pick style="width:100%;margin-top:14px">${icon('image-plus', 17)}${m ? 'Choose a different photo' : 'Choose a new photo'}</button><input type="file" accept="image/*" hidden data-file>
    <label class="w-l" for="pp-c">Description</label><textarea id="pp-c" class="w-in" rows="2" maxlength="300" style="height:auto;background-image:none;padding:11px 13px" placeholder="What does it show, and where? For example: A new Carrier gas furnace in a Trumbull basement">${esc(m ? m.cap : s.cap)}</textarea>
    <p class="bv-hint">${icon('info', 14)}<span>Google and screen readers read this. The photo itself is not sent anywhere in this demo.</span></p><p class="err" role="alert"></p>
    <div class="w-sh-a"><button type="button" class="btn quiet" data-x>Cancel</button><button type="submit" class="btn" data-save ${m ? '' : 'disabled'}>Save</button></div>`);
  const el = sh.el, cap = $('#pp-c', el), save = $('[data-save]', el), err = $('.err', el);
  $('[data-pick]', el).onclick = () => $('[data-file]', el).click();
  $('[data-file]', el).onchange = async e => { const f = e.target.files[0]; if (!f) return; if (!f.type.startsWith('image/')) { err.textContent = 'That is not a photo. Choose a JPG, PNG or HEIC photo.'; return; }
    url = URL.createObjectURL(f); $$('.pp-prev img', el).forEach(i => i.src = url); const fit = $('[data-fit]', el); fit.hidden = false; fit.classList.add('wait'); fit.lastChild.textContent = 'Checking it fits…'; await wait(700); fit.classList.remove('wait'); fit.lastChild.textContent = 'Fits. Checked on a small phone, a phone, a tablet and a computer.';
    if (!m) cap.value = ''; cap.focus(); save.disabled = false; err.textContent = ''; };
  cap.oninput = () => { err.textContent = ''; };
  $('form', el).onsubmit = e => { e.preventDefault(); if (save.disabled) return; const t = cap.value.replace(/\s+/g, ' ').trim(); if (!t) { err.textContent = 'Write a short description of the photo first. Google and screen readers use it.'; return cap.focus(); }
    mine[s.i] = { url, cap: t, published: false }; sh.close(true); };
  if (await sh.done) { furnace(); }
}

// ---------- a blog post with a video ----------
let V = null; // the video he added: { title, desc, chapters, cues, where }
const CUES = fetch(`${BASE}/demo/blog-video/index.html`).then(r => r.text()).then(h => JSON.parse(h.match(/<script type="application\/json" id="vx-data">([\s\S]*?)<\/script>/)[1]));
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
async function post() {
  root.innerHTML = `<div class="pg"><a class="w-back" href="#/">${icon('arrow-left', 15)}Website</a><h1 class="h">Edit a blog post</h1><p class="sub">Your post stays the same. Add a video and the dashboard does the rest.</p>
    <div class="bv-head"><img src="${IMG('blog-what-a-tune-up-covers-480.webp')}" alt=""><span><b>What a Seasonal HVAC Tune-Up Actually Covers</b><small>Maintenance · on your website since Dec 1</small></span></div>
    <section class="w-sec"><div class="w-sec-h"><h2>Video</h2><span>One video per post</span></div><div data-v></div></section></div>`;
  drawVideo();
}
function drawVideo() {
  const box = $('[data-v]', root);
  if (!V) { box.innerHTML = `<button type="button" class="bv-add" data-add><span class="bv-ic">${icon('video', 24)}</span><span><b>Add a video</b><small>From your phone or computer, up to 5 minutes. We make it play smoothly on phones, write the transcript and split it into chapters.</small></span></button>
      <p class="bv-hint">${icon('info', 14)}<span>In the demo this adds the sample tune-up video. Your own video would go through the same steps.</span></p>`;
    $('[data-add]', box).onclick = addVideo; return; }
  box.innerHTML = `<div class="bv-box"><div class="bv-vid"><video controls playsinline preload="metadata" poster="${BASE}/demo/blog-video/poster.webp" src="${BASE}/demo/blog-video/tune-up.mp4"></video></div><div class="bv-body">
      <label class="w-l" for="bv-t">Video title</label><input id="bv-t" class="w-in" maxlength="90" value="${esc(V.title)}">
      <label class="w-l" for="bv-d" style="margin-top:16px">Short description <small>Shows under the video. Two sentences at most.</small></label><textarea id="bv-d" class="w-in" rows="4" maxlength="240">${esc(V.desc)}</textarea>
      <p class="bv-hint">${icon('sparkles', 14)}<span>Written from what is said in the video. Change anything you like.</span></p>
      <div class="bv-grid"><div><p class="w-l" style="margin-top:18px">Chapters <small>Made from the pauses and topics. Rename them or change a time.</small></p>
        <ol class="bv-ch">${V.chapters.map((c, i) => `<li><input aria-label="Chapter ${i + 1} time" value="${fmt(c.start)}"><input aria-label="Chapter ${i + 1} name" value="${esc(c.title)}"></li>`).join('')}</ol></div>
        <div><p class="w-l" style="margin-top:18px">Transcript <small>Written from the sound. Tap any line to fix a word.</small></p>
        <div class="bv-tr">${V.cues.map(c => `<div><span>${fmt(c.start)}</span><p contenteditable="true" spellcheck="true">${esc(c.text)}</p></div>`).join('')}</div></div></div>
      <p class="w-l" style="margin-top:18px">Where it goes in the post</p>
      <div class="bv-where"><label><input type="radio" name="w" checked>Under "At a glance"</label><label><input type="radio" name="w">At the top, instead of the cover photo</label><label><input type="radio" name="w">At the end</label></div>
      <div class="bv-check"><h3>Check before you publish</h3><ul>
        <li>${tick()}<span>Plays on iPhone, Android and computers (made into a small file: 7 MB)</span></li>
        <li>${tick()}<span>Captions are on the video for people with the sound off</span></li>
        <li>${tick()}<span>The transcript is on the page, so Google can read every word</span></li>
        <li>${tick()}<span>Google is told it is a video, with its chapters, so it can show "Key moments"</span></li>
        <li>${tick()}<span>Tapping it opens a large player with the transcript beside it</span></li></ul>
        <a class="btn" href="${BASE}/demo/blog-video/" target="_blank" rel="noopener">${icon('external-link', 16)}See it on the post</a></div>
      <button type="button" class="w-quiet-d" data-rm style="margin-top:16px">${icon('x', 15)}Remove the video</button></div></div>
    <div class="bv-bar"><div><span><b>Video added</b>, ready to publish</span><button type="button" class="btn" data-pub>Publish</button></div></div>`;
  $('#bv-t', box).oninput = e => V.title = e.target.value; $('#bv-d', box).oninput = e => V.desc = e.target.value;
  $('[data-rm]', box).onclick = () => { V = null; drawVideo(); };
  $('[data-pub]', box).onclick = () => publishSteps('Publishing your post', ['Putting the video and captions on your website', 'Adding the transcript and chapters to the post', 'Telling Google about the video', 'Checking the post on a phone and a computer'],
    '<b>Done.</b> In the real dashboard the video would now be on the post. <b>This is a demo, so nothing was published.</b> <a href="' + BASE + '/demo/blog-video/" target="_blank" rel="noopener" style="color:var(--purple);font-weight:700">See how the post looks</a>');
}
async function addVideo() {
  const s = sheet(`<h2>Adding your video</h2><p class="w-sh-p">Keep this page open. It takes about a minute for each minute of video.</p>
    <ol class="pp-steps">${['Uploading', 'Making it play smoothly on phones', 'Writing the transcript from the sound', 'Splitting it into chapters', 'Writing a short description'].map(t => `<li><i></i>${t}</li>`).join('')}</ol>`);
  const data = await CUES;
  for (const l of $$('.pp-steps li', s.el)) { l.classList.add('on'); await wait(800); l.classList.remove('on'); l.classList.add('done'); }
  await wait(300); s.close(true); await s.done;
  V = { title: data.title, desc: data.description, chapters: data.chapters, cues: data.cues }; drawVideo();
  $('.bv-box', root).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

// ---------- routing ----------
function go() { const h = location.hash.replace(/^#\/?/, ''); frameDoc = null; window.scrollTo(0, 0);
  if (h === 'photos') pages(); else if (h === 'photos/furnaces') furnace(); else if (h === 'post') post(); else home(); }
addEventListener('hashchange', go); go();
