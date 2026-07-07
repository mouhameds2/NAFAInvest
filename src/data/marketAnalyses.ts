export type MarketRisk = 'Faible' | 'Modéré' | 'Élevé'

export type MarketAnalysis = {
  title: string
  category: string
  date: string
  risk: MarketRisk
  summary: string
}

export const marketAnalyses: MarketAnalysis[] = [
  {
    title: 'Résumé hebdomadaire BRVM : volumes en reprise prudente',
    category: 'Marché actions',
    date: '7 juillet 2026',
    risk: 'Modéré',
    summary:
      'Les grandes capitalisations restent soutenues par les flux institutionnels, tandis que les valeurs secondaires demandent une sélection plus rigoureuse.',
  },
  {
    title: 'Taux obligataires UEMOA : arbitrer durée et rendement',
    category: 'Obligations',
    date: '6 juillet 2026',
    risk: 'Faible',
    summary:
      'Les maturités courtes conservent un profil défensif, mais les investisseurs doivent surveiller la sensibilité aux nouvelles émissions.',
  },
  {
    title: 'Valeurs à surveiller : télécoms, banques et consommation',
    category: 'Watchlist',
    date: '5 juillet 2026',
    risk: 'Modéré',
    summary:
      'La watchlist privilégie les titres liquides, rentables et capables de maintenir une politique de dividendes lisible.',
  },
  {
    title: 'Calendrier des dividendes : préparer les dates clés',
    category: 'Dividendes',
    date: '4 juillet 2026',
    risk: 'Faible',
    summary:
      'Les détachements à venir peuvent créer de la volatilité de court terme, surtout sur les titres à fort rendement.',
  },
  {
    title: 'Émissions obligataires : lecture des coupons et garanties',
    category: 'Dette',
    date: '3 juillet 2026',
    risk: 'Modéré',
    summary:
      'Comparer coupon, maturité, liquidité secondaire et qualité de signature reste essentiel avant toute souscription.',
  },
  {
    title: 'Introductions en bourse : critères avant de participer',
    category: 'IPO',
    date: '2 juillet 2026',
    risk: 'Élevé',
    summary:
      'La valorisation, l’usage des fonds et la profondeur du flottant doivent être étudiés avant de rejoindre une opération primaire.',
  },
  {
    title: 'Actualités importantes : signaux macro pour l’UEMOA',
    category: 'Macroéconomie',
    date: '1 juillet 2026',
    risk: 'Modéré',
    summary:
      'Croissance, inflation et politique monétaire régionale restent les trois axes de surveillance pour les prochains trimestres.',
  },
]
