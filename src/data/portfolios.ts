// Seule la présentation publique des portefeuilles reste ici.
// Allocations, rôle des produits et points d'attention sont dans la table Supabase
// `premium_content` (slugs model-<n>-details et model-<n>-watch),
// lisibles uniquement par les membres du plan requis.

export type PortfolioRisk = 'Faible' | 'Modéré' | 'Élevé'

/** Rôle d'une famille de produits dans l'allocation (et non un signal d'achat ou de vente). */
export type ProductRole = 'Socle' | 'Rendement' | 'Croissance' | 'Diversification' | 'Liquidité'

export type PortfolioProduct = {
  name: string
  role: ProductRole
}

export type AssetKind = 'actions' | 'obligations' | 'opcvm' | 'liquidites'

export type AllocationLine = {
  weight: number
  label: string
  kind: AssetKind
}

/** Présentation publique d'un portefeuille modèle. */
export type Portfolio = {
  slug: string
  name: string
  subtitle: string
  objective: string
  horizon: string
  risk: PortfolioRisk
}

/** Détail réservé (plan Starter pour le premier portefeuille, Investisseur pour les autres). */
export type PortfolioDetails = {
  allocation: AllocationLine[]
  products: PortfolioProduct[]
}

/** Points d'attention réservés au plan Investisseur. */
export type PortfolioWatch = {
  keyIdea: string
  watch: string
  riskSignal: string
  review: string
}

export const portfolioDetailsSlug = (index: number) => `model-${index}-details`
export const portfolioZonesSlug = (index: number) => `model-${index}-watch`

export const portfolios: Portfolio[] = [
  {
    slug: 'debutant',
    name: 'Portefeuille Débutant',
    subtitle: 'À partir de 50 000 FCFA',
    objective: 'Entrer progressivement sur les marchés avec des supports lisibles.',
    horizon: '12 à 24 mois',
    risk: 'Faible',
  },
  {
    slug: 'defensif',
    name: 'Portefeuille Défensif',
    subtitle: 'Préservation du capital',
    objective: 'Réduire la volatilité tout en gardant un rendement supérieur au cash.',
    horizon: '18 à 36 mois',
    risk: 'Faible',
  },
  {
    slug: 'rendement',
    name: 'Portefeuille Rendement',
    subtitle: 'Priorité aux dividendes',
    objective: 'Combiner revenus réguliers et stabilité relative des grandes valeurs.',
    horizon: '24 à 48 mois',
    risk: 'Modéré',
  },
  {
    slug: 'croissance',
    name: 'Portefeuille Croissance',
    subtitle: 'Expansion et long terme',
    objective: 'Capter la croissance des secteurs bancaires, télécoms et consommation.',
    horizon: '3 à 5 ans',
    risk: 'Élevé',
  },
  {
    slug: 'equilibre',
    name: 'Portefeuille Équilibré',
    subtitle: 'Croissance maîtrisée',
    objective: 'Chercher un compromis entre rendement, croissance et contrôle du risque.',
    horizon: '24 à 48 mois',
    risk: 'Modéré',
  },
  {
    slug: 'diaspora',
    name: 'Portefeuille Diaspora',
    subtitle: 'Investir depuis l’étranger',
    objective: 'Structurer une exposition progressive à l’UEMOA avec contraintes de distance.',
    horizon: '3 à 7 ans',
    risk: 'Modéré',
  },
  {
    slug: 'islamique',
    name: 'Portefeuille Islamique',
    subtitle: 'Filtrage éthique',
    objective: 'Construire une allocation compatible avec des critères d’investissement éthique.',
    horizon: '24 à 60 mois',
    risk: 'Modéré',
  },
  {
    slug: 'expert',
    name: 'Portefeuille Expert',
    subtitle: 'Allocation active',
    objective: 'Exploiter les écarts de valorisation et arbitrages sectoriels.',
    horizon: '3 à 6 ans',
    risk: 'Élevé',
  },
]

export const findPortfolio = (slug: string | undefined) => {
  const index = portfolios.findIndex((portfolio) => portfolio.slug === slug)
  return index >= 0 ? { portfolio: portfolios[index], index } : null
}
