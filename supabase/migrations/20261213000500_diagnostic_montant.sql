-- Diagnostic : le premier choix de montant de départ devient « Moins de 100 000 FCFA ».
update public.investor_diagnostics set starting_amount = 'Moins de 100 000 FCFA' where starting_amount = '50 000 FCFA';
