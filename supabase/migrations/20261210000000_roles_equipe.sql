-- NAFA Invest : rôles de l'équipe, séparés des abonnements.
--
-- L'abonnement (profiles.subscription_plan) dit à quel contenu un membre a accès.
-- Le rôle (user_roles) dit quels outils de gestion il peut utiliser.
--   admin      : tout, y compris attribuer les rôles
--   editor     : rédige et publie le contenu premium (analyses, académies…)
--   moderator  : anime NAFA Circle (membres, événements, inscriptions, messages)
--   support    : consulte les comptes et abonnements pour aider, sans rien modifier
-- Un membre sans rôle est un membre normal. Une personne peut cumuler plusieurs rôles.
-- Seul un admin (ou le serveur) peut attribuer ou retirer un rôle ; tout est journalisé.

do $$
begin
  if not exists (select 1 from pg_type where typname = 'app_role' and typnamespace = 'public'::regnamespace) then
    create type public.app_role as enum ('admin', 'editor', 'moderator', 'support');
  end if;
end $$;

create table if not exists public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  granted_by uuid default auth.uid() references public.profiles(id) on delete set null,
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table if not exists public.role_audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  target_user_id uuid not null,
  role public.app_role not null,
  action text not null check (action in ('grant', 'revoke')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Fonctions de rôle (schéma private, non exposé par l'API)
-- ---------------------------------------------------------------------------

create or replace function private.has_role(wanted public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = wanted
  );
$$;

-- is_admin() repose désormais sur le rôle, plus sur l'abonnement.
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select private.has_role('admin');
$$;

create or replace function private.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select private.has_role('admin') or private.has_role('moderator');
$$;

create or replace function private.is_editor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select private.has_role('admin') or private.has_role('editor');
$$;

create or replace function private.is_support()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select private.has_role('admin') or private.has_role('support');
$$;

-- Accès NAFA Circle : abonnement Elite/Fondateur, ou rôle admin/modérateur.
create or replace function private.is_elite_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select private.is_moderator() or exists (
    select 1 from public.profiles
    where id = auth.uid()
      and subscription_plan in ('elite', 'founder')
  );
$$;

-- Les modérateurs gèrent le statut des membres du cercle.
create or replace function private.protect_circle_member_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'service_role' or private.is_moderator() then
    return new;
  end if;

  if new.user_id is distinct from old.user_id
     or new.status is distinct from old.status
     or new.member_since is distinct from old.member_since then
    raise exception 'Seul un modérateur peut modifier le statut d''un membre.'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

revoke execute on all functions in schema private from public, anon;
grant execute on function
  private.has_role(public.app_role),
  private.is_admin(),
  private.is_moderator(),
  private.is_editor(),
  private.is_support(),
  private.is_elite_member(),
  private.plan_rank(text),
  private.current_plan_rank()
to authenticated;

-- ---------------------------------------------------------------------------
-- Journal et garde-fous sur user_roles
-- ---------------------------------------------------------------------------

create or replace function private.log_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.role_audit_log (actor_id, target_user_id, role, action)
    values (auth.uid(), new.user_id, new.role, 'grant');
    return new;
  end if;

  if old.role = 'admin'
     and not exists (
       select 1 from public.user_roles
       where role = 'admin' and user_id <> old.user_id
     ) then
    raise exception 'Impossible de retirer le dernier administrateur.'
      using errcode = '42501';
  end if;

  insert into public.role_audit_log (actor_id, target_user_id, role, action)
  values (auth.uid(), old.user_id, old.role, 'revoke');
  return old;
end;
$$;

revoke execute on function private.log_role_change() from public, anon, authenticated;

drop trigger if exists user_roles_log_insert on public.user_roles;
create trigger user_roles_log_insert
after insert on public.user_roles
for each row execute function private.log_role_change();

drop trigger if exists user_roles_log_delete on public.user_roles;
create trigger user_roles_log_delete
before delete on public.user_roles
for each row execute function private.log_role_change();

-- ---------------------------------------------------------------------------
-- Droits et règles RLS des nouvelles tables
-- ---------------------------------------------------------------------------

alter table public.user_roles enable row level security;
alter table public.role_audit_log enable row level security;

revoke all on public.user_roles from anon, authenticated;
grant select, delete on public.user_roles to authenticated;
grant insert (user_id, role) on public.user_roles to authenticated;

revoke all on public.role_audit_log from anon, authenticated;
grant select on public.role_audit_log to authenticated;

drop policy if exists "user_roles_select_own_or_admin" on public.user_roles;
create policy "user_roles_select_own_or_admin"
on public.user_roles for select to authenticated
using (user_id = auth.uid() or private.is_admin());

drop policy if exists "user_roles_insert_admin" on public.user_roles;
create policy "user_roles_insert_admin"
on public.user_roles for insert to authenticated
with check (private.is_admin());

drop policy if exists "user_roles_delete_admin" on public.user_roles;
create policy "user_roles_delete_admin"
on public.user_roles for delete to authenticated
using (private.is_admin());

drop policy if exists "role_audit_log_select_admin" on public.role_audit_log;
create policy "role_audit_log_select_admin"
on public.role_audit_log for select to authenticated
using (private.is_admin());

-- ---------------------------------------------------------------------------
-- Règles existantes étendues aux rôles
-- ---------------------------------------------------------------------------

-- Support : consulte les profils et les abonnements (lecture seule).
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
drop policy if exists "profiles_select_own_or_staff" on public.profiles;
create policy "profiles_select_own_or_staff"
on public.profiles for select to authenticated
using (auth.uid() = id or private.is_support());

drop policy if exists "subscriptions_select_own_or_admin" on public.subscriptions;
drop policy if exists "subscriptions_select_own_or_staff" on public.subscriptions;
create policy "subscriptions_select_own_or_staff"
on public.subscriptions for select to authenticated
using (auth.uid() = user_id or private.is_support());

-- Éditeur : lit, crée, modifie et supprime le contenu premium.
grant insert, update, delete on public.premium_content to authenticated;

drop policy if exists "premium_content_select_by_plan" on public.premium_content;
create policy "premium_content_select_by_plan"
on public.premium_content for select to authenticated
using (private.is_editor() or private.current_plan_rank() >= private.plan_rank(required_plan));

drop policy if exists "premium_content_insert_editor" on public.premium_content;
create policy "premium_content_insert_editor"
on public.premium_content for insert to authenticated
with check (private.is_editor());

drop policy if exists "premium_content_update_editor" on public.premium_content;
create policy "premium_content_update_editor"
on public.premium_content for update to authenticated
using (private.is_editor())
with check (private.is_editor());

drop policy if exists "premium_content_delete_editor" on public.premium_content;
create policy "premium_content_delete_editor"
on public.premium_content for delete to authenticated
using (private.is_editor());

-- Modérateur : anime NAFA Circle.
drop policy if exists "circle_members_insert_admin" on public.circle_members;
drop policy if exists "circle_members_insert_moderator" on public.circle_members;
create policy "circle_members_insert_moderator"
on public.circle_members for insert to authenticated
with check (private.is_moderator());

drop policy if exists "circle_members_update_own_or_admin" on public.circle_members;
drop policy if exists "circle_members_update_own_or_moderator" on public.circle_members;
create policy "circle_members_update_own_or_moderator"
on public.circle_members for update to authenticated
using (auth.uid() = user_id or private.is_moderator())
with check (auth.uid() = user_id or private.is_moderator());

drop policy if exists "circle_members_delete_admin" on public.circle_members;
drop policy if exists "circle_members_delete_moderator" on public.circle_members;
create policy "circle_members_delete_moderator"
on public.circle_members for delete to authenticated
using (private.is_moderator());

drop policy if exists "circle_events_insert_admin" on public.circle_events;
drop policy if exists "circle_events_insert_moderator" on public.circle_events;
create policy "circle_events_insert_moderator"
on public.circle_events for insert to authenticated
with check (private.is_moderator());

drop policy if exists "circle_events_update_admin" on public.circle_events;
drop policy if exists "circle_events_update_moderator" on public.circle_events;
create policy "circle_events_update_moderator"
on public.circle_events for update to authenticated
using (private.is_moderator())
with check (private.is_moderator());

drop policy if exists "circle_events_delete_admin" on public.circle_events;
drop policy if exists "circle_events_delete_moderator" on public.circle_events;
create policy "circle_events_delete_moderator"
on public.circle_events for delete to authenticated
using (private.is_moderator());

drop policy if exists "circle_registrations_select_own_or_admin" on public.circle_registrations;
drop policy if exists "circle_registrations_select_own_or_moderator" on public.circle_registrations;
create policy "circle_registrations_select_own_or_moderator"
on public.circle_registrations for select to authenticated
using (auth.uid() = user_id or private.is_moderator());

drop policy if exists "circle_registrations_update_admin" on public.circle_registrations;
drop policy if exists "circle_registrations_update_moderator" on public.circle_registrations;
create policy "circle_registrations_update_moderator"
on public.circle_registrations for update to authenticated
using (private.is_moderator())
with check (private.is_moderator());

drop policy if exists "circle_registrations_delete_own_or_admin" on public.circle_registrations;
drop policy if exists "circle_registrations_delete_own_or_moderator" on public.circle_registrations;
create policy "circle_registrations_delete_own_or_moderator"
on public.circle_registrations for delete to authenticated
using (auth.uid() = user_id or private.is_moderator());

drop policy if exists "circle_groups_insert_admin" on public.circle_groups;
drop policy if exists "circle_groups_insert_moderator" on public.circle_groups;
create policy "circle_groups_insert_moderator"
on public.circle_groups for insert to authenticated
with check (private.is_moderator());

drop policy if exists "circle_groups_update_admin" on public.circle_groups;
drop policy if exists "circle_groups_update_moderator" on public.circle_groups;
create policy "circle_groups_update_moderator"
on public.circle_groups for update to authenticated
using (private.is_moderator())
with check (private.is_moderator());

drop policy if exists "circle_messages_modify_own_or_admin" on public.circle_messages;
drop policy if exists "circle_messages_update_own" on public.circle_messages;
create policy "circle_messages_update_own"
on public.circle_messages for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "circle_messages_delete_own_or_admin" on public.circle_messages;
drop policy if exists "circle_messages_delete_own_or_moderator" on public.circle_messages;
create policy "circle_messages_delete_own_or_moderator"
on public.circle_messages for delete to authenticated
using (auth.uid() = user_id or private.is_moderator());

-- ---------------------------------------------------------------------------
-- Reprise de l'ancien fonctionnement : un plan « admin » devient un rôle admin.
-- ---------------------------------------------------------------------------

insert into public.user_roles (user_id, role, granted_by)
select id, 'admin', null from public.profiles where subscription_plan = 'admin'
on conflict do nothing;
