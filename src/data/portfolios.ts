// Seule la présentation publique des portefeuilles reste ici.
// Allocations, produits et zones de décision sont dans la table Supabase
// `premium_content` (slugs portfolio-<n>-details et portfolio-<n>-zones),
// lisibles uniquement par les membres du plan requis.

export type PortfolioRisk = 'Faible' | 'Modéré' | 'Élevé'
export type ProductStatus =
  "Zone d'entrée" | 'Maintien éducatif' | 'Surveillance' | 'Réduction pédagogique' | 'Sortie pédagogique'

export type PortfolioProduct = {
  name: string
  status: ProductStatus
}

/** Présentation publique d'un portefeuille modèle. */
export type Portfolio = {
  name: string
  subtitle: string
  objective: string
  horizon: string
  risk: PortfolioRisk
}

/** Détail réservé (plan Starter pour le premier portefeuille, Investisseur pour les autres). */
export type PortfolioDetails = {
  performanceTarget: string
  allocation: string[]
  products: PortfolioProduct[]
}

/** Zones de décision réservées au plan Investisseur. */
export type PortfolioZones = {
  entry: string
  vigilance: string
  critical: string
  exit: string
}

export const portfolioDetailsSlug = (index: number) => `portfolio-${index}-details`
export const portfolioZonesSlug = (index: number) => `portfolio-${index}-zones`

export const portfolios: Portfolio[] = [
  {
    name: 'Portefeuille Débutant',
    subtitle: 'À partir de 50 000 FCFA',
    objective: 'Entrer progressivement sur les marchés avec des supports lisibles.',
    horizon: '12 à 24 mois',
    risk: 'Faible',
  },
  {
    name: 'Portefeuille Défensif',
    subtitle: 'Préservation du capital',
    objective: 'Réduire la volatilité tout en gardant un rendement supérieur au cash.',
    horizon: '18 à 36 mois',
    risk: 'Faible',
  },
  {
    name: 'Portefeuille Rendement',
    subtitle: 'Priorité aux dividendes',
    objective: 'Combiner revenus réguliers et stabilité relative des grandes valeurs.',
    horizon: '24 à 48 mois',
    risk: 'Modéré',
  },
  {
    name: 'Portefeuille Croissance',
    subtitle: 'Expansion et long terme',
    objective: 'Capter la croissance des secteurs bancaires, télécoms et consommation.',
    horizon: '3 à 5 ans',
    risk: 'Élevé',
  },
  {
    name: 'Portefeuille Équilibré',
    subtitle: 'Croissance maîtrisée',
    objective: 'Chercher un compromis entre rendement, croissance et contrôle du risque.',
    horizon: '24 à 48 mois',
    risk: 'Modéré',
  },
  {
    name: 'Portefeuille Diaspora',
    subtitle: 'Investir depuis l’étranger',
    objective: 'Structurer une exposition progressive à l’UEMOA avec contraintes de distance.',
    horizon: '3 à 7 ans',
    risk: 'Modéré',
  },
  {
    name: 'Portefeuille Islamique',
    subtitle: 'Filtrage éthique',
    objective: 'Construire une allocation compatible avec des critères d’investissement éthique.',
    horizon: '24 à 60 mois',
    risk: 'Modéré',
  },
  {
    name: 'Portefeuille Expert',
    subtitle: 'Allocation active',
    objective: 'Exploiter les écarts de valorisation et arbitrages sectoriels.',
    horizon: '3 à 6 ans',
    risk: 'Élevé',
  },
]
