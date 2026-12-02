-- NeuroReplay — app usage statistics (one row per app run)
-- Run this once in Supabase → SQL Editor.
--
-- The desktop app (main/telemetry.js) posts each run to /api/app-ping on the
-- website when the computer is online; runs that ended offline are sent on the
-- next launch. /api/app-ping adds the approximate location from Vercel's geo
-- headers (the IP address itself is not stored) and calls app_ping() below
-- with the anon key. Logged-in admins read the rows in /admin/ (Програм tab).
--
-- device_id  = the Machine ID shown in the app's license window
-- license_id = first 16 hex chars of sha256(license signature); the admin
--              console computes the same id from keygen_history.generated_key

create table if not exists public.app_sessions (
  id                uuid primary key,              -- one app run
  received_at       timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  started_at        timestamptz,
  last_at           timestamptz,
  ended             boolean not null default false,
  device_id         text,
  version           text,
  os                text,
  os_version        text,
  arch              text,
  locale            text,
  tz                text,
  cpus              integer,
  ram_gb            integer,
  uptime_sec        integer not null default 0,
  license_type      text,                          -- lic | key | none
  license_id        text,
  license_event     text,
  license_start     text,
  license_end       text,
  license_valid     boolean,
  license_features  text,
  license_max_cams  integer,
  recordings        integer not null default 0,    -- camera takes
  rec_sec           integer not null default 0,    -- camera-seconds recorded
  rec_bytes         bigint  not null default 0,
  rec_sessions      integer not null default 0,    -- REC presses (all cameras together)
  max_cams          integer not null default 0,    -- most cameras recording at once
  replays           integer not null default 0,    -- REPLAY button / T
  timeline_replays  integer not null default 0,    -- live timeline clicks
  players           integer not null default 0,    -- recordings opened in the player / Analyze
  tags              integer not null default 0,
  exports           integer not null default 0,
  imports           integer not null default 0,
  ipcams            integer not null default 0,
  remote            integer not null default 0,    -- tablet remote turned on (0/1)
  monitor           integer not null default 0,    -- external monitor used (0/1)
  lic_installs      integer not null default 0,
  country           text,
  region            text,
  city              text
);

alter table public.app_sessions enable row level security;

revoke all on public.app_sessions from anon;
grant select, delete on public.app_sessions to authenticated;

drop policy if exists "auth read app sessions" on public.app_sessions;
create policy "auth read app sessions"
  on public.app_sessions for select to authenticated using (true);

drop policy if exists "auth delete app sessions" on public.app_sessions;
create policy "auth delete app sessions"
  on public.app_sessions for delete to authenticated using (true);

create index if not exists app_sessions_started_idx on public.app_sessions (started_at desc);
create index if not exists app_sessions_device_idx  on public.app_sessions (device_id);
create index if not exists app_sessions_license_idx on public.app_sessions (license_id);

-- Insert a run, or update it with newer numbers. Counters only grow; the
-- location is taken from the first report (a run queued offline and sent
-- from somewhere else later keeps where it was first seen, if it was seen).
create or replace function public.app_ping(p jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  c jsonb := coalesce(p->'counters', '{}'::jsonb);
  l jsonb := coalesce(p->'license', '{}'::jsonb);
  n int;
begin
  insert into public.app_sessions as s (
    id, started_at, last_at, ended, device_id, version, os, os_version, arch, locale, tz, cpus, ram_gb, uptime_sec,
    license_type, license_id, license_event, license_start, license_end, license_valid, license_features, license_max_cams,
    recordings, rec_sec, rec_bytes, rec_sessions, max_cams, replays, timeline_replays, players, tags, exports, imports,
    ipcams, remote, monitor, lic_installs, country, region, city)
  values (
    (p->>'id')::uuid,
    (p->>'startedAt')::timestamptz, (p->>'lastAt')::timestamptz, coalesce((p->>'ended')::boolean, false),
    left(p->>'device', 64), left(p->>'version', 32), left(p->>'os', 32), left(p->>'osVersion', 64), left(p->>'arch', 16),
    left(p->>'locale', 32), left(p->>'tz', 64),
    least(greatest(coalesce((p->>'cpus')::int, 0), 0), 1024), least(greatest(coalesce((p->>'ramGB')::int, 0), 0), 4096),
    least(greatest(coalesce((p->>'uptimeSec')::int, 0), 0), 31536000),
    left(l->>'type', 8), left(l->>'lid', 32), left(l->>'event', 200), left(l->>'start', 10), left(l->>'end', 10),
    (l->>'valid')::boolean, left(l->>'features', 100), (l->>'maxCams')::int,
    greatest(coalesce((c->>'recordings')::int, 0), 0), greatest(coalesce((c->>'recSec')::int, 0), 0),
    greatest(coalesce((c->>'recBytes')::bigint, 0), 0), greatest(coalesce((c->>'recSessions')::int, 0), 0),
    greatest(coalesce((c->>'maxCams')::int, 0), 0), greatest(coalesce((c->>'replays')::int, 0), 0),
    greatest(coalesce((c->>'timelineReplays')::int, 0), 0), greatest(coalesce((c->>'players')::int, 0), 0),
    greatest(coalesce((c->>'tags')::int, 0), 0), greatest(coalesce((c->>'exports')::int, 0), 0),
    greatest(coalesce((c->>'imports')::int, 0), 0), greatest(coalesce((c->>'ipcams')::int, 0), 0),
    least(greatest(coalesce((c->>'remote')::int, 0), 0), 1), least(greatest(coalesce((c->>'monitor')::int, 0), 0), 1),
    greatest(coalesce((c->>'licInstalls')::int, 0), 0),
    left(nullif(p->>'country', ''), 2), left(nullif(p->>'region', ''), 80), left(nullif(p->>'city', ''), 80))
  on conflict (id) do update set
    updated_at       = now(),
    last_at          = greatest(s.last_at, excluded.last_at),
    ended            = s.ended or excluded.ended,
    version          = excluded.version,
    uptime_sec       = greatest(s.uptime_sec, excluded.uptime_sec),
    license_type     = excluded.license_type,
    license_id       = excluded.license_id,
    license_event    = excluded.license_event,
    license_start    = excluded.license_start,
    license_end      = excluded.license_end,
    license_valid    = excluded.license_valid,
    license_features = excluded.license_features,
    license_max_cams = excluded.license_max_cams,
    recordings       = greatest(s.recordings, excluded.recordings),
    rec_sec          = greatest(s.rec_sec, excluded.rec_sec),
    rec_bytes        = greatest(s.rec_bytes, excluded.rec_bytes),
    rec_sessions     = greatest(s.rec_sessions, excluded.rec_sessions),
    max_cams         = greatest(s.max_cams, excluded.max_cams),
    replays          = greatest(s.replays, excluded.replays),
    timeline_replays = greatest(s.timeline_replays, excluded.timeline_replays),
    players          = greatest(s.players, excluded.players),
    tags             = greatest(s.tags, excluded.tags),
    exports          = greatest(s.exports, excluded.exports),
    imports          = greatest(s.imports, excluded.imports),
    ipcams           = greatest(s.ipcams, excluded.ipcams),
    remote           = greatest(s.remote, excluded.remote),
    monitor          = greatest(s.monitor, excluded.monitor),
    lic_installs     = greatest(s.lic_installs, excluded.lic_installs),
    country          = coalesce(s.country, excluded.country),
    region           = coalesce(s.region, excluded.region),
    city             = coalesce(s.city, excluded.city);
end
$$;

revoke execute on function public.app_ping(jsonb) from public;
grant execute on function public.app_ping(jsonb) to anon, authenticated;
