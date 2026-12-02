-- NeuroReplay — installer download statistics (one row per download click)
-- Run this once in Supabase → SQL Editor.
--
-- Every installer download goes through /api/download (Vercel). It adds the
-- approximate country / region / city from Vercel's geo headers (the IP
-- address itself is not stored) and the device / browser from the
-- User-Agent, and calls track_download() below with the anon key.
-- visitor_id / session_id are the same random ids as in site_visits, so the
-- admin console can show which visit (and which referring site) led to the
-- download. Logged-in admins read the rows in /admin/ (Зочид tab).

create table if not exists public.site_downloads (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  platform    text,              -- windows | mac-arm64 | mac-x64
  result      text,              -- ok | no-asset | no-release | no-link | not-configured | error
  version     text,              -- release tag, e.g. v1.1.2
  asset       text,              -- installer file name
  visitor_id  text,
  session_id  text,
  from_path   text,              -- page the download button was on
  lang        text,
  country     text,
  region      text,
  city        text,
  device      text,              -- desktop | mobile | tablet
  browser     text,
  os          text               -- the downloader's own OS
);

alter table public.site_downloads enable row level security;

revoke all on public.site_downloads from anon;
grant select, delete on public.site_downloads to authenticated;

drop policy if exists "auth read site downloads" on public.site_downloads;
create policy "auth read site downloads"
  on public.site_downloads for select to authenticated using (true);

drop policy if exists "auth delete site downloads" on public.site_downloads;
create policy "auth delete site downloads"
  on public.site_downloads for delete to authenticated using (true);

create index if not exists site_downloads_created_idx on public.site_downloads (created_at desc);
create index if not exists site_downloads_session_idx on public.site_downloads (session_id);

create or replace function public.track_download(p jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.site_downloads (
    platform, result, version, asset, visitor_id, session_id, from_path, lang,
    country, region, city, device, browser, os)
  values (
    left(p->>'os', 20), left(p->>'result', 20), left(nullif(p->>'version', ''), 40), left(nullif(p->>'asset', ''), 120),
    left(nullif(p->>'vid', ''), 64), left(nullif(p->>'sid', ''), 64), left(nullif(p->>'from', ''), 300), left(nullif(p->>'lang', ''), 10),
    left(nullif(p->>'country', ''), 2), left(nullif(p->>'region', ''), 80), left(nullif(p->>'city', ''), 80),
    left(p->>'device', 20), left(p->>'browser', 40), left(p->>'osName', 40));
end
$$;

revoke execute on function public.track_download(jsonb) from public;
grant execute on function public.track_download(jsonb) to anon, authenticated;
