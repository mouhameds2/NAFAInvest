-- NAFA Invest : le profil de risque n'est plus inventé à l'inscription.
-- Avant, chaque nouveau membre recevait « Débutant / Prudent » avant même son
-- premier diagnostic. Désormais ces champs restent vides jusqu'au diagnostic.

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, country)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1)),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    nullif(new.raw_user_meta_data ->> 'country', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated;

-- Membres existants sans aucun diagnostic : on efface les valeurs par défaut.
update public.profiles p
set investor_level = null, risk_profile = null
where not exists (select 1 from public.investor_diagnostics d where d.user_id = p.id)
  and p.investor_level is not distinct from 'Débutant'
  and p.risk_profile is not distinct from 'Prudent';
