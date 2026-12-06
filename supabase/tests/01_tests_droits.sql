-- Tests des droits d'accès. À lancer sur une base Postgres VIDE de test, après
-- 00_stub_supabase_local.sql puis les fichiers de supabase/migrations.
-- Ne jamais lancer sur la base de production.
\set ON_ERROR_STOP 0
insert into auth.users values ('11111111-1111-1111-1111-111111111111','membre@test.sn','{"full_name":"Awa","country":"Sénégal"}');
insert into auth.users values ('22222222-2222-2222-2222-222222222222','autre@test.ci','{}');
select id, full_name, country, subscription_plan from public.profiles order by email;
insert into circle_groups (id,name) values ('33333333-3333-3333-3333-333333333333','Groupe');

set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
\echo '--- 1. se promouvoir admin (doit échouer)'
update profiles set subscription_plan = 'admin' where id = auth.uid();
\echo '--- 2. upsert avec plan (doit échouer)'
insert into profiles (id,email,subscription_plan) values (auth.uid(),'x','admin') on conflict (id) do update set subscription_plan='admin';
\echo '--- 3. modifier son nom (doit réussir : UPDATE 1)'
update profiles set full_name = 'Awa Diop' where id = auth.uid();
\echo '--- 4. voir les autres profils (doit voir 1 ligne)'
select count(*) from profiles;
\echo '--- 5. se créer un abonnement (doit échouer)'
insert into subscriptions (user_id, plan, status) values (auth.uid(),'elite','active');
\echo '--- 6. diagnostic perso (doit réussir)'
insert into investor_diagnostics (user_id,starting_amount,horizon,knowledge_level,risk_tolerance,objective,result_profile) values (auth.uid(),'100000','5 ans','Débutant','Faible','Épargne','Prudent');
\echo '--- 7. diagnostic au nom d un autre (doit échouer)'
insert into investor_diagnostics (user_id,starting_amount,horizon,knowledge_level,risk_tolerance,objective,result_profile) values ('22222222-2222-2222-2222-222222222222','1','1','1','1','1','1');
\echo '--- 8. membre gratuit lit les groupes Elite (doit voir 0)'
select count(*) from circle_groups;
reset role;

\echo '--- 9. serveur passe le membre 1 en elite (doit réussir)'
set role service_role;
update profiles set subscription_plan='elite' where id='11111111-1111-1111-1111-111111111111';
insert into circle_members (user_id) values ('11111111-1111-1111-1111-111111111111');
reset role;

set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
\echo '--- 10. elite voit les groupes (1)'
select count(*) from circle_groups;
\echo '--- 11. elite poste au nom d un autre (doit échouer)'
insert into circle_messages (group_id,user_id,content) values ('33333333-3333-3333-3333-333333333333','22222222-2222-2222-2222-222222222222','faux');
\echo '--- 12. elite poste en son nom (doit réussir)'
insert into circle_messages (group_id,user_id,content) values ('33333333-3333-3333-3333-333333333333',auth.uid(),'salam');
\echo '--- 13. changer sa bio (doit réussir)'
update circle_members set bio='Analyste' where user_id=auth.uid();
\echo '--- 14. changer son statut (doit échouer)'
update circle_members set status='Fondateur' where user_id=auth.uid();
reset role;
\echo '--- 15. anon lit les profils (doit échouer)'
set role anon;
select count(*) from profiles;
reset role;

-- Contenu premium
set role authenticated;
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
\echo '--- 16. membre gratuit lit le contenu premium (doit voir 0)'
select count(*) from premium_content;
reset role;
set role service_role;
update profiles set subscription_plan='starter' where id='22222222-2222-2222-2222-222222222222';
reset role;
set role authenticated;
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
\echo '--- 17. membre Starter (doit voir seulement portfolio-0-details)'
select string_agg(slug, ',') from premium_content;
\echo '--- 18. membre Starter modifie un contenu (doit échouer)'
update premium_content set content = '{}' where slug = 'portfolio-0-details';
reset role;
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
\echo '--- 19. membre Elite (doit voir les 19 contenus)'
select count(*) from premium_content;
reset role;
set role anon;
\echo '--- 20. visiteur non connecté (doit échouer)'
select count(*) from premium_content;
reset role;
