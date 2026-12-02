// POST /api/track — anonymous visit statistics (see track.js and admin/supabase/site_visits.sql)
//
// { t: 'view', id, vid, sid, path, title, lang, ref, utmSource, utmMedium, utmCampaign, screen }
// { t: 'ping', id, dur, scroll }
//
// Adds the visitor's approximate country / region / city from Vercel's geo
// headers and the device / browser / OS from the User-Agent, then calls the
// insert/update-only Supabase functions with the public anon key. The IP
// address is never stored.

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://emopxwgbxwibchyiklpw.supabase.co';
const SUPABASE_ANON = process.env.SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVtb3B4d2dieHdpYmNoeWlrbHB3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4MzA2NzIsImV4cCI6MjA5NTQwNjY3Mn0.NewSLFAHdKLk9p-leBVeRsOgP6LAWZao5aaurbm1JK8';

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|monitor|curl|wget|python|axios|node-fetch|vercel/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function device(ua) {
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return 'tablet';
  if (/Mobi|iPhone|iPod|Android|IEMobile|Opera Mini/i.test(ua)) return 'mobile';
  return 'desktop';
}
function browser(ua) {
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'Facebook app';
  if (/Instagram/i.test(ua)) return 'Instagram app';
  if (/Edg(e|A|iOS)?\//i.test(ua)) return 'Edge';
  if (/OPR\/|Opera/i.test(ua)) return 'Opera';
  if (/SamsungBrowser/i.test(ua)) return 'Samsung Internet';
  if (/YaBrowser/i.test(ua)) return 'Yandex';
  if (/Firefox|FxiOS/i.test(ua)) return 'Firefox';
  if (/Chrome|CriOS|Chromium/i.test(ua)) return 'Chrome';
  if (/Safari/i.test(ua)) return 'Safari';
  return 'Other';
}
function os(ua) {
  if (/Windows/i.test(ua)) return 'Windows';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
  if (/Android/i.test(ua)) return 'Android';
  if (/CrOS/i.test(ua)) return 'ChromeOS';
  if (/Mac OS X|Macintosh/i.test(ua)) return 'macOS';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Other';
}
const header = (req, name) => {
  const v = req.headers[name];
  if (!v) return '';
  try { return decodeURIComponent(String(v)); } catch (_) { return String(v); }
};
const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');

function rpc(fn, body) {
  return fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const done = code => { res.statusCode = code; res.end(); };
  if (req.method !== 'POST') return done(405);

  const ua = String(req.headers['user-agent'] || '');
  if (!ua || BOT.test(ua)) return done(204);

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (_) { b = null; } }
  if (Buffer.isBuffer(b)) { try { b = JSON.parse(b.toString('utf8')); } catch (_) { b = null; } }
  if (!b || typeof b !== 'object' || !UUID.test(String(b.id || ''))) return done(400);

  try {
    if (b.t === 'ping') {
      const r = await rpc('track_ping', {
        p_id: b.id,
        p_dur: Math.max(0, Math.min(21600, Math.round(Number(b.dur) || 0))),
        p_scroll: Math.max(0, Math.min(100, Math.round(Number(b.scroll) || 0))),
      });
      return done(r.ok ? 204 : 502);
    }
    if (b.t !== 'view') return done(400);

    let refHost = '';
    const ref = str(b.ref, 500);
    if (ref) { try { refHost = new URL(ref).hostname.replace(/^www\./, ''); } catch (_) {} }

    const r = await rpc('track_view', {
      p: {
        id: b.id,
        vid: str(b.vid, 64), sid: str(b.sid, 64),
        path: str(b.path, 300) || '/', title: str(b.title, 200), lang: str(b.lang, 10),
        ref, refHost,
        utmSource: str(b.utmSource, 100), utmMedium: str(b.utmMedium, 100), utmCampaign: str(b.utmCampaign, 100),
        country: header(req, 'x-vercel-ip-country').slice(0, 2),
        region: header(req, 'x-vercel-ip-country-region').slice(0, 80),
        city: header(req, 'x-vercel-ip-city').slice(0, 80),
        device: device(ua), browser: browser(ua), os: os(ua),
        screen: str(b.screen, 20),
      },
    });
    return done(r.ok ? 204 : 502);
  } catch (_) {
    return done(502);
  }
};
