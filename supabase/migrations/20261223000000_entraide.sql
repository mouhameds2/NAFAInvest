-- NAFA Invest : espace d'entraide (questions / réponses entre membres).
--
-- - Réservé aux membres connectés ; tous les abonnements, y compris gratuit.
-- - Un pseudo public par membre : nom, e-mail et téléphone ne sont jamais exposés.
-- - Un contenu signalé par 3 membres est masqué jusqu'à l'avis d'un modérateur.
-- - Liens, e-mails et numéros de téléphone sont refusés (démarchage, arnaques).
-- - L'équipe (user_roles) peut publier au nom de NAFA Invest ; les modérateurs
--   masquent, rétablissent, suspendent et choisissent la meilleure réponse.

create table if not exists public.forum_profiles (
  user_id uuid primary key default auth.uid() references public.profiles(id) on delete cascade,
  pseudo text not null check (pseudo ~ '^[[:alnum:]][[:alnum:] ._-]{1,28}[[:alnum:]]$'),
  suspended boolean not null default false,
  charter_accepted_at timestamptz not null default now()
);
create unique index if not exists forum_profiles_pseudo_key on public.forum_profiles (lower(pseudo));

create table if not exists public.forum_questions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.forum_profiles(user_id) on delete cascade,
  topic text not null check (topic in ('debuter', 'sgi', 'titres', 'obligations', 'diaspora', 'autre')),
  title text not null check (char_length(btrim(title)) between 10 and 150),
  body text not null default '' check (char_length(body) <= 4000),
  as_team boolean not null default false,
  status text not null default 'visible' check (status in ('visible', 'masqué')),
  answer_count integer not null default 0,
  best_answer_id uuid,
  created_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now()
);
create index if not exists forum_questions_activity_idx on public.forum_questions (last_activity_at desc);
create index if not exists forum_questions_author_idx on public.forum_questions (author_id, created_at desc);

create table if not exists public.forum_answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.forum_questions(id) on delete cascade,
  author_id uuid not null default auth.uid() references public.forum_profiles(user_id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 2 and 4000),
  as_team boolean not null default false,
  status text not null default 'visible' check (status in ('visible', 'masqué')),
  created_at timestamptz not null default now()
);
create index if not exists forum_answers_question_idx on public.forum_answers (question_id, created_at);
create index if not exists forum_answers_author_idx on public.forum_answers (author_id, created_at desc);

alter table public.forum_questions drop constraint if exists forum_questions_best_answer_fkey;
alter table public.forum_questions add constraint forum_questions_best_answer_fkey
  foreign key (best_answer_id) references public.forum_answers(id) on delete set null;
create index if not exists forum_questions_best_answer_idx on public.forum_questions (best_answer_id);

create table if not exists public.forum_reports (
  id uuid primary key default gen_random_uuid(),
  question_id uuid references public.forum_questions(id) on delete cascade,
  answer_id uuid references public.forum_answers(id) on delete cascade,
  reporter_id uuid not null default auth.uid() references public.forum_profiles(user_id) on delete cascade,
  reason text not null check (reason in ('arnaque', 'conseil', 'irrespect', 'hors-sujet', 'autre')),
  status text not null default 'nouveau' check (status in ('nouveau', 'traité')),
  created_at timestamptz not null default now(),
  check (num_nonnulls(question_id, answer_id) = 1),
  unique (question_id, reporter_id),
  unique (answer_id, reporter_id)
);
create index if not exists forum_reports_status_idx on public.forum_reports (status, created_at desc);
create index if not exists forum_reports_reporter_idx on public.forum_reports (reporter_id);

-- ---------------------------------------------------------------------------
-- Fonctions (schéma private, non exposé par l'API)
-- ---------------------------------------------------------------------------

create or replace function private.is_staff()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = auth.uid()); $$;

create or replace function private.forum_can_post()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.forum_profiles where user_id = auth.uid() and not suspended);
$$;

-- Liens (hors sites de référence), e-mails, messageries et numéros de téléphone.
create or replace function private.forum_has_contact(content text)
returns boolean language sql immutable set search_path = ''
as $$
  select cleaned ~* '(https?://|www\.|wa\.me|t\.me/|bit\.ly|[a-z0-9._%+-]+@[a-z0-9-]+\.[a-z]{2,})'
      or cleaned ~* '[a-z0-9-]+\.(com|net|org|info|app|site|xyz|online|shop|io|fr|sn)\M'
      or cleaned ~ '(\+|\m00)[ ]?[1-9][0-9]{0,2}([ .-]?[0-9]{2,3}){3,}'
      or cleaned ~ '\m7[05678][ .-]?[0-9]{3}[ .-]?[0-9]{2}[ .-]?[0-9]{2}\M'
      or cleaned ~ '\m0[1-9]([ .-]?[0-9]{2}){4}\M'
  from (
    select regexp_replace(
      content,
      '(?<![[:alnum:]._/@-])(https?://)?(www\.)?(brvm\.org|amf-umoa\.org|nafa-invest\.vercel\.app)(/[^[:space:]]*)?(?=[.,;:!?)]*([[:space:]]|$))',
      ' ', 'gi') as cleaned
  ) as texte;
$$;

create or replace function private.forum_check_profile()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if not private.is_staff()
     and new.pseudo ~* '(nafa|admin|mod[eé]rat|support|officiel|brvm|amf)' then
    raise exception 'Entraide : ce pseudo est réservé à l''équipe.' using errcode = '42501';
  end if;
  return new;
end;
$$;

create or replace function private.forum_check_post()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  content text;
  recent integer;
begin
  if tg_table_name = 'forum_questions' then
    new.title := btrim(new.title);
    content := new.title || ' ' || new.body;
  else
    content := new.body;
  end if;

  if private.is_staff() then
    return new;
  end if;
  if new.as_team then
    raise exception 'Entraide : seule l''équipe peut publier au nom de NAFA Invest.' using errcode = '42501';
  end if;
  if private.forum_has_contact(content) then
    raise exception 'Entraide : les liens, e-mails et numéros de téléphone ne sont pas autorisés.'
      using errcode = '42501';
  end if;

  -- Un seul envoi à la fois par membre, pour que la limite soit exacte.
  perform pg_advisory_xact_lock(hashtextextended('forum' || new.author_id::text, 0));
  if tg_table_name = 'forum_questions' then
    select count(*) into recent from public.forum_questions
    where author_id = new.author_id and created_at > now() - interval '1 day';
    if recent >= 5 then
      raise exception 'Entraide : 5 questions maximum par jour. Revenez demain.' using errcode = '42501';
    end if;
  else
    select count(*) into recent from public.forum_answers
    where author_id = new.author_id and created_at > now() - interval '1 day';
    if recent >= 30 then
      raise exception 'Entraide : 30 réponses maximum par jour. Revenez demain.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

-- Compteur de réponses visibles et date de dernière activité.
create or replace function private.forum_refresh_question()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  target uuid := case when tg_op = 'DELETE' then old.question_id else new.question_id end;
begin
  update public.forum_questions q
  set answer_count = (select count(*) from public.forum_answers a where a.question_id = target and a.status = 'visible'),
      last_activity_at = case when tg_op = 'INSERT' then now() else q.last_activity_at end,
      best_answer_id = case
        when tg_op = 'UPDATE' and new.status = 'masqué' and q.best_answer_id = new.id then null
        else q.best_answer_id end
  where q.id = target;
  return null;
end;
$$;

create or replace function private.forum_check_best_answer()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if new.best_answer_id is not null and not exists (
    select 1 from public.forum_answers
    where id = new.best_answer_id and question_id = new.id and status = 'visible'
  ) then
    raise exception 'Entraide : cette réponse n''appartient pas à la question.' using errcode = '23514';
  end if;
  return new;
end;
$$;

-- Trois signalements non traités : masqué en attendant un modérateur.
-- Les messages de l'équipe ne sont jamais masqués automatiquement.
create or replace function private.forum_apply_reports()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if new.question_id is not null then
    if (select count(*) from public.forum_reports where question_id = new.question_id and status = 'nouveau') >= 3 then
      update public.forum_questions set status = 'masqué' where id = new.question_id and not as_team;
    end if;
  elsif (select count(*) from public.forum_reports where answer_id = new.answer_id and status = 'nouveau') >= 3 then
    update public.forum_answers set status = 'masqué' where id = new.answer_id and not as_team;
  end if;
  return null;
end;
$$;

revoke execute on all functions in schema private from public, anon;
revoke execute on function
  private.forum_check_profile(), private.forum_check_post(), private.forum_refresh_question(),
  private.forum_check_best_answer(), private.forum_apply_reports()
from authenticated;
grant execute on function private.is_staff(), private.forum_can_post() to authenticated;

drop trigger if exists forum_profiles_check on public.forum_profiles;
create trigger forum_profiles_check before insert on public.forum_profiles
for each row execute function private.forum_check_profile();

drop trigger if exists forum_questions_check on public.forum_questions;
create trigger forum_questions_check before insert on public.forum_questions
for each row execute function private.forum_check_post();

drop trigger if exists forum_answers_check on public.forum_answers;
create trigger forum_answers_check before insert on public.forum_answers
for each row execute function private.forum_check_post();

drop trigger if exists forum_answers_refresh on public.forum_answers;
create trigger forum_answers_refresh after insert or update of status or delete on public.forum_answers
for each row execute function private.forum_refresh_question();

drop trigger if exists forum_questions_best on public.forum_questions;
create trigger forum_questions_best before update of best_answer_id on public.forum_questions
for each row execute function private.forum_check_best_answer();

drop trigger if exists forum_reports_apply on public.forum_reports;
create trigger forum_reports_apply after insert on public.forum_reports
for each row execute function private.forum_apply_reports();

-- ---------------------------------------------------------------------------
-- Droits et règles RLS
-- ---------------------------------------------------------------------------

alter table public.forum_profiles enable row level security;
alter table public.forum_questions enable row level security;
alter table public.forum_answers enable row level security;
alter table public.forum_reports enable row level security;

revoke all on public.forum_profiles, public.forum_questions, public.forum_answers, public.forum_reports
from anon, authenticated;

grant select on public.forum_profiles, public.forum_questions, public.forum_answers, public.forum_reports to authenticated;
grant insert (pseudo) on public.forum_profiles to authenticated;
grant update (suspended) on public.forum_profiles to authenticated;
grant insert (topic, title, body, as_team) on public.forum_questions to authenticated;
grant update (status, best_answer_id) on public.forum_questions to authenticated;
grant insert (question_id, body, as_team) on public.forum_answers to authenticated;
grant update (status) on public.forum_answers to authenticated;
grant delete on public.forum_questions, public.forum_answers to authenticated;
grant insert (question_id, answer_id, reason) on public.forum_reports to authenticated;
grant update (status) on public.forum_reports to authenticated;

drop policy if exists "forum_profiles_select" on public.forum_profiles;
create policy "forum_profiles_select" on public.forum_profiles
for select to authenticated using (true);

drop policy if exists "forum_profiles_insert_own" on public.forum_profiles;
create policy "forum_profiles_insert_own" on public.forum_profiles
for insert to authenticated with check (user_id = (select auth.uid()) and not suspended);

drop policy if exists "forum_profiles_suspend" on public.forum_profiles;
create policy "forum_profiles_suspend" on public.forum_profiles
for update to authenticated
using ((select private.is_moderator())) with check ((select private.is_moderator()));

drop policy if exists "forum_questions_select" on public.forum_questions;
create policy "forum_questions_select" on public.forum_questions
for select to authenticated
using (status = 'visible' or author_id = (select auth.uid()) or (select private.is_moderator()));

drop policy if exists "forum_questions_insert_own" on public.forum_questions;
create policy "forum_questions_insert_own" on public.forum_questions
for insert to authenticated
with check (author_id = (select auth.uid()) and (select private.forum_can_post()));

drop policy if exists "forum_questions_moderate" on public.forum_questions;
create policy "forum_questions_moderate" on public.forum_questions
for update to authenticated
using ((select private.is_moderator())) with check ((select private.is_moderator()));

-- L'auteur retire sa question tant que personne n'a répondu.
drop policy if exists "forum_questions_delete" on public.forum_questions;
create policy "forum_questions_delete" on public.forum_questions
for delete to authenticated
using ((select private.is_moderator())
  or (author_id = (select auth.uid()) and answer_count = 0 and status = 'visible'));

-- Une réponse n'est lisible que si sa question l'est aussi.
drop policy if exists "forum_answers_select" on public.forum_answers;
create policy "forum_answers_select" on public.forum_answers
for select to authenticated
using (
  (status = 'visible' or author_id = (select auth.uid()) or (select private.is_moderator()))
  and exists (select 1 from public.forum_questions q where q.id = question_id)
);

drop policy if exists "forum_answers_insert_own" on public.forum_answers;
create policy "forum_answers_insert_own" on public.forum_answers
for insert to authenticated
with check (
  author_id = (select auth.uid()) and (select private.forum_can_post())
  and exists (select 1 from public.forum_questions q where q.id = question_id and q.status = 'visible')
);

drop policy if exists "forum_answers_moderate" on public.forum_answers;
create policy "forum_answers_moderate" on public.forum_answers
for update to authenticated
using ((select private.is_moderator())) with check ((select private.is_moderator()));

drop policy if exists "forum_answers_delete" on public.forum_answers;
create policy "forum_answers_delete" on public.forum_answers
for delete to authenticated
using ((select private.is_moderator()) or (author_id = (select auth.uid()) and status = 'visible'));

drop policy if exists "forum_reports_select" on public.forum_reports;
create policy "forum_reports_select" on public.forum_reports
for select to authenticated
using (reporter_id = (select auth.uid()) or (select private.is_moderator()));

drop policy if exists "forum_reports_insert_own" on public.forum_reports;
create policy "forum_reports_insert_own" on public.forum_reports
for insert to authenticated
with check (
  reporter_id = (select auth.uid()) and (select private.forum_can_post())
  and (question_id is null or exists (select 1 from public.forum_questions q where q.id = question_id))
  and (answer_id is null or exists (select 1 from public.forum_answers a where a.id = answer_id))
);

drop policy if exists "forum_reports_moderate" on public.forum_reports;
create policy "forum_reports_moderate" on public.forum_reports
for update to authenticated
using ((select private.is_moderator())) with check ((select private.is_moderator()));
