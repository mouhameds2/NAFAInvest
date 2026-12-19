-- Portefeuilles virtuels : chaque membre suit un ou plusieurs portefeuilles
-- (actions, obligations, OPCVM, liquidités) qui reflètent ses placements réels.
-- Les positions et les liquidités se calculent à partir des opérations.
--
-- Limites : un membre sans abonnement (plan « free ») a un seul portefeuille,
-- avec au plus 3 titres différents. Les plans payants et l'équipe (admin,
-- éditeur, modérateur, support) ne sont pas limités.

create table if not exists public.virtual_portfolios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  started_on date not null default current_date,
  -- Frais de courtage par défaut (en % du montant), proposés à chaque ordre.
  fee_rate numeric not null default 0 check (fee_rate between 0 and 10),
  created_at timestamptz not null default now()
);
create index if not exists virtual_portfolios_user_idx on public.virtual_portfolios (user_id);

create table if not exists public.virtual_transactions (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.virtual_portfolios(id) on delete cascade,
  kind text not null check (kind in ('achat', 'vente', 'versement', 'retrait', 'dividende', 'frais', 'vl')),
  -- Pour les titres : type et code (symbole BRVM, code obligation ou nom du fonds).
  instrument text check (instrument in ('action', 'obligation', 'opcvm')),
  symbol text check (char_length(symbol) <= 120),
  label text check (char_length(label) <= 160),
  quantity numeric check (quantity >= 0),
  price numeric check (price >= 0),
  fees numeric not null default 0 check (fees >= 0),
  -- Montant en F pour les mouvements de liquidités (versement, retrait, dividende, frais).
  amount numeric check (amount >= 0),
  trade_date date not null default current_date,
  note text check (char_length(note) <= 300),
  created_at timestamptz not null default now(),
  constraint virtual_transactions_shape check (
    case
      when kind in ('achat', 'vente') then instrument is not null and symbol is not null and quantity > 0 and price is not null
      when kind = 'vl' then instrument = 'opcvm' and symbol is not null and price > 0
      when kind = 'dividende' then amount > 0
      else amount > 0
    end
  )
);
create index if not exists virtual_transactions_portfolio_idx
  on public.virtual_transactions (portfolio_id, trade_date);

alter table public.virtual_portfolios enable row level security;
alter table public.virtual_transactions enable row level security;

-- Accès illimité : abonnement payant ou membre de l'équipe.
create or replace function private.has_full_portfolio_access()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid())
    or private.current_plan_rank() >= 1;
$$;
revoke execute on function private.has_full_portfolio_access() from public, anon;
grant execute on function private.has_full_portfolio_access() to authenticated;

drop policy if exists virtual_portfolios_own on public.virtual_portfolios;
create policy virtual_portfolios_own on public.virtual_portfolios for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists virtual_transactions_own on public.virtual_transactions;
create policy virtual_transactions_own on public.virtual_transactions for all to authenticated
  using (exists (select 1 from public.virtual_portfolios p where p.id = portfolio_id and p.user_id = auth.uid()))
  with check (exists (select 1 from public.virtual_portfolios p where p.id = portfolio_id and p.user_id = auth.uid()));

revoke all on public.virtual_portfolios, public.virtual_transactions from anon, authenticated;
grant select, delete on public.virtual_portfolios, public.virtual_transactions to authenticated;
grant insert (name, started_on, fee_rate), update (name, started_on, fee_rate)
  on public.virtual_portfolios to authenticated;
grant insert (portfolio_id, kind, instrument, symbol, label, quantity, price, fees, amount, trade_date, note),
  update (kind, instrument, symbol, label, quantity, price, fees, amount, trade_date, note)
  on public.virtual_transactions to authenticated;

-- Limite des comptes gratuits : un seul portefeuille.
create or replace function private.check_virtual_portfolio_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'service_role' or private.has_full_portfolio_access() then
    return new;
  end if;
  if exists (select 1 from public.virtual_portfolios where user_id = new.user_id) then
    raise exception 'Sans abonnement, vous pouvez créer un seul portefeuille virtuel.'
      using errcode = 'P0001', hint = 'limite_portefeuilles';
  end if;
  return new;
end;
$$;

drop trigger if exists virtual_portfolios_limit on public.virtual_portfolios;
create trigger virtual_portfolios_limit before insert on public.virtual_portfolios
  for each row execute function private.check_virtual_portfolio_limit();

-- Limite des comptes gratuits : au plus 3 titres différents dans le portefeuille.
create or replace function private.check_virtual_symbol_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  distinct_count integer;
begin
  if new.symbol is null or new.kind not in ('achat', 'vente', 'vl')
    or auth.role() = 'service_role' or private.has_full_portfolio_access() then
    return new;
  end if;
  -- Un titre déjà présent reste utilisable (vente, mise à jour de VL), même
  -- après la fin d'un abonnement.
  if exists (
    select 1 from public.virtual_transactions
    where portfolio_id = new.portfolio_id and symbol = new.symbol and id <> new.id
  ) then
    return new;
  end if;
  select count(distinct symbol) into distinct_count
  from public.virtual_transactions
  where portfolio_id = new.portfolio_id
    and symbol is not null
    and symbol <> new.symbol
    and id <> new.id;
  if distinct_count >= 3 then
    raise exception 'Sans abonnement, un portefeuille virtuel peut contenir au plus 3 titres différents.'
      using errcode = 'P0001', hint = 'limite_titres';
  end if;
  return new;
end;
$$;

drop trigger if exists virtual_transactions_limit on public.virtual_transactions;
create trigger virtual_transactions_limit before insert or update on public.virtual_transactions
  for each row execute function private.check_virtual_symbol_limit();
