// POST /api/track — anonymous visit statistics (see track.js and admin/supabase/site_visits.sql)
//
// { t: 'view', id, vid, sid, path, title, lang, ref, utmSource, utmMedium, utmCampaign, screen }
// { t: 'ping', id, dur, scroll }
//
// Adds the visitor's approximate country / region / city from Vercel's geo
// headers and the device / browser / OS from the User-Agent, then calls the
// insert/update-only Supabase functions with the public anon key. The IP
// address is never stored.

const { BOT, UUID, device, browser, os, str, geo, rpc } = require('./_lib');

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
        ...geo(req),
        device: device(ua), browser: browser(ua), os: os(ua),
        screen: str(b.screen, 20),
      },
    });
    return done(r.ok ? 204 : 502);
  } catch (_) {
    return done(502);
  }
};
