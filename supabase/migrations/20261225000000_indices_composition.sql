-- Composition des indices BRVM 30 et BRVM Prestige, nombre de titres et
-- variation annuelle, pour la liste des sociétés par indice de l'accueil.

alter table public.listed_companies add column if not exists shares bigint check (shares is null or shares > 0);
alter table public.company_ratios add column if not exists ytd numeric;

create table if not exists public.index_members (
  index_code text not null check (index_code in ('brvm30', 'prestige')),
  symbol text not null references public.listed_companies(symbol) on delete cascade,
  source text not null default 'manuel' check (source in ('manuel', 'brvm')),
  updated_at timestamptz not null default now(),
  primary key (index_code, symbol)
);

alter table public.index_members enable row level security;
create policy "Composition publique" on public.index_members for select using (true);
create policy "Composition gérée par les admins" on public.index_members
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
revoke all on public.index_members from anon, authenticated;
grant select on public.index_members to anon, authenticated;
grant insert, update, delete on public.index_members to authenticated;

-- BRVM Prestige (12 valeurs, liste publiée par brvm.org le 24/12/2026).
-- Mise à jour ensuite chaque soir par sync-brvm-boc.
insert into public.index_members (index_code, symbol, source)
select 'prestige', symbol, 'brvm'
from unnest(array['NTLC','ONTBF','PALC','SGBC','SMBC','SNTS','SPHC','TTLC','TTLS','SIBC','ECOC','ORAC']) as symbol
on conflict do nothing;
