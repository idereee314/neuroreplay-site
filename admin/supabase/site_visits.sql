-- NeuroReplay — website visit statistics
-- Run this once in Supabase → SQL Editor.
--
-- One row per page view. The public site never touches the table directly:
-- /api/track (Vercel) adds country/city from Vercel's geo headers and calls the
-- two insert/update-only functions below with the anon key. Logged-in admins
-- read the rows in /admin/ (Зочид tab).
--
-- Nothing personal is stored: no IP address, no name, no e-mail. visitor_id is
-- a random id kept in the visitor's browser (localStorage) so returning
-- visitors are counted once; session_id lives only until the tab is closed.

create table if not exists public.site_visits (
  id            uuid primary key,                    -- page-view id (made in the browser)
  created_at    timestamptz not null default now(),
  last_seen     timestamptz not null default now(),  -- last heartbeat → "on the site now"
  visitor_id    text,
  session_id    text,
  path          text,
  title         text,
  lang          text,
  referrer      text,
  ref_host      text,
  utm_source    text,
  utm_medium    text,
  utm_campaign  text,
  country       text,                                -- ISO code, e.g. MN
  region        text,
  city          text,
  device        text,                                -- desktop | mobile | tablet
  browser       text,
  os            text,
  screen        text,
  duration_sec  integer not null default 0,          -- time the page was visible
  max_scroll    integer not null default 0           -- deepest scroll, %
);

alter table public.site_visits enable row level security;

-- No direct access for anon: it may only call the functions below.
revoke all on public.site_visits from anon;
grant select, delete on public.site_visits to authenticated;

drop policy if exists "auth read site visits" on public.site_visits;
create policy "auth read site visits"
  on public.site_visits for select
  to authenticated
  using (true);

drop policy if exists "auth delete site visits" on public.site_visits;
create policy "auth delete site visits"
  on public.site_visits for delete
  to authenticated
  using (true);

create index if not exists site_visits_created_idx on public.site_visits (created_at desc);
create index if not exists site_visits_session_idx on public.site_visits (session_id);

-- A new page view. Every text field is length-capped; a repeated id is ignored.
create or replace function public.track_view(p jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.site_visits (
    id, visitor_id, session_id, path, title, lang, referrer, ref_host,
    utm_source, utm_medium, utm_campaign, country, region, city,
    device, browser, os, screen)
  values (
    (p->>'id')::uuid,
    left(p->>'vid', 64), left(p->>'sid', 64),
    left(coalesce(nullif(p->>'path', ''), '/'), 300), left(p->>'title', 200), left(p->>'lang', 10),
    left(nullif(p->>'ref', ''), 500), left(nullif(p->>'refHost', ''), 200),
    left(nullif(p->>'utmSource', ''), 100), left(nullif(p->>'utmMedium', ''), 100), left(nullif(p->>'utmCampaign', ''), 100),
    left(nullif(p->>'country', ''), 2), left(nullif(p->>'region', ''), 80), left(nullif(p->>'city', ''), 80),
    left(p->>'device', 20), left(p->>'browser', 40), left(p->>'os', 40), left(p->>'screen', 20))
  on conflict (id) do nothing;
end
$$;

-- Heartbeat: how long the page has been visible and how far it was scrolled.
-- Only grows, capped at 6 h, and only for views from the last 12 hours.
create or replace function public.track_ping(p_id uuid, p_dur integer, p_scroll integer)
returns void
language sql
security definer
set search_path = public
as $$
  update public.site_visits
     set duration_sec = greatest(duration_sec, least(greatest(coalesce(p_dur, 0), 0), 21600)),
         max_scroll   = greatest(max_scroll, least(greatest(coalesce(p_scroll, 0), 0), 100)),
         last_seen    = now()
   where id = p_id
     and created_at > now() - interval '12 hours';
$$;

revoke execute on function public.track_view(jsonb) from public;
revoke execute on function public.track_ping(uuid, integer, integer) from public;
grant execute on function public.track_view(jsonb) to anon, authenticated;
grant execute on function public.track_ping(uuid, integer, integer) to anon, authenticated;
