// GET /api/download?os=windows|mac-arm64|mac-x64   → redirect to the installer
// GET /api/download?info=1                          → { version, size: { windows, … } }
//
// The installers are assets of the latest release of the public
// idereee314/neuroreplay-releases repo (the app's CI publishes there; the
// source repo stays private). The release is looked up through the GitHub API
// — cached for 5 minutes per instance — and the visitor is redirected to the
// asset's permanent public download URL.
//
// Every download is also logged (admin/supabase/site_downloads.sql): which
// installer and version, approximate country / city (Vercel geo headers — the
// IP itself is not stored), device / browser, and the visitor / session ids
// that track.js appends to the link, so the admin console can show where the
// downloader came from. Bots and admins' own browsers (&nt=1) are not logged.
//
// Optional Vercel environment variable GITHUB_TOKEN raises the GitHub API rate
// limit (any token works; without one, or if it is rejected, the lookup is
// made anonymously).

const { BOT, UUID, device, browser, os: osName, str, geo, rpc } = require('./_lib');

const REPO = 'idereee314/neuroreplay-releases';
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

// latest release, cached so a burst of clicks makes one GitHub API call
let cache = null;   // { at, release }
async function latestRelease() {
  if (cache && Date.now() - cache.at < 5 * 60 * 1000) return cache.release;
  const url = `https://api.github.com/repos/${REPO}/releases/latest`;
  const base = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'neuroreplay-site' };
  const token = process.env.GITHUB_TOKEN;
  let r = token ? await fetch(url, { headers: { ...base, Authorization: `Bearer ${token}` } }) : null;
  if (!r || !r.ok) r = await fetch(url, { headers: base });
  if (!r.ok) {
    if (cache) return cache.release;   // GitHub hiccup or rate limit: keep serving the last known release
    const e = new Error('release ' + r.status); e.status = r.status; throw e;
  }
  const release = await r.json();
  cache = { at: Date.now(), release };
  return release;
}

module.exports = async (req, res) => {
  const q = req.query || {};
  if (q.info) {
    try {
      const { tag_name: tag = '', assets = [] } = await latestRelease();
      const size = {};
      Object.entries(ASSETS).forEach(([k, re]) => { const a = assets.find(x => re.test(x.name)); if (a) size[k] = a.size; });
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=3600');
      return res.end(JSON.stringify({ version: tag.replace(/^v/, ''), size }));
    } catch (_) { return fail(res, 502, 'GitHub is unreachable'); }
  }

  const os = String(q.os || '');
  const pattern = ASSETS[os];
  if (!pattern) return fail(res, 400, 'Unknown platform');
  let release;
  try { release = await latestRelease(); } catch (err) {
    await logDownload(req, os, err.status ? 'no-release' : 'error');
    return fail(res, 502, err.status ? `No published release (${err.status})` : 'GitHub is unreachable, please try again');
  }
  const { assets = [], tag_name: tag = '' } = release;
  const asset = assets.find(a => pattern.test(a.name));
  if (!asset) { await logDownload(req, os, 'no-asset', tag); return fail(res, 404, 'This installer is not available yet'); }
  await logDownload(req, os, 'ok', tag, asset.name);
  res.statusCode = 302;
  res.setHeader('Location', asset.browser_download_url);
  res.setHeader('Cache-Control', 'no-store');
  res.end();
};
