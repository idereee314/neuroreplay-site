// POST /api/app-ping — anonymous usage statistics from the NeuroReplay desktop app
// (app repo: main/telemetry.js; table + RPC: admin/supabase/app_sessions.sql).
//
// Body: one app run — { id, device, version, os, …, license: {…}, counters: {…} }.
// Adds the approximate country / region / city from Vercel's geo headers (the
// IP address is not stored) and upserts the run through the app_ping() RPC.

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://emopxwgbxwibchyiklpw.supabase.co';
const SUPABASE_ANON = process.env.SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVtb3B4d2dieHdpYmNoeWlrbHB3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4MzA2NzIsImV4cCI6MjA5NTQwNjY3Mn0.NewSLFAHdKLk9p-leBVeRsOgP6LAWZao5aaurbm1JK8';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const header = (req, name) => {
  const v = req.headers[name];
  if (!v) return '';
  try { return decodeURIComponent(String(v)); } catch (_) { return String(v); }
};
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
    country: header(req, 'x-vercel-ip-country').slice(0, 2),
    region: header(req, 'x-vercel-ip-country-region').slice(0, 80),
    city: header(req, 'x-vercel-ip-city').slice(0, 80),
  };
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/app_ping`, {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p }),
    });
    if (r.ok) return done(204);
    // bad values (e.g. an unparsable number) → 400 so the app drops the record
    return done(r.status === 400 ? 400 : 502);
  } catch (_) {
    return done(502);
  }
};
