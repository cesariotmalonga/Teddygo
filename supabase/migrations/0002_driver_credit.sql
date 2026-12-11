-- TEDDYGO : crédit commissions prépayé des chauffeurs (règle décidée le 11 décembre 2026)
--
-- Quand un passager paie en liquide, il remet au chauffeur le prix + les frais TEDDYGO.
-- Les frais sont pris sur le crédit prépayé du chauffeur :
--   1. à la réservation, les frais sont RÉSERVÉS (held) ; refus si le crédit disponible ne suffit pas ;
--   2. quand le passager monte (code de prise en charge saisi), ils sont PRÉLEVÉS ;
--   3. si la réservation est annulée à temps, ils sont RENDUS.
-- Le crédit ne sert qu'aux frais TEDDYGO et ne se retire pas (pas de monnaie électronique).
-- Le solde ne peut jamais être négatif : contraintes en base + fonctions atomiques.
-- Les tables trips et bookings viendront dans une migration suivante ; booking_id n'a donc pas encore de clé étrangère.

-- Réglages par pays (frais par place, recharge minimale, crédit offert à l'inscription)
update public.countries
set features = features || jsonb_build_object(
  'booking_fee', jsonb_build_object('urban', 100, 'intercity', 300),
  'driver_credit', jsonb_build_object('min_topup', 1000, 'welcome', 1000)
)
where code in ('BJ', 'CI');

create table public.driver_credits (
  driver_id uuid primary key references public.profiles(id) on delete cascade,
  currency text not null default 'XOF',
  balance integer not null default 0,  -- montants entiers (XOF n'a pas de centimes)
  held integer not null default 0,     -- frais réservés pour des places en liquide pas encore effectuées
  updated_at timestamptz not null default now(),
  constraint driver_credits_never_negative check (balance >= 0 and held >= 0 and held <= balance)
);

create type public.credit_tx_kind as enum (
  'welcome',          -- crédit offert à l'inscription
  'topup_momo',       -- recharge payée en Mobile Money (confirmée par l'agrégateur)
  'topup_earnings',   -- recharge depuis les gains du chauffeur
  'hold',             -- frais réservés à la réservation
  'capture',          -- frais prélevés (passager monté)
  'release',          -- frais rendus (annulation)
  'adjustment'        -- correction manuelle par l'équipe (litige), toujours commentée
);

create table public.driver_credit_transactions (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.driver_credits(driver_id) on delete cascade,
  kind public.credit_tx_kind not null,
  amount integer not null check (amount > 0),
  booking_id uuid,                      -- clé étrangère ajoutée avec la table bookings
  provider_ref text,                    -- référence de l'agrégateur pour une recharge Mobile Money
  note text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  constraint topup_has_provider_ref check (kind <> 'topup_momo' or provider_ref is not null),
  constraint adjustment_has_note check (kind <> 'adjustment' or note is not null)
);
create index driver_credit_tx_driver_idx on public.driver_credit_transactions (driver_id, created_at desc);
-- Une même recharge de l'agrégateur ne peut être créditée qu'une fois (rejeu du webhook).
create unique index driver_credit_tx_provider_ref_uniq on public.driver_credit_transactions (provider_ref) where provider_ref is not null;
-- Une réservation ne peut être réservée, prélevée ou rendue qu'une fois.
create unique index driver_credit_tx_booking_once on public.driver_credit_transactions (booking_id, kind)
  where booking_id is not null and kind in ('hold', 'capture', 'release');

-- Sécurité : le chauffeur lit son crédit et son historique ; personne n'écrit directement.
alter table public.driver_credits enable row level security;
alter table public.driver_credit_transactions enable row level security;
create policy "mon crédit (lecture)" on public.driver_credits for select to authenticated using (driver_id = auth.uid());
create policy "mon historique de crédit (lecture)" on public.driver_credit_transactions for select to authenticated using (driver_id = auth.uid());

-- Les écritures passent par ces fonctions, appelées par le serveur (clé service_role, fonctions Edge),
-- jamais directement par l'app.

-- Réserver les frais d'une réservation en liquide. Renvoie false si le crédit disponible ne suffit pas.
create or replace function public.credit_hold(p_driver uuid, p_booking uuid, p_amount integer)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if p_amount <= 0 then return true; end if;
  update public.driver_credits
     set held = held + p_amount, updated_at = now()
   where driver_id = p_driver and balance - held >= p_amount;
  if not found then return false; end if;
  insert into public.driver_credit_transactions (driver_id, kind, amount, booking_id)
  values (p_driver, 'hold', p_amount, p_booking);
  return true;
end $$;

-- Prélever des frais réservés (le passager est monté).
create or replace function public.credit_capture(p_driver uuid, p_booking uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_amount integer;
begin
  select amount into v_amount from public.driver_credit_transactions
   where driver_id = p_driver and booking_id = p_booking and kind = 'hold';
  if v_amount is null then raise exception 'aucuns frais réservés pour cette réservation'; end if;
  insert into public.driver_credit_transactions (driver_id, kind, amount, booking_id)
  values (p_driver, 'capture', v_amount, p_booking);
  update public.driver_credits
     set held = held - v_amount, balance = balance - v_amount, updated_at = now()
   where driver_id = p_driver;
end $$;

-- Rendre des frais réservés (réservation annulée dans les délais).
create or replace function public.credit_release(p_driver uuid, p_booking uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_amount integer;
begin
  select amount into v_amount from public.driver_credit_transactions
   where driver_id = p_driver and booking_id = p_booking and kind = 'hold';
  if v_amount is null then return; end if;
  insert into public.driver_credit_transactions (driver_id, kind, amount, booking_id)
  values (p_driver, 'release', v_amount, p_booking);
  update public.driver_credits set held = held - v_amount, updated_at = now() where driver_id = p_driver;
end $$;

-- Créditer une recharge (Mobile Money confirmé par l'agrégateur, gains, crédit offert).
create or replace function public.credit_topup(p_driver uuid, p_kind public.credit_tx_kind, p_amount integer, p_provider_ref text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind not in ('welcome', 'topup_momo', 'topup_earnings') then raise exception 'type de recharge invalide'; end if;
  insert into public.driver_credits (driver_id) values (p_driver) on conflict (driver_id) do nothing;
  insert into public.driver_credit_transactions (driver_id, kind, amount, provider_ref)
  values (p_driver, p_kind, p_amount, p_provider_ref);
  update public.driver_credits set balance = balance + p_amount, updated_at = now() where driver_id = p_driver;
end $$;

revoke all on function public.credit_hold(uuid, uuid, integer) from public, anon, authenticated;
revoke all on function public.credit_capture(uuid, uuid) from public, anon, authenticated;
revoke all on function public.credit_release(uuid, uuid) from public, anon, authenticated;
revoke all on function public.credit_topup(uuid, public.credit_tx_kind, integer, text) from public, anon, authenticated;
