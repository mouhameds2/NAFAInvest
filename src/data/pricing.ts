export type PricingPlan = {
  name: string
  price: string
  description: string
  features: string[]
  highlighted?: boolean
  elite?: boolean
  ctaLabel?: string
  secondaryLabel?: string
  href?: string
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
    features: ['Accès club privé', 'Analyses hebdomadaires', 'Portefeuilles modèles', 'Alertes principales'],
  },
  {
    name: 'Premium',
    price: '25 000 FCFA/mois',
    description: 'Accompagnement avancé pour les profils qui veulent aller plus loin.',
    features: [
      'Tous les modules',
      'Assistant IA avancé',
      'Analyse de portefeuille',
      'Webinaires',
      'Contenus experts',
      'Accès prioritaire',
    ],
  },
  {
    name: 'NAFA Elite',
    price: '50 000 FCFA/mois ou 500 000 FCFA/an',
    description: "Le cercle privé des investisseurs, dirigeants et entrepreneurs d'Afrique de l'Ouest.",
    elite: true,
    href: '/elite',
    ctaLabel: 'Demander une invitation',
    secondaryLabel: 'Découvrir NAFA Elite',
    features: [
      'NAFA Circle',
      'Événements trimestriels à Dakar',
      'Webinaires privés',
      'Annuaire privé des membres',
      'Accès sur candidature',
      'Mise en relation sélective',
    ],
  },
  {
    name: 'Elite Founders Club',
    price: '1 000 000 FCFA/an',
    description: 'Accès limité aux 100 premiers membres avec reconnaissance de membre fondateur.',
    elite: true,
    href: '/elite',
    ctaLabel: 'Demander une invitation',
    secondaryLabel: 'Voir les avantages fondateurs',
    features: [
      'Événements privés exclusifs',
      'Accès prioritaire',
      'Rencontres restreintes',
      'Accès direct à certains experts',
      'Reconnaissance fondateur',
    ],
  },
]
