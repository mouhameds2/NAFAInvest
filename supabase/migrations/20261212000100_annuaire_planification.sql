-- NAFA Invest : mise à jour hebdomadaire de l'annuaire du marché (dimanche 5 h 40 UTC).
do $outer$
begin
  if not exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    raise notice 'pg_cron indisponible : planification ignorée.';
    return;
  end if;
  perform cron.unschedule(jobid) from cron.job where jobname = 'brvm-annuaire-hebdo';
  perform cron.schedule('brvm-annuaire-hebdo', '40 5 * * 0', $job$
    select net.http_post(
      url := 'https://veyftzcfhzhlnkbzomlp.supabase.co/functions/v1/sync-brvm-annuaire',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-sync-secret', (select secret from private.job_secrets where name = 'brvm_sync')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 90000
    );
  $job$);
end
$outer$;
