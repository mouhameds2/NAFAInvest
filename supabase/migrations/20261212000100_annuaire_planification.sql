-- NAFA Invest : mise à jour de l'annuaire du marché.
-- Complète chaque dimanche à 5 h 40 UTC ; cours et émissions UMOA-Titres
-- chaque soir de semaine à 23 h 05 UTC (après la mise à jour de brvm.org).
do $outer$
begin
  if not exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    raise notice 'pg_cron indisponible : planification ignorée.';
    return;
  end if;
  perform cron.unschedule(jobid) from cron.job where jobname in ('brvm-annuaire-hebdo', 'brvm-annuaire-cours');
  perform cron.schedule('brvm-annuaire-hebdo', '40 5 * * 0', $job$
    select net.http_post(
      url := 'https://veyftzcfhzhlnkbzomlp.supabase.co/functions/v1/sync-brvm-annuaire',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-sync-secret', (select secret from private.job_secrets where name = 'brvm_sync')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 150000
    );
  $job$);
  perform cron.schedule('brvm-annuaire-cours', '5 23 * * 1-5', $job$
    select net.http_post(
      url := 'https://veyftzcfhzhlnkbzomlp.supabase.co/functions/v1/sync-brvm-annuaire',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-sync-secret', (select secret from private.job_secrets where name = 'brvm_sync')
      ),
      body := '{"mode": "cours"}'::jsonb,
      timeout_milliseconds := 60000
    );
  $job$);
end
$outer$;
