-- NAFA Invest : annuaire du marché régional (sociétés cotées, obligations,
-- OPCVM/FCP, SGI). Données de référence (noms, codes, secteurs, coordonnées),
-- sans cours : alimentées par la fonction serveur « sync-brvm-annuaire »
-- depuis les pages publiques de brvm.org. Lecture publique, écriture serveur.

create table if not exists public.listed_companies (
  symbol text primary key,
  name text not null,
  country text,
  sector text,
  updated_at timestamptz not null default now()
);

create table if not exists public.listed_bonds (
  code text primary key,
  name text not null,
  issuer_type text not null,
  rate numeric(6, 3),
  start_year integer,
  end_year integer,
  issue_date date,
  last_coupon_date date,
  last_coupon numeric(12, 2),
  updated_at timestamptz not null default now()
);

create table if not exists public.investment_funds (
  id bigint generated always as identity primary key,
  name text not null,
  fund_type text not null,
  manager text not null default '',
  depositary text,
  manager_country text,
  fund_country text,
  allocation text,
  periodicity text,
  updated_at timestamptz not null default now(),
  unique (name, manager)
);

create table if not exists public.brokers (
  id bigint generated always as identity primary key,
  name text not null unique,
  country text,
  address text,
  po_box text,
  email text,
  phone text,
  website text,
  updated_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['listed_companies', 'listed_bonds', 'investment_funds', 'brokers'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('drop policy if exists %I on public.%I', t || '_select_all', t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', t || '_select_all', t);
  end loop;
end
$$;
