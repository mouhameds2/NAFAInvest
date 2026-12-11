-- NAFA Invest : planification de la récupération de la clôture BRVM.
-- Du lundi au vendredi à 15 h 20, 17 h 20 et 22 h 50 UTC : la BRVM officialise
-- sa séance à 15 h 00 UTC, mais brvm.org met parfois sa page à jour en soirée.
-- La fonction ne publie rien tant que le réglage brvm_auto_sync est désactivé.
-- Ignoré sur une base sans pg_cron / pg_net (tests locaux).

do $outer$
begin
  if not exists (select 1 from pg_available_extensions where name = 'pg_cron')
     or not exists (select 1 from pg_available_extensions where name = 'pg_net') then
    raise notice 'pg_cron ou pg_net indisponible : planification ignorée.';
    return;
  end if;

  create extension if not exists pg_cron;
  create extension if not exists pg_net with schema extensions;

  perform cron.unschedule(jobid) from cron.job where jobname in ('brvm-closing-1', 'brvm-closing-2', 'brvm-closing-3');

  perform cron.schedule('brvm-closing-1', '20 15 * * 1-5', $job$
    select net.http_post(
      url := 'https://veyftzcfhzhlnkbzomlp.supabase.co/functions/v1/sync-brvm-closing',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-sync-secret', (select secret from private.job_secrets where name = 'brvm_sync')
      ),
      body := '{"trigger": "cron"}'::jsonb,
      timeout_milliseconds := 30000
    );
  $job$);

  perform cron.schedule('brvm-closing-2', '20 17 * * 1-5', $job$
    select net.http_post(
      url := 'https://veyftzcfhzhlnkbzomlp.supabase.co/functions/v1/sync-brvm-closing',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-sync-secret', (select secret from private.job_secrets where name = 'brvm_sync')
      ),
      body := '{"trigger": "cron"}'::jsonb,
      timeout_milliseconds := 30000
    );
  $job$);
  perform cron.schedule('brvm-closing-3', '50 22 * * 1-5', $job$
    select net.http_post(
      url := 'https://veyftzcfhzhlnkbzomlp.supabase.co/functions/v1/sync-brvm-closing',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-sync-secret', (select secret from private.job_secrets where name = 'brvm_sync')
      ),
      body := '{"trigger": "cron"}'::jsonb,
      timeout_milliseconds := 30000
    );
  $job$);
end
$outer$;
