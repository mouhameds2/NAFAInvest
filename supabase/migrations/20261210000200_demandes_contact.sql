-- NAFA Invest : demandes envoyées depuis le formulaire de contact / liste d'attente.
-- Tout visiteur peut envoyer une demande ; personne ne peut lire celles des autres.
-- Seuls l'admin et le support les consultent (Espace équipe) et en changent le statut.

create table if not exists public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 1 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  phone text check (char_length(phone) <= 40),
  country text check (char_length(country) <= 80),
  profile text not null check (profile in ('débutant', 'investisseur', 'expert', 'diaspora', 'entreprise')),
  message text check (char_length(message) <= 3000),
  status text not null default 'nouveau' check (status in ('nouveau', 'traité')),
  user_id uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists contact_requests_created_at_idx on public.contact_requests (created_at desc);

alter table public.contact_requests enable row level security;

revoke all on public.contact_requests from anon, authenticated;
grant insert (full_name, email, phone, country, profile, message) on public.contact_requests to anon, authenticated;
grant select on public.contact_requests to authenticated;
grant update (status) on public.contact_requests to authenticated;

drop policy if exists "contact_requests_insert_anyone" on public.contact_requests;
create policy "contact_requests_insert_anyone"
on public.contact_requests for insert to anon, authenticated
with check (status = 'nouveau');

drop policy if exists "contact_requests_select_support" on public.contact_requests;
create policy "contact_requests_select_support"
on public.contact_requests for select to authenticated
using (private.is_support());

drop policy if exists "contact_requests_update_support" on public.contact_requests;
create policy "contact_requests_update_support"
on public.contact_requests for update to authenticated
using (private.is_support())
with check (private.is_support());

-- Limite anti-abus : 5 demandes par adresse e-mail et par heure.
create or replace function private.limit_contact_requests()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (
    select count(*) from public.contact_requests
    where lower(email) = lower(new.email) and created_at > now() - interval '1 hour'
  ) >= 5 then
    raise exception 'Trop de demandes envoyées. Réessayez dans une heure.' using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke execute on function private.limit_contact_requests() from public, anon, authenticated;

drop trigger if exists contact_requests_limit on public.contact_requests;
create trigger contact_requests_limit
before insert on public.contact_requests
for each row execute function private.limit_contact_requests();
