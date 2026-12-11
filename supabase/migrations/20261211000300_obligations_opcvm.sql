-- NAFA Invest : obligations et OPCVM saisis par l'équipe (onglets de la bande).
-- Une ligne = un instrument suivi, avec sa dernière valeur connue.
--   obligation : cours (FCFA), taux du coupon (%), variation éventuelle (%)
--   opcvm      : valeur liquidative (FCFA), variation éventuelle (%)
-- Lecture publique ; seuls l'éditeur et l'admin modifient.

create table if not exists public.market_instruments (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('obligation', 'opcvm')),
  symbol text not null check (char_length(symbol) between 1 and 40),
  price numeric(14, 2) check (price is null or price > 0),
  rate numeric(6, 2) check (rate is null or rate between 0 and 50),
  change numeric(6, 2) check (change is null or change between -100 and 100),
  as_of date not null default current_date,
  position integer not null default 0,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (category, symbol)
);

create index if not exists market_instruments_category_idx on public.market_instruments (category, position);

alter table public.market_instruments enable row level security;

revoke all on public.market_instruments from anon, authenticated;
grant select on public.market_instruments to anon, authenticated;
grant insert (category, symbol, price, rate, change, as_of, position) on public.market_instruments to authenticated;
grant update (symbol, price, rate, change, as_of, position, updated_at) on public.market_instruments to authenticated;
grant delete on public.market_instruments to authenticated;

drop policy if exists "market_instruments_select_all" on public.market_instruments;
create policy "market_instruments_select_all"
on public.market_instruments for select to anon, authenticated
using (true);

drop policy if exists "market_instruments_insert_editor" on public.market_instruments;
create policy "market_instruments_insert_editor"
on public.market_instruments for insert to authenticated
with check (private.is_editor());

drop policy if exists "market_instruments_update_editor" on public.market_instruments;
create policy "market_instruments_update_editor"
on public.market_instruments for update to authenticated
using (private.is_editor())
with check (private.is_editor());

drop policy if exists "market_instruments_delete_editor" on public.market_instruments;
create policy "market_instruments_delete_editor"
on public.market_instruments for delete to authenticated
using (private.is_editor());
