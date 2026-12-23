# NAFA Invest

V2 du site web NAFA Invest, une plateforme privée dédiée aux marchés financiers d’Afrique de l’Ouest.

## Stack

- React
- TypeScript
- Vite
- TailwindCSS
- React Router
- Lucide React
- Prettier
- Supabase JS

## Scripts

```bash
npm install
npm run dev
npm run build
npm run lint
npm run format
```

## Pages incluses

- Accueil
- Académie financière
- Analyse de marché
- Portefeuilles modèles
- Club privé
- Tarifs
- Diagnostic investisseur
- Méthodologie
- Login / register / reset password
- Dashboard membre
- Assistant IA membre
- Abonnement membre
- Private Equity Academy premium
- Crédit Lombard Academy premium
- Bibliothèque de cas pédagogiques premium
- Entraide : questions et réponses entre membres, avec modération (`/dashboard/entraide`)
- NAFA Elite (rencontre annuelle à Dakar)
- Dashboard Elite
- Admin protégé
- Pages paiement success/cancel
- Assistant IA NAFA
- Conférences
- Podcasts et vidéos
- À propos
- Contact
- Espace membre préparé pour les futures pages protégées

## Notes V2

Les données sont mockées dans `src/data`. Les composants partagés sont dans `src/components`.
Le logo utilisé dans le header et le footer est disponible dans `public/logo-nafa-invest.png`, avec fallback texte si l’image ne charge pas.

Supabase, Stripe et l’endpoint IA sont préparés via `.env.example`. Sans variables configurées, l’application fonctionne en mode démonstration local.

Les modules Private Equity, Crédit Lombard, bibliothèque de cas et IA pédagogique avancée sont préparés comme contenus Premium. NAFA Elite est la rencontre annuelle à Dakar entre porteurs de projets et investisseurs, sur candidature (formulaire `/contact?sujet=…`). La date et le lieu se renseignent dans `src/data/elite.ts` (`eliteEdition`). Les exemples restent strictement éducatifs et informatifs.

Variables nécessaires :

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_AI_API_ENDPOINT`
- `VITE_STRIPE_PUBLISHABLE_KEY`
- `VITE_STRIPE_STARTER_PRICE_ID`
- `VITE_STRIPE_INVESTOR_PRICE_ID`
- `VITE_STRIPE_PREMIUM_PRICE_ID`
- `VITE_STRIPE_ELITE_PRICE_ID`
- `VITE_STRIPE_ELITE_FOUNDERS_PRICE_ID`

Le schéma Supabase (tables, règles RLS, droits par colonne) vit uniquement dans `supabase/migrations/`, à appliquer dans l'ordre (`supabase db push` avec la CLI).

Règles de sécurité à respecter :

- Le profil est créé automatiquement à l'inscription par le trigger `on_auth_user_created` ; le navigateur ne l'insère pas.
- Le navigateur ne peut modifier que `full_name`, `phone`, `country`, `investor_level` et `risk_profile` dans `profiles`.
- `subscription_plan` et la table `subscriptions` ne changent que côté serveur (webhook de paiement avec la clé `service_role`).
- Le statut d’un membre NAFA Circle ou d’une inscription à un événement ne change que par un modérateur ou un admin.
- Rôles de l’équipe (table `user_roles`, séparée de l’abonnement) : `admin`, `editor` (contenu premium), `moderator` (NAFA Circle), `support` (lecture des comptes et abonnements). Seul un admin attribue un rôle, depuis l’Espace équipe (`/admin`) ; chaque changement est inscrit dans `role_audit_log` et le dernier admin ne peut pas être retiré.
- Le contenu premium (académies Private Equity et Crédit Lombard, bibliothèque de cas, détail et zones des portefeuilles modèles) est dans la table `premium_content`, jamais dans `src/`. Une ligne n'est renvoyée qu'aux membres dont le plan est au moins `required_plan`. Pour ajouter ou modifier un contenu : nouvelle migration, ou éditeur de table Supabase.

Tables NAFA Circle préparées : `circle_members`, `circle_events`, `circle_registrations`, `circle_messages`, `circle_groups`.
