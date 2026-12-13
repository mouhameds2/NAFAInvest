-- Fractionnements (divisions) d'actions : permettent de ramener les anciens
-- dividendes à l'action d'aujourd'hui (ex. Sonatel, 1 action → 10 le 26/10/2026).
create table if not exists public.company_splits (
  symbol text not null,
  effective_date date not null,
  ratio numeric not null check (ratio > 1),
  primary key (symbol, effective_date)
);

alter table public.company_splits enable row level security;

create policy "Fractionnements publics" on public.company_splits for select using (true);
create policy "Fractionnements gérés par l'équipe" on public.company_splits for all
  using (private.is_editor()) with check (private.is_editor());

revoke all on public.company_splits from anon, authenticated;
grant select on public.company_splits to anon, authenticated;
grant insert, update, delete on public.company_splits to authenticated;

insert into public.company_splits (symbol, effective_date, ratio)
values ('SNTS', '2026-10-26', 10)
on conflict do nothing;
