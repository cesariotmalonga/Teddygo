-- TEDDYGO : socle de la base (Supabase / Postgres + PostGIS)
create extension if not exists postgis;

-- Pays et villes : config multi-pays pilotée par la base
create table public.countries (
  code text primary key,                 -- ISO alpha-2 : 'BJ', 'CI'
  name text not null,
  currency text not null,                -- 'XOF'
  phone_prefix text not null,
  enabled boolean not null default false,
  features jsonb not null default '{}'::jsonb  -- interrupteurs par pays (mobile_money, booking_fee…)
);

create table public.cities (
  id text primary key,                   -- 'cotonou'
  country_code text not null references public.countries(code),
  name text not null,
  center geography(point, 4326) not null,
  enabled boolean not null default false
);

-- Points de rassemblement
create type public.meeting_point_type as enum ('gare_routiere', 'carrefour', 'station', 'marche', 'repere');
create type public.meeting_point_status as enum ('suggested', 'to_verify', 'verified', 'archived');

create table public.meeting_points (
  id uuid primary key default gen_random_uuid(),
  city_id text not null references public.cities(id),
  name text not null,
  type public.meeting_point_type not null,
  location geography(point, 4326) not null,
  landmark text,                          -- « devant la pharmacie », « côté zémidjans »
  status public.meeting_point_status not null default 'to_verify',
  source text not null default 'field',  -- 'field' | 'osm' | 'user'
  suggested_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create index meeting_points_location_idx on public.meeting_points using gist (location);
create index meeting_points_city_idx on public.meeting_points (city_id) where status <> 'archived';

-- Profils (1 ligne par compte)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone text,
  country_code text references public.countries(code),
  is_driver boolean not null default false,
  created_at timestamptz not null default now()
);

-- Sécurité : lecture publique des données de référence, écriture réservée
alter table public.countries enable row level security;
alter table public.cities enable row level security;
alter table public.meeting_points enable row level security;
alter table public.profiles enable row level security;

create policy "countries lisibles" on public.countries for select using (true);
create policy "villes lisibles" on public.cities for select using (true);
create policy "points visibles" on public.meeting_points for select using (status in ('to_verify', 'verified'));
create policy "suggérer un point" on public.meeting_points for insert to authenticated
  with check (status = 'suggested' and source = 'user' and suggested_by = auth.uid());
create policy "mon profil (lecture)" on public.profiles for select to authenticated using (id = auth.uid());
create policy "mon profil (écriture)" on public.profiles for update to authenticated using (id = auth.uid());
create policy "mon profil (création)" on public.profiles for insert to authenticated with check (id = auth.uid());

-- Points proches d'une position, triés par distance
create or replace function public.nearby_meeting_points(lng double precision, lat double precision, radius_m integer default 5000)
returns table (id uuid, name text, type public.meeting_point_type, lng double precision, lat double precision, status public.meeting_point_status, distance_m double precision)
language sql stable security invoker as $$
  select mp.id, mp.name, mp.type,
         st_x(mp.location::geometry), st_y(mp.location::geometry), mp.status,
         st_distance(mp.location, st_setsrid(st_makepoint(lng, lat), 4326)::geography)
  from public.meeting_points mp
  where mp.status in ('to_verify', 'verified')
    and st_dwithin(mp.location, st_setsrid(st_makepoint(lng, lat), 4326)::geography, radius_m)
  order by 7
  limit 50;
$$;

-- Données de départ
insert into public.countries (code, name, currency, phone_prefix, enabled) values
  ('BJ', 'Bénin', 'XOF', '+229', true),
  ('CI', 'Côte d''Ivoire', 'XOF', '+225', false);
insert into public.cities (id, country_code, name, center, enabled) values
  ('cotonou', 'BJ', 'Cotonou', st_setsrid(st_makepoint(2.4183, 6.3654), 4326)::geography, true),
  ('abidjan', 'CI', 'Abidjan', st_setsrid(st_makepoint(-4.0083, 5.36), 4326)::geography, false);
