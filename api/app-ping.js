// POST /api/app-ping — anonymous usage statistics from the NeuroReplay desktop app
// (app repo: main/telemetry.js; table + RPC: admin/supabase/app_sessions.sql).
//
// Body: one app run — { id, device, version, os, …, license: {…}, counters: {…} }.
// Adds the approximate country / region / city from Vercel's geo headers (the
// IP address is not stored) and upserts the run through the app_ping() RPC.

const { UUID, geo, rpc } = require('./_lib');

const isoOrNull = v => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : null);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const done = code => { res.statusCode = code; res.end(); };
  if (req.method !== 'POST') return done(405);

  let b = req.body;
  if (Buffer.isBuffer(b)) b = b.toString('utf8');
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (_) { b = null; } }
  if (!b || typeof b !== 'object' || !UUID.test(String(b.id || ''))) return done(400);
  if (JSON.stringify(b).length > 8000) return done(413);

  const p = {
    ...b,
    startedAt: isoOrNull(b.startedAt), lastAt: isoOrNull(b.lastAt),
    license: b.license && typeof b.license === 'object' ? b.license : {},
    counters: b.counters && typeof b.counters === 'object' ? b.counters : {},
    ...geo(req),
  };
  try {
    const r = await rpc('app_ping', { p });
    if (r.ok) return done(204);
    // bad values (e.g. an unparsable number) → 400 so the app drops the record
    return done(r.status === 400 ? 400 : 502);
  } catch (_) {
    return done(502);
  }
};
