// GET /api/download?os=windows|mac-arm64|mac-x64
//
// The installers are assets of the latest published release of the private
// app repository. This function looks the asset up with a read-only token
// and redirects the visitor to GitHub's short-lived signed download URL, so
// the repository stays private and the token never reaches the browser.
//
// Every download is also logged (admin/supabase/site_downloads.sql): which
// installer and version, approximate country / city (Vercel geo headers — the
// IP itself is not stored), device / browser, and the visitor / session ids
// that track.js appends to the link, so the admin console can show where the
// downloader came from. Bots and admins' own browsers (&nt=1) are not logged.
//
// Vercel environment variable: GITHUB_TOKEN — a fine-grained token with
// "Contents: Read-only" access to idereee314/neuroreplay and nothing else.

const { BOT, UUID, device, browser, os: osName, str, geo, rpc } = require('./_lib');

const REPO = 'idereee314/neuroreplay';
const ASSETS = {
  windows: /^NeuroReplay-Setup-.+\.exe$/,
  'mac-arm64': /^NeuroReplay-.+-mac-arm64\.dmg$/,
  'mac-x64': /^NeuroReplay-.+-mac-x64\.dmg$/,
};

function fail(res, status, message) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(message);
}

// Records one download; waits at most 1.5 s so a slow database never delays it.
async function logDownload(req, os, result, version, asset) {
  const ua = String(req.headers['user-agent'] || '');
  const q = req.query || {};
  if (req.method !== 'GET' || !ua || BOT.test(ua) || q.nt === '1') return;
  const id = v => (UUID.test(String(v || '')) ? String(v) : '');
  let from = '';
  try { const r = new URL(String(req.headers.referer || '')); from = (r.pathname + r.search).slice(0, 300); } catch (_) {}
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 1500);
  try {
    await rpc('track_download', {
      p: {
        os, result, version: str(version, 40), asset: str(asset, 120),
        vid: id(q.vid), sid: id(q.sid), from, lang: str(q.lang, 10),
        ...geo(req), device: device(ua), browser: browser(ua), osName: osName(ua),
      },
    }, ctl.signal);
  } catch (_) { /* statistics must never break a download */ }
  clearTimeout(timer);
}

module.exports = async (req, res) => {
  const os = String(req.query.os || '');
  const pattern = ASSETS[os];
  if (!pattern) return fail(res, 400, 'Unknown platform');
  const token = process.env.GITHUB_TOKEN;
  if (!token) { await logDownload(req, os, 'not-configured'); return fail(res, 503, 'Downloads are not configured yet'); }

  const headers = {
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'neuroreplay-site',
  };
  try {
    const release = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { ...headers, Accept: 'application/vnd.github+json' },
    });
    if (!release.ok) { await logDownload(req, os, 'no-release'); return fail(res, 502, `No published release (${release.status})`); }
    const { assets = [], tag_name: tag = '' } = await release.json();
    const asset = assets.find(a => pattern.test(a.name));
    if (!asset) { await logDownload(req, os, 'no-asset', tag); return fail(res, 404, 'This installer is not available yet'); }

    // asking for the binary answers with a redirect to a signed URL that
    // expires after a few minutes — pass that redirect on, never the token
    const file = await fetch(asset.url, {
      headers: { ...headers, Accept: 'application/octet-stream' },
      redirect: 'manual',
    });
    const location = file.headers.get('location');
    if (!location) { await logDownload(req, os, 'no-link', tag, asset.name); return fail(res, 502, `Download link unavailable (${file.status})`); }
    await logDownload(req, os, 'ok', tag, asset.name);
    res.statusCode = 302;
    res.setHeader('Location', location);
    res.setHeader('Cache-Control', 'no-store');
    res.end();
  } catch (err) {
    await logDownload(req, os, 'error');
    fail(res, 502, 'GitHub is unreachable, please try again');
  }
};
