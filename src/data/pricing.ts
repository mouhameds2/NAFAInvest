export type PricingPlan = {
  name: string
  price: string
  description: string
  features: string[]
  highlighted?: boolean
}

export const pricingPlans: PricingPlan[] = [
  {
    name: 'Gratuit',
    price: '0 FCFA',
    description: 'Premiers contenus pour comprendre les bases avant d’investir.',
    features: ['Accès aux contenus débutants', 'Newsletter', 'Quelques analyses publiques'],
  },
  {
    name: 'Starter',
    price: '5 000 FCFA/mois',
    description: 'Une progression guidée pour poser les fondations.',
    features: ['Académie débutant complète', 'Analyses mensuelles', 'Accès partiel au club'],
  },
  {
    name: 'Investisseur',
    price: '10 000 FCFA/mois',
    description: 'L’offre centrale pour suivre le marché et structurer son portefeuille.',
    highlighted: true,
    features: [
      'Accès club privé',
      'Analyses hebdomadaires',
      'Portefeuilles modèles',
      'Alertes principales',
      'Guide BRVM inclus',
    ],
  },
  {
    name: 'Premium',
    price: '25 000 FCFA/mois',
    description: 'Accompagnement avancé pour les profils qui veulent aller plus loin.',
    features: [
      'Tous les modules',
      'Guide BRVM inclus',
      'Assistant IA avancé',
      'Analyse de portefeuille',
      'Webinaires',
      'Contenus experts',
      'Accès prioritaire',
    ],
  },
]
