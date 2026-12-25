-- Retire l'ancien contenu des portefeuilles modèles (zones d'entrée / de sortie, performances cibles).
delete from public.premium_content where slug like 'portfolio-%';
