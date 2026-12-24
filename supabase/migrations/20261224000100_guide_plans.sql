-- Guide inclus dans les plans Investisseur, Premium et Elite (et pour les administrateurs).
-- Les autres membres l'achètent à l'unité.
create or replace function private.owns_guide()
returns boolean language sql stable security definer set search_path = public
as $$
  select private.has_role('admin')
    or private.current_plan_rank() >= private.plan_rank('investor')
    or exists (
      select 1 from public.guide_orders where user_id = auth.uid() and status = 'payee'
    );
$$;
