-- NAFA Invest : vente et lecture protégée du guide BRVM.
-- Le dépôt GitHub est public : le TEXTE du guide n'est jamais écrit ici,
-- il est chargé directement dans la table guide_chapters.

create table if not exists public.guide_chapters (
  position int primary key,
  title text not null,
  body text not null,
  tool text check (tool in ('budget', 'per', 'ordre', 'patrimoine', 'securite', 'jours', 'journal', 'quiz')),
  tool_data jsonb,
  is_free boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.guide_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  amount_fcfa int not null default 5000 check (amount_fcfa > 0),
  payment_method text not null check (payment_method in ('wave', 'orange_money', 'agregateur')),
  payment_reference text check (char_length(payment_reference) between 4 and 80),
  status text not null default 'en_attente' check (status in ('en_attente', 'payee', 'refusee', 'remboursee')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id) on delete set null
);

-- Une seule commande en attente ou payée par membre ; une référence ne sert qu'une fois.
create unique index if not exists guide_orders_one_active_idx
  on public.guide_orders (user_id) where status in ('en_attente', 'payee');
create unique index if not exists guide_orders_reference_idx
  on public.guide_orders (payment_method, lower(payment_reference)) where status in ('en_attente', 'payee');

create or replace function private.owns_guide()
returns boolean language sql stable security definer set search_path = public
as $$
  select private.has_role('admin') or exists (
    select 1 from public.guide_orders where user_id = auth.uid() and status = 'payee'
  );
$$;

create or replace function private.stamp_guide_order()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    new.reviewed_at := now();
    new.reviewed_by := auth.uid();
  end if;
  return new;
end;
$$;

revoke execute on function private.owns_guide(), private.stamp_guide_order() from public, anon;
grant execute on function private.owns_guide() to authenticated;

drop trigger if exists guide_orders_stamp on public.guide_orders;
create trigger guide_orders_stamp before update on public.guide_orders
for each row execute function private.stamp_guide_order();

alter table public.guide_chapters enable row level security;
alter table public.guide_orders enable row level security;

-- Texte : lecture seule. Écriture réservée au serveur.
revoke all on public.guide_chapters from anon, authenticated;
grant select on public.guide_chapters to authenticated;
drop policy if exists "guide_chapters_select_owner" on public.guide_chapters;
create policy "guide_chapters_select_owner" on public.guide_chapters
for select to authenticated using (is_free or private.owns_guide());

-- Commandes : le membre déclare son paiement, mais ne choisit ni le montant ni le statut.
revoke all on public.guide_orders from anon, authenticated;
grant select on public.guide_orders to authenticated;
grant insert (payment_method, payment_reference) on public.guide_orders to authenticated;
grant update (status) on public.guide_orders to authenticated;

drop policy if exists "guide_orders_select_own_or_support" on public.guide_orders;
create policy "guide_orders_select_own_or_support" on public.guide_orders
for select to authenticated using (user_id = auth.uid() or private.is_support());

drop policy if exists "guide_orders_insert_own" on public.guide_orders;
create policy "guide_orders_insert_own" on public.guide_orders
for insert to authenticated
with check (user_id = auth.uid() and status = 'en_attente' and payment_reference is not null
  and payment_method in ('wave', 'orange_money'));

drop policy if exists "guide_orders_update_admin" on public.guide_orders;
create policy "guide_orders_update_admin" on public.guide_orders
for update to authenticated using (private.is_admin()) with check (private.is_admin());
