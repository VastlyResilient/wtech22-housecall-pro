// ChatGPT Ads: counts ONE "Heat Pump Estimate Lead" when Housecall Pro confirms a booking.
// Housecall Pro's pop-up has no "booked" callback. Its only success signal is the Booking Redirect: after a successful
// booking it sends the visitor to /booking-confirmed/. This file makes sure nothing else can count:
//   - opening the pop-up, clicking buttons or a failed submission never reach /booking-confirmed/ through Housecall Pro;
//   - a direct visit, a refresh or the Back button finds no one-time marker, so nothing is sent;
//   - a booking by someone who never opened the heat pump page in this visit is not a heat pump lead, so nothing is sent.
// The markers live in this browser tab only (sessionStorage). No names, no form contents.
(function () {
  var S;
  try { S = window.sessionStorage; S.setItem('wt_probe', '1'); S.removeItem('wt_probe'); } catch (e) { return; }
  var HP = 'wt_hp', START = 'wt_bk_start', OK = 'wt_bk_ok';
  var HCP = /^https:\/\/([a-z0-9-]+\.)*housecallpro\.com$/;
  var path = location.pathname.replace(/index\.html$/, '');
  var num = function (k) { return +S.getItem(k) || 0; };

  // 1. The visitor opened the heat pump page during this visit.
  if (/\/heat-pumps\/?$/.test(path)) S.setItem(HP, String(Date.now()));

  // 2. The visitor opened the booking pop-up (or was sent to Housecall Pro's own booking page).
  var started = function () { S.setItem(START, String(Date.now())); };
  if (/[?&]booking(=|&|$)/.test(location.search)) started();
  var open = window.wtBook;
  if (typeof open === 'function' && !open.wtLead) {
    var wrapped = function () { started(); return open.apply(this, arguments); };
    wrapped.wtLead = true; window.wtBook = wrapped;
  }

  // 3. Housecall Pro says the booking succeeded: its pop-up posts "hcp:redirect" just before it moves the visitor on.
  window.addEventListener('message', function (e) {
    if (!HCP.test(e.origin || '')) return;
    var m = e.data;
    if (m && m.type === 'hcp:redirect' && typeof m.url === 'string') S.setItem(OK, String(Date.now()));
  });

  // 4. On the confirmation page: send the lead once, only for a booking Housecall Pro just confirmed.
  if (/\/booking-confirmed\/?$/.test(path)) {
    var now = Date.now(), ok = num(OK), st = num(START), hp = num(HP);
    S.removeItem(OK); S.removeItem(START); // one-time markers: a refresh or a second visit finds nothing
    var ref = ''; try { ref = new URL(document.referrer).origin; } catch (e) {}
    var confirmed = (ok && now - ok < 10 * 60e3) || (HCP.test(ref) && st && now - st < 3 * 3600e3);
    var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (nav && nav.type !== 'navigate') confirmed = false;
    if (confirmed && hp && typeof window.oaiq === 'function') window.oaiq('measure', 'lead_created', { type: 'customer_action' });
  }
})();
