-- NAFA Invest : dividendes importés des avis officiels BRVM (paiement de
-- dividendes) : date de détachement, lien vers l'avis, origine de la ligne.
alter table public.company_dividends
  add column if not exists ex_date date,
  add column if not exists notice_url text,
  add column if not exists source text not null default 'manuel' check (source in ('manuel', 'brvm'));
