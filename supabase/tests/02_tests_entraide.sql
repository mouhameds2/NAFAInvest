-- Tests de l'espace d'entraide. À lancer sur une base Postgres VIDE de test, après
-- 00_stub_supabase_local.sql puis les fichiers de supabase/migrations.
-- Chaque ligne affiche « ok » ou « ÉCHEC ». Ne jamais lancer sur la base de production.
\set ON_ERROR_STOP 1
\pset tuples_only on
\pset format unaligned
create schema if not exists t;
grant usage on schema t to authenticated, anon;
-- Exécute une commande et compare le résultat : nombre de lignes attendu, ou erreur attendue (-1).
create or replace function t.essai(label text, commande text, attendu integer) returns text
language plpgsql as $$
declare n integer;
begin
  begin
    execute commande; get diagnostics n = row_count;
  exception when others then n := -1; label := label || ' [' || sqlerrm || ']';
  end;
  return case when n = attendu then 'ok     ' else 'ÉCHEC  ' end || label;
end $$;
create or replace function t.moi(n integer) returns void language sql as
$$ select set_config('request.jwt.claim.sub', 'a000000' || n || '-0000-0000-0000-000000000000', false) $$;

insert into auth.users select ('a000000'||n||'-0000-0000-0000-000000000000')::uuid, 'f'||n||'@test.sn', '{}' from generate_series(1,7) n;
insert into user_roles (user_id, role) values ('a0000006-0000-0000-0000-000000000000','moderator'), ('a0000007-0000-0000-0000-000000000000','editor');

set role anon;
select t.essai('visiteur : ne lit pas les questions', 'select 1 from forum_questions', -1);
set role authenticated;
select t.moi(1);
select t.essai('question sans pseudo refusée', $$insert into forum_questions (topic,title) values ('sgi','Comment choisir une SGI ?')$$, -1);
select t.essai('pseudo réservé refusé', $$insert into forum_profiles (pseudo) values ('Support_NAFA')$$, -1);
select t.essai('création du pseudo', $$insert into forum_profiles (pseudo) values ('Awa_Dakar')$$, 1);
select t.moi(2);
select t.essai('pseudo déjà pris refusé', $$insert into forum_profiles (pseudo) values ('awa_dakar')$$, -1);
select t.essai('pseudo 2', $$insert into forum_profiles (pseudo) values ('Koffi')$$, 1);
select t.moi(3); select t.essai('pseudo 3', $$insert into forum_profiles (pseudo) values ('Binta')$$, 1);
select t.moi(4); select t.essai('pseudo 4', $$insert into forum_profiles (pseudo) values ('Moussa')$$, 1);
select t.moi(5); select t.essai('pseudo 5', $$insert into forum_profiles (pseudo) values ('Élodie')$$, 1);
select t.moi(6); select t.essai('pseudo modérateur', $$insert into forum_profiles (pseudo) values ('Equipe NAFA')$$, 1);
select t.moi(7); select t.essai('pseudo éditeur', $$insert into forum_profiles (pseudo) values ('Editeur NAFA')$$, 1);

select t.moi(1);
select t.essai('question valide', $$insert into forum_questions (topic,title,body) values ('sgi','Comment choisir une SGI ?','Je débute avec 100 000 000 FCFA, voir https://www.brvm.org/fr.')$$, 1);
select t.essai('question au nom d''un autre refusée', $$insert into forum_questions (author_id,topic,title) values ('a0000002-0000-0000-0000-000000000000','sgi','Une fausse question ?')$$, -1);
select t.essai('publication au nom de NAFA refusée', $$insert into forum_questions (topic,title,as_team) values ('sgi','Une fausse annonce ?',true)$$, -1);
select t.essai('lien refusé', $$insert into forum_questions (topic,title,body) values ('sgi','Regardez cette offre','http://gain-facile.com')$$, -1);
select t.essai('faux domaine brvm refusé', $$insert into forum_questions (topic,title,body) values ('sgi','Regardez cette offre','https://brvm.org.gain.com/x')$$, -1);
select t.essai('site sans http refusé', $$insert into forum_questions (topic,title,body) values ('sgi','Regardez cette offre','va sur gain-facile.com')$$, -1);
select t.essai('faux préfixe brvm refusé', $$insert into forum_questions (topic,title,body) values ('sgi','Regardez cette offre','va sur vraie-brvm.org')$$, -1);
select t.essai('numéro +221 refusé', $$insert into forum_questions (topic,title,body) values ('sgi','Regardez cette offre','Appelle +221 77 123 45 67')$$, -1);
select t.essai('numéro local refusé', $$insert into forum_questions (topic,title,body) values ('sgi','Regardez cette offre','Appelle 77 123 45 67')$$, -1);
select t.essai('e-mail refusé', $$insert into forum_questions (topic,title,body) values ('sgi','Regardez cette offre','ecris a x@gmail.com')$$, -1);

select t.moi(2);
select t.essai('réponse valide', $$insert into forum_answers (question_id,body) select id,'Compare les frais et le dépôt minimum.' from forum_questions$$, 1);
select t.essai('auto-désignation meilleure réponse refusée', $$update forum_questions set best_answer_id = (select id from forum_answers limit 1)$$, 0);
select t.essai('un membre ne masque pas', $$update forum_answers set status='masqué'$$, 0);
select t.essai('un membre ne supprime pas la question d''un autre', $$delete from forum_questions$$, 0);
select t.essai('compteur à 1', $$select 1 from forum_questions where answer_count = 1$$, 1);
select t.moi(1);
select t.essai('question avec réponse non supprimable', $$delete from forum_questions$$, 0);
select t.essai('modifier son texte refusé', $$update forum_questions set body='x'$$, 0);

select t.moi(6);
select t.essai('modérateur choisit la meilleure réponse', $$update forum_questions set best_answer_id = (select id from forum_answers limit 1)$$, 1);
select t.moi(7);
select t.essai('éditeur ne modère pas', $$update forum_answers set status='masqué'$$, 0);
select t.essai('éditeur répond au nom de NAFA', $$insert into forum_answers (question_id,body,as_team) select id,'Voir la liste des SGI agréées.',true from forum_questions$$, 1);

select t.essai('éditeur corrige une réponse de l''équipe', $$update forum_answers set body='Voir la liste des SGI sur brvm.org.' where as_team$$, 1);
select t.essai('la correction est datée', $$select 1 from forum_answers where as_team and edited_at is not null$$, 1);
select t.essai('éditeur ne masque pas un message de l''équipe', $$update forum_answers set status='masqué' where as_team$$, -1);
select t.essai('éditeur ne modifie pas un membre', $$update forum_answers set body='x y' where not as_team$$, 0);
select t.essai('éditeur ne falsifie pas la date', $$update forum_answers set edited_at=null where as_team$$, -1);
select t.moi(6);
select t.essai('modérateur ne modifie pas la réponse d''un membre', $$update forum_answers set body='x y' where not as_team$$, -1);
select t.essai('modérateur ne modifie pas la question d''un membre', $$update forum_questions set title='Titre remplacé ici'$$, -1);
select t.moi(2);
select t.essai('un membre ne modifie pas l''équipe', $$update forum_answers set body='x y' where as_team$$, 0);
select t.moi(1); select t.essai('signalement 1', $$insert into forum_reports (answer_id,reason) select id,'arnaque' from forum_answers where not as_team$$, 1);
select t.essai('double signalement refusé', $$insert into forum_reports (answer_id,reason) select id,'arnaque' from forum_answers where not as_team$$, -1);
select t.moi(3); select t.essai('signalement 2', $$insert into forum_reports (answer_id,reason) select id,'arnaque' from forum_answers where not as_team$$, 1);
select t.essai('un membre ne voit que ses signalements', $$select 1 from forum_reports$$, 1);
select t.moi(4); select t.essai('signalement 3', $$insert into forum_reports (answer_id,reason) select id,'conseil' from forum_answers where not as_team$$, 1);
select t.essai('réponse masquée après 3 signalements', $$select 1 from forum_answers where not as_team$$, 0);
select t.essai('meilleure réponse retirée', $$select 1 from forum_questions where best_answer_id is null and answer_count = 1$$, 1);
select t.moi(2); select t.essai('l''auteur voit sa réponse masquée', $$select 1 from forum_answers where status='masqué'$$, 1);
select t.essai('l''auteur ne peut pas la supprimer', $$delete from forum_answers where status='masqué'$$, 0);
select t.moi(6);
select t.essai('modérateur voit les 3 signalements', $$select 1 from forum_reports$$, 3);
select t.essai('modérateur traite', $$update forum_reports set status='traité'$$, 3);
select t.essai('modérateur rétablit', $$update forum_answers set status='visible' where status='masqué'$$, 1);
select t.essai('modérateur suspend', $$update forum_profiles set suspended = true where pseudo='Koffi'$$, 1);
select t.moi(2);
select t.essai('membre suspendu ne publie plus', $$insert into forum_answers (question_id,body) select id,'Encore moi' from forum_questions$$, -1);
select t.essai('membre suspendu ne se rétablit pas', $$update forum_profiles set suspended = false$$, 0);
select t.essai('membre suspendu ne recrée pas de pseudo', $$delete from forum_profiles$$, -1);
select t.moi(6); select t.essai('modérateur masque la question', $$update forum_questions set status='masqué'$$, 1);
select t.moi(3);
select t.essai('question masquée invisible', $$select 1 from forum_questions$$, 0);
select t.essai('ses réponses aussi', $$select 1 from forum_answers$$, 0);
select t.essai('4 questions', $$insert into forum_questions (topic,title) select 'debuter','Question numéro ' || n from generate_series(1,4) n$$, 4);
select t.essai('5e question', $$insert into forum_questions (topic,title) values ('debuter','Question cinq ?')$$, 1);
select t.essai('6e question refusée', $$insert into forum_questions (topic,title) values ('debuter','Question six ?')$$, -1);
select t.essai('supprime sa question sans réponse', $$delete from forum_questions where title='Question cinq ?'$$, 1);
select t.essai('les e-mails des autres restent privés', $$select 1 from profiles$$, 1);
reset role;
