-- NAFA Invest : clôtures de séance BRVM saisies par l'équipe (bande défilante).
-- Chaque ligne = une séance. Lecture publique (la bande s'affiche à tous les
-- visiteurs) ; seuls l'éditeur et l'admin publient ou corrigent une clôture.
-- Les cours sont saisis à la main d'après l'analyse de la séance : pas de
-- reprise automatique du site de la BRVM sans licence de données.

create table if not exists public.market_closings (
  id uuid primary key default gen_random_uuid(),
  session_date date not null unique,
  composite numeric(10, 2),
  composite_change numeric(6, 2),
  brvm30 numeric(10, 2),
  brvm30_change numeric(6, 2),
  -- [{ "symbol": "SNTS", "price": 25000, "change": 1.2 }] — 20 titres au plus
  movers jsonb not null default '[]'::jsonb
    check (jsonb_typeof(movers) = 'array' and jsonb_array_length(movers) <= 20),
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists market_closings_session_date_idx on public.market_closings (session_date desc);

alter table public.market_closings enable row level security;

revoke all on public.market_closings from anon, authenticated;
grant select on public.market_closings to anon, authenticated;
grant insert (session_date, composite, composite_change, brvm30, brvm30_change, movers)
  on public.market_closings to authenticated;
grant update (session_date, composite, composite_change, brvm30, brvm30_change, movers, updated_at)
  on public.market_closings to authenticated;
grant delete on public.market_closings to authenticated;

drop policy if exists "market_closings_select_all" on public.market_closings;
create policy "market_closings_select_all"
on public.market_closings for select to anon, authenticated
using (true);

drop policy if exists "market_closings_insert_editor" on public.market_closings;
create policy "market_closings_insert_editor"
on public.market_closings for insert to authenticated
with check (private.is_editor());

drop policy if exists "market_closings_update_editor" on public.market_closings;
create policy "market_closings_update_editor"
on public.market_closings for update to authenticated
using (private.is_editor())
with check (private.is_editor());

drop policy if exists "market_closings_delete_editor" on public.market_closings;
create policy "market_closings_delete_editor"
on public.market_closings for delete to authenticated
using (private.is_editor());

-- Première clôture : séance du 8 décembre 2026 (chiffres de l'analyse Instagram).
insert into public.market_closings (session_date, composite, composite_change, brvm30, movers)
values ('2026-12-08', 486.21, 0.07, 236.42, '[{"symbol": "SOGB CI", "price": null, "change": 6.05}]'::jsonb)
on conflict (session_date) do nothing;
