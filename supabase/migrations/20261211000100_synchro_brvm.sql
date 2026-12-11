-- NAFA Invest : récupération automatique de la clôture BRVM (DÉSACTIVÉE par défaut).
--
-- La fonction serveur « sync-brvm-closing » lit la page d'accueil de brvm.org
-- et publie la clôture du jour. Elle ne publie rien tant que l'admin n'a pas
-- activé le réglage brvm_auto_sync (Espace équipe) : à faire une fois la
-- licence de données obtenue auprès de la BRVM, ou en connaissance de cause.

-- 1. Origine d'une clôture : saisie par l'équipe ou récupérée automatiquement.
alter table public.market_closings
  add column if not exists source text not null default 'manuel'
  check (source in ('manuel', 'auto'));

-- L'équipe peut marquer sa saisie comme manuelle (y compris pour corriger une
-- clôture récupérée automatiquement).
grant insert (source) on public.market_closings to authenticated;
grant update (source) on public.market_closings to authenticated;

-- 2. Réglages de l'application (lecture et modification : admin uniquement).
create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid default auth.uid() references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;
grant select on public.app_settings to authenticated;
grant update (value, updated_at) on public.app_settings to authenticated;

drop policy if exists "app_settings_select_admin" on public.app_settings;
create policy "app_settings_select_admin"
on public.app_settings for select to authenticated
using (private.is_admin());

drop policy if exists "app_settings_update_admin" on public.app_settings;
create policy "app_settings_update_admin"
on public.app_settings for update to authenticated
using (private.is_admin())
with check (private.is_admin());

insert into public.app_settings (key, value, updated_by)
values ('brvm_auto_sync', '{"enabled": false}'::jsonb, null)
on conflict (key) do nothing;

-- 3. Journal des exécutions (lecture : éditeur et admin ; écriture : serveur).
create table if not exists public.sync_runs (
  id bigint generated always as identity primary key,
  job text not null default 'brvm_closing',
  status text not null check (status in ('publie', 'ignore', 'erreur', 'desactive', 'test')),
  session_date date,
  message text,
  ran_at timestamptz not null default now()
);

create index if not exists sync_runs_ran_at_idx on public.sync_runs (ran_at desc);

alter table public.sync_runs enable row level security;
revoke all on public.sync_runs from anon, authenticated;
grant select on public.sync_runs to authenticated;

drop policy if exists "sync_runs_select_editor" on public.sync_runs;
create policy "sync_runs_select_editor"
on public.sync_runs for select to authenticated
using (private.is_editor());

-- 4. Secret partagé entre la tâche planifiée et la fonction serveur.
--    Il ne quitte jamais la base : la tâche le lit ici, la fonction le vérifie
--    via check_sync_secret() avec la clé serveur.
create table if not exists private.job_secrets (
  name text primary key,
  secret text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
revoke all on private.job_secrets from public, anon, authenticated;
insert into private.job_secrets (name) values ('brvm_sync') on conflict (name) do nothing;

create or replace function public.check_sync_secret(candidate text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from private.job_secrets where name = 'brvm_sync' and secret = candidate);
$$;
revoke execute on function public.check_sync_secret(text) from public, anon, authenticated;
grant execute on function public.check_sync_secret(text) to service_role;
