-- NAFA Invest : historique des cours, dividendes, annonces officielles et
-- cours des obligations pour les fiches de l'annuaire.
-- Les cours (actions et obligations) ne sont enregistrés que si la
-- récupération automatique BRVM est activée (réglage brvm_auto_sync).

alter table public.listed_companies add column if not exists open_price numeric(14, 2);

alter table public.listed_bonds
  add column if not exists price numeric(14, 2),
  add column if not exists accrued_coupon numeric(14, 2);

-- 1. Historique des cours de clôture (une ligne par séance et par société).
create table if not exists public.company_prices (
  symbol text not null references public.listed_companies(symbol) on delete cascade,
  session_date date not null,
  close numeric(14, 2) not null,
  volume bigint,
  primary key (symbol, session_date)
);

-- 2. Annonces officielles publiées sur brvm.org (communiqués, AG, notations…).
create table if not exists public.company_announcements (
  url text primary key,
  symbol text not null references public.listed_companies(symbol) on delete cascade,
  category text not null,
  title text not null,
  published_on date,
  updated_at timestamptz not null default now()
);
create index if not exists company_announcements_symbol_idx
  on public.company_announcements (symbol, published_on desc);

do $$
declare t text;
begin
  foreach t in array array['company_prices', 'company_announcements'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('drop policy if exists %I on public.%I', t || '_select_all', t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', t || '_select_all', t);
  end loop;
end
$$;

-- 3. Dividendes saisis par l'équipe (lecture publique, écriture éditeur).
create table if not exists public.company_dividends (
  id bigint generated always as identity primary key,
  symbol text not null references public.listed_companies(symbol) on delete cascade,
  fiscal_year integer not null check (fiscal_year between 1990 and 2100),
  amount numeric(14, 2) not null check (amount > 0),
  payment_date date,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (symbol, fiscal_year)
);

alter table public.company_dividends enable row level security;
revoke all on public.company_dividends from anon, authenticated;
grant select on public.company_dividends to anon, authenticated;
grant insert (symbol, fiscal_year, amount, payment_date, updated_at) on public.company_dividends to authenticated;
grant update (symbol, fiscal_year, amount, payment_date, updated_at) on public.company_dividends to authenticated;
grant delete on public.company_dividends to authenticated;

drop policy if exists "company_dividends_select_all" on public.company_dividends;
create policy "company_dividends_select_all" on public.company_dividends
for select to anon, authenticated using (true);

drop policy if exists "company_dividends_insert_editor" on public.company_dividends;
create policy "company_dividends_insert_editor" on public.company_dividends
for insert to authenticated with check (private.is_editor());

drop policy if exists "company_dividends_update_editor" on public.company_dividends;
create policy "company_dividends_update_editor" on public.company_dividends
for update to authenticated using (private.is_editor()) with check (private.is_editor());

drop policy if exists "company_dividends_delete_editor" on public.company_dividends;
create policy "company_dividends_delete_editor" on public.company_dividends
for delete to authenticated using (private.is_editor());

-- Premier point d'historique : les cours déjà enregistrés.
insert into public.company_prices (symbol, session_date, close, volume)
select symbol, price_date, last_price, volume
from public.listed_companies
where last_price is not null and price_date is not null
on conflict do nothing;
