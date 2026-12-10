-- NAFA Invest : sortir les fonctions d'accès de l'API publique.
-- Dans le schéma public, is_admin() et is_elite_member() étaient appelables
-- via /rest/v1/rpc/... (alerte « Advisors » de Supabase). Le schéma private
-- n'est pas exposé par l'API ; les règles RLS continuent de les utiliser.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

alter function public.is_admin() set schema private;
alter function public.is_elite_member() set schema private;
alter function public.handle_new_user() set schema private;
alter function public.protect_circle_member_fields() set schema private;

-- Ces deux fonctions appellent is_admin() par son nom : on les met à jour.
create or replace function private.is_elite_member()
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

create or replace function private.protect_circle_member_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'service_role' or private.is_admin() then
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

revoke execute on all functions in schema private from public, anon;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.is_elite_member() to authenticated;
