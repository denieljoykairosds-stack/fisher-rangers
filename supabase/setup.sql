-- =====================================================================
-- FISHER RANGERS - database setup
-- Paste ALL of this in Supabase > SQL Editor, then click Run.
-- It is safe to run more than once. It does not delete any reports.
-- =====================================================================

-- 1) THE REPORTS TABLE -------------------------------------------------
create table if not exists public.reports (
  id                uuid primary key,          -- made by the phone, so a re-send is never saved twice
  created_at        timestamptz not null default now(),
  event_type        text not null check (event_type in ('caught','alive','dead')),
  species           text not null check (char_length(species) between 2 and 120),
  scientific_name   text check (char_length(scientific_name) <= 120),
  other_description text check (char_length(other_description) <= 500),
  quantity          integer not null check (quantity between 1 and 1000000),
  observed_at       timestamptz not null,
  latitude          double precision not null check (latitude between 4 and 22),
  longitude         double precision not null check (longitude between 112 and 128),
  location_source   text not null check (location_source in ('gps','manual')),
  municipality      text not null check (char_length(municipality) between 2 and 100),
  province          text not null check (char_length(province) between 2 and 100),
  photo_path        text not null,
  notes             text check (char_length(notes) <= 1000),
  reporter_name     text check (char_length(reporter_name) <= 120),
  reporter_contact  text check (char_length(reporter_contact) <= 60),
  consent           boolean not null check (consent),
  status            text not null default 'new' check (status in ('new','verified','rejected')),
  -- The photo must be named after the report
  constraint photo_matches_report check (photo_path = id::text || '.jpg'),
  -- An unidentified fish needs a description
  constraint other_needs_description check (
    species <> 'OTHER / UNIDENTIFIED' or char_length(trim(coalesce(other_description,''))) >= 3
  )
);

-- 2) THE ADMIN LIST ----------------------------------------------------
-- Having an account is NOT enough. The account must also be in this list.
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- Answers one question: "is the logged-in person an admin?"
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- 3) ROW LEVEL SECURITY ------------------------------------------------
alter table public.reports enable row level security;
alter table public.admins  enable row level security;  -- no policies = nobody can read it from the app

-- Remove every default permission, then give back only what is needed
revoke all on public.reports from anon, authenticated;
revoke all on public.admins  from anon, authenticated;
grant usage on schema public to anon, authenticated;

-- The public can fill in only these columns (not status or created_at)
grant insert (id, event_type, species, scientific_name, other_description, quantity,
              observed_at, latitude, longitude, location_source, municipality, province,
              photo_path, notes, reporter_name, reporter_contact, consent)
  on public.reports to anon;
grant select, update, delete on public.reports to authenticated;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "Public can submit" on public.reports;
create policy "Public can submit" on public.reports
  for insert to anon
  with check (consent and status = 'new' and observed_at <= now() + interval '1 day');

drop policy if exists "Admins can read" on public.reports;
create policy "Admins can read" on public.reports
  for select to authenticated using ((select public.is_admin()));

drop policy if exists "Admins can edit" on public.reports;
create policy "Admins can edit" on public.reports
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Admins can delete" on public.reports;
create policy "Admins can delete" on public.reports
  for delete to authenticated using ((select public.is_admin()));

-- 4) PRIVATE PHOTO STORAGE ---------------------------------------------
-- Private bucket, JPG only, 1 MB at most
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-photos', 'report-photos', false, 1048576, array['image/jpeg'])
on conflict (id) do update
  set public = false, file_size_limit = 1048576, allowed_mime_types = array['image/jpeg'];

drop policy if exists "Public can upload report photos" on storage.objects;
create policy "Public can upload report photos" on storage.objects
  for insert to anon
  with check (
    bucket_id = 'report-photos'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$'
  );

drop policy if exists "Admins can see report photos" on storage.objects;
create policy "Admins can see report photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'report-photos' and (select public.is_admin()));

drop policy if exists "Admins can delete report photos" on storage.objects;
create policy "Admins can delete report photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'report-photos' and (select public.is_admin()));
