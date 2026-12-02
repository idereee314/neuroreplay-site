# NeuroReplay — Demo / order site

Production-ready landing + demo-request site for **NeuroReplay**, a Windows / macOS
desktop app for multi-camera instant replay & video review (sports, combat
sports, coaching, competitions, VR training).

No build step, no dependencies to install. Four languages — **MN / EN / RU / UZ** (default
Mongolian), light minimal design, accessible, responsive, works offline once loaded.

## Project structure

```
neuroreplay-site/
├── index.html        # public marketing / demo-request page (markup only)
├── styles.css        # all site styles (split out of index.html)
├── help.html         # full user guide
├── competition.html  # short competition-day guide (operators + head referee, no Analyze)
├── app.js            # index.html behaviour: form, nav, reveal, layout
├── i18n.js           # shared language registry, switcher and copy swapping (all pages)
├── site-i18n.js      # translations for index.html (languages not written inline)
├── help-i18n.js      # translations for help.html
├── competition-i18n.js # translations for competition.html
├── track.js          # anonymous visit statistics (all public pages) → /api/track
├── api/track.js      # Vercel function: adds geo + device, writes to Supabase site_visits
├── api/app-ping.js   # Vercel function: desktop-app usage statistics → Supabase app_sessions
├── api/download.js   # Vercel function: installer download (private GitHub release) + logs it → site_downloads
├── api/_lib.js       # shared helpers for the functions (not an endpoint)
├── assets/           # logo, favicons, OG image, flags/ (language switcher)
├── robots.txt        # allows the site, disallows /admin/
├── vercel.json       # Vercel: clean URLs, no trailing slash
├── .github/workflows/supabase-keepalive.yml   # pings Supabase every 3 days
└── admin/            # INTERNAL license keygen — NOT linked from the public site
    ├── index.html    # Supabase-auth login + .lic / license-key generator + demo requests
    ├── assets/images/
    └── supabase/
        ├── demo_requests.sql   # table + RLS for the public demo form
        ├── keepalive.sql       # keepalive() RPC used by the GitHub workflow
        ├── site_visits.sql     # visit statistics table + track_view/track_ping RPCs
        ├── app_sessions.sql    # app usage table + app_ping RPC (one row per app run)
        ├── site_downloads.sql  # installer downloads table + track_download RPC
        └── functions/sign-license/index.ts   # edge function (deployed via Supabase CLI)
```

The public page (`index.html`) links `styles.css` + `i18n.js` + `site-i18n.js` + `app.js`;
the `NR_CONFIG` block stays inline in the `<head>` so business settings live in one obvious place.

## Languages

`i18n.js` holds the only list of languages (`LANGUAGES`: code, native name, short label, flag).
The switcher, the demo form's "preferred language" options, the page title/description and
language-dependent links (`data-i18n-href="…{lang}…"`, e.g. the PDF manual) are all built from it.

- Mongolian and English are written inline in the markup:
  `<span data-mn>…</span><span data-en>…</span>`.
- Other languages live in `site-i18n.js` / `help-i18n.js` / `competition-i18n.js` as
  `"English text": { ru: "…", uz: "…" }`. The key is the element's English text with tags
  stripped and whitespace collapsed; a missing translation falls back to English. Edit the
  English copy → update its key too.
- Messages that exist only in script (form validation, status) are in `app.js` → `MESSAGES`,
  same `{ key: { <code>: text } }` shape; markup opts in with `data-i18n="key"`.
- `?lang=ru` overrides the saved choice without storing it (used to render the PDF manuals).

**Adding a language:** add an entry to `LANGUAGES`, its flag to `assets/flags/`, and its column
to the translation tables and `MESSAGES`. No other code names a language.

### admin/ — license keygen (internal)

`admin/` is the license-generation tool, moved here so everything lives in one
repo. It is **not** linked from any public page, carries `noindex, nofollow`, and
is excluded from crawlers via `robots.txt`. Access is gated by Supabase login.
The Ed25519 **private signing key never lives in this repo** — it's a Supabase
secret (`NR_PRIVATE_KEY_B64`) used only by the `sign-license` edge function. The
`SUPABASE_ANON` key in `admin/index.html` is the public client key by design.
Local Supabase temp files (`supabase/.temp/`) are git-ignored. See
`admin/SETUP_GUIDE.md` and `admin/LICENSE_GENERATION_GUIDE.md`.

## Run locally

It's a static file — just open it, or serve it so relative links behave:

```bash
cd neuroreplay-site
# option A: open the file directly
start index.html            # Windows
# option B: serve it (any static server works)
python -m http.server 8080  # then visit http://localhost:8080
```

## Configure the demo / order form

The form submission target lives in a **config variable** near the top of
`index.html` — never inline a secret in this client-side file:

```html
<script>
  window.NR_CONFIG = {
    supabaseUrl: "https://<project>.supabase.co",   // demo requests are stored here
    supabaseAnonKey: "…",                           // public anon key (RLS: anon INSERT only)
    formEndpoint: "",                               // fallback POST endpoint, or "" for mailto
    contactEmail: "idereejj@gmail.com",  // used by the form + mailto fallback
    manualUrl: "help.html",                         // user-manual URL
    downloads: {                                    // installer URL per platform
      windows:  "…/releases/latest/download/NeuroReplay-Setup-Windows.exe",
      macArm:   "…/releases/latest/download/NeuroReplay-mac-arm64.dmg",
      macIntel: "…/releases/latest/download/NeuroReplay-mac-x64.dmg"
    },
    version: "1.1.0",                               // shown under the Download buttons
    fileSize: ""                                    // e.g. "140 MB"; "" hides it
  };
</script>
```

- **`formEndpoint` empty (`""`)** — the default. Submitting a *valid* form opens
  the visitor's email client pre-filled (honest mailto fallback; the site never
  pretends a submission succeeded when there is no backend).
- **Formspree** — set `formEndpoint: "https://formspree.io/f/xxxxxxxx"` with your
  own form ID (free at [formspree.io](https://formspree.io)). The form POSTs JSON
  with `Accept: application/json`, which Formspree accepts.
- **Custom API** — point `formEndpoint` at any endpoint that accepts a JSON
  `POST`. Payload keys: `fullname, organization, email, phone, usecase, cameras,
  preferred_language, plan, message, consent`.

The form validates every field, shows loading / success / validation / network-
error states, blocks duplicate identical submissions, and requires a privacy
consent checkbox.

## Before going live — fill in the real business info

- **Contact** — email, phone (+976 8555 1511) and Facebook (iderbat314) are set
  in the Direct-contact card and footer.
- **`manualUrl`** / footer **User manual** link — points to `help.html` (4-language
  guide; screenshots per language in `assets/help/{mn,en,ru,uz}/`, switched with
  `<img data-i18n-src="assets/help/{lang}/…">`; PDFs in `assets/NeuroReplay-User-Manual-{mn,en,ru,uz}.pdf`).
  `competition.html` is the short competition-day guide; its PDFs are
  `assets/NeuroReplay-Competition-Guide-{mn,en,ru,uz}.pdf`.
  Regenerate a PDF after editing the guide (Chrome, A4, no header/footer):
  `chrome --headless=new --no-pdf-header-footer --virtual-time-budget=6000 --print-to-pdf=assets/NeuroReplay-User-Manual-ru.pdf "http://localhost/…/help.html?lang=ru"`.
- **Downloads (`downloads`)** — Windows and Mac (Apple Silicon / Intel) installers
  are served from the **latest release** of the public
  [`idereee314/neuroreplay-releases`](https://github.com/idereee314/neuroreplay-releases)
  repo under fixed file names (`NeuroReplay-Setup-Windows.exe`,
  `NeuroReplay-mac-arm64.dmg`, `NeuroReplay-mac-x64.dmg`). Publishing a new release
  with the same asset names needs **no site change** — only bump `version`.
  An empty URL hides that button (Windows falls back to the demo form); the Mac
  "right-click → Open" hint appears only when a Mac link is set. The old single
  `downloadUrl` key still works as the Windows link.
- **System requirements / install guide** — `help.html#start` (minimum /
  recommended table: Windows 10/11 64-bit or macOS 12+, 4+ cores, 8 GB RAM, about
  2 GB per camera per hour) and `help.html#install` (Windows installer, Mac `.dmg`,
  uninstall). The Download card links to both. Keep these, `competition.html` and
  the PDFs in sync when the numbers change.
- **Demo requests → Supabase** — the public form saves each request to the
  Supabase table `demo_requests`, and admins read them in `/admin/` → **Захиалгууд**
  tab. **One-time setup:** open Supabase → SQL Editor and run
  `admin/supabase/demo_requests.sql` (creates the table + row-level security:
  anon can INSERT, logged-in admins can read/update). Until you run it, the
  form shows a network error and the admin list shows a "table not found" hint.
  If Supabase is unreachable the form falls back to `formEndpoint`, then to a
  `mailto:` link — it never fakes a submit.
- **Visitor statistics → Supabase** — `track.js` (on every public page) sends one
  page view plus a heartbeat with the visible time to `/api/track`, which adds the
  approximate country/region/city from Vercel's geo headers and the device/browser/OS
  from the User-Agent, then calls the `track_view` / `track_ping` RPCs. Admins see
  it in `/admin/` → **Зочид** (visitors, visits, page views, avg. time, on the site
  now, sources, countries, cities, pages, devices, recent visits). No cookies, no IP
  addresses; bots and the admin's own browser (`localStorage nr.notrack`) are skipped;
  localhost is never tracked. **One-time setup:** run `admin/supabase/site_visits.sql`
  in the SQL Editor.
- **Installer downloads → Supabase** — every download goes through
  `/api/download`, which logs it (installer, version, approximate location,
  device/browser, result) through the `track_download` RPC. `track.js` adds the
  visit's `vid`/`sid` to the link when it is clicked, so the admin console shows
  which visit — and which referring site — led to each download (`nt=1` instead in
  the admin's own browser, which is then not logged). Admins see it in `/admin/` →
  **Зочид** (downloads count, by installer / source / country / city, recent
  downloads; a visit's details list its downloads). **One-time setup:** run
  `admin/supabase/site_downloads.sql` in the SQL Editor.
- **App usage statistics → Supabase** — the desktop app (v1.1.2+, `main/telemetry.js`
  in the app repo) posts one record per run to `/api/app-ping` when the computer is
  online (runs that ended offline are queued and sent on the next launch). It holds
  the Machine ID, a license fingerprint (first 16 hex of sha256 of the license
  signature), version/OS and usage counters (recordings, recorded time, replays,
  tags, exports …); the function adds the approximate location. Admins see it in
  `/admin/` → **Програм**, grouped by license (how many computers each license runs
  on) and by computer, with every run. The console matches a license by computing
  the same fingerprint from `keygen_history.generated_key`. Users can turn it off in
  the app: License → Send anonymous usage statistics. **One-time setup:** run
  `admin/supabase/app_sessions.sql` in the SQL Editor.
- **Supabase keep-alive** — free-plan projects pause after 7 idle days.
  `.github/workflows/supabase-keepalive.yml` calls the `keepalive()` RPC every
  3 days (and on manual *Run workflow*). **One-time setup:** run
  `admin/supabase/keepalive.sql` in the SQL Editor. A failed ping fails the job,
  so GitHub emails you.
- **`formEndpoint`** — optional fallback POST endpoint if you don't use Supabase.
- **Pricing** — two packages: **licence only, 150,000 MNT ($40) per event day**
  (Competition licence, up to 4 cameras), and **webcam rental, +35,000 MNT ($10)
  per camera per day** on top of the licence (up to 6 USB webcams, on-site technical
  support during the event). The app has a single interface — the site never
  mentions other modes. Add-ons (Analyze module, extra cameras
  up to 8, multi-day package, training & setup) are listed below the cards as
  "on request" — fill in real add-on prices before accepting payment.
- **Terms of service** — footer has a placeholder; link the final document.
- **Screenshots** — the hero uses a clearly labelled interactive product mockup;
  swap in real product screenshots when available (keep stable dimensions).

## Deploy

The site is plain static files, so any static host works.

**Vercel** — import the repo, framework preset *Other*, no build command, output
directory `/`. `vercel.json` enables clean URLs (`/help` → `help.html`).

**GitHub Pages**

1. Push the repo:
   ```bash
   git init && git add . && git commit -m "NeuroReplay demo site"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```
2. GitHub → **Settings → Pages** → Source: `Deploy from a branch` →
   Branch `main` / `/ (root)` → Save.
3. Live at `https://<username>.github.io/<repo>/`.

## Notes

- Fonts load from Google Fonts (Archivo, IBM Plex Sans/Mono).
- No analytics, no tracking, no fabricated testimonials, logos or statistics.
- Respects `prefers-reduced-motion`; keyboard-navigable with visible focus.
- `.nojekyll` disables Jekyll processing on GitHub Pages.
```
