/* Anonymous visit statistics — no cookies, no third parties, no IP stored.
   Sends one "view" per page and a heartbeat with the time the page was
   actually visible (a hidden tab doesn't count) to /api/track.
   Admins' own browsers are skipped (the admin console sets nr.notrack). */
(function () {
  'use strict';
  var h = location.hostname;
  if (location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || /\.local$/.test(h)) return;
  if (/bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent || '')) return;

  function store(s, k, make) {
    try {
      var v = s.getItem(k);
      if (!v) { v = make(); s.setItem(k, v); }
      return v;
    } catch (e) { return make(); }
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }
  var noTrack = false;
  try { noTrack = localStorage.getItem('nr.notrack') === '1'; } catch (e) {}
  var vid = noTrack ? '' : store(window.localStorage, 'nr.vid', uuid);
  var sid = noTrack ? '' : store(window.sessionStorage, 'nr.sid', uuid);

  // Installer links (/api/download): add this visit's ids so the download can
  // be matched to where the visitor came from — or nt=1 for an admin browser.
  function tagDownload(e) {
    var a = e.target && e.target.closest && e.target.closest('a[href*="/api/download"]');
    if (!a) return;
    try {
      var u = new URL(a.href, location.href);
      if (noTrack) u.searchParams.set('nt', '1');
      else { u.searchParams.set('vid', vid); u.searchParams.set('sid', sid); }
      u.searchParams.set('lang', (document.documentElement.getAttribute('lang') || '').slice(0, 10));
      a.href = u.toString();
    } catch (err) {}
  }
  ['click', 'auxclick', 'contextmenu'].forEach(function (t) { document.addEventListener(t, tagDownload, true); });

  if (noTrack) return;

  var URL_ = '/api/track';
  var id = uuid();

  function send(body, beacon) {
    var json = JSON.stringify(body);
    try {
      if (beacon && navigator.sendBeacon) {
        if (navigator.sendBeacon(URL_, new Blob([json], { type: 'application/json' }))) return;
      }
      fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: json, keepalive: true }).catch(function () {});
    } catch (e) {}
  }

  // where the visitor came from: only an outside site counts as a referrer
  var ref = '';
  try {
    if (document.referrer && new URL(document.referrer).host !== location.host) ref = document.referrer;
  } catch (e) {}
  var q = new URLSearchParams(location.search);
  // the query string (e.g. ?lang=mn, utm_*) is kept; long ad click ids are not
  function cleanQuery() {
    var c = new URLSearchParams(location.search);
    ['fbclid', 'gclid', 'msclkid', 'yclid', 'igshid'].forEach(function (k) { c.delete(k); });
    var str = c.toString();
    return str ? '?' + str : '';
  }

  send({
    t: 'view', id: id, vid: vid, sid: sid,
    path: (location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/') + cleanQuery(),
    title: document.title,
    lang: (document.documentElement.getAttribute('lang') || '').slice(0, 10),
    ref: ref,
    utmSource: q.get('utm_source') || q.get('ref') || (q.get('fbclid') ? 'facebook' : q.get('gclid') ? 'google-ads' : ''),
    utmMedium: q.get('utm_medium') || '',
    utmCampaign: q.get('utm_campaign') || '',
    screen: (screen.width || 0) + 'x' + (screen.height || 0)
  });

  // visible time + deepest scroll
  var visibleMs = 0, since = document.visibilityState === 'visible' ? Date.now() : 0;
  var maxScroll = 0, lastSent = -1;
  function seconds() { return Math.round((visibleMs + (since ? Date.now() - since : 0)) / 1000); }
  function scrollPct() {
    var d = document.documentElement, max = Math.max(1, d.scrollHeight - innerHeight);
    maxScroll = Math.max(maxScroll, Math.min(100, Math.round(((scrollY || d.scrollTop) / max) * 100)));
  }
  function ping(beacon) {
    var s = seconds();
    if (s === lastSent) return;
    lastSent = s;
    send({ t: 'ping', id: id, dur: s, scroll: maxScroll }, beacon);
  }
  addEventListener('scroll', scrollPct, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') { if (!since) since = Date.now(); }
    else { if (since) { visibleMs += Date.now() - since; since = 0; } ping(true); }
  });
  addEventListener('pagehide', function () { ping(true); });
  // heartbeat while the page is open: 15 s for the first 2 minutes, then every 30 s
  var n = 0;
  (function beat() {
    setTimeout(function () { n++; if (since) ping(false); beat(); }, n < 8 ? 15000 : 30000);
  })();
})();
