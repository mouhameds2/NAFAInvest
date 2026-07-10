export type PortfolioRisk = 'Faible' | 'Modéré' | 'Élevé'
export type ProductStatus =
  "Zone d'entrée" | 'Maintien éducatif' | 'Surveillance' | 'Réduction pédagogique' | 'Sortie pédagogique'

export type PortfolioProduct = {
  name: string
  status: ProductStatus
}

export type Portfolio = {
  name: string
  subtitle: string
  objective: string
  horizon: string
  risk: PortfolioRisk
  performanceTarget: string
  allocation: string[]
  products: PortfolioProduct[]
  zones: {
    entry: string
    vigilance: string
    critical: string
    exit: string
  }
}

export const portfolios: Portfolio[] = [
  {
    name: 'Portefeuille Débutant',
    subtitle: 'À partir de 50 000 FCFA',
    objective: 'Entrer progressivement sur les marchés avec des supports lisibles.',
    horizon: '12 à 24 mois',
    risk: 'Faible',
    performanceTarget: '4 % à 7 % annuel indicatif',
    allocation: ['35 % actions BRVM liquides', '45 % obligations', '20 % OPCVM monétaire'],
    products: [
      { name: 'OPCVM monétaire UEMOA', status: "Zone d'entrée" },
      { name: 'Obligation souveraine courte', status: 'Maintien éducatif' },
      { name: 'Grande capitalisation BRVM', status: 'Surveillance' },
    ],
    zones: {
      entry: 'Entrées fractionnées sur 3 à 6 mois.',
      vigilance: 'Baisse de liquidité ou rendement obligataire en tension.',
      critical: 'Perte cumulée supérieure à 8 %.',
      exit: 'Objectif atteint ou profil devenu trop défensif.',
    },
  },
  {
    name: 'Portefeuille Défensif',
    subtitle: 'Préservation du capital',
    objective: 'Réduire la volatilité tout en gardant un rendement supérieur au cash.',
    horizon: '18 à 36 mois',
    risk: 'Faible',
    performanceTarget: '5 % à 8 % annuel indicatif',
    allocation: ['20 % actions défensives', '60 % obligations', '20 % liquidités rémunérées'],
    products: [
      { name: 'Obligations État UEMOA', status: "Zone d'entrée" },
      { name: 'OPCVM obligataire', status: 'Maintien éducatif' },
      { name: 'Actions rendement stable', status: 'Surveillance' },
    ],
    zones: {
      entry: 'Rendements obligataires attractifs et volatilité BRVM contenue.',
      vigilance: 'Hausse rapide des taux ou concentration sectorielle.',
      critical: 'Dégradation de la qualité crédit.',
      exit: 'Rendement net devenu inférieur au niveau de risque.',
    },
  },
  {
    name: 'Portefeuille Rendement',
    subtitle: 'Priorité aux dividendes',
    objective: 'Combiner revenus réguliers et stabilité relative des grandes valeurs.',
    horizon: '24 à 48 mois',
    risk: 'Modéré',
    performanceTarget: '7 % à 11 % annuel indicatif',
    allocation: ['55 % actions dividendes', '30 % obligations', '15 % OPCVM'],
    products: [
      { name: 'Valeurs télécoms', status: 'Maintien éducatif' },
      { name: 'Banques régionales', status: 'Surveillance' },
      { name: 'Obligations corporate', status: 'Réduction pédagogique' },
    ],
    zones: {
      entry: 'Rendement dividende supérieur à la moyenne historique.',
      vigilance: 'Résultats semestriels inférieurs aux attentes.',
      critical: 'Dividende coupé ou dette en forte hausse.',
      exit: 'Valorisation excessive ou rendement compressé.',
    },
  },
  {
    name: 'Portefeuille Croissance',
    subtitle: 'Expansion et long terme',
    objective: 'Capter la croissance des secteurs bancaires, télécoms et consommation.',
    horizon: '3 à 5 ans',
    risk: 'Élevé',
    performanceTarget: '10 % à 16 % annuel indicatif',
    allocation: ['75 % actions croissance', '15 % obligations', '10 % liquidités'],
    products: [
      { name: 'Banques à forte croissance', status: "Zone d'entrée" },
      { name: 'Consommation régionale', status: 'Surveillance' },
      { name: 'Petites capitalisations', status: 'Réduction pédagogique' },
    ],
    zones: {
      entry: 'Correction de marché avec fondamentaux solides.',
      vigilance: 'Multiples de valorisation au-dessus du secteur.',
      critical: 'Baisse durable de marge ou résultat net.',
      exit: 'Thèse de croissance invalidée.',
    },
  },
  {
    name: 'Portefeuille Équilibré',
    subtitle: 'Croissance maîtrisée',
    objective: 'Chercher un compromis entre rendement, croissance et contrôle du risque.',
    horizon: '24 à 48 mois',
    risk: 'Modéré',
    performanceTarget: '7 % à 12 % annuel indicatif',
    allocation: ['45 % actions', '40 % obligations', '15 % OPCVM diversifiés'],
    products: [
      { name: 'Actions leaders BRVM', status: 'Maintien éducatif' },
      { name: 'Obligations moyen terme', status: "Zone d'entrée" },
      { name: 'OPCVM diversifié', status: 'Surveillance' },
    ],
    zones: {
      entry: 'Répartition cible disponible sans surpondération sectorielle.',
      vigilance: 'Écart de plus de 10 points avec l’allocation cible.',
      critical: 'Corrélation élevée entre toutes les lignes.',
      exit: 'Changement d’horizon ou besoin de liquidité.',
    },
  },
  {
    name: 'Portefeuille Diaspora',
    subtitle: 'Investir depuis l’étranger',
    objective: 'Structurer une exposition progressive à l’UEMOA avec contraintes de distance.',
    horizon: '3 à 7 ans',
    risk: 'Modéré',
    performanceTarget: '6 % à 12 % annuel indicatif',
    allocation: ['40 % actions BRVM', '35 % obligations', '25 % fonds et liquidités'],
    products: [
      { name: 'OPCVM diversifié', status: "Zone d'entrée" },
      { name: 'Obligations souveraines', status: 'Maintien éducatif' },
      { name: 'Actions exportatrices', status: 'Surveillance' },
    ],
    zones: {
      entry: 'Plan d’investissement mensuel ou trimestriel.',
      vigilance: 'Frais de transfert ou change non optimisés.',
      critical: 'Absence de suivi fiscal et administratif.',
      exit: 'Besoin de rapatriement de liquidité.',
    },
  },
  {
    name: 'Portefeuille Islamique',
    subtitle: 'Filtrage éthique',
    objective: 'Construire une allocation compatible avec des critères d’investissement éthique.',
    horizon: '24 à 60 mois',
    risk: 'Modéré',
    performanceTarget: '5 % à 10 % annuel indicatif',
    allocation: ['35 % actions filtrées', '25 % sukuk ou assimilés', '40 % liquidités et fonds'],
    products: [
      { name: 'Actions filtrées endettement faible', status: 'Surveillance' },
      { name: 'Liquidités sécurisées', status: 'Maintien éducatif' },
      { name: 'Sukuk disponibles', status: "Zone d'entrée" },
    ],
    zones: {
      entry: 'Filtrage validé et liquidité suffisante.',
      vigilance: 'Activité ou dette devenant non conforme aux critères.',
      critical: 'Absence de produits compatibles disponibles.',
      exit: 'Non-conformité persistante.',
    },
  },
  {
    name: 'Portefeuille Expert',
    subtitle: 'Allocation active',
    objective: 'Exploiter les écarts de valorisation et arbitrages sectoriels.',
    horizon: '3 à 6 ans',
    risk: 'Élevé',
    performanceTarget: '12 % à 20 % annuel indicatif',
    allocation: ['65 % actions ciblées', '20 % obligations tactiques', '15 % cash opportuniste'],
    products: [
      { name: 'Valeurs décotées', status: "Zone d'entrée" },
      { name: 'Cycliques régionales', status: 'Surveillance' },
      { name: 'Lignes sous-performantes', status: 'Sortie pédagogique' },
    ],
    zones: {
      entry: 'Décote importante avec catalyseur identifié.',
      vigilance: 'Thèse dépendante d’un seul événement.',
      critical: 'Liquidité insuffisante pour arbitrer.',
      exit: 'Catalyseur absent ou risque asymétrique défavorable.',
    },
  },
]
