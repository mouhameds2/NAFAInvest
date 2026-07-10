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
- NAFA Elite / NAFA Circle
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

Les modules Private Equity, Crédit Lombard, bibliothèque de cas et IA pédagogique avancée sont préparés comme contenus Premium. NAFA Elite ajoute une couche club privé avec NAFA Circle, événements, webinaires, experts fictifs, communauté et dashboard dédié. Les exemples restent strictement éducatifs et informatifs.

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

Le schéma Supabase production, avec tables et policies RLS, est documenté dans `supabase-schema.sql`.
Une copie des tables est aussi disponible dans `supabase/schema.sql` pour les workflows Supabase CLI.

Tables NAFA Circle préparées : `circle_members`, `circle_events`, `circle_registrations`, `circle_messages`, `circle_groups`.
