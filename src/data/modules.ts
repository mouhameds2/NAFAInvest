export type PlatformModule = {
  title: string
  description: string
  href: string
}

export const platformModules: PlatformModule[] = [
  {
    title: 'Académie financière',
    description: 'Des parcours structurés pour passer des bases aux méthodes d’analyse.',
    href: '/academie',
  },
  {
    title: 'Club privé',
    description: 'Une communauté pour apprendre toute l’année : analyses, échanges et questions/réponses.',
    href: '/club',
  },
  {
    title: 'Analyse de marché',
    description: 'Des synthèses régulières sur la BRVM, les taux et les opportunités.',
    href: '/analyses',
  },
  {
    title: 'Portefeuilles modèles',
    description: 'Des allocations indicatives par profil, horizon et niveau de risque.',
    href: '/portefeuilles',
  },
  {
    title: 'Outils IA',
    description: 'Un assistant pédagogique pour clarifier les produits et simulations.',
    href: '/assistant-ia',
  },
  {
    title: 'Abonnements premium',
    description: 'Des offres progressives pour accéder aux contenus et services avancés.',
    href: '/abonnements',
  },
  {
    title: 'NAFA Elite',
    description: 'La rencontre annuelle entre porteurs de projets et investisseurs, à Dakar.',
    href: '/elite',
  },
  {
    title: 'Conférences',
    description: 'Webinaires, masterclass et formations pour particuliers ou entreprises.',
    href: '/conferences',
  },
  {
    title: 'Podcasts et vidéos',
    description: 'Des formats courts pour apprendre et suivre le marché avec régularité.',
    href: '/medias',
  },
]
