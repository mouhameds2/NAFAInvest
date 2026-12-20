-- Portefeuilles virtuels : on n'investit (ni ne retire) que l'argent disponible.
-- Contrôle en fin de transaction, pour qu'un import puisse insérer le versement
-- et les achats dans la même requête.
create or replace function private.check_virtual_cash()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  final_cash numeric;
begin
  if auth.role() = 'service_role' then
    return null;
  end if;
  select coalesce(sum(case kind
      when 'versement' then amount
      when 'dividende' then amount
      when 'retrait' then -amount
      when 'frais' then -amount
      when 'achat' then -(quantity * price + fees)
      when 'vente' then quantity * price - fees
      else 0 end), 0)
    into final_cash
  from public.virtual_transactions
  where portfolio_id = new.portfolio_id;
  if final_cash < -1 then
    raise exception 'Liquidités insuffisantes : enregistre d’abord un versement d’argent dans ce portefeuille.'
      using errcode = 'P0001', hint = 'liquidites';
  end if;
  return null;
end;
$$;

drop trigger if exists virtual_transactions_cash on public.virtual_transactions;
create constraint trigger virtual_transactions_cash
  after insert or update on public.virtual_transactions
  deferrable initially deferred
  for each row
  when (new.kind in ('achat', 'retrait', 'frais'))
  execute function private.check_virtual_cash();
