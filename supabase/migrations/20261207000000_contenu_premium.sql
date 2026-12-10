-- NAFA Invest : contenu premium stocké en base et protégé par plan.
-- Avant, ce contenu était compilé dans le JavaScript public du site :
-- n'importe qui pouvait le lire. Désormais, une ligne n'est lisible que
-- par un membre connecté dont le plan est au moins égal à required_plan.

create table if not exists public.premium_content (
  slug text primary key,
  required_plan text not null
    check (required_plan in ('starter', 'investor', 'premium', 'elite', 'founder', 'admin')),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

-- Rang d'un plan (même ordre que planOrder dans src/lib/subscription.ts).
create or replace function private.plan_rank(plan text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case plan
    when 'free' then 0
    when 'starter' then 1
    when 'investor' then 2
    when 'premium' then 3
    when 'elite' then 4
    when 'founder' then 5
    when 'admin' then 6
    else 0
  end;
$$;

-- Rang du plan du membre connecté (0 s'il n'a pas de profil).
create or replace function private.current_plan_rank()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select private.plan_rank(subscription_plan) from public.profiles where id = auth.uid()),
    0
  );
$$;

revoke execute on function private.plan_rank(text) from public, anon;
revoke execute on function private.current_plan_rank() from public, anon;
grant execute on function private.plan_rank(text) to authenticated;
grant execute on function private.current_plan_rank() to authenticated;

alter table public.premium_content enable row level security;

-- Lecture seule pour les membres ; écriture réservée au serveur (service_role).
revoke all on public.premium_content from anon, authenticated;
grant select on public.premium_content to authenticated;

drop policy if exists "premium_content_select_by_plan" on public.premium_content;
create policy "premium_content_select_by_plan"
on public.premium_content for select to authenticated
using (private.current_plan_rank() >= private.plan_rank(required_plan));
