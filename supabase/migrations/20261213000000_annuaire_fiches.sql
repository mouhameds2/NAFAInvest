-- NAFA Invest : fiches société, derniers cours et rapports publiés.
--
-- Les cours ne sont enregistrés que si la récupération automatique BRVM est
-- activée (réglage brvm_auto_sync, Espace équipe) : même règle que la bande.

-- 1. Derniers cours (remplis par la fonction serveur).
alter table public.listed_companies
  add column if not exists last_price numeric(14, 2),
  add column if not exists previous_price numeric(14, 2),
  add column if not exists change numeric(6, 2),
  add column if not exists volume bigint,
  add column if not exists price_date date;

-- 2. Présentation rédigée par l'équipe (lecture publique, écriture éditeur).
create table if not exists public.company_profiles (
  symbol text primary key references public.listed_companies(symbol) on delete cascade,
  description text check (description is null or char_length(description) <= 1200),
  website text check (website is null or website ~ '^https://'),
  updated_by uuid default auth.uid() references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.company_profiles enable row level security;
revoke all on public.company_profiles from anon, authenticated;
grant select on public.company_profiles to anon, authenticated;
grant insert (symbol, description, website, updated_at) on public.company_profiles to authenticated;
grant update (symbol, description, website, updated_at) on public.company_profiles to authenticated;

drop policy if exists "company_profiles_select_all" on public.company_profiles;
create policy "company_profiles_select_all" on public.company_profiles
for select to anon, authenticated using (true);

drop policy if exists "company_profiles_insert_editor" on public.company_profiles;
create policy "company_profiles_insert_editor" on public.company_profiles
for insert to authenticated with check (private.is_editor());

drop policy if exists "company_profiles_update_editor" on public.company_profiles;
create policy "company_profiles_update_editor" on public.company_profiles
for update to authenticated using (private.is_editor()) with check (private.is_editor());

-- 3. Rapports publiés par les sociétés cotées (liens vers brvm.org).
create table if not exists public.company_reports (
  url text primary key,
  symbol text not null references public.listed_companies(symbol) on delete cascade,
  title text not null,
  published_on date,
  updated_at timestamptz not null default now()
);
create index if not exists company_reports_symbol_idx on public.company_reports (symbol, published_on desc);

do $$
declare t text;
begin
  foreach t in array array['company_reports'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('drop policy if exists %I on public.%I', t || '_select_all', t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', t || '_select_all', t);
  end loop;
end
$$;
