-- NAFA Invest : fonctions d'accès, règles RLS et droits par colonne.
--
-- Principe : le navigateur ne peut jamais modifier le plan d'abonnement ni le statut
-- d'un membre. Ces valeurs ne changent que côté serveur (webhook de paiement ou
-- fonction serveur avec la clé service_role, qui contourne la RLS).

-- ---------------------------------------------------------------------------
-- Fonctions d'accès
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and subscription_plan = 'admin'
  );
$$;

create or replace function public.is_elite_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and subscription_plan in ('elite', 'founder', 'admin')
  );
$$;

revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.is_elite_member() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_elite_member() to authenticated;

-- ---------------------------------------------------------------------------
-- Création automatique du profil à l'inscription
-- (le client n'a plus besoin, ni le droit, d'insérer dans profiles)
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, country, investor_level, risk_profile)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1)),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    nullif(new.raw_user_meta_data ->> 'country', ''),
    'Débutant',
    'Prudent'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Activation de la RLS
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.investor_diagnostics enable row level security;
alter table public.user_portfolios enable row level security;
alter table public.user_portfolio_lines enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.circle_members enable row level security;
alter table public.circle_events enable row level security;
alter table public.circle_registrations enable row level security;
alter table public.circle_groups enable row level security;
alter table public.circle_messages enable row level security;

-- ---------------------------------------------------------------------------
-- Droits par table et par colonne
-- Les visiteurs non connectés (anon) n'ont accès à aucune table.
-- ---------------------------------------------------------------------------

revoke all on all tables in schema public from anon;

-- profiles : lecture, et modification limitée aux champs personnels.
-- subscription_plan, email et id ne sont jamais modifiables depuis le navigateur.
revoke all on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, phone, country, investor_level, risk_profile)
  on public.profiles to authenticated;

-- subscriptions : lecture seule ; écriture réservée au serveur (service_role).
revoke all on public.subscriptions from authenticated;
grant select on public.subscriptions to authenticated;

-- circle_registrations : on s'inscrit soi-même, le statut est géré par un admin.
revoke all on public.circle_registrations from authenticated;
grant select, delete on public.circle_registrations to authenticated;
grant insert (event_id, user_id) on public.circle_registrations to authenticated;
grant update (status) on public.circle_registrations to authenticated;

-- Tables d'espace personnel : accès complet, filtré par la RLS.
grant select, insert, update, delete on
  public.investor_diagnostics,
  public.user_portfolios,
  public.user_portfolio_lines,
  public.ai_conversations,
  public.ai_messages,
  public.circle_members,
  public.circle_events,
  public.circle_groups,
  public.circle_messages
to authenticated;

-- ---------------------------------------------------------------------------
-- circle_members : un membre peut modifier sa fiche, pas son statut.
-- ---------------------------------------------------------------------------

create or replace function public.protect_circle_member_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'service_role' or public.is_admin() then
    return new;
  end if;

  if new.user_id is distinct from old.user_id
     or new.status is distinct from old.status
     or new.member_since is distinct from old.member_since then
    raise exception 'Seul un administrateur peut modifier le statut d''un membre.'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

revoke execute on function public.protect_circle_member_fields() from public, anon, authenticated;

drop trigger if exists circle_members_protect_fields on public.circle_members;
create trigger circle_members_protect_fields
before update on public.circle_members
for each row execute function public.protect_circle_member_fields();

-- ---------------------------------------------------------------------------
-- Règles RLS
-- ---------------------------------------------------------------------------

-- profiles
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
on public.profiles for select to authenticated
using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_insert_own" on public.profiles;

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
on public.profiles for update to authenticated
using (auth.uid() = id or public.is_admin())
with check (auth.uid() = id or public.is_admin());

-- subscriptions
drop policy if exists "subscriptions_select_own_or_admin" on public.subscriptions;
create policy "subscriptions_select_own_or_admin"
on public.subscriptions for select to authenticated
using (auth.uid() = user_id or public.is_admin());

drop policy if exists "subscriptions_insert_admin" on public.subscriptions;
drop policy if exists "subscriptions_update_admin" on public.subscriptions;

-- investor_diagnostics
drop policy if exists "diagnostics_crud_own_or_admin" on public.investor_diagnostics;
create policy "diagnostics_crud_own_or_admin"
on public.investor_diagnostics for all to authenticated
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

-- user_portfolios
drop policy if exists "portfolios_crud_own_or_admin" on public.user_portfolios;
create policy "portfolios_crud_own_or_admin"
on public.user_portfolios for all to authenticated
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

-- user_portfolio_lines
drop policy if exists "portfolio_lines_crud_owner_or_admin" on public.user_portfolio_lines;
create policy "portfolio_lines_crud_owner_or_admin"
on public.user_portfolio_lines for all to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.user_portfolios
    where user_portfolios.id = user_portfolio_lines.portfolio_id
      and user_portfolios.user_id = auth.uid()
  )
)
with check (
  public.is_admin()
  or exists (
    select 1 from public.user_portfolios
    where user_portfolios.id = user_portfolio_lines.portfolio_id
      and user_portfolios.user_id = auth.uid()
  )
);

-- ai_conversations
drop policy if exists "ai_conversations_crud_own_or_admin" on public.ai_conversations;
create policy "ai_conversations_crud_own_or_admin"
on public.ai_conversations for all to authenticated
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

-- ai_messages
drop policy if exists "ai_messages_crud_owner_or_admin" on public.ai_messages;
create policy "ai_messages_crud_owner_or_admin"
on public.ai_messages for all to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.ai_conversations
    where ai_conversations.id = ai_messages.conversation_id
      and ai_conversations.user_id = auth.uid()
  )
)
with check (
  public.is_admin()
  or exists (
    select 1 from public.ai_conversations
    where ai_conversations.id = ai_messages.conversation_id
      and ai_conversations.user_id = auth.uid()
  )
);

-- circle_members
drop policy if exists "circle_members_select_own_elite_or_admin" on public.circle_members;
create policy "circle_members_select_own_elite_or_admin"
on public.circle_members for select to authenticated
using (auth.uid() = user_id or public.is_elite_member() or public.is_admin());

drop policy if exists "circle_members_insert_admin" on public.circle_members;
create policy "circle_members_insert_admin"
on public.circle_members for insert to authenticated
with check (public.is_admin());

drop policy if exists "circle_members_update_own_or_admin" on public.circle_members;
create policy "circle_members_update_own_or_admin"
on public.circle_members for update to authenticated
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "circle_members_delete_admin" on public.circle_members;
create policy "circle_members_delete_admin"
on public.circle_members for delete to authenticated
using (public.is_admin());

-- circle_events
drop policy if exists "circle_events_select_elite_or_admin" on public.circle_events;
create policy "circle_events_select_elite_or_admin"
on public.circle_events for select to authenticated
using (public.is_elite_member() or public.is_admin());

drop policy if exists "circle_events_insert_admin" on public.circle_events;
create policy "circle_events_insert_admin"
on public.circle_events for insert to authenticated
with check (public.is_admin());

drop policy if exists "circle_events_update_admin" on public.circle_events;
create policy "circle_events_update_admin"
on public.circle_events for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "circle_events_delete_admin" on public.circle_events;
create policy "circle_events_delete_admin"
on public.circle_events for delete to authenticated
using (public.is_admin());

-- circle_registrations
drop policy if exists "circle_registrations_crud_own_or_admin" on public.circle_registrations;

drop policy if exists "circle_registrations_select_own_or_admin" on public.circle_registrations;
create policy "circle_registrations_select_own_or_admin"
on public.circle_registrations for select to authenticated
using (auth.uid() = user_id or public.is_admin());

drop policy if exists "circle_registrations_insert_own_elite" on public.circle_registrations;
create policy "circle_registrations_insert_own_elite"
on public.circle_registrations for insert to authenticated
with check (auth.uid() = user_id and public.is_elite_member());

drop policy if exists "circle_registrations_update_admin" on public.circle_registrations;
create policy "circle_registrations_update_admin"
on public.circle_registrations for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "circle_registrations_delete_own_or_admin" on public.circle_registrations;
create policy "circle_registrations_delete_own_or_admin"
on public.circle_registrations for delete to authenticated
using (auth.uid() = user_id or public.is_admin());

-- circle_groups
drop policy if exists "circle_groups_select_elite_or_admin" on public.circle_groups;
create policy "circle_groups_select_elite_or_admin"
on public.circle_groups for select to authenticated
using (public.is_elite_member() or public.is_admin());

drop policy if exists "circle_groups_insert_admin" on public.circle_groups;
create policy "circle_groups_insert_admin"
on public.circle_groups for insert to authenticated
with check (public.is_admin());

drop policy if exists "circle_groups_update_admin" on public.circle_groups;
create policy "circle_groups_update_admin"
on public.circle_groups for update to authenticated
using (public.is_admin())
with check (public.is_admin());

-- circle_messages : un membre Elite lit tout et n'écrit qu'en son nom.
drop policy if exists "circle_messages_crud_elite_or_admin" on public.circle_messages;

drop policy if exists "circle_messages_select_elite_or_admin" on public.circle_messages;
create policy "circle_messages_select_elite_or_admin"
on public.circle_messages for select to authenticated
using (public.is_elite_member() or public.is_admin());

drop policy if exists "circle_messages_insert_own_elite" on public.circle_messages;
create policy "circle_messages_insert_own_elite"
on public.circle_messages for insert to authenticated
with check (auth.uid() = user_id and public.is_elite_member());

drop policy if exists "circle_messages_modify_own_or_admin" on public.circle_messages;
create policy "circle_messages_modify_own_or_admin"
on public.circle_messages for update to authenticated
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "circle_messages_delete_own_or_admin" on public.circle_messages;
create policy "circle_messages_delete_own_or_admin"
on public.circle_messages for delete to authenticated
using (auth.uid() = user_id or public.is_admin());
