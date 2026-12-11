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

-- Rôles de l'équipe
-- 1111 = Awa (Elite), 2222 = membre Starter, 4444 = future éditrice, 5555 = futur support
insert into auth.users values ('44444444-4444-4444-4444-444444444444','editrice@test.sn','{}');
insert into auth.users values ('55555555-5555-5555-5555-555555555555','support@test.sn','{}');
set role authenticated;
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
\echo '--- 21. membre se donne le rôle admin (doit échouer)'
insert into user_roles (user_id, role) values (auth.uid(), 'admin');
reset role;
\echo '--- 22. le serveur nomme Awa admin (doit réussir)'
insert into user_roles (user_id, role) values ('11111111-1111-1111-1111-111111111111', 'admin');
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
\echo '--- 23. l admin nomme une éditrice et un support (INSERT x2)'
insert into user_roles (user_id, role) values ('44444444-4444-4444-4444-444444444444', 'editor');
insert into user_roles (user_id, role) values ('55555555-5555-5555-5555-555555555555', 'support');
\echo '--- 24. l admin retire son propre rôle alors qu il est seul admin (doit échouer)'
delete from user_roles where user_id = auth.uid() and role = 'admin';
\echo '--- 25. journal : 3 attributions visibles par l admin'
select count(*) from role_audit_log where action = 'grant';
reset role;
set role authenticated;
set request.jwt.claim.sub = '44444444-4444-4444-4444-444444444444';
\echo '--- 26. éditrice (plan gratuit) lit tout le contenu premium (19)'
select count(*) from premium_content;
\echo '--- 27. éditrice publie un contenu (INSERT 1)'
insert into premium_content (slug, required_plan, content) values ('analyse-test', 'premium', '{"titre":"test"}');
\echo '--- 28. éditrice lit les profils des membres (doit voir 1 : le sien)'
select count(*) from profiles;
\echo '--- 29. éditrice nomme quelqu un (doit échouer)'
insert into user_roles (user_id, role) values ('22222222-2222-2222-2222-222222222222', 'editor');
reset role;
set role authenticated;
set request.jwt.claim.sub = '55555555-5555-5555-5555-555555555555';
\echo '--- 30. support voit tous les profils (4)'
select count(*) from profiles;
\echo '--- 31. support modifie un profil (UPDATE 0)'
update profiles set full_name = 'x' where id = '22222222-2222-2222-2222-222222222222';
\echo '--- 32. support écrit du contenu premium (doit échouer)'
insert into premium_content (slug, required_plan, content) values ('x', 'premium', '{}');
\echo '--- 33. support lit le journal des rôles (0)'
select count(*) from role_audit_log;
reset role;
set role authenticated;
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
\echo '--- 34. membre Starter lit le journal (0) et les rôles des autres (0)'
select (select count(*) from role_audit_log) as journal, (select count(*) from user_roles) as roles;
reset role;
insert into auth.users values ('66666666-6666-6666-6666-666666666666','moderateur@test.sn','{}');
insert into user_roles (user_id, role) values ('66666666-6666-6666-6666-666666666666', 'moderator');
set role authenticated;
set request.jwt.claim.sub = '66666666-6666-6666-6666-666666666666';
\echo '--- 35. modérateur (plan gratuit) voit les groupes du cercle (1)'
select count(*) from circle_groups;
\echo '--- 36. modérateur change le statut d un membre du cercle (UPDATE 1)'
update circle_members set status = 'Membre' where user_id = '11111111-1111-1111-1111-111111111111';
\echo '--- 37. modérateur supprime un message d un membre (DELETE 1)'
delete from circle_messages where user_id = '11111111-1111-1111-1111-111111111111';
\echo '--- 38. modérateur lit les diagnostics des membres (0)'
select count(*) from investor_diagnostics;
\echo '--- 39. modérateur écrit du contenu premium (doit échouer)'
insert into premium_content (slug, required_plan, content) values ('y', 'premium', '{}');
reset role;

-- Demandes de contact
set role anon;
\echo '--- 40. visiteur envoie une demande (INSERT 1)'
insert into contact_requests (full_name, email, profile, message) values ('Visiteur', 'v@test.sn', 'débutant', 'Bonjour');
\echo '--- 41. visiteur lit les demandes (doit échouer)'
select count(*) from contact_requests;
\echo '--- 42. visiteur force le statut (doit échouer)'
insert into contact_requests (full_name, email, profile, status) values ('X', 'x@test.sn', 'expert', 'traité');
\echo '--- 43. e-mail invalide (doit échouer)'
insert into contact_requests (full_name, email, profile) values ('X', 'pas-un-email', 'expert');
\echo '--- 44. 6e demande dans l heure (doit échouer à la 6e)'
insert into contact_requests (full_name, email, profile) values ('S','spam@test.sn','expert'),('S','spam@test.sn','expert'),('S','spam@test.sn','expert'),('S','spam@test.sn','expert'),('S','spam@test.sn','expert');
insert into contact_requests (full_name, email, profile) values ('S','spam@test.sn','expert');
reset role;
set role authenticated;
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
\echo '--- 45. membre Starter lit les demandes (0)'
select count(*) from contact_requests;
reset role;
set role authenticated;
set request.jwt.claim.sub = '55555555-5555-5555-5555-555555555555';
\echo '--- 46. support lit les demandes (6) et les marque traitées (UPDATE 6)'
select count(*) from contact_requests;
update contact_requests set status = 'traité';
\echo '--- 47. support modifie le message (doit échouer)'
update contact_requests set message = 'x';
reset role;

-- Clôtures de séance (bande défilante)
set role anon;
\echo '--- 48. visiteur lit les clôtures (1)'
select count(*) from market_closings;
\echo '--- 49. visiteur publie une clôture (doit échouer)'
insert into market_closings (session_date, composite) values ('2026-12-09', 490);
reset role;
set role authenticated;
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
\echo '--- 50. membre Starter publie une clôture (doit échouer)'
insert into market_closings (session_date, composite) values ('2026-12-09', 490);
reset role;
set role authenticated;
set request.jwt.claim.sub = '44444444-4444-4444-4444-444444444444';
\echo '--- 51. éditrice publie une clôture (INSERT 1)'
insert into market_closings (session_date, composite, composite_change, movers) values ('2026-12-09', 488.10, 0.39, '[{"symbol":"SNTS","price":25000,"change":1.2}]');
\echo '--- 52. éditrice publie 21 titres (doit échouer)'
insert into market_closings (session_date, movers) select '2026-12-10', jsonb_agg(jsonb_build_object('symbol','X'||g)) from generate_series(1,21) g;
reset role;
set role authenticated;
set request.jwt.claim.sub = '55555555-5555-5555-5555-555555555555';
\echo '--- 53. support modifie une clôture (UPDATE 0)'
update market_closings set composite = 1 where session_date = '2026-12-09';
reset role;

-- Récupération automatique BRVM (réglages, journal, secret)
set role authenticated;
set request.jwt.claim.sub = '44444444-4444-4444-4444-444444444444';
\echo '--- 54. éditrice lit le réglage (0 : réservé à l admin)'
select count(*) from app_settings;
\echo '--- 55. éditrice active la synchro (UPDATE 0)'
update app_settings set value = '{"enabled": true}' where key = 'brvm_auto_sync';
\echo '--- 56. éditrice lit le secret (doit échouer)'
select * from private.job_secrets;
reset role;
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
\echo '--- 57. admin lit le réglage (désactivé) et l active (UPDATE 1)'
select value from app_settings where key = 'brvm_auto_sync';
update app_settings set value = '{"enabled": true}' where key = 'brvm_auto_sync';
\echo '--- 58. admin appelle check_sync_secret (doit échouer)'
select public.check_sync_secret('x');
reset role;
set role anon;
\echo '--- 59. visiteur lit le journal (doit échouer)'
select count(*) from sync_runs;
reset role;

-- Obligations et OPCVM (onglets de la bande)
set role authenticated;
set request.jwt.claim.sub = '44444444-4444-4444-4444-444444444444';
\echo '--- 60. éditrice ajoute une obligation (INSERT 1)'
insert into market_instruments (category, symbol, price, rate, as_of) values ('obligation', 'TPCI.041', 10000, 5.8, '2026-12-11');
\echo '--- 61. éditrice ajoute un OPCVM (INSERT 1)'
insert into market_instruments (category, symbol, price, change, as_of) values ('opcvm', 'FCP TEST', 15152.22, 0.4, '2026-12-05');
\echo '--- 62. catégorie inconnue (doit échouer)'
insert into market_instruments (category, symbol) values ('action', 'X');
reset role;
set role authenticated;
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
\echo '--- 63. membre modifie une obligation (UPDATE 0)'
update market_instruments set price = 1 where symbol = 'TPCI.041';
\echo '--- 64. membre ajoute un OPCVM (doit échouer)'
insert into market_instruments (category, symbol) values ('opcvm', 'PIRATE');
reset role;
set role anon;
\echo '--- 65. visiteur lit les instruments (2)'
select count(*) from market_instruments;
reset role;
