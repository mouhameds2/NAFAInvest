-- Fiches détaillées des OPCVM (saisies par l'équipe, d'après le DICI ou le
-- prospectus de chaque fonds). Clé : nom du fonds tel que publié par la BRVM.
create table if not exists public.fund_profiles (
  name text primary key,
  objective text check (char_length(objective) <= 1500),
  benchmark text check (char_length(benchmark) <= 300),
  risk_level smallint check (risk_level between 1 and 7),
  horizon_years smallint check (horizon_years between 0 and 30),
  entry_fee numeric check (entry_fee between 0 and 20),
  exit_fee numeric check (exit_fee between 0 and 20),
  ongoing_fee numeric check (ongoing_fee between 0 and 20),
  income_policy text check (income_policy in ('Capitalisation', 'Distribution', 'Mixte')),
  approval text check (char_length(approval) <= 200),
  order_cutoff text check (char_length(order_cutoff) <= 200),
  nav numeric check (nav > 0),
  nav_date date,
  perf_ytd numeric,
  perf_1y numeric,
  perf_3y numeric,
  document_url text check (document_url ~ '^https://'),
  website text check (website ~ '^https://'),
  updated_at timestamptz not null default now()
);

alter table public.fund_profiles enable row level security;

drop policy if exists fund_profiles_select_all on public.fund_profiles;
create policy fund_profiles_select_all on public.fund_profiles for select to anon, authenticated using (true);
drop policy if exists fund_profiles_write_editor on public.fund_profiles;
create policy fund_profiles_write_editor on public.fund_profiles for all to authenticated
  using (private.is_editor()) with check (private.is_editor());

revoke all on public.fund_profiles from anon, authenticated;
grant select on public.fund_profiles to anon, authenticated;
grant insert, update, delete on public.fund_profiles to authenticated;

-- FCP ASSUR SENEGAL : d'après le DICI de CGF Gestion (à jour au 30/12/2022).
insert into public.fund_profiles
  (name, objective, benchmark, risk_level, horizon_years, entry_fee, exit_fee, ongoing_fee,
   approval, order_cutoff, website)
values (
  'FCP ASSUR SENEGAL',
  'Fonds diversifié géré activement : obtenir sur 5 ans une performance nette de frais supérieure à son indicateur de référence. Il investit uniquement sur les marchés de l''UMOA : jusqu''à 70 % en actions cotées à la BRVM, jusqu''à 70 % en obligations et produits monétaires, jusqu''à 20 % en liquidités. Destiné au grand public, en particulier aux investisseurs qui veulent respecter les principes de la finance islamique. Pas de garantie en capital.',
  '50 % BRVM Composite + 50 % rendement moyen des obligations du Trésor (OAT) de l''UMOA',
  4, 5, 0, 0, 2.10,
  'AMF-UMOA, FCP/2014-16 (21 novembre 2014)',
  'Chaque jour ouvré, avant 12 h, exécuté sur la prochaine valeur liquidative',
  'https://www.cgfgestion.com'
)
on conflict (name) do nothing;
