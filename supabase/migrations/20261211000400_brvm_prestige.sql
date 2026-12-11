-- NAFA Invest : ajout de l'indice BRVM Prestige aux clôtures de séance.
alter table public.market_closings
  add column if not exists brvm_pres numeric(10, 2),
  add column if not exists brvm_pres_change numeric(6, 2);

grant insert (brvm_pres, brvm_pres_change) on public.market_closings to authenticated;
grant update (brvm_pres, brvm_pres_change) on public.market_closings to authenticated;
