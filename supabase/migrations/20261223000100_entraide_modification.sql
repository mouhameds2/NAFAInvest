-- NAFA Invest : l'équipe peut corriger les messages publiés au nom de NAFA Invest.
-- Le texte d'un membre ne peut être modifié par personne, même un modérateur.

alter table public.forum_questions add column if not exists edited_at timestamptz;
alter table public.forum_answers add column if not exists edited_at timestamptz;

-- Fonction exécutée avec les droits de l'appelant : les mises à jour automatiques
-- (compteurs, masquage après signalements) ne passent pas par le rôle authenticated.
create or replace function private.forum_protect_post()
returns trigger language plpgsql set search_path = public
as $$
declare
  before_row jsonb := to_jsonb(old);
  after_row jsonb := to_jsonb(new);
begin
  if current_user <> 'authenticated' then
    return new;
  end if;
  if (before_row ->> 'status') is distinct from (after_row ->> 'status')
     or (before_row ->> 'best_answer_id') is distinct from (after_row ->> 'best_answer_id') then
    if not private.is_moderator() then
      raise exception 'Entraide : action réservée aux modérateurs.' using errcode = '42501';
    end if;
  end if;
  if (before_row ->> 'body') is distinct from (after_row ->> 'body')
     or (before_row ->> 'title') is distinct from (after_row ->> 'title') then
    if not (old.as_team and private.is_staff()) then
      raise exception 'Entraide : seuls les messages de l''équipe peuvent être modifiés.' using errcode = '42501';
    end if;
    new.edited_at := now();
  end if;
  return new;
end;
$$;
revoke execute on function private.forum_protect_post() from public, anon, authenticated;

drop trigger if exists forum_questions_protect on public.forum_questions;
create trigger forum_questions_protect before update on public.forum_questions
for each row execute function private.forum_protect_post();

drop trigger if exists forum_answers_protect on public.forum_answers;
create trigger forum_answers_protect before update on public.forum_answers
for each row execute function private.forum_protect_post();

grant update (title, body) on public.forum_questions to authenticated;
grant update (body) on public.forum_answers to authenticated;

drop policy if exists "forum_questions_moderate" on public.forum_questions;
create policy "forum_questions_moderate" on public.forum_questions
for update to authenticated
using ((select private.is_moderator()) or (as_team and (select private.is_staff())))
with check ((select private.is_moderator()) or (as_team and (select private.is_staff())));

drop policy if exists "forum_answers_moderate" on public.forum_answers;
create policy "forum_answers_moderate" on public.forum_answers
for update to authenticated
using ((select private.is_moderator()) or (as_team and (select private.is_staff())))
with check ((select private.is_moderator()) or (as_team and (select private.is_staff())));
