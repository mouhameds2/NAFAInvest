-- Ratios boursiers tirés du Bulletin officiel de la cote (BOC) de la BRVM :
-- PER et rendement net par action, valeur liquidative des OPCVM.
-- Alimentés par la fonction sync-brvm-boc, seulement si brvm_auto_sync est actif.

create table if not exists public.company_ratios (
  symbol text primary key,
  session_date date not null,
  per numeric check (per is null or per > 0),
  net_yield numeric,
  last_dividend numeric,
  source_url text,
  updated_at timestamptz not null default now()
);

alter table public.company_ratios enable row level security;
create policy "Ratios publics" on public.company_ratios for select using (true);
revoke all on public.company_ratios from anon, authenticated;
grant select on public.company_ratios to anon, authenticated;

create table if not exists public.fund_navs (
  name text primary key,
  nav numeric not null check (nav > 0),
  nav_date date not null,
  session_date date not null,
  updated_at timestamptz not null default now()
);

alter table public.fund_navs enable row level security;
create policy "Valeurs liquidatives publiques" on public.fund_navs for select using (true);
revoke all on public.fund_navs from anon, authenticated;
grant select on public.fund_navs to anon, authenticated;

-- Lecture du BOC chaque soir de semaine (publié en fin de séance).
do $outer$
begin
  perform cron.unschedule(jobid) from cron.job where jobname = 'brvm-boc';
  perform cron.schedule('brvm-boc', '30 23 * * 1-5', $job$
    select net.http_post(
      url := 'https://veyftzcfhzhlnkbzomlp.supabase.co/functions/v1/sync-brvm-boc',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-sync-secret', (select secret from private.job_secrets where name = 'brvm_sync')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 120000
    );
  $job$);
end
$outer$;
